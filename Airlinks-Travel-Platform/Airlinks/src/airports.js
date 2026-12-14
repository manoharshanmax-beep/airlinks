export const airports = {
  Chennai:"MAA",Madurai:"IXM",Coimbatore:"CJB",Thoothukudi:"TCR",Trichy:"TRZ",Delhi:"DEL","New Delhi":"DEL",
  Mumbai:"BOM",Hyderabad:"HYD",Kochi:"COK",Bengaluru:"BLR",Bangalore:"BLR",Kolkata:"CCU",Jaipur:"JAI",
  Goa:"GOI",Ahmedabad:"AMD",Pune:"PNQ",Trivandrum:"TRV",Bali:"DPS",Dubai:"DXB",Maldives:"MLE",Male:"MLE",
  Bangkok:"BKK",Phuket:"HKT",Tokyo:"TYO",Paris:"PAR",Orlando:"MCO",Reykjavik:"KEF",Rome:"ROM",
  "New York":"NYC",London:"LON",Singapore:"SIN",Colombo:"CMB","Kuala Lumpur":"KUL",Sydney:"SYD",Doha:"DOH"
};
export function code(value=""){
  const name=String(value).normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toUpperCase();
  return /^[A-Z]{3}$/.test(name)?name:Object.entries(airports).find(([city])=>city.toUpperCase()===name)?.[1];
}
export function flightParams(f){
  return {departure_id:code(f.departure),arrival_id:code(f.destination),outbound_date:f.start,
    ...(f.route==="Round trip"?{return_date:f.end,type:"1"}:{type:"2"}),
    adults:String(f.adults),children:String(f.children),travel_class:{"Economy":1,"Premium economy":2,"Business":3}[f.cabin]};
}
