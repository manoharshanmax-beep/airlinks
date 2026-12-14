import {flightParams} from "../src/airports.js";
import {quote} from "../src/custom.js";
const reply=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
const recent=new Map(), limits=new Map();
const encoder=new TextEncoder();
async function sign(key,params,offer){
  const k=await crypto.subtle.importKey("raw",encoder.encode(key),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const raw=await crypto.subtle.sign("HMAC",k,encoder.encode(JSON.stringify([params,offer.price,offer.label,offer.ts])));
  return btoa(String.fromCharCode(...new Uint8Array(raw)));
}
export async function validOffer(f,key){
  const o=f.offer;
  return !!(key && o && Date.now()-o.ts<300000 && o.signature===await sign(key,flightParams(f),o));
}
export async function fares(req,key){
  if(req.method!=="POST")return reply({error:"Use POST."},405);
  if(!key)return reply({available:false});
  if(req.headers.get("origin")!==new URL(req.url).origin)return reply({error:"Invalid origin."},403);
  const input=await req.json().catch(()=>null);
  if(!input)return reply({error:"Enter flight details."},400);
  const f={...input,flight:true,visa:false,hotel:false,offer:null};
  const p=flightParams(f);
  if(quote(f).error || !p.departure_id||!p.arrival_id||p.departure_id===p.arrival_id||+f.adults + +f.children>9)
    return reply({error:"Check airports and dates. Search for up to nine travellers."},400);
  const id=JSON.stringify(p), now=Date.now();
  if(recent.get(id)?.expires>now)return reply(recent.get(id).body);
  const ip=req.headers.get("x-real-ip")||"local";
  for(const [k,v] of limits)if(v.until<=now)limits.delete(k);
  const limit=limits.get(ip)||{until:now+60000,n:0};
  limits.set(ip,limit);
  if(++limit.n>6)return reply({error:"Please wait a minute before searching again."},429);
  try{
    const query=new URLSearchParams({...p,engine:"google_flights",currency:"INR",gl:"in",hl:"en",api_key:key,no_cache:"true"});
    const response=await fetch("https://serpapi.com/search.json?"+query,{signal:AbortSignal.timeout(18000)});
    const data=await response.json();
    if(!response.ok||data.error)throw Error();
    const flights=[...(data.best_flights||[]),...(data.other_flights||[])]
      .filter(x=>Number.isFinite(x.price)&&x.price>0&&x.flights?.length).sort((a,b)=>a.price-b.price).slice(0,3);
    const offers=await Promise.all(flights.map(async x=>{
      const first=x.flights[0], last=x.flights.at(-1);
      const label=[first.airline,first.flight_number,first.departure_airport?.time?.slice(-5)+" – "+last.arrival_airport?.time?.slice(-5),x.flights.length===1?"Nonstop":(x.flights.length-1)+" stop(s)"].filter(Boolean).join(" · ");
      const o={price:x.price,label,ts:Date.now()};
      return {...o,signature:await sign(key,p,o)};
    }));
    const body={available:true,offers};
    if(recent.size>=200)recent.delete(recent.keys().next().value);
    recent.set(id,{expires:now+60000,body});
    return reply(body);
  } catch{return reply({error:"Fares unavailable. Check Google Flights below."},503)}
}
