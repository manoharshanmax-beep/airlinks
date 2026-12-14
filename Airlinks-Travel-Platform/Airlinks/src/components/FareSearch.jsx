import React,{useState} from "react";
import {ArrowUpRight, LoaderCircle, Search} from "lucide-react";
import {api,useApp} from "../state";
import {quote} from "../custom";
import {code} from "../airports";
import {rupees} from "../demo";
export default function FareSearch({f,change}){
  const {session}=useApp();
  const [busy,setBusy]=useState(false),[result,set]=useState(null);
  const {departure,destination,adults,children,start,end,cabin,route}=f;
  const query={departure,destination,adults,children,start,end,cabin,route};
  const error=quote({...query,flight:true}).error;
  const codes=code(departure)&&code(destination)&&code(departure)!==code(destination);
  const url="https://www.google.com/travel/flights?curr=INR&hl=en&gl=IN&q="+encodeURIComponent(
    "Flights from "+departure+" to "+destination+" on "+start+(route==="Round trip"?" returning "+end:" one way")+" "+cabin+" "+adults+" adults "+children+" children");
  async function check(){
    setBusy(true);set(null);
    try{set(await api("fares","POST",query))}catch(e){set({error:e.message})}finally{setBusy(false)}
  }
  return <div className="fareSearch">
    <strong>Compare flight prices</strong>
    {error?<p>{error}</p>:<>
      <div className="fareButtons">
        {session.fareSearch&&codes&&result?.available!==false&&<button className="pill primary" type="button" onClick={check} disabled={busy}>
          {busy?<LoaderCircle className="spin" size={16}/>:<Search size={16}/>}{busy?"Checking fares…":"Check fares"}
        </button>}
        <a className={session.fareSearch?"":"pill primary"} href={url} target="_blank" rel="noreferrer">{session.fareSearch?"Google Flights":"Check Google Flights"} <ArrowUpRight size={16}/></a>
      </div>
      <div role="status">
        {session.fareSearch&&!codes&&<p>Use distinct three-letter airport codes for an in-app search.</p>}
        {result?.error&&<p>{result.error}</p>}
        {(!session.fareSearch||result?.available===false)&&<p>Check current prices on Google Flights. Verify dates, cabin and passengers there.</p>}
        {result?.offers?.length===0&&<p>No fares found for these dates.</p>}
        {result?.offers?.map(o=><button type="button" className="tripLine" aria-pressed={f.offer?.signature===o.signature}
          key={o.signature} onClick={()=>change("offer",f.offer?.signature===o.signature?null:o)}>
          <span>{o.label}</span><b>{rupees(o.price)}</b></button>)}
        {result?.offers?.length>0&&<p>Select a fare for all travellers. Checked at {new Date(result.offers[0].ts).toLocaleTimeString()}. Refresh after five minutes. Prices may change.</p>}
        {f.offer&&<button className="quiet" type="button" onClick={()=>change("offer",null)}>Clear selected fare</button>}
      </div>
    </>}
  </div>
}
