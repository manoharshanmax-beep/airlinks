import React from "react";
import {MapPin, BedDouble, Flag} from "lucide-react";
import "./journey.css";
const date=v=>v?new Date(v+"T00:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}):"";
export default function Journey({plan}){
 if(!plan)return null;
 return <section className="journey">
   <div className="journeyTop"><span>Proposed journey</span><span>{plan.nights+1} days · {plan.nights} {plan.nights===1?"night":"nights"}</span></div>
   <div className="stop"><MapPin size={17}/><small>Depart from</small><strong>{plan.origin}</strong></div>
   {plan.legs.map(l=><div className="stop" key={l.day}><BedDouble size={17}/>
     <small>Day {l.day}{l.checkin&&" · "+date(l.checkin)}</small>
     <strong>{l.route}</strong>
     <div className="stay"><b>{l.hotel}</b><span>{l.count} {l.count===1?"night":"nights"}{l.checkout&&" · Check out "+date(l.checkout)}</span></div>
     <span>{l.visit}</span>
   </div>)}
   <div className="stop"><Flag size={17}/><small>Day {plan.nights+1} · Return{plan.end&&" · "+date(plan.end)}</small><strong>{plan.back}</strong></div>
   <p>Sample plan. Hotels, connections and travel dates need operator confirmation. Overnight travel can shift arrival dates.</p>
 </section>
}
