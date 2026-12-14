import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/index.js";
test("sandbox login, fare and isolation", async t=>{
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) return t.skip();
  const call=(path,body,cookie="")=>handler(new Request("https://example.test/api?route="+path,{
    method:body?"POST":"GET",headers:{cookie,origin:"https://example.test"},body:JSON.stringify(body)
  }));
  const email="demo@airlinks.example";
  const trip={key:"example",name:"Test",email,kind:"Booking",destination:"Bali",packageId:"bali-discovery",adults:1,children:1,start:"2099-01-01",total:1};
  assert.equal((await call("requests",trip)).status,401);
  const login=await call("auth/login",{email,password:"Travel1234"});
  const cookie=login.headers.get("set-cookie");
  assert.equal((await (await call("session",undefined,cookie)).json()).user.email,email);
  const result=await (await call("requests",trip,cookie)).json();
  assert.equal(result.total,94350);
  assert.equal(result.status,"Confirmed");
  assert.equal((await call("admin/requests",undefined,cookie)).status,403);
});

test("custom travel quotes, date rules and service combinations", async t=>{
  if(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)return t.skip();
  const email="demo@airlinks.example";
  const post=(route,body,cookie="")=>handler(new Request("https://example.test/api?route="+route,{
    method:"POST",headers:{cookie,origin:"https://example.test"},body:JSON.stringify(body)
  }));
  const cookie=(await post("auth/login",{email,password:"Travel1234"})).headers.get("set-cookie");
  const request={kind:"Custom booking",name:"Demo",email,key:"custom",destination:"Dubai",departure:"Chennai",
    start:"2099-01-01",end:"2099-01-05",adults:1,children:0,total:1};
  const options={purpose:"Tourist",support:"Application support",cabin:"Economy",route:"Round trip",
    rooms:1,stay:"3-star",arrival:request.start,checkout:request.end};
  for(let mask=0;mask<8;mask++){
    const res=await post("requests",{...request,options:{...options,visa:!!(mask&1),flight:!!(mask&2),hotel:!!(mask&4)}},cookie);
    if(!mask){assert.equal(res.status,400);continue;}
    const r=await res.json();
    assert.equal(r.status,"Confirmed");
    assert.equal(r.total,(mask&1?2400:0)+(mask&2?24542:0)+(mask&4?12800:0));
  }
  const bad=await post("requests",{...request,options:{...options,hotel:true,checkout:request.start}},cookie);
  assert.equal(bad.status,400);
});

test("published examples cover destinations and keep transport modes separate", async()=>{
  const {quote}=await import("../src/custom.js");
  const {routes,packageFlight}=await import("../src/routes.js");
  const {default:catalog}=await import("../src/data/catalog.json",{with:{type:"json"}});
  for(const d of catalog.destinations)assert.ok(packageFlight(d.id),d.name);
  for(const [mode,list] of Object.entries(routes))for(const r of list){
    const f={mode,flight:true,route:"One way",cabin:"Economy",start:"2099-01-01",departure:r.from,destination:r.to,adults:2,children:0};
    const q=quote(f);
    assert.equal(q.error,"");
    assert.equal(q.total,r.price*2);
    if(mode!=="flight")assert.ok(quote({...f,destination:"Invalid"}).error);
  }
});

test("every package has stay dates, accommodation and a return leg",async()=>{
 const {journey}=await import("../src/journeys.js");
 const {default:catalog}=await import("../src/data/catalog.json",{with:{type:"json"}});
 for(const p of catalog.packages){
   const j=journey(p.id,"2028-02-28");
   assert.ok(j.origin && j.back && j.legs.length,p.id);
   assert.equal(j.nights,p.nights,p.id);
   assert.equal(j.legs.at(-1).checkout,j.end);
   for(const l of j.legs)assert.ok(l.hotel && l.route && l.checkin<l.checkout);
 }
 assert.equal(journey("jaffna-sea","2028-02-28").end,"2028-03-01");
});
