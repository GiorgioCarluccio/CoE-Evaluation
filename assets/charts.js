// Statistics shared by the homepage (rotating panel) and stats.html (full page).
import { PEOPLE, STATUSES, AREAS, firstName, personName, escapeHtml, count, nAct } from "./shared.js";

const sum=list=>list.reduce((a,b)=>a+b,0);
const byStatus=list=>STATUSES.map(s=>({id:s.id,label:s.label,n:list.filter(a=>a.status===s.id).length})).filter(s=>s.n);
const assignments=list=>sum(list.map(a=>a.people.length));

// --- Drawing ----------------------------------------------------------------
// rows: [{label, n, tip, parts}]. With parts, each bar is split by status.
function bars(rows){
  const max=Math.max(1,...rows.map(r=>r.n));
  return '<div class="bars">'+rows.map(r=>'<div class="bar-row"><span class="bar-label">'+escapeHtml(r.label)+'</span><span class="bar-track"><span class="bar" style="width:'+r.n/max*100+'%">'+
    (r.parts||[{n:r.n}]).filter(p=>p.n).map(p=>'<i style="flex:'+p.n+'"'+(p.id?' data-status="'+p.id+'"':"")+' data-tip="'+escapeHtml(r.label+": "+(p.label?p.label+", ":"")+(r.tip||nAct(p.n)))+'"></i>').join("")+"</span><b>"+r.n+"</b></span></div>").join("")+"</div>";
}
function columns(rows){
  const max=Math.max(1,...rows.map(r=>r.n));
  return '<div class="columns">'+rows.map(r=>'<div class="column" data-tip="'+escapeHtml((r.long||r.label)+": "+nAct(r.n))+'"><span class="column-plot"><b>'+r.n+'</b><i style="height:'+r.n/max*100+'%"></i></span><span class="column-label">'+escapeHtml(r.label)+"</span></div>").join("")+"</div>";
}
// Numbers are printed in the cells, so the chart is its own table.
function heat(caption,rows,cols,value,tip,max=Math.max(1,...rows.flatMap(r=>cols.map(c=>value(r,c)||0)))){
  return '<div class="heat-scroll" tabindex="0" role="region" aria-label="'+escapeHtml(caption)+'"><table class="heat"><caption class="sr-only">'+escapeHtml(caption)+'</caption><thead><tr><td></td>'+cols.map(c=>'<th scope="col"><span>'+escapeHtml(c.label)+"</span></th>").join("")+"</tr></thead><tbody>"+
    rows.map(r=>'<tr><th scope="row">'+escapeHtml(r.label)+"</th>"+cols.map(c=>{
      const n=value(r,c);if(n===null)return '<td class="self"></td>';if(!n)return "<td></td>";
      const mix=Math.round(12+n/max*88);return '<td class="value'+(mix>=60?" high":mix>=50?" mid":"")+'" style="--mix:'+mix+'%" data-tip="'+escapeHtml(tip(r,c,n))+'">'+n+"</td>";
    }).join("")+"</tr>").join("")+"</tbody></table></div>";
}
const table=(head,rows)=>'<details class="data-table"><summary>Vedi i numeri</summary><div class="table-scroll"><table><thead><tr>'+head.map(h=>'<th scope="col">'+escapeHtml(h)+"</th>").join("")+"</tr></thead><tbody>"+rows.map(r=>"<tr>"+r.map((c,i)=>i?"<td>"+escapeHtml(c)+"</td>":'<th scope="row">'+escapeHtml(c)+"</th>").join("")+"</tr>").join("")+"</tbody></table></div></details>";
const legend=()=>'<div class="legend">'+STATUSES.map(s=>'<span data-status="'+s.id+'"><i class="swatch"></i>'+s.label+"</span>").join("")+"</div>";
const statusHead=STATUSES.map(s=>s.label),statusCells=list=>STATUSES.map(s=>list.filter(a=>a.status===s.id).length);

// --- Data -------------------------------------------------------------------
const personRows=active=>PEOPLE.map(p=>({p,label:firstName(p),list:active.filter(a=>a.people.includes(p))}));
const areaRows=active=>AREAS.map(s=>({id:s.id,label:s.name,list:active.filter(a=>a.area===s.id)}));
const split=r=>({label:r.label,n:r.list.length,parts:byStatus(r.list)});
const statusRows=active=>STATUSES.map(s=>({label:s.label,n:active.filter(a=>a.status===s.id).length,id:s.id}));
function teamRows(active){
  const sizes=active.map(a=>a.people.length),max=Math.max(0,...sizes);
  return Array.from({length:max+1},(_,n)=>({label:String(n),long:count(n,"persona","persone"),n:sizes.filter(s=>s===n).length}));
}
const shared=(active,p,q)=>active.filter(a=>a.people.includes(p)&&a.people.includes(q)).length;
function pairRows(active){
  return PEOPLE.flatMap((p,i)=>PEOPLE.slice(i+1).map(q=>({label:firstName(p)+" e "+firstName(q),n:shared(active,p,q)}))).filter(r=>r.n).sort((a,b)=>b.n-a.n||a.label.localeCompare(b.label,"it"));
}
// The last 12 months at most, months without archived activities included.
function monthRows(archived){
  const dates=archived.filter(a=>a.archivedAt).map(a=>new Date(a.archivedAt)),now=new Date(),index=d=>d.getFullYear()*12+d.getMonth();
  if(!dates.length)return [];
  const last=index(now),first=Math.max(last-11,Math.min(...dates.map(index)));
  return Array.from({length:Math.max(1,last-first+1)},(_,i)=>{
    const m=first+i,d=new Date(Math.floor(m/12),m%12,1);
    return {label:d.toLocaleDateString("it-IT",{month:"short"}),long:d.toLocaleDateString("it-IT",{month:"long",year:"numeric"}),n:dates.filter(x=>index(x)===m).length};
  });
}
const areaCols=()=>AREAS.map(s=>({id:s.id,label:s.name})),personCols=()=>PEOPLE.map(p=>({id:p,label:firstName(p)}));
const inArea=(active,s,p)=>active.filter(a=>a.area===s&&a.people.includes(p)).length;
const personArea=active=>heat("Attività per persona e mercato",areaCols(),personCols(),(s,p)=>inArea(active,s.id,p.id),(s,p,n)=>personName(p.id)+", "+s.label+": "+nAct(n));
// Share of each person's activities, as a whole number out of 100.
function personShare(active){
  const total=Object.fromEntries(PEOPLE.map(p=>[p,active.filter(a=>a.people.includes(p)).length]));
  return heat("Percentuale delle attività di ogni persona per mercato",areaCols(),personCols(),(s,p)=>total[p.id]?Math.round(inArea(active,s.id,p.id)/total[p.id]*100):0,(s,p,n)=>personName(p.id)+", "+s.label+": "+n+"% ("+inArea(active,s.id,p.id)+" su "+total[p.id]+")",100);
}
const none='<p class="chart-empty">Nessun dato al momento</p>';

// --- Homepage panel: one simple chart per slide -------------------------------
export const SLIDES=[
  {id:"status",title:"Attività per stato",html:({active})=>bars(statusRows(active))},
  {id:"areas",title:"Attività per mercato",html:({active})=>bars(areaRows(active).map(r=>({label:r.label,n:r.list.length})))},
  {id:"person-area",title:"Persone e mercati",html:({active})=>personArea(active).replace(' tabindex="0"',"")},
  {id:"teams",title:"Attività per numero di persone assegnate",html:({active})=>active.length?columns(teamRows(active)):none},
  {id:"pairs",title:"Chi lavora più spesso insieme",html:({active})=>{const rows=pairRows(active).slice(0,6);return rows.length?bars(rows):none;}},
  {id:"months",title:"Attività archiviate per mese",html:({archived})=>{const rows=monthRows(archived);return rows.length?columns(rows):none;}}
];

// --- Full page ----------------------------------------------------------------
const one=(n,d)=>d?(n/d).toLocaleString("it-IT",{maximumFractionDigits:1}):"0";
export function figures({active,archived}){
  const busy=PEOPLE.filter(p=>active.some(a=>a.people.includes(p))).length,total=assignments(active);
  return [["Attività attive",active.length],["Persone al lavoro",busy+" su "+PEOPLE.length],["Assegnazioni",total],["Attività per persona al lavoro",one(total,busy)],["Persone per attività",one(total,active.length)],["Attività senza persone",active.filter(a=>!a.people.length).length],["Attività archiviate",archived.length]]
    .map(([label,value])=>"<div><dt>"+label+"</dt><dd>"+value+"</dd></div>").join("");
}
export const CHARTS=[
  {id:"people",title:"Attività per persona",note:"Ogni barra è divisa per stato dell'attività.",html:({active})=>{const rows=personRows(active);return legend()+bars(rows.map(split))+table(["Persona","Totale",...statusHead],rows.map(r=>[personName(r.p),r.list.length,...statusCells(r.list)]));}},
  {id:"areas",title:"Attività per mercato",note:"Ogni barra è divisa per stato dell'attività.",html:({active})=>{const rows=areaRows(active);return legend()+bars(rows.map(split))+table(["Mercato","Totale",...statusHead,"Assegnazioni"],rows.map(r=>[r.label,r.list.length,...statusCells(r.list),assignments(r.list)]));}},
  {id:"status",title:"Attività per stato",note:"Dalla fase iniziale al completamento.",html:({active})=>{const rows=statusRows(active);return bars(rows.map(r=>({...r,parts:[{id:r.id,n:r.n}]})))+table(["Stato","Attività"],rows.map(r=>[r.label,r.n]));}},
  {id:"teams",title:"Quante persone per attività",note:"Numero di attività per dimensione del gruppo di lavoro.",html:({active})=>{const rows=teamRows(active);return active.length?columns(rows)+'<p class="axis-name">Persone assegnate</p>'+table(["Persone assegnate","Attività"],rows.map(r=>[r.label,r.n])):none;}},
  {id:"months",title:"Attività archiviate per mese",note:"Conta la data di archiviazione, che può essere successiva alla fine del lavoro.",html:({archived})=>{const rows=monthRows(archived);return rows.length?columns(rows)+table(["Mese","Attività archiviate"],rows.map(r=>[r.long,r.n])):none;}},
  {id:"person-area",title:"Persone e mercati",note:"Numero di attività di ogni persona in ciascun mercato.",wide:true,html:({active})=>personArea(active)},
  {id:"person-share",title:"Come si divide il lavoro di ogni persona",note:"Percentuale delle attività di ogni persona in ciascun mercato. Ogni colonna somma a 100, salvo arrotondamenti.",wide:true,html:({active})=>personShare(active)},
  {id:"pairs",title:"Chi lavora con chi",note:"Numero di attività in comune per ogni coppia di persone.",wide:true,html:({active})=>{const list=personCols();return heat("Attività in comune fra le persone",list,list,(a,b)=>a.id===b.id?null:shared(active,a.id,b.id),(a,b,n)=>personName(a.id)+" e "+personName(b.id)+": "+nAct(n)+" in comune");}}
];
