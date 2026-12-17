import "@fontsource/inter/300.css";import "@fontsource/inter/400.css";import "@fontsource/inter/500.css";import "@fontsource/inter/600.css";import "@fontsource/inter/700.css";import "@fontsource/inter/400-italic.css";
import "./style.css";
import logoUrl from "./assets/logo.png?inline";
import services from "../content/services.json";
import def from "../content/defaults.json";
const LOGO=logoUrl;
let DOCLOGO=LOGO;try{const l=localStorage.getItem("gb_logo");if(l)DOCLOGO=l}catch(e){}
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nl=s=>esc(s).replace(/\n/g,"<br>");
const BASE=Object.fromEntries(services.categories.map(c=>[c.name,c.items]));
let OV={add:{},rm:{},rmc:[]};try{const x=JSON.parse(localStorage.getItem("gb_svx")||"null");if(x)OV=x}catch(e){}
const saveOV=()=>{try{localStorage.setItem("gb_svx",JSON.stringify(OV))}catch(e){}};
let SV={};
function buildSV(){SV={};const names=[...Object.keys(BASE).filter(c=>!OV.rmc.includes(c)),...Object.keys(OV.add).filter(c=>!(c in BASE))];
 for(const c of names){const base=(BASE[c]||[]).filter(x=>!(OV.rm[c]||[]).includes(x));SV[c]=[...base,...(OV.add[c]||[]).filter(x=>!base.includes(x))]}}
buildSV();
const SYM={NGN:"N",USD:"$",EUR:"€",GBP:"£"};
const DEF={...def};try{Object.assign(DEF,JSON.parse(localStorage.getItem("gb_def")||"{}"))}catch(e){}
const saveDEF=()=>{try{localStorage.setItem("gb_def",JSON.stringify(DEF))}catch(e){}};
let INV=80;try{INV=parseInt(localStorage.getItem("gb_inv"))||80}catch(e){}
const saveINV=()=>{try{localStorage.setItem("gb_inv",String(INV))}catch(e){}};
const invNo=()=>"INV"+String(INV).padStart(4,"0");
function dl(){let d=$("svl");if(!d){d=document.createElement("datalist");d.id="svl";document.body.appendChild(d)}d.innerHTML=Object.values(SV).flat().map(x=>`<option value="${esc(x)}">`).join("")}
// Built-in accounts: always present on any browser or address. Anything edited in Settings and
// saved in this browser takes priority for that currency; an empty currency falls back to these.
const BANK_DEFAULT={
 NGN:{name:"GB STUDIOS LTD.",acct:"0080523838",bank:"STANBIC IBTC",iban:"",swift:""},
 USD:{name:"Balogun Gabriel Bolarin",acct:"210820099188",bank:"Lead",iban:"",swift:""},
 EUR:{name:"Balogun Gabriel Bolarin",acct:"36025776",bank:"Clear Junction Limited",iban:"GB50CLJU04130736025776",swift:"CLJUGB21XXX"},
 GBP:{name:"Balogun Gabriel Bolarin",acct:"36025776",bank:"Clear Junction Limited",iban:"",swift:""}};
let BANK={};{let b={};try{b=JSON.parse(localStorage.getItem("gb_bank")||"null")||{}}catch(e){}
 for(const c of Object.keys(BANK_DEFAULT))BANK[c]=b[c]&&b[c].acct?b[c]:{...BANK_DEFAULT[c]}}
// Saved clients (name, phone, location, other details), kept in this browser and in backups.
let CLI=[];try{CLI=JSON.parse(localStorage.getItem("gb_clients")||"[]")}catch(e){}
const saveCLI=()=>{try{localStorage.setItem("gb_clients",JSON.stringify(CLI))}catch(e){}};
const MON=["JAN.","FEB.","MAR.","APR.","MAY","JUNE","JULY","AUG.","SEPT.","OCT.","NOV.","DEC."];
const dfmt=v=>{if(!v)return"";const[y,m,d]=v.split("-");return`${MON[m-1]} ${+d}, ${y}`};
const today=()=>new Date().toISOString().slice(0,10);
const mn=v=>Math.round((parseFloat(v)||0)*100);
const fm=(m,c)=>{const neg=m<0;m=Math.abs(m);const w=m%100===0;return(neg?"-":"")+(SYM[c]||c+" ")+(m/100).toLocaleString("en-US",{minimumFractionDigits:w?0:2,maximumFractionDigits:2})};
const ONES=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"],TENS=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"],SCALE=["","thousand","million","billion","trillion"];
const below1000=n=>{const p=[];if(n>=100){p.push(ONES[Math.floor(n/100)]+" hundred");n%=100;if(n)p.push("and")}if(n>=20){p.push(TENS[Math.floor(n/10)]+(n%10?"-"+ONES[n%10]:""))}else if(n>0||!p.length)p.push(ONES[n]);return p.join(" ")};
const intWords=n=>{if(n===0)return"zero";const g=[];let i=0;while(n>0){const x=n%1000;if(x)g.unshift(below1000(x)+(SCALE[i]?" "+SCALE[i]:""));n=Math.floor(n/1000);i++}return g.join(", ")};
const CURW={NGN:["naira","kobo"],USD:["dollars","cents"],EUR:["euros","cents"],GBP:["pounds","pence"]};
const cap=s=>s.replace(/(^|[\s-])([a-z]+)/g,(m,a,b)=>b==="and"?m:a+b[0].toUpperCase()+b.slice(1));
const ONE={dollars:"dollar",euros:"euro",pounds:"pound",cents:"cent",pence:"penny"};
function amountWords(m,c){m=Math.abs(m);const major=Math.floor(m/100),minor=m%100,[mj,mi]=CURW[c]||[c,""];const u=(n,w)=>n===1&&ONE[w]?ONE[w]:w;let t=intWords(major)+" "+u(major,mj);if(minor)t+=" and "+intWords(minor)+" "+u(minor,mi);return cap(t)+" Only"}
// Every currency the browser knows, with the common ones first.
const TOPCUR=["USD","EUR","GBP","NGN","CAD","AUD","GHS","KES","ZAR","AED"];
const ALLCUR=[...TOPCUR,...(Intl.supportedValuesOf?Intl.supportedValuesOf("currency"):[]).filter(c=>!TOPCUR.includes(c))];
// Live exchange rates (free, no key), cached per base currency for this visit.
const RATES={};
async function getRates(b){if(RATES[b])return RATES[b];const r=await fetch(`https://open.er-api.com/v6/latest/${b}`).then(x=>x.json());if(r.result!=="success")throw new Error("rates");return RATES[b]={r:r.rates,t:new Date(r.time_last_update_unix*1000).toISOString().slice(0,10)}}
// Converted amount, rounded to whole units once it is 100 or more.
const conv=(m,rate)=>{const x=m*rate;return x>=10000?Math.round(x/100)*100:Math.round(x)};
const CL2=[{k:"cn",l:"Client name",d:"Mrs Adaeze Okafor"},{k:"cd",l:"Client details (one per line)",t:"area",r:3,d:"Lumen Events Ltd.\nLagos, Nigeria\n+234 801 234 5678"}];
const CLAUSES=DEF.agreement_clauses;
const DEFIT={quotation:[{d:"Poster",q:1,p:""},{d:"Anticipation poster",q:1,p:""},{d:"Motion poster",q:1,p:""}]};
const CUR={k:"cur",l:"Currency (choose explicitly)",t:"sel",o:["NGN","USD","EUR","GBP"],d:"NGN"};
const CL=[{k:"cn",l:"Client name",d:""},{k:"cd",l:"Client details (one per line)",t:"area",r:3,d:""}];
// Optional conversion: a switch, then up to 2 other currencies with editable rates.
const EQF=(e1,e2,on)=>[{k:"conv",t:"chk",l:"Show amount in other currencies",d:on},{k:"eq1",t:"eq",i:1,d:e1},{k:"r1",t:"skip",d:""},{k:"eq2",t:"eq",i:2,d:e2},{k:"r2",t:"skip",d:""},{k:"rd",t:"skip",d:""}];
const CLINV=[{k:"_cli",t:"cli"},{k:"cn",l:"Client name",d:""},{k:"ph",l:"Phone number",d:""},{k:"loc",l:"Location",d:""},{k:"cd",l:"Other details (optional, one per line)",t:"area",r:2,d:""}];
const DOCS={
invoice:{n:"Invoice",items:1,f:[{k:"no",l:"Invoice number",d:"INV0080"},{k:"date",l:"Date",t:"date",d:today()},{k:"due",l:"Due date",d:"ON RECEIPT"},CUR,...CLINV,{k:"vat",l:"VAT %",t:"num",d:"0"},{k:"paid",l:"Amount paid",t:"num",d:"0"},{k:"pay",l:"Payment type",t:"sel",o:["PART PAYMENT","FULL PAYMENT","(none ticked)"],d:"(none ticked)"},...EQF("USD","",false)]},
receipt:{n:"Receipt",f:[{k:"no",l:"Receipt number",d:"REC0001"},{k:"date",l:"Payment date",t:"date",d:today()},{k:"inv",l:"Related invoice",d:"INV0080"},CUR,...CL2,{k:"desc",l:"Payment for (description)",t:"area",r:3,d:"Event poster package — 50% upfront payment"},{k:"paid",l:"Amount actually received",t:"num",d:"0"},{k:"tot",l:"Invoice total (optional — used for remaining balance)",t:"num",d:""},{k:"pay",l:"Payment type",t:"sel",o:["Auto","PART PAYMENT","FULL PAYMENT"],d:"Auto"},{k:"meth",l:"Payment method",d:"Bank transfer"},{k:"ref",l:"Transaction reference (optional)",d:""},{k:"acc",l:"Account credited (optional)",d:""}]},
proposal:{n:"Proposal",f:[{k:"title",l:"Title",d:"Creative Proposal"},{k:"sub",l:"Project (italic subtitle)",d:"Link Up Festival – Festival Branding"},{k:"cn",l:"Prepared for",d:"Link Up Festival"},{k:"date",l:"Date",t:"date",d:today()},{k:"ov",l:"Project overview (optional)",t:"area",r:4,d:"GB Studios will handle the full visual campaign for Link Up Festival, from the first announcement to the final thank-you post, so every update about the festival looks consistent across social media, print, screens and the stage."},{k:"list",l:"Deliverables — one per line; start a line with # for a group heading",t:"area",r:12,d:"# Identity & Announcement\nLink Up Festival identity design\nEvent announcement poster\nEvent announcement motion graphic\nSave the date\nTeaser posters\nCountdown design (poster or motion)\n# Artists & Lineup\nArtist confirmation poster\nArtist confirmation motion graphic\nLineup poster\nLineup motion reveal\nDay-by-day lineup\nDJ & host announcement\nSet times\n# Tickets\nTickets out now\nEarly bird tickets\nTicket tiers & prices\nTable packages\nPhysical ticket points of sale\nLast tickets / sold out\nPhysical ticket & wristband design\n# Venue & Information\nVenue reveal (name, address, directions)\nEvent map layout\nFAQ graphics\nGate rules & guidelines\n# Vendors & Partners\nVendor call (applications open)\nVendor confirmation template\nSponsor & partner announcement\nPartner logo strip\n# Event Day & After\nEvent day reminder (final reminder / it's today)\nStage LED background visuals\nArtist performance LED loop (one per artist)\nThank You poster"},{k:"cur",l:"Currency",t:"sel",o:ALLCUR,d:"EUR"},{k:"price",l:"Total price (you enter it)",t:"num",d:""},...EQF("USD","NGN",true),{k:"dep",l:"Upfront payment %",t:"num",d:"50"},{k:"time",l:"Project timeline",d:"Until the end of the festival"},{k:"ms",l:"Milestones (optional, one per line)",t:"area",r:3,d:""},{k:"terms",l:"Key terms (one per line)",t:"area",r:6,d:DEF.proposal_terms},{k:"acc",l:"Acceptance note",t:"area",r:3,d:DEF.acceptance}]},
agreement:{n:"Agreement",f:[{k:"title",l:"Title",d:"Service Agreement"},{k:"sub",l:"Reference / date line",d:"Agreement for Event Visuals – Lumen Night Live"},{k:"pa",l:"Party A (details)",t:"area",r:3,d:"GB Studios Ltd.\nRC: 9295569\nOsun, Nigeria."},{k:"pb",l:"Party B (details)",t:"area",r:3,d:"Lumen Events Ltd.\nAdaeze Okafor\nLagos, Nigeria"},{k:"cl",l:"Clauses — blank line between clauses; first line of each = heading. Your own wording only.",t:"area",r:12,d:CLAUSES}]}
};
const S={};for(const[k,d]of Object.entries(DOCS)){S[k]={items:JSON.parse(JSON.stringify(DEFIT[k]||[{d:"",q:1,p:""}]))};d.f.forEach(f=>S[k][f.k]=f.d)}
let cur="invoice",invTouched=false;
const ICON={invoice:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',receipt:'<path d="M4 7h16v10H4z"/><circle cx="12" cy="12" r="2.5"/>',quotation:'<path d="M5 4h14v16H5z"/><path d="M8 9h8M8 13h5"/>',proposal:'<path d="M4 5h16v11H4zM8 20h8M12 16v4"/>',agreement:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 14c1-2 2 1 3-1s2 1 3-1"/>',services:'<path d="M4 6h16M4 12h16M4 18h10"/>',clients:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>'};
function nav(){$("nav").innerHTML=`<img src="${LOGO}" alt="GB Studios"><hr>`+[...Object.keys(DOCS),"clients","services","settings"].map(k=>`<button class="nv ${k===cur?"on":""}" data-k="${k}"><svg viewBox="0 0 24 24">${ICON[k]}</svg>${k==="settings"?"Settings":k==="services"?"Services list":k==="clients"?"Clients":DOCS[k].n}</button>`).join("")+`<div class="sp"></div><div class="note">Saved in this browser only. Prices are never preset — you enter them on every document.</div>`;
 $("nav").querySelectorAll(".nv").forEach(b=>b.onclick=()=>{cur=b.dataset.k;render()})}
const eqHint=(st,i)=>{const c=st["eq"+i],r=st["r"+i];if(!c)return"";if(c===st.cur)return"Same as the main currency — pick another.";return r?`1 ${st.cur} = ${r} ${c}. Change the rate if you want; “Use today’s rates” resets it.`:"Getting today’s rate…"};
function fld(f,st){const v=esc(st[f.k]);const id=`f_${f.k}`;
 if(f.t==="skip")return"";
 if(f.t==="cli")return`<label>Saved clients</label><div class="eq" style="grid-template-columns:1fr auto"><select id="clp"><option value="">${CLI.length?"— pick a saved client —":"— no saved clients yet —"}</option>${CLI.map((c,i)=>`<option value="${i}">${esc(c.name)}${c.loc?" — "+esc(c.loc):""}</option>`).join("")}</select><button type="button" id="cls">Save client</button></div><div class="hint" id="clh">Pick one to fill the fields below, or fill them in and press Save client.</div>`;
 if(f.t==="chk")return`<label style="display:flex;gap:8px;align-items:center;color:var(--tx);margin-top:14px"><input type="checkbox" data-k="${f.k}" style="width:auto" ${st[f.k]?"checked":""}> ${f.l}</label>`;
 if(f.t==="eq"){if(!st.conv)return"";const i=f.i;return`${i===1?`<label style="display:flex;justify-content:space-between;align-items:center">Convert to (up to 2 currencies)<button type="button" id="rfr" class="lnk">Use today’s rates</button></label>`:`<label></label>`}<div class="eq"><select data-k="eq${i}"><option value="">— none —</option>${ALLCUR.map(o=>`<option ${o===st["eq"+i]?"selected":""}>${o}</option>`).join("")}</select><input data-k="r${i}" type="number" min="0" step="any" placeholder="Rate" aria-label="Exchange rate ${i}" value="${esc(st["r"+i])}"></div><div class="hint" id="rh${i}">${esc(eqHint(st,i))}</div>`}
 if(f.t==="area")return`<label>${f.l}</label><textarea data-k="${f.k}" rows="${f.r||3}">${v}</textarea>`;
 if(f.t==="sel")return`<label>${f.l}</label><select data-k="${f.k}">${f.o.map(o=>`<option ${o===st[f.k]?"selected":""}>${o}</option>`).join("")}</select>`;
 return`<label>${f.l}</label><input ${f.ro?"readonly":""} data-k="${f.k}" type="${f.t==="num"?"number":f.t==="date"?"date":"text"}" ${f.t==="num"?'min="0" step="any"':""} value="${v}">`}
function render(){nav();const v=$("view");
 if(cur==="settings"){$("ttl").textContent="Settings";$("dl").style.display="none";
  v.innerHTML=`<div class="card" style="max-width:420px"><h3>Document logo</h3><div style="background:linear-gradient(100deg,#3B76E5,#6E24AA 50%,#FC7737);padding:14px;border-radius:8px"><img src="${DOCLOGO}" style="height:34px;width:auto;max-width:100%" alt=""></div><label>Upload logo (white or transparent PNG / SVG / WebP)</label><input id="lgf" type="file" accept="image/png,image/svg+xml,image/webp"><button id="lgr" style="margin-top:8px">Reset to default</button><div class="hint">Used in the header of every document (not the app sidebar). Saved in this browser only.</div></div><div class="card" style="max-width:640px"><h3>Default terms &amp; copyright</h3>
<label>Copyright statement</label><textarea id="crt" rows="3">${esc(DEF.copyright)}</textarea>
<label style="display:flex;gap:8px;align-items:center;color:var(--tx)"><input type="checkbox" id="crp" style="width:auto" ${DEF.copyright_in_proposal?"checked":""}> Show in proposal Key Terms</label>
<label style="display:flex;gap:8px;align-items:center;color:var(--tx)"><input type="checkbox" id="cra" style="width:auto" ${DEF.copyright_in_agreement?"checked":""}> Add as a clause in agreements</label>
<label>Proposal key terms (one per line)</label><textarea id="dpt" rows="5">${esc(DEF.proposal_terms)}</textarea>
<label>Proposal acceptance note</label><textarea id="dac" rows="2">${esc(DEF.acceptance)}</textarea>
<label>Agreement clauses (blank line between clauses; first line = heading)</label><textarea id="dag" rows="10">${esc(DEF.agreement_clauses)}</textarea>
<div class="hint">Saved in this browser. Edits also update the matching fields on the proposal and agreement forms. The copyright statement never appears on invoices or receipts.</div><button id="dfr" style="margin-top:8px">Reset to starter text</button></div><div class="card" style="max-width:520px"><h3>Backup</h3><div class="hint" style="margin:0 0 8px">Your logo, bank accounts and invoice counter live in this browser only. Export a backup now and then.</div><button id="bx">Export backup</button> <button id="bi">Import backup</button><input id="bf" type="file" accept="application/json" style="display:none"></div><div class="hint" style="margin-bottom:12px;max-width:620px">One account per currency. A document only ever shows the account for its own currency; if none is set you get a warning instead of a substitute. (Prototype: saved in this browser only.)</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px">`+Object.keys(SYM).map(c=>{const b=BANK[c]||{};return`<div class="card"><h3>${c}</h3>`+[["name","Account name"],["acct","Account number"],["bank","Bank name"],["iban","IBAN (optional)"],["swift","SWIFT/BIC (optional)"]].map(([k,l])=>`<label>${l}</label><input data-c="${c}" data-b="${k}" value="${esc(b[k])}">`).join("")+`</div>`}).join("")+`</div>`;
  $("lgf").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const set=u=>{DOCLOGO=u;try{localStorage.setItem("gb_logo",u)}catch(x){alert("Logo too large to save in this browser.")}render()};if(f.type==="image/svg+xml"){set(r.result);return}const im=new Image();im.onload=()=>{const h=Math.min(160,im.height),w=Math.round(im.width*h/im.height),c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(im,0,0,w,h);set(c.toDataURL("image/png"))};im.src=r.result};r.readAsDataURL(f)};
  $("lgr").onclick=()=>{DOCLOGO=LOGO;try{localStorage.removeItem("gb_logo")}catch(x){}render()};
  const dset=(k,v,fn)=>{DEF[k]=v;saveDEF();if(fn)fn()};
  $("crt").oninput=e=>dset("copyright",e.target.value);$("crp").onchange=e=>dset("copyright_in_proposal",e.target.checked);$("cra").onchange=e=>dset("copyright_in_agreement",e.target.checked);
  $("dpt").oninput=e=>dset("proposal_terms",e.target.value,()=>S.proposal.terms=e.target.value);
  $("dac").oninput=e=>dset("acceptance",e.target.value,()=>S.proposal.acc=e.target.value);
  $("dag").oninput=e=>dset("agreement_clauses",e.target.value,()=>S.agreement.cl=e.target.value);
  $("dfr").onclick=()=>{if(!confirm("Reset these defaults to the starter text?"))return;try{localStorage.removeItem("gb_def")}catch(x){}location.reload()};
  $("bx").onclick=()=>{const o={};for(const k of Object.keys(localStorage))if(k.startsWith("gb_"))o[k]=localStorage[k];const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:"application/json"}));a.download="gb-studios-backup.json";a.click()};
  $("bi").onclick=()=>$("bf").click();$("bf").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);for(const[k,v]of Object.entries(o))if(k.startsWith("gb_"))localStorage.setItem(k,v);location.reload()}catch(x){alert("Not a valid backup file.")}};r.readAsText(f)};
  v.querySelectorAll("input[data-c]").forEach(e=>e.oninput=()=>{(BANK[e.dataset.c]=BANK[e.dataset.c]||{})[e.dataset.b]=e.value;try{localStorage.setItem("gb_bank",JSON.stringify(BANK))}catch(x){}});return}
 if(cur==="clients"){$("ttl").textContent="Clients";$("dl").style.display="none";
  const F=[["name","Name"],["phone","Phone number"],["loc","Location"]],OT=(v,a)=>`<label>Other details (optional, one per line)</label><textarea rows="2" ${a}>${esc(v)}</textarea>`;
  v.innerHTML=`<div class="hint" style="margin-bottom:12px;max-width:640px">Pick these on the invoice form (Saved clients). Changes save as you type, in this browser — use Settings → Export backup to keep a copy.</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px">`+
   CLI.map((c,i)=>`<div class="card"><h3 style="display:flex;justify-content:space-between">${esc(c.name)||"Client"}<button class="x" style="padding:0 6px;color:#f87171" data-cx="${i}" aria-label="Delete client">Delete</button></h3>${F.map(([k,l])=>`<label>${l}</label><input data-ci="${i}" data-cf="${k}" value="${esc(c[k])}">`).join("")}${OT(c.other,`data-ci="${i}" data-cf="other"`)}</div>`).join("")+
   `<div class="card"><h3>New client</h3>${F.map(([k,l])=>`<label>${l}</label><input id="nc_${k}">`).join("")}${OT("",`id="nc_other"`)}<button id="nca" style="margin-top:10px">Add client</button></div></div>`;
  v.querySelectorAll("[data-ci]").forEach(e=>e.oninput=()=>{CLI[e.dataset.ci][e.dataset.cf]=e.value;saveCLI()});
  v.querySelectorAll("[data-cx]").forEach(b=>b.onclick=()=>{const c=CLI[b.dataset.cx];if(!confirm(`Delete ${c.name||"this client"}?`))return;CLI.splice(b.dataset.cx,1);saveCLI();render()});
  $("nca").onclick=()=>{const g=k=>$("nc_"+k).value.trim(),n=g("name");if(!n){$("nc_name").focus();return}CLI.push({name:n,phone:g("phone"),loc:g("loc"),other:g("other")});CLI.sort((a,b)=>a.name.localeCompare(b.name));saveCLI();render()};return}
 if(cur==="services"){$("ttl").textContent="Services list";$("dl").style.display="none";
  v.innerHTML=`<div class="hint" style="margin-bottom:12px;max-width:640px">These names appear as suggestions in the Description column. No prices here — you enter the price on each document. Changes are saved in this browser (use Settings → Export backup to keep a copy).</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px">`+Object.entries(SV).map(([g,a])=>`<div class="card"><h3 style="display:flex;justify-content:space-between">${esc(g)}<button class="x" style="padding:0 6px;color:#f87171" data-dc="${esc(g)}" aria-label="Delete category">Delete</button></h3>${a.map((x,i)=>`<div style="display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid var(--bd)"><span>${esc(x)}</span><button class="x" style="padding:0 8px;color:#f87171" data-ds="${esc(g)}" data-i="${i}" aria-label="Delete">✕</button></div>`).join("")}<div class="r2" style="grid-template-columns:1fr auto;margin-top:10px"><input placeholder="New service" data-n="${esc(g)}"><button data-a="${esc(g)}">Add</button></div></div>`).join("")+`<div class="card"><h3>New category</h3><div class="r2" style="grid-template-columns:1fr auto"><input id="nc" placeholder="Category name"><button id="ncb">Add</button></div></div></div><button id="rs" style="margin-top:12px">Reset to starter list</button>`;
  const done=()=>{saveOV();buildSV();render()};
  const add=g=>{const i=v.querySelector(`input[data-n="${g}"]`),t=i.value.trim();if(!t)return;if((BASE[g]||[]).includes(t)&&(OV.rm[g]||[]).includes(t))OV.rm[g]=OV.rm[g].filter(x=>x!==t);else{OV.add[g]=OV.add[g]||[];if(!SV[g].includes(t))OV.add[g].push(t)}done()};
  v.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>add(b.dataset.a));
  v.querySelectorAll("input[data-n]").forEach(i=>i.onkeydown=e=>{if(e.key==="Enter")add(i.dataset.n)});
  v.querySelectorAll("[data-ds]").forEach(b=>b.onclick=()=>{const g=b.dataset.ds,x=SV[g][b.dataset.i];if((BASE[g]||[]).includes(x)){(OV.rm[g]=OV.rm[g]||[]).push(x);OV.add[g]=(OV.add[g]||[]).filter(y=>y!==x)}else OV.add[g]=(OV.add[g]||[]).filter(y=>y!==x);done()});
  v.querySelectorAll("[data-dc]").forEach(b=>b.onclick=()=>{const g=b.dataset.dc;if(!confirm("Delete this category and its services?"))return;if(g in BASE&&!OV.rmc.includes(g))OV.rmc.push(g);delete OV.add[g];delete OV.rm[g];done()});
  $("ncb").onclick=()=>{const t=$("nc").value.trim();if(!t||t in SV)return;if(t in BASE&&OV.rmc.includes(t)){OV.rmc=OV.rmc.filter(c=>c!==t);delete OV.rm[t]}else OV.add[t]=OV.add[t]||[];done()};
  $("rs").onclick=()=>{if(confirm("Reset to the starter list? Your changes will be lost.")){OV={add:{},rm:{},rmc:[]};done()}};return}
 const d=DOCS[cur],st=S[cur];dl();if(cur==="invoice"&&!invTouched)st.no=invNo();$("ttl").textContent="New "+d.n.toLowerCase();$("dl").style.display="";
 v.innerHTML=`<div class="grid"><div class="form"><div class="card"><h3>${d.n} details</h3>${d.f.map(f=>fld(f,st)).join("")}<div id="bw"></div></div>
 ${d.items?`<div class="card"><h3>Line items — you set every price</h3><div class="hint" style="margin:0 0 4px">In each Description, pick from your list (click the field) or just type. Edit the list under “Services list”.</div><button id="add">+ Add line</button><div id="items"></div></div>`:""}</div>
 <div><div class="pvw" id="pvw"><div id="paper"></div></div></div></div>`;
 v.querySelectorAll("[data-k]").forEach(e=>e.oninput=e.onchange=ev=>{const k=e.dataset.k;if(e.type==="checkbox"&&ev.type==="input")return;st[k]=e.type==="checkbox"?e.checked:e.value;if(cur==="invoice"&&k==="no")invTouched=true;
  if(k==="conv"){render();if(st.conv)autoRates([1,2]);return}
  if(st.conv){if(k==="cur"||k==="eq1"||k==="eq2")autoRates(k==="cur"?[1,2]:[+k[2]]);if(k==="r1"||k==="r2"){st.rd=today();$("rh"+k[1]).textContent=eqHint(st,+k[1])}}
  paper()});
 if($("rfr"))$("rfr").onclick=()=>autoRates([1,2]);
 if(cur==="invoice"){
  $("clp").onchange=e=>{const c=CLI[e.target.value];if(!c)return;Object.assign(st,{cn:c.name,ph:c.phone||"",loc:c.loc||"",cd:c.other||""});render();$("clh").textContent=`Filled from saved client: ${c.name}.`};
  $("cls").onclick=()=>{const n=(st.cn||"").trim();if(!n){$("clh").textContent="Type the client’s name first.";return}
   const c={name:n,phone:(st.ph||"").trim(),loc:(st.loc||"").trim(),other:(st.cd||"").trim()},i=CLI.findIndex(x=>x.name.toLowerCase()===n.toLowerCase());
   if(i>=0)CLI[i]=c;else CLI.push(c);CLI.sort((a,b)=>a.name.localeCompare(b.name));saveCLI();render();$("clh").textContent=i>=0?`Updated saved client: ${n}.`:`Saved new client: ${n}.`}}
 if(d.items){$("add").onclick=()=>{st.items.push({d:"",q:1,p:""});items();paper()};items()}
 paper()}
// Fill the equivalent rates from today's live rates (the user can still type over them).
async function autoRates(which,doc=cur){const st=S[doc];if(!st||!st.conv)return;
 for(const i of which){st["r"+i]="";const h=$("rh"+i),inp=document.querySelector(`[data-k="r${i}"]`);if(inp)inp.value="";if(h)h.textContent=eqHint(st,i)}
 const need=which.filter(i=>st["eq"+i]&&st["eq"+i]!==st.cur);if(!need.length){paper();return}
 try{const R=await getRates(st.cur);for(const i of need){let r=R.r[st["eq"+i]];if(!r)continue;
   // Small rates (e.g. NGN→USD) come back with few digits; work them out from the other direction instead.
   if(r<0.01){try{const inv=(await getRates(st["eq"+i])).r[st.cur];if(inv)r=1/inv}catch(x){}}st["r"+i]=String(+r.toPrecision(6));st.rd=R.t;
   if(cur===doc){const inp=document.querySelector(`[data-k="r${i}"]`);if(inp)inp.value=st["r"+i];$("rh"+i).textContent=eqHint(st,i)}}}
 catch(e){for(const i of need){const h=$("rh"+i);if(h&&cur===doc)h.textContent="Couldn’t get today’s rate (offline?). Type the rate yourself."}}
 if(cur===doc)paper()}
// "Equivalent to …" amounts, only when conversion is switched on.
const eqList=(s,m,base)=>s.conv?[1,2].map(i=>({c:s["eq"+i],r:parseFloat(s["r"+i])})).filter(e=>e.c&&e.c!==base&&e.r>0).map(e=>`${fm(conv(m,e.r),e.c)} (${e.c})`):[];
function items(){const st=S[cur],el=$("items");el.innerHTML=st.items.map((it,i)=>`<div class="it"><input list="svl" data-i="${i}" data-f="d" value="${esc(it.d)}" placeholder="Pick from list or type"><div class="r3"><input data-i="${i}" data-f="q" type="number" min="0" step="any" value="${it.q}" aria-label="Quantity"><input data-i="${i}" data-f="p" type="number" min="0" step="any" value="${it.p}" placeholder="Enter unit price" aria-label="Unit price"><button class="x" data-x="${i}" aria-label="Remove">✕</button></div></div>`).join("");
 el.querySelectorAll("input").forEach(e=>e.oninput=()=>{st.items[e.dataset.i][e.dataset.f]=e.value;paper()});
 el.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{st.items.splice(b.dataset.x,1);items();paper()})}
const HEAD=()=>`<div class="hd"><img class="lg" src="${DOCLOGO}" alt="Logo"><div class="ad">Osun, Nigeria.<small>gbcreativestudios@gmail.com<br>+2348169804368</small></div></div><div class="st"></div>`;
const FOOT=`<div class="ft"><i></i><span><b>RC:</b> 9295569</span></div>`;
function paper(){const t=cur,s=S[t],c=s.cur;let h=HEAD(),warn="";
if(t==="receipt"){
  const paid=mn(s.paid),total=mn(s.tot),balance=Math.max(0,total-paid),hasTot=total>0;
  const full=hasTot&&paid>=total,lines=(s.cd||"").split("\n").filter(Boolean);
  const state=s.pay&&s.pay!=="Auto"?s.pay:(hasTot?(full?"FULL PAYMENT":"PART PAYMENT"):"PAYMENT RECEIVED");
  const info=(label,value)=>`<div><span>${label}</span><strong>${value||"—"}</strong></div>`;
  h+=`<div class="rc-head"><div><h1>RECEIPT</h1><div class="rc-doc-meta"><span>${esc(s.no)}</span><span>${dfmt(s.date)}</span></div></div></div>
  <div class="rc-amount"><span>AMOUNT RECEIVED</span><strong>${fm(paid,c)}</strong><em>${esc(amountWords(paid,c))}</em></div>
  <div class="rc-meta">
   <div><span>RECEIVED FROM</span><strong>${esc(s.cn)||"—"}</strong>${lines.length?`<p>${lines.map(esc).join("<br>")}</p>`:""}</div>
   ${info("DATE RECEIVED",dfmt(s.date))}
   ${info("PAYMENT METHOD",esc(s.meth))}
   ${(s.ref||"").trim()?info("REFERENCE",esc(s.ref.trim())):""}
   ${info("INVOICE",esc(s.inv))}
   ${s.acc?`<div class="rc-acc"><span>ACCOUNT</span><strong>${esc(s.acc)}</strong></div>`:""}
  </div>
  <div class="rc-for"><span class="rc-label">PAYMENT FOR</span>
   <div class="rc-for-list"><div><span>${nl(s.desc)||"—"}</span><strong>${esc(state)}</strong></div></div>
  </div>
  <p class="rc-confirm">${full?"This receipt confirms that the invoice has been paid in full.":hasTot?`This receipt confirms a payment of ${fm(paid,c)} against invoice ${esc(s.inv)}. Remaining balance: ${fm(balance,c)}.`:`This receipt confirms a payment of ${fm(paid,c)} against invoice ${esc(s.inv)}.`}</p>
  <div class="rc-thanks">THANK YOU FOR YOUR PAYMENT.</div>`;
  if(paid<=0)warn="Amount received must be above zero.";
  else if(hasTot&&paid>total)warn="Amount received is more than the invoice total.";
  $("paper").className="rc";$("paper").innerHTML=h+FOOT;
  const w=$("bw");if(w)w.innerHTML=warn?`<div class="warn">${esc(warn)}</div>`:"";fit();return
 }
 if(DOCS[t].items){
  const rows=s.items.map(i=>{const q=parseFloat(i.q)||0,u=mn(i.p);return{d:i.d,q,u,a:Math.round(q*u),e:i.p===""}});
  const sub=rows.reduce((a,r)=>a+r.a,0),vr=parseFloat(s.vat)||0,vat=Math.round(sub*vr/100),tot=sub+vat,paid=mn(s.paid),bal=tot-paid;
  const lab={invoice:["BILL TO :","NUMBER:","DATE:","DUE DATE:"],receipt:["RECEIVED FROM :","NUMBER:","DATE:","INVOICE:"],quotation:["PREPARED FOR :","NUMBER:","DATE:","VALID UNTIL:"]}[t];
  const dv=t==="quotation"?dfmt(s.due):s.due;
  const pay=t==="invoice"?s.pay:(s.pay!=="Auto"?s.pay:(sub>0&&paid>=sub?"FULL PAYMENT":paid>0?"PART PAYMENT":""));const left=(t==="invoice"||t==="receipt")?`<div class="cb"><span><i class="${pay==="PART PAYMENT"?"on":""}"></i>PART PAYMENT</span><span><i class="${pay==="FULL PAYMENT"?"on":""}"></i>FULL PAYMENT</span></div>`:"<div></div>";
  const lines=[...(s.cd||"").split("\n"),...(t==="invoice"?[s.loc,s.ph]:[])].map(x=>(x||"").trim()).filter(Boolean);
  h+=`<div class="r1">${left}<h1>${t==="invoice"?"INVOICE":t==="receipt"?"RECEIPT":"QUOTATION"}</h1></div>
  <div class="bt"><div class="bl"><span>${lab[0]}</span><div><b>${esc(s.cn)||"&nbsp;"}</b><p>${lines.map(esc).join("<br>")}</p></div></div>
  <div class="mt"><span>${lab[1]}</span><span>${esc(s.no)}</span><span>${lab[2]}</span><span>${dfmt(s.date)}</span><span>${lab[3]}</span><span>${t==="receipt"?esc(s.inv):esc(dv)}</span></div></div>
  <table><colgroup><col style="width:390px"><col style="width:120px"><col style="width:100px"><col style="width:190px"></colgroup><thead><tr><th>Description</th><th>Quantity</th><th style="text-align:right">Unit price</th><th class="am">Amount</th></tr></thead><tbody>
  ${rows.map(r=>`<tr><td>${esc(r.d)||"&nbsp;"}</td><td class="qc">${r.q}</td><td class="ur">${r.e?"":fm(r.u,c)}</td><td class="am">${r.e?"":fm(r.a,c)}</td></tr>`).join("")}</tbody></table>`;
  const R=(l,v)=>`<div class="tr"><span class="l">${l}</span><span class="v">${v}</span></div>`;
  if(t==="invoice")h+=`<div class="tt">${R("SUBTOTAL:",fm(sub,c))}${R(`VAT (${vr}%):`,fm(vat,c))}${R("TOTAL:",fm(tot,c))}${R("PAID:",fm(paid,c))}</div><div class="bb"><span class="l">BALANCE DUE</span><span class="v">${fm(bal,c)}</span></div>`;
  if(t==="invoice"){const EQ=eqList(s,bal>0?bal:tot,c);if(EQ.length)h+=`<div class="bq">Equivalent to ${EQ.join(" · ")}${s.rd?`<i>Exchange rates as of ${dfmt(s.rd)}</i>`:""}</div>`}
  if(t==="quotation")h+=`<div class="tt">${R("SUBTOTAL:",fm(sub,c))}${R(`VAT (${vr}%):`,fm(vat,c))}</div><div class="bb"><span class="l">TOTAL</span><span class="v">${fm(tot,c)}</span></div>`;
  if(t==="receipt")h+=`<div class="tt">${R("TOTAL:",fm(sub,c))}${R("RECEIVED:",fm(paid,c))}</div><div class="bb"><span class="l">BALANCE</span><span class="v">${fm(sub-paid,c)}</span></div>`;
  if(t==="invoice"){const b=BANK[c]||{};
   h+=`<div class="pi"><h3>Payment Info:</h3>`+(b.acct?`<dl><dt>Account Name:</dt><dd>${esc(b.name)}</dd><dt>Account Number:</dt><dd class="b">${esc(b.acct)}</dd><dt>Bank Name:</dt><dd>${esc(b.bank)}</dd>${b.iban?`<dt>IBAN:</dt><dd>${esc(b.iban)}</dd>`:""}${b.swift?`<dt>SWIFT/BIC:</dt><dd>${esc(b.swift)}</dd>`:""}</dl>`:`<div class="np" style="color:#b00020;margin-top:30px">No ${c} account set — add it under Bank accounts.</div>`)+`</div>`;
   if(!b.acct)warn=`No active ${c} bank account is configured. Do not issue this invoice until one is added (Bank accounts).`}
  if(t==="receipt")h+=`<div class="pi"><h3>Payment Details:</h3><dl><dt>Date Paid:</dt><dd>${dfmt(s.date)}</dd><dt>Method:</dt><dd>${esc(s.meth)}</dd>${s.ref?`<dt>Reference:</dt><dd>${esc(s.ref)}</dd>`:""}${s.acc?`<dt>Account:</dt><dd>${esc(s.acc)}</dd>`:""}</dl><div class="tx" style="margin-top:22px">Thank you for your payment.</div></div>`;
  if(t==="receipt"&&(paid<=0||paid>sub))warn="Amount received must be above zero and not more than the total.";
  if(t==="quotation"&&s.terms)h+=`<div class="pi"><h3>Terms:</h3><div class="tx">${esc(s.terms)}</div></div>`;
  if(rows.some(r=>r.e))warn=(warn?warn+" ":"")+"Some lines have no price yet.";
 }
 if(t==="proposal"){const pr=mn(s.price),dp=Math.min(100,Math.max(0,parseFloat(s.dep)||0)),d1=Math.round(pr*dp/100),cu=s.cur;
  const L=(s.list||"").split("\n").map(x=>x.trim()).filter(Boolean),M=(s.ms||"").split("\n").filter(x=>x.trim()),T=(s.terms||"").split("\n").filter(x=>x.trim());if(DEF.copyright_in_proposal&&DEF.copyright.trim())T.push(DEF.copyright.trim());
  // Equivalents in up to 2 other currencies, at the rates on the form.
  const EQ=eqList(s,pr,cu);
  const eqNote=EQ.length&&s.rd?`Exchange rates as of ${dfmt(s.rd)}`:"";
  const MS=M.length?`<div class="sl">MILESTONES</div><ul class="bu sm">${M.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"",KT=T.length?`<div class="sl">KEY TERMS</div><ul class="bu sm">${T.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"",AC=s.acc?`<div class="ac">${nl(s.acc)}</div>`:"";
  h+=`<div class="ti">${esc(s.title)}</div>${s.sub?`<div class="su">${esc(s.sub)}</div>`:""}`;
  // Deliverables grouped: each "# heading" starts a new group.
  const G=[];for(const x of L){if(x[0]==="#")G.push({t:x.slice(1).trim(),a:[]});else{if(!G.length)G.push({t:"",a:[]});G[G.length-1].a.push(x)}}
  h+=`<div class="m-meta"><div><small>PREPARED FOR</small><b>${esc(s.cn)||"—"}</b></div><div><small>DATE</small><b>${dfmt(s.date)}</b></div>${s.time?`<div><small>TIMELINE</small><b>${esc(s.time)}</b></div>`:""}</div>
   ${s.ov?`<p class="ov">${nl(s.ov)}</p>`:""}<div class="sl">DELIVERABLES</div><div class="m-dv">${G.map(g=>`<div class="m-g">${g.t?`<h5>${esc(g.t)}</h5>`:""}<ol>${g.a.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div>`).join("")}</div>
   ${pr?`<div class="m-inv"><div class="m-tot"><small>TOTAL INVESTMENT</small><strong>${fm(pr,cu)} <span>(${cu})</span></strong>${EQ.length?`<em>Equivalent to ${EQ.join(" · ")}</em>`:""}${eqNote?`<i>${eqNote}</i>`:""}</div>
   <div class="m-pay"><div><small>${dp}% UPFRONT</small><b>${fm(d1,cu)}</b></div><div><small>${100-dp}% ON COMPLETION</small><b>${fm(pr-d1,cu)}</b></div></div></div>`:`<div class="tl">Payment Schedule : <b>${dp}% upfront and ${100-dp}% upon completion</b></div>`}
   ${MS}${KT}${AC}`}
 if(t==="agreement"){const C=(s.cl||"").split(/\n\s*\n/).filter(x=>x.trim());if(DEF.copyright_in_agreement&&DEF.copyright.trim())C.push("Copyright\n"+DEF.copyright.trim());
  h+=`<div class="ti">${esc(s.title)}</div>${s.sub?`<div class="su">${esc(s.sub)}</div>`:""}<div class="pt" style="margin-top:30px"><div><b>Party A</b><br>${nl(s.pa)}</div><div><b>Party B</b><br>${nl(s.pb)}</div></div>
  <div class="cl">${C.map((x,i)=>{const[a,...r]=x.split("\n");return`<h4>${i+1}. ${esc(a)}</h4>${r.length?`<p>${esc(r.join("\n"))}</p>`:""}`}).join("")}</div>
  <div class="pt"><div class="ln">Signed for Party A<br>Date:</div><div class="ln">Signed for Party B<br>Date:</div></div>`}
 const long=t==="proposal"&&(s.list||"").split("\n").filter(x=>x.trim()&&x.trim()[0]!=="#").length>15;
 $("paper").className=(t==="proposal"||t==="agreement")?"pp"+(long?" long":""):"";$("paper").innerHTML=h+FOOT;
 if(t==="proposal")packCards();
 let w=$("bw");if(w)w.innerHTML=warn?`<div class="warn">${esc(warn)}</div>`:"";fit()}
// Deliverable cards: first group first, then tallest to shortest, filled across rows (each card goes into the shortest of 3 columns),
// so the shortest cards land at the end. The last card in each column stretches so all columns end level.
function packCards(){const dv=document.querySelector("#paper .m-dv");if(!dv)return;const cards=[...dv.children];
 const n=Math.max(1,Math.min(3,cards.length)); // 1 or 2 groups use the full width
 if(n===1&&cards[0]){const k=cards[0].querySelectorAll("li").length;cards[0].querySelector("ol").style.columnCount=k>=6?3:k>=3?2:1}
 const cols=Array.from({length:n},()=>{const c=document.createElement("div");c.className="m-col";return c});dv.replaceChildren(...cols);
 cards.forEach(c=>cols[0].appendChild(c));const hs=new Map(cards.map(c=>[c,c.offsetHeight]));
 // The first group always stays first (top left); the rest go tallest to shortest.
 const H=cols.map(()=>0);[cards[0],...cards.slice(1).sort((a,b)=>hs.get(b)-hs.get(a))].forEach(c=>{const i=H.indexOf(Math.min(...H));cols[i].appendChild(c);H[i]+=hs.get(c)+12})}
function fit(){const p=$("paper"),w=$("pvw");if(!p||!w)return;const av=w.parentElement.clientWidth,W=p.offsetWidth,sc=Math.min(1,av/W);p.style.transform=`scale(${sc})`;w.style.width=W*sc+"px";w.style.height=p.offsetHeight*sc+"px"}
window.addEventListener("resize",fit);
window.addEventListener("beforeprint",()=>{const p=$("paper");if(!p)return;p.style.transform="scale(1.3333)";const W=p.offsetWidth,H=Math.max(p.offsetHeight,1);let st=document.getElementById("pgs");if(!st){st=document.createElement("style");st.id="pgs";document.head.appendChild(st)}st.textContent=`@media print{@page{size:${W}pt ${H}pt;margin:0}.pvw{width:${W*4/3}px!important;height:${H*4/3}px!important}}`});window.addEventListener("afterprint",()=>{fit();if(cur==="invoice"){const m=String(S.invoice.no||"").match(/(\d+)\s*$/);INV=(m?parseInt(m[1],10):INV)+1;saveINV();invTouched=false;S.invoice.no=invNo();const e=document.querySelector('[data-k="no"]');if(e)e.value=S.invoice.no;paper()}});
autoRates([1,2],"proposal"); // fill the default equivalents with today's rates
if(document.fonts)document.fonts.ready.then(()=>{if(cur==="proposal")paper()}); // re-pack cards once fonts are loaded
$("dl").onclick=()=>{const s=S[cur];document.title=(s.no||DOCS[cur].n)+" - GB Studios";window.print()};
render();

