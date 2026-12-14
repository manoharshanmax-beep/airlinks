import {code} from "./airports.js";
const air=[
 ["Dubai","DXB",12271,"dxb/chennai-to-dubai"],
 ["Bali","DPS",10615,"dps/chennai-to-bali-denpasar"],
 ["Maldives","MLE",8664,"mv/chennai-to-maldives"],
 ["Tokyo","TYO",19125,"tyoa/chennai-to-tokyo"],
 ["Paris","PAR",23046,"32069779/chennai-to-roissy-en-france"],
 ["Bangkok","BKK",10398,"th/chennai-to-thailand"],
 ["Rome","ROM",26024,"rome/chennai-to-rome"],
 ["Reykjavik","KEF",31604,"reyk/chennai-to-reykjavik"],
 ["New York","NYC",43997,"nyca/chennai-to-new-york"],
 ["Orlando","MCO",40997,"orlb/chennai-to-orlando"],
 ["Singapore","SIN",7831,"sins/chennai-to-singapore"]
].map(([to,airport,price,url])=>({from:"Chennai",to,airport,price,source:"Skyscanner",url:"https://www.skyscanner.co.in/routes/maa/"+url+".html"}));
const route=(from,to,price,path)=>({from,to,price,source:"12Go",url:"https://12go.asia/en/"+path});
export const routes={
 flight:air,
 train:[route("Chennai","Bengaluru",473,"train/chennai/bangalore"),route("Chennai","Madurai",618,"train/chennai/madurai")],
 ferry:[
 {from:"Nagapattinam, Tamil Nadu",to:"Kankesanthurai, Sri Lanka",price:5500,source:"fare report",url:"https://newsonair.gov.in/nagapattinam-kankesanthurai-ferry-reduces-fares-increases-luggage-allowance/",pack:"jaffna-sea",note:"Kankesanthurai is the arrival port. Continue to Jaffna by road. Check international travel requirements and sailing dates before booking."},
 {from:"Mumbai · Ferry Wharf",to:"Mandwa, Maharashtra",price:400,source:"M2M Ferries",url:"https://www.m2mferries.com/",pack:"alibaug-sea",note:"Passenger fare only. Continue from Mandwa to Alibaug by road. Vehicles cost extra."},
 route("Port Blair","Havelock Island",1611,"ferry/port-blair/havelock-island"),route("Havelock Island","Neil Island",1266,"ferry/havelock-island/neil-island")]
};
export const findRoute=f=>f.mode==="train"||f.mode==="ferry"
  ?routes[f.mode].find(r=>r.from===f.departure&&r.to===f.destination)
  :code(f.departure)==="MAA"?air.find(r=>r.airport===code(f.destination)):undefined;
export const packageFlight=id=>air.find(r=>r.to.toLowerCase().replaceAll(" ","-")===id);
