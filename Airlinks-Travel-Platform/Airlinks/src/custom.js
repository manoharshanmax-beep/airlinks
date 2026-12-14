import {findRoute} from "./routes.js";
export const classes = {"Economy":12000,"Premium economy":19000,"Business":34000};
export const stays = {"3-star":3200,"4-star":5500,"5-star":9200};
export const visas = {"Document review":900,"Application support":2400,"Appointment assistance":1400};
export const today = () => new Date(Date.now()+19800000).toISOString().slice(0,10);
export const nextDay = date => new Date(Date.parse(date)+86400000).toISOString().slice(0,10);
const dateOK = s => typeof s==="string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s && s>=today();
const number = (s,min,max) => /^\d+$/.test(String(s)) && +s>=min && +s<=max;
const city = s => typeof s==="string" && s.trim().length>=2 && s.length<=80;

export function quote(f) {
  const items=[];
  const problem = error => ({error,items:[],total:0});
  if(!f || !(f.visa || f.flight || f.hotel)) return problem("Choose at least one service.");
  if(!number(f.adults,1,12)||!number(f.children,0,12)) return problem("Check the traveller counts.");
  const count=+f.adults + +f.children;
  if(f.visa){
    if(!Object.hasOwn(visas,f.support)|| !["Tourist","Business","Student","Transit"].includes(f.purpose)) return problem("Choose your visa support.");
    items.push(["Visa · "+f.purpose, f.support+" × "+count, visas[f.support]*count]);
  }
  if(f.flight){
    const ground=f.mode==="train"||f.mode==="ferry";
    const ref=findRoute(f);
    if(ground && (!ref||f.route!=="One way"||f.offer))return problem("Choose an available one-way route.");
    if((!ground&&!Object.hasOwn(classes,f.cabin))||!["One way","Round trip"].includes(f.route)) return problem("Choose your flight preferences.");
    const legs=f.route==="Round trip"?2:1;
    const label=ground?(f.mode==="train"?"Train":"Ferry"):"Flights";
    const base=ref?.price??12000;
    const unit=ground?base:Math.round(base*classes[f.cabin]/12000);
    const detail=ground?"Reference":f.cabin;
    items.push([label+" · "+f.route, f.offer ? f.offer.label+" · quoted" : detail+" × "+count, f.offer?.price ?? unit*count*legs]);
  }
  if(f.hotel){
    if(!Object.hasOwn(stays,f.stay)||!number(f.rooms,1,f.adults)) return problem("Choose at least one room and no more rooms than adults.");
    if(!dateOK(f.arrival)||!dateOK(f.checkout)||f.checkout<=f.arrival) return problem("Choose check-in and a later check-out.");
    const nights=(Date.parse(f.checkout)-Date.parse(f.arrival))/86400000;
    if(nights>90) return problem("Choose a stay of up to 90 nights.");
    items.push(["Hotel · "+f.stay, f.rooms+" room(s) × "+nights+" night(s)",stays[f.stay]*f.rooms*nights]);
  }
  const result={items,total:items.reduce((sum,row)=>sum+row[2],0)};
  let error="";
  if(!city(f.destination)) error="Enter your destination.";
  else if(f.flight && (!city(f.departure)||f.departure.trim().toLowerCase()===f.destination.trim().toLowerCase())) error="Enter a different departure city.";
  else if(!dateOK(f.start)) error="Choose a travel date.";
  else if(f.flight && f.route==="Round trip" && (!dateOK(f.end)||f.end<f.start)) error="Check the return date.";
  else if(f.hotel && f.arrival<f.start) error="Check-in cannot be before travel starts.";
  else if(f.hotel && f.flight && f.route==="Round trip" && f.checkout>f.end) error="Check-out must be on or before the return flight.";
  return {...result,error};
}
