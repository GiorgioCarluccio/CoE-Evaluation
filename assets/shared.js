// Data definitions shared by index.html and stats.html.
export const firebaseConfig={apiKey:"AIzaSyBsD8LGRqdQcAVVbEX4qew5G04PSXTsPEs",authDomain:"coe-evaluation.firebaseapp.com",databaseURL:"https://coe-evaluation-default-rtdb.europe-west1.firebasedatabase.app",projectId:"coe-evaluation",storageBucket:"coe-evaluation.firebasestorage.app",messagingSenderId:"900172925768",appId:"1:900172925768:web:82851174053615b148c17d"};
export const isConfigured=!JSON.stringify(firebaseConfig).includes("PASTE_");

// --- People, statuses, sectors -------------------------------------------
export const PEOPLE=["JP","TS","LM","AB","EC","DA","FM","FC","MB","RM","SF","RS","IN","CT","DF","PM"];
// NAMES also keeps people who left (IC), so archived activities still show them.
export const NAMES={JP:"John Paton",TS:"Thomas Steinkuhler",LM:"Leonardo Mancini",AB:"Alessia Balla",EC:"Emanuela Chessa",DA:"Davide Antonelli",FM:"Federico Meschini",FC:"Filippo Chiacchierini",MB:"Marco Benini",RM:"Raul De Maio",SF:"Sara Fiorini",RS:"Riccardo Scialla",IC:"Ivan Ciolli",IN:"Inespia Cafaro",CT:"Chiara Tozzi",DF:"Domenico Fuoco",PM:"Pierfrancesco Mercuri"};
export const STATUSES=[{id:"early-stage",label:"Fase iniziale"},{id:"iniziata",label:"Iniziata"},{id:"ongoing",label:"In corso"},{id:"near-complete",label:"Quasi completata"},{id:"done",label:"Completata"}];
export const STATUS_LABEL=Object.fromEntries(STATUSES.map(s=>[s.id,s.label]));
export const SECTORS=[{id:"pac-pal-centro-sud",name:"PAC, PAL Centro e Sud",partners:["Nardone","Arrigoni"]},{id:"pal-nord",name:"PAL Nord",partners:["Uboldi","De Sanctis"]},{id:"sport-finance-culture",name:"Sport, Finance, Culture",partners:["Ferrarese"]},{id:"enel-terna",name:"Enel & Terna",partners:["Santarelli"]},{id:"industry-utilities",name:"Industry & utilities",partners:["Minotti"]},{id:"european-union",name:"European Union",partners:["Valenza"]}];
export const INTERNAL="internal";
export const AREA_LABEL={...Object.fromEntries(SECTORS.map(s=>[s.id,s.name])),[INTERNAL]:"Attività interne"};
export const AREAS=[...SECTORS,{id:INTERNAL,name:AREA_LABEL[INTERNAL],partners:[]}];
export const STORE_KEY="oe-assign-state-v4"; // local-only copy

export const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SHORT_NAMES={PM:"Pier"}; // used instead of the first name
export const personName=p=>NAMES[p]||p,firstName=p=>SHORT_NAMES[p]||personName(p).split(" ")[0],count=(n,one,many)=>n+" "+(n===1?one:many),nAct=n=>n+" attività";

// Ignore incomplete records and unknown people, areas or statuses.
export function parseActivities(raw){
  const out={};
  Object.entries(raw||{}).forEach(([id,a])=>{
    if(!a||typeof a.name!=="string")return;
    out[id]={id,name:a.name,area:AREA_LABEL[a.area]?a.area:INTERNAL,status:STATUS_LABEL[a.status]?a.status:a.archived?"":"early-stage",order:Number(a.order)||0,archived:!!a.archived,archivedAt:Number(a.archivedAt)||0,people:(a.archived?Object.keys(NAMES):PEOPLE).filter(p=>a.people?.[p])};
  });
  return out;
}
