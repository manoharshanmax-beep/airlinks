import React, {useState} from "react";
import {Link} from "react-router-dom";
import {Plane, TrainFront, Ship, Building2, BookOpen, CheckCircle2} from "lucide-react";
import {Page} from "../components/Shared";
import Ticket from "../components/Ticket";
import {api,useApp} from "../state";
import {quote,classes,stays,visas,today,nextDay} from "../custom";
import {rupees} from "../demo";
import "../styles/custom.css";
import FareSearch from "../components/FareSearch";
import {airports,code} from "../airports";

import {routes,findRoute} from "../routes";
const modes=[["flight","Flights",Plane],["train","Trains",TrainFront],["ferry","Ships",Ship]];
function pick(mode,index=0){
  const r=routes[mode][index];
  return {mode,flight:true,departure:r.from,destination:r.to,route:"One way",offer:null,cabin:"Economy"};
}
const services=[["visa","Visa assistance",BookOpen],["flight","Transport",Plane],["hotel","Hotels",Building2]];
const draft="airlinks-custom-v1";
function initial(){
  const params=new URLSearchParams(location.search);
  if(params.has("resume"))try {const saved=JSON.parse(sessionStorage.getItem(draft));if(saved)return saved;} catch {}
  const selected=modes.find(([mode])=>params.has(mode))?.[0];
  return {flight:new URLSearchParams(location.search).has("flight"),key:crypto.randomUUID(),adults:1,children:0,rooms:1,cabin:"Economy",route:"Round trip",
    stay:"3-star",purpose:"Tourist",support:"Application support",...(selected?pick(selected,Math.max(0,routes[selected].findIndex(r=>r.to===params.get("to")))):{} )};
}
export default function Custom(){
  const {session,data,ready}=useApp();
  const [f,set]=useState(initial),[receipt,done]=useState(null),[error,warn]=useState(""),[busy,lock]=useState(false);
  const demo=session.mode==="demo", q=quote(f), round=f.flight&&f.route==="Round trip";
  const mode=f.mode||"flight",surface=mode!=="flight",reference=f.flight?findRoute(f):null;
  const ModeIcon=modes.find(([key])=>mode===key)[2];
  function selectMode(m,index=0){
    set({...f,...pick(m,index)});warn("");
  }
  function change(k,value){
    const v={...f,[k]:value};
    if(k==="flight" && value && !v.departure)v.departure="Chennai";
    if(["departure","destination","start","end","route","cabin","adults","children","flight"].includes(k))delete v.offer;
    if(k==="checkout")v.manualCheckout=true;
    if(k==="arrival")v.manualArrival=true;
    if(k==="start" && !v.manualArrival)v.arrival=value;
    if(!v.manualCheckout && v.arrival){
      v.checkout=v.flight && v.route==="Round trip" && v.end>v.arrival ? v.end : nextDay(v.arrival);
    }
    warn("");set(v);
  }
  function field(key,label,type="text",attrs={}){
    const props={required:true,value:f[key]??"",onChange:e=>change(key,e.target.value),...attrs};
    return <label>{label}{Array.isArray(type)?<select {...props}>{type.map(x=><option key={x}>{x}</option>)}</select>:
      <input type={type} {...props} maxLength={80}/>}</label>
  }
  async function submit(e){
    e.preventDefault();
    if(q.error){warn(q.error);return;}
    if(busy||!session.user)return;
    lock(true);
    try{
      const r=await api("requests","POST",{kind:"Custom booking",key:f.key,name:demo?"Demo Traveller":f.name,
        email:session.user.email,destination:f.destination,start:f.start,end:round?f.end:"",
        departure:f.flight?f.departure:"",adults:f.adults,children:f.children,options:f});
      sessionStorage.removeItem(draft);done(r);window.scrollTo(0,0);
    } catch(e){warn(e.message)} finally{lock(false)}
  }
  return <Page title={receipt?"Your trip":"Custom booking"} image="/media/iceland-hero.webp"
    desc={receipt?receipt.title:"Choose one service or combine flights, trains or ferries with visa assistance and hotels in a single trip."}>
    {receipt?<div className="customDone">{receipt.demo?<Ticket trip={receipt}/>:<h2>Request received · {receipt.id}</h2>}
      <Link className="pill primary" to="/bookings">View my bookings</Link></div>:
    <form className="customTrip" onSubmit={submit}>
      <div className="serviceChoice">{services.map(([key,label,Icon])=>
        <button key={key} type="button" aria-pressed={!!f[key]} onClick={()=>change(key,!f[key])}>
          <Icon size={23}/><span>{label}</span><i aria-hidden="true">{f[key]?<CheckCircle2 size={20}/>:"+"}</i>
        </button>)}</div>
      <div className="formlayout">
        <section className="panel">
          <span className="eyebrow"><i/>Your itinerary</span><h2>Trip details</h2>
          {f.flight&&<div className="modePanel">
            <div className="modeTabs">{modes.map(([m,label,Icon])=><button type="button" key={m}
              aria-pressed={mode===m} onClick={()=>selectMode(m)}><Icon size={17}/>{label}</button>)}</div>
            {surface?<label>One-way {mode==="train"?"train":"ferry"} route
              <select value={routes[mode].indexOf(reference)} onChange={e=>selectMode(mode,+e.target.value)}>
                {routes[mode].map((r,index)=><option key={r.to} value={index}>{r.from} → {r.to}</option>)}
              </select></label>:<label>Quick routes from Chennai
              <select value={reference?routes.flight.indexOf(reference):""} onChange={e=>e.target.value===""?set({...f,departure:"",destination:"",offer:null}):selectMode(mode,+e.target.value)}>
                <option value="">Enter your own route</option>
                {routes.flight.map((r,index)=><option key={r.to} value={index}>{r.to} · {rupees(r.price)} one way</option>)}
              </select></label>}
            {reference&&<div className="routeCard">
              <div><small>ONE WAY · PER PERSON</small><strong>{reference.from} → {reference.to}</strong></div>
              <b>{rupees(reference.price)}</b>
              <small>Reference checked 14 Dec 2026 · Prices vary by date and availability.</small>
              <a href={reference.url} target="_blank" rel="noreferrer">Check {reference.source} ↗</a>
              {reference.pack&&<div style={{gridColumn:"1/-1"}}><p>{reference.note}</p><Link className="quiet" to={"/packages/"+reference.pack}>See the return trip with hotel and transfers →</Link></div>}
            </div>}
          </div>}
          <div className="fields">
            {f.flight&&!surface&&field("departure","Flying from","text",{placeholder:"Chennai or MAA",list:"airports"})}
            {(!f.flight||!surface)&&field("destination","Destination","text",{placeholder:"City or country",list:f.flight?"airports":"cities"})}
            <datalist id="airports">{Object.entries(airports).map(([name,id])=><option key={name} value={name}>{id}</option>)}</datalist>
            <datalist id="cities">{data.destinations.map(d=><option key={d.id} value={d.name}/>)}</datalist>
            {field("start",f.flight?"Departure date":"Travel date","date",{min:today()})}
            {round&&field("end","Return date","date",{min:f.start||today()})}
            {field("adults","Adults","number",{min:1,max:12})}
            {field("children","Children","number",{min:0,max:12})}
            {!demo&&session.user&&field("name","Lead traveller")}
          </div>
          {f.visa&&<><h3>Visa assistance</h3><div className="fields">
            {field("purpose","Visa type",["Tourist","Business","Student","Transit"])}
            {field("support","Support needed",Object.keys(visas))}
          </div><p>Assistance only. Government fees are excluded. Please leave out passport details.</p></>}
          {f.flight&&!surface&&<><h3>Flights</h3><div className="fields">
            {field("route","Trip type",["Round trip","One way"])}
            {field("cabin","Cabin",Object.keys(classes))}
          </div>
          <FareSearch f={f} change={change} key={JSON.stringify([f.departure,f.destination,f.start,f.end,f.adults,f.children,f.cabin,f.route])}/>
          </>}
          {f.hotel&&<><h3>Hotel stay</h3><div className="fields">
            {field("arrival","Check-in","date",{min:f.start||today()})}
            {field("checkout","Check-out","date",{min:f.arrival?nextDay(f.arrival):today(),max:round?f.end:undefined})}
            {field("stay","Hotel category",Object.keys(stays))}
            {field("rooms","Rooms","number",{min:1,max:f.adults})}
          </div></>}
        </section>
        <aside className="panel side">
          <div className="passTop"><span className="eyebrow"><i/>Trip summary</span>
          {f.flight&&<div className={surface?"airRoute surface":"airRoute"}><span>{surface?f.departure:code(f.departure)||"•••"}</span><i/><ModeIcon size={21}/><i/><span>{surface?f.destination:code(f.destination)||"•••"}</span></div>}
          </div>
          <h2>{f.destination||"Your trip"}</h2>
          {reference?.pack&&<p>One-way ferry ticket only. Hotel and road transfers are separate.</p>}
          <div aria-live="polite">
            {!q.items.length&&<p>Select a service to start building your trip.</p>}{q.items.map(([label,detail,sum])=><div className="tripLine" key={label}>
              <div><strong>{label}</strong><br/><small>{detail}</small></div>{(demo||(f.offer&&label.startsWith("Flights")))&&<b>{rupees(sum)}</b>}
            </div>)}
            {demo&&<h3>{f.offer?"Estimated total":"Sample total"} · {rupees(q.total)}</h3>}
            {f.flight&&!f.offer&&<p>{reference?"Estimate based on a published one-way fare.":"Generic demo fare for this route."} {round?"Return estimated at twice the outbound price.":""} {!surface&&f.cabin!=="Economy"?"Cabin upgrade is simulated.":""}</p>}
            {q.error&&(f.hotel||f.visa||f.flight)&&<p>{q.error}</p>}
          </div>
          <p>{demo?"Demo only. No charges, reservations or visa submissions.":"The team will review your request and confirm availability and prices."}</p>
          {error&&<p role="alert">{error}</p>}
          {ready&&(!session.user?<Link className="pill lime" to="/login?next=%2Fcustom-booking%3Fresume%3D1"
            onClick={()=>sessionStorage.setItem(draft,JSON.stringify(f))}>Sign in to continue</Link>:
            <button className="pill lime" disabled={busy||!!q.error}>{busy?"Saving…":demo?"Confirm demo booking":"Request quote"}</button>)}
        </aside>
      </div>
    </form>}
  </Page>
}
