import React from "react";
import { CircleCheck, Printer } from "lucide-react";
import { rupees } from "../demo";
export default function Ticket({trip}) {
  return <article className="ticket panel" role="status">
    <span className="eyebrow"><CircleCheck size={20}/> Airlinks · Demo itinerary</span>
    <h2>Booking confirmed</h2>
    <h3>{trip.title}</h3>
    <dl className="summary">
      {[["Booking ID",trip.id],["From",trip.departure],["Departure",trip.start],["Hotel dates",trip.hotel],["Return",trip.end],["Travellers",trip.adults+" adult(s) · "+(trip.children||0)+" child(ren)"],...(trip.items||[]).map(([label,detail,sum])=>[label,detail+" · "+rupees(sum)]),["Sample total",rupees(trip.total)]].map(([label,value])=>value && <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
    <p>Demo only. No payment was taken, travel reserved or visa application submitted.</p>
    <button className="pill lime" onClick={e=>{
      const el=e.currentTarget.closest(".ticket");
      el.classList.add("printing");window.print();el.classList.remove("printing");
    }}><Printer size={16}/> Print or save PDF</button>
    <style>{`
      .ticket{max-width:660px;margin:24px auto; border-top:7px solid var(--lime)}
      .ticket .summary{border-top:1px dashed var(--muted)}
      @media print{body:has(.printing) *{visibility:hidden}
      body .printing,body .printing *{visibility:visible!important}
      .printing{position:absolute;inset:0 auto auto 0;width:100%;background:white;color:black}
      .printing button{display:none}}
    `}</style>
  </article>
}
