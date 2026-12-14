// Proposed routings and stays for the public demo, independent of supplier inventory.
const air="Chennai International Airport (MAA)";
const tn="Nagapattinam Port, Tamil Nadu";
const mh="Ferry Wharf, Mumbai";
const plans={
 "jaffna-sea":[tn,[
  ["Ferry to Kankesanthurai, Sri Lanka, then private car to Jaffna","Jetwing Jaffna",2,"Jaffna Fort and the public library by car"]
 ],"Car to Kankesanthurai and ferry to Nagapattinam"],
 "alibaug-sea":[mh,[
  ["M2M ferry to Mandwa, then car to Alibaug","Outpost Alibaug",1,"Alibaug Beach by car"]
 ],"Car to Mandwa and ferry to Mumbai Ferry Wharf"],
 "maldives-honeymoon-bliss":[air,[
  ["Flight to Malé (MLE), then resort speedboat to Meeru","Meeru Maldives Resort Island",5,"Sandbank picnic, snorkelling and sunset cruise by boat"]
 ],"Speedboat to Malé and flight to Chennai"],
 "bali-discovery":[air,[
  ["Flight to Denpasar (DPS) and car to Kuta","Bali Dynasty Resort",2,"Tanah Lot by car"],
  ["Private car from Kuta to Ubud","Alaya Resort Ubud",3,"Monkey Forest, rice terraces and Mount Batur by car and on foot"],
  ["Car back to Kuta","Bali Dynasty Resort",1,"Beach day on foot"]
 ],"Car to Denpasar airport and flight to Chennai"],
 "european-capitals":[air,[
  ["Flight to Paris and transfer by car","ibis Paris Tour Eiffel Cambronne",4,"Seine and museums by metro and on foot"],
  ["Train from Paris to Amsterdam","ibis Amsterdam Centre",4,"Canal district by tram and on foot"],
  ["Train from Amsterdam to Berlin","ibis Styles Berlin Mitte",3,"Berlin landmarks by metro and on foot"]
 ],"Airport transfer in Berlin and flight to Chennai"],
 "dubai-luxury-weekend":[air,[
  ["Flight to Dubai (DXB) and car to Dubai Marina","Grosvenor House, Dubai Marina",3,"Downtown by car and desert safari by 4×4"]
 ],"Car to Dubai airport and flight to Chennai"],
 "paris-stay":[air,[
  ["Flight to Paris and car to the Eiffel Tower district","Novotel Paris Centre Tour Eiffel",5,"Metro to central Paris and a Seine river cruise"]
 ],"Airport transfer by car and flight to Chennai"],
 "bali-beach":[air,[
  ["Flight to Denpasar and car to Seminyak","The Samaya Seminyak",7,"Guided Ubud day trip by car"]
 ],"Car to Denpasar airport and flight to Chennai"],
 "tokyo-stay":[air,[
  ["Flight to Tokyo and rail transfer to Tokyo Station","Hotel Ryumeikan Tokyo",6,"Rail and metro in Tokyo, coach excursion to Mount Fuji"]
 ],"Airport train and flight to Chennai"],
 "reykjavik-ring-road":[air,[
  ["Flight to Keflavík and coach to Reykjavík","Fosshotel Reykjavík",1,"City walk"],
  ["South Coast coach to Vík","Hotel Kría",1,"Glacier excursion by coach and on foot"],
  ["Coach from Vík to Höfn","Hótel Höfn",1,"Glacier lagoon stop"],
  ["Coach to Egilsstaðir","Hótel Hérað",1,"East Fjords sightseeing"],
  ["Coach to Lake Mývatn","Fosshotel Mývatn",1,"Lakeside walk"],
  ["Coach to Akureyri","Hotel Kea",1,"Town centre walk"],
  ["Coach back to Reykjavík","Fosshotel Reykjavík",2,"Blue Lagoon transfer by coach"]
 ],"Coach to Keflavík and flight to Chennai"],
 "dubai-resort":[air,[
  ["Flight to Dubai and car to Palm Jumeirah","Atlantis, The Palm",5,"Burj Khalifa by car and desert safari by 4×4"]
 ],"Car to Dubai airport and flight to Chennai"],
 "bangkok-phuket":[air,[
  ["Flight to Bangkok and car to Siam Square","Novotel Bangkok on Siam Square",4,"Temple tour by car and on foot"],
  ["Domestic flight to Phuket, then car to Patong","Novotel Phuket Resort",6,"Phi Phi Islands excursion by boat"]
 ],"Car to Phuket airport and flight to Chennai"],
 "florida-stem":[air,[
  ["Flight to Orlando and group coach to International Drive","Rosen Inn at Pointe Orlando",7,"Coach to Kennedy Space Center, UCF, Universal Orlando and Cocoa Beach"]
 ],"Coach to Orlando airport and flight to Chennai"]
};
export function journey(id,start){
 const plan=plans[id];
 if(!Object.hasOwn(plans,id)||!plan)return null;
 const [origin,stops,back]=plan;
 const dated=/^\d{4}-\d{2}-\d{2}$/.test(start)&&Number.isFinite(Date.parse(start));
 const date=n=>dated?new Date(Date.parse(start)+n*86400000).toISOString().slice(0,10):"";
 let nights=0;
 const legs=stops.map(([route,hotel,count,visit])=>{
   const day=nights+1,checkin=date(nights);
   nights+=count;
   return {day,checkin,checkout:date(nights),route,hotel,count,visit};
 });
 return {origin,legs,back,nights,end:date(nights)};
}
export function journeyText(j){
 return j?["Proposed itinerary · subject to availability","Start at "+j.origin,...j.legs.flatMap(l=>["Day "+l.day+" · "+l.route,l.hotel+" · "+l.count+" night(s)",l.visit]),"Day "+(j.nights+1)+" · "+j.back]:[];
}
