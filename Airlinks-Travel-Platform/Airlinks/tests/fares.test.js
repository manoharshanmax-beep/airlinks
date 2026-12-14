import test from "node:test";
import assert from "node:assert/strict";
import {fares,validOffer} from "../server/fares.js";
import {quote} from "../src/custom.js";
test("fare integration sends INR parameters, verifies price and binds it to route",async t=>{
 const flight={flight:true,departure:"Chennai",destination:"Dubai",cabin:"Economy",route:"Round trip",start:"2099-06-01",end:"2099-06-04",adults:2,children:1};
 const request=()=>new Request("https://example.org/api/fares",{method:"POST",headers:{origin:"https://example.org"},body:JSON.stringify(flight)});
 assert.equal((await (await fares(request(),"")).json()).available,false);
 t.mock.method(globalThis,"fetch",async url=>{
   const params=new URL(url).searchParams;
   for(const [k,v] of Object.entries({currency:"INR",departure_id:"MAA",arrival_id:"DXB",adults:"2",children:"1",return_date:flight.end}))assert.equal(params.get(k),v);
   return Response.json({best_flights:[{price:52900,flights:[{airline:"Test",flight_number:"AL1",departure_airport:{time:"10:00"},arrival_airport:{time:"12:00"}}]}]});
 });
 const results=await (await fares(request(),"test")).json();
 const offer=results.offers[0];
 assert.equal(await validOffer({...flight,offer},"test"),true);
 assert.equal(quote({...flight,offer}).total,52900);
 assert.equal(await validOffer({...flight,offer,destination:"Bali"},"test"),false);
 assert.equal(await validOffer({...flight,offer:{...offer,price:1}},"test"),false);
});
