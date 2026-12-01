// /build: one form that writes one prompt to one-shot an MVP in the visitor's own Claude.
// Nothing is sent anywhere; the optional quote link hands a v1 spec to /start in the URL fragment.
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const OPTS={
  mode:[["code","<b>Claude Code</b>A real app: back end, database, sign-in, ready to deploy. Recommended."],["chat","<b>Claude.ai chat</b>A clickable prototype in one page. Data stays in the browser; payments are simulated."]],
  login:[["none","No sign-in"],["email","Email magic link"],["google","Google"],["phone","Phone code (SMS/WhatsApp)"],["password","Email + password"]],
  pay:[["none","No payments"],["stripe","Stripe"],["mp","Mercado Pago"],["codi","CoDi / SPEI transfer"],["cash","Cash, just record it"]],
  notify:[["email","Email"],["whatsapp","WhatsApp"],["sms","SMS"],["push","Push"]],
  style:[["minimal","Minimal and clean"],["bold","Bold, big type"],["playful","Playful, rounded"],["elegant","Elegant, lots of space"],["dense","Dense, data-heavy"]],
  radius:[["sharp","Sharp"],["soft","Soft (8px)"],["round","Round (16px+)"]],
  density:[["airy","Airy"],["normal","Normal"],["compact","Compact"]],
  ui:[["es","Spanish"],["en","English"],["both","Both, with a switch"]],
  device:[["phone","Mostly phones"],["desk","Mostly computers"],["pwa","Installable on the phone"]]
};
const TECH=[["front","Front end",["Claude chooses","Next.js (React)","SvelteKit","Plain HTML + HTMX"]],["back","Back end",["Claude chooses","Next.js API routes","Node + Express","Python + FastAPI","Go"]],["db","Database",["Claude chooses","PostgreSQL","SQLite","Supabase"]],["orm","Data layer",["Claude chooses","Prisma","Drizzle","Plain SQL"]],["host","Hosting",["Claude chooses","Railway","Vercel","Fly.io","Render"]],["css","Styling",["Claude chooses","Tailwind CSS","Plain CSS"]]];
const FONTS=[["Inter|Inter","Inter (clean, neutral)"],["Space Grotesk|Inter","Space Grotesk + Inter (modern)"],["Fraunces|Inter","Fraunces + Inter (warm, editorial)"],["DM Serif Display|DM Sans","DM Serif + DM Sans (elegant)"],["Big Shoulders Display|Geist","Big Shoulders + Geist (bold)"],["Nunito|Nunito","Nunito (friendly, rounded)"],["IBM Plex Sans|IBM Plex Sans","IBM Plex (technical)"]];
const CKEYS=[["primary","Main"],["accent","Accent"],["bg","Background"],["text","Text"]];
const PALETTES=[["Ocean",["#0E5E6F","#F2A541","#F7FAFA","#13232B"]],["Sunset",["#D9480F","#7048E8","#FFF9F2","#2B1B12"]],["Forest",["#2F6B3C","#E0B84F","#F6F7F1","#16221A"]],["Night",["#A9C4FF","#5FE3B0","#0B1230","#E8ECFA"]],["Mono",["#111111","#E03131","#FFFFFF","#111111"]]];
const LISTS={roles:[["n","Role","e.g. Customer"],["d","What they can do","e.g. book tours and pay a deposit"]],screens:[["n","Screen","e.g. Tour list"],["d","What's on it","e.g. photo, price, seats left, Book button"],["w","Who","e.g. everyone"]],data:[["n","Thing","e.g. Booking"],["d","Its details","e.g. tour, date, people, name, phone, deposit paid"]],integ:[["n","Service","e.g. Google Calendar"],["d","What for","e.g. add each booking to the guide's calendar"]]};
const st={roles:[],screens:[],data:[],integ:[],colors:{}};

for(const [k,arr] of Object.entries(OPTS)){const box=document.querySelector(`[data-name="${k}"]`),t=box.dataset.type;box.innerHTML=arr.map(([v,l])=>`<label class="opt"><input type="${t}" name="${k}" value="${v}"><span>${l}</span></label>`).join("")}
$("tech").innerHTML=TECH.map(([k,l,o])=>`<div class="fld"><label for="t_${k}">${l}</label><select id="t_${k}">${o.map(x=>`<option>${x}</option>`).join("")}</select></div>`).join("");
$("font").innerHTML=FONTS.map(([v,l])=>`<option value="${v}">${l}</option>`).join("");
$("swatches").innerHTML=PALETTES.map(([n,c],i)=>`<button type="button" class="sw" data-pal="${i}" aria-label="${n} colors" title="${n}">${c.map(x=>`<i style="background:${x}"></i>`).join("")}</button>`).join("");
$("colors").innerHTML=CKEYS.map(([k,l])=>`<label class="cbox"><input type="color" id="c_${k}"><span><b style="font-family:var(--fb);color:var(--ink)">${l}</b><br><span id="cv_${k}"></span></span></label>`).join("");

const pick=n=>[...document.querySelectorAll(`input[name="${n}"]:checked`)].map(x=>x.value);
const setPick=(n,vals)=>document.querySelectorAll(`input[name="${n}"]`).forEach(i=>{i.checked=vals.includes(i.value)});
const lab=(n,v)=>{const o=OPTS[n].find(x=>x[0]===v);return o?o[1].replace(/<b>(.*?)<\/b>.*/,"$1"):v};
const val=id=>$(id).value.trim();

function drawList(k){
  const cols=LISTS[k];
  $(k).innerHTML=st[k].map((it,i)=>`<div class="item" style="grid-template-columns:${cols.map((c,j)=>j===1?"minmax(0,2fr)":"minmax(0,1fr)").join(" ")} auto">${cols.map(([f,l,p])=>`<input type="text" maxlength="200" aria-label="${esc(l)}" placeholder="${esc(p)}" data-l="${k}" data-i="${i}" data-f="${f}" value="${esc(it[f]||"")}">`).join("")}<button type="button" class="x" aria-label="Remove" data-rm="${k}" data-i="${i}">✕</button></div>`).join("");
}
function setColors(arr){CKEYS.forEach(([k],i)=>{st.colors[k]=arr[i];$("c_"+k).value=arr[i]})}
function preview(){
  const c=st.colors,[h,b]=$("font").value.split("|"),r={sharp:"2px",soft:"8px",round:"18px"}[pick("radius")[0]]||"8px";
  const pv=$("preview");pv.style.background=c.bg;pv.style.color=c.text;pv.style.fontFamily=`"${b}",system-ui,sans-serif`;pv.style.borderRadius=r;
  $("pvh").style.fontFamily=`"${h}",system-ui,sans-serif`;$("pvh").style.color=c.primary;$("pvh").textContent=val("name")||"Your app";
  const pb=$("pvb");pb.style.background=c.primary;pb.style.color=c.bg;pb.style.borderRadius=r;pb.style.boxShadow=`inset 0 -3px 0 ${c.accent}`;
  CKEYS.forEach(([k])=>$("cv_"+k).textContent=(c[k]||"").toUpperCase());
  const fams=[...new Set([h,b])].map(f=>"family="+f.replace(/ /g,"+")+":wght@400;600;800").join("&");
  if(!document.getElementById("pvfont")){const l=document.createElement("link");l.rel="stylesheet";l.id="pvfont";document.head.appendChild(l)}
  $("pvfont").href="https://fonts.googleapis.com/css2?"+fams+"&display=swap";
}

const lines=(k,fmt)=>st[k].filter(x=>(x.n||"").trim()).map(fmt).join("\n");
function gaps(){
  const g=[];
  if(val("name").length<2)g.push("Name the app.");
  if(val("problem").length<60)g.push("Describe the problem in two sentences or more.");
  if(val("core").length<12)g.push("Say the one thing a user must be able to do.");
  if(!st.roles.some(x=>(x.n||"").trim()&&(x.d||"").trim()))g.push("Add at least one role with what they can do.");
  if(st.screens.filter(x=>(x.n||"").trim()&&(x.d||"").trim()).length<2)g.push("Describe at least two screens.");
  if(!st.data.some(x=>(x.n||"").trim()&&(x.d||"").trim()))g.push("List at least one thing it stores, with its details.");
  if(pick("pay")[0]&&pick("pay")[0]!=="none"&&val("payrule").length<10)g.push("Write the payment rule.");
  if(pick("notify").length&&val("notifyrule").length<10)g.push("Say who gets which message.");
  if(val("done").split("\n").filter(s=>s.trim().length>8).length<3)g.push("Write at least 3 checks under Done means.");
  return g;
}
function build(){
  const chat=pick("mode")[0]==="chat",c=st.colors,[fh,fb]=$("font").value.split("|");
  const T=k=>$("t_"+k).value,techLine=TECH.map(([k,l])=>`- ${l}: ${T(k)==="Claude chooses"?"your choice (simplest well-supported option)":T(k)}`).join("\n");
  const pay=pick("pay")[0]||"none",login=pick("login")[0]||"none";
  const P=[];
  P.push(`You are a senior full-stack engineer and product designer. Build "${val("name")||"the app"}"${val("tagline")?`, ${val("tagline")}`:""}, as a complete, working MVP in one pass.`);
  P.push(`Do not ask me questions. Where something below is unspecified, choose the simplest sensible option and list every assumption at the end. Do not stop at a plan or a skeleton: write all the code, with real screens and working logic.`);
  P.push(`## The problem\n${val("problem")}\n\nThe one thing a user must be able to do: ${val("core")}`);
  P.push(`## Users and permissions\n${lines("roles",x=>`- ${x.n.trim()}: ${(x.d||"").trim()}`)}\nEnforce these permissions on the ${chat?"page (role switcher at the top to view each role)":"server, not only in the UI"}.`);
  P.push(`## Screens\n${lines("screens",x=>`- ${x.n.trim()}: ${(x.d||"").trim()}${(x.w||"").trim()?` (who: ${x.w.trim()})`:""}`)}\nEvery screen has real layout and content, plus empty, loading and error states.`);
  P.push(`## Data model\n${lines("data",x=>`- ${x.n.trim()}: ${(x.d||"").trim()}`)}\nAdd ids, timestamps and the relations these imply. ${chat?"Store it in localStorage with a seed of realistic sample records.":"Write the schema and migrations, and a seed script with realistic sample records."}`);
  if(val("rules"))P.push(`## Rules and edge cases\n${val("rules").split("\n").filter(s=>s.trim()).map(s=>"- "+s.trim()).join("\n")}`);
  const acc=[`- Sign-in: ${lab("login",login)}${chat&&login!=="none"?" (simulate it with a pick-a-user screen)":""}`];
  acc.push(`- Payments: ${lab("pay",pay)}${val("payrule")?`. Rule: ${val("payrule")}`:""}${pay==="none"||pay==="cash"?"":chat?". Simulate the checkout and mark it clearly as a demo.":". Use test/sandbox mode only; keys come from environment variables."}`);
  const nt=pick("notify");if(nt.length)acc.push(`- Messages: ${nt.map(v=>lab("notify",v)).join(", ")}${val("notifyrule")?`. ${val("notifyrule")}`:""}${chat?" (show them in an on-page outbox).":" Send through a provider adapter; with no keys set, log messages to the console instead."}`);
  const ig=lines("integ",x=>`- ${x.n.trim()}: ${(x.d||"").trim()}`);if(ig)acc.push(ig);
  P.push(`## Accounts, payments, messages\n${acc.join("\n")}`);
  P.push(`## Look and feel (follow exactly)\n- Colors as CSS variables: --primary ${c.primary}; --accent ${c.accent}; --bg ${c.bg}; --text ${c.text}. Derive hover, border and muted shades from these; no other hues.\n- Fonts (Google Fonts): headings "${fh}", body "${fb}".\n- Style: ${lab("style",pick("style")[0]||"minimal")}. Corners: ${lab("radius",pick("radius")[0]||"soft")}. Spacing: ${lab("density",pick("density")[0]||"normal")}.\n- Theme: ${$("theme").selectedOptions[0].text}.${val("like")?`\n- Should feel like: ${val("like")}`:""}\n- Logo: ${val("logo")||"text wordmark of the app name in the heading font"}.\n- Language: ${lab("ui",pick("ui")[0]||"en")}. All visible text written in full, no lorem ipsum.\n- Devices: ${lab("device",pick("device")[0]||"phone")}. Must work at 375px wide; 44px tap targets; accessible contrast and labels.`);
  P.push(chat?`## Format\nBuild it as ONE self-contained HTML artifact: inline CSS and JS, no build step, no external requests except Google Fonts. Use hash routing between screens.`:`## Stack\n${techLine}\n- Secrets only in environment variables; include .env.example. Never hard-code keys.\n- Validate all input on the server. Hash passwords if any. Rate-limit sign-in and forms.`);
  if(!chat)P.push(`## Build order\n1. Scaffold the project and the data model, with migrations and seed data.\n2. Sign-in and permissions.\n3. Every screen above, styled to the look and feel.\n4. Rules, payments (test mode), messages.\n5. Run the app and walk through each check below; fix what fails.`);
  P.push(`## Done means (verify each before you finish)\n${val("done").split("\n").filter(s=>s.trim()).map(s=>"- [ ] "+s.trim()).join("\n")}`);
  if(val("notnow"))P.push(`## Out of scope\n${val("notnow")}`);
  P.push(chat?`## When you finish\nList your assumptions and which checks pass.`:`## When you finish\nGive me: the full code, a README with exact commands to run it locally and deploy it${T("host")==="Claude chooses"?"":" to "+T("host")}, the list of environment variables, your assumptions, and which checks pass.`);
  return P.join("\n\n");
}

/* The quote API (/start) takes the v1 Scoper spec and rejects unknown fields or values, so map onto it. */
const clip=(v,n)=>String(v||"").trim().slice(0,n);
function specV1(){
  const T=k=>$("t_"+k).value,chosen=TECH.filter(([k])=>T(k)!=="Claude chooses");
  const fr=T("front"),bk=T("back");
  const stack=!chosen.length?"auto":/Next/.test(fr+bk)?"next":/Go$/.test(bk)?"go":/Python/.test(bk)?"py":"other";
  const item=x=>({t:clip([x.n,x.d].map(s=>(s||"").trim()).filter(Boolean).join(": ")+((x.w||"").trim()?` (${x.w.trim()})`:""),160),later:false});
  const items=k=>st[k].filter(x=>(x.n||"").trim()).slice(0,20).map(item);
  const payMap={stripe:"card",mp:"card",codi:"codi",cash:"cash"},login=pick("login")[0]||"none";
  const c=st.colors,[fh,fb]=$("font").value.split("|");
  return {v:1,name:clip(val("name"),120),problem:clip(val("problem")+(val("rules")?"\n\nRules:\n"+val("rules"):""),2000),core:clip(val("core"),2000),
    roles:st.roles.filter(x=>(x.n||"").trim()).slice(0,20).map(x=>clip(x.n+(x.d?": "+x.d:""),160)),
    screens:items("screens"),data:items("data"),integ:items("integ"),
    login:login==="password"?"email":login,pay:(pick("pay").map(v=>payMap[v]).filter(Boolean)),payrule:clip(val("payrule"),600),
    notify:pick("notify").filter(v=>v!=="push"),notifyrule:clip(val("notifyrule"),600),
    ui:pick("ui")[0]||"en",device:pick("device")[0]||"phone",like:clip(val("like"),600),
    brand:clip(`Colors ${c.primary} / ${c.accent} / ${c.bg} / ${c.text}; fonts ${fh} + ${fb}; ${lab("style",pick("style")[0]||"minimal")}; logo: ${val("logo")||"text"}`,600),
    stack,stackother:stack==="other"?clip(chosen.map(([k,l])=>`${l}: ${T(k)}`).join(", "),120):"",
    have:["nothing"],havelink:"",done:val("done").split("\n").map(s=>s.trim()).filter(Boolean).slice(0,20).map(s=>clip(s,160)),notnow:clip(val("notnow"),1200),when:""};
}
const b64url=s=>{const b=new TextEncoder().encode(s);let bin="";for(const x of b)bin+=String.fromCharCode(x);return btoa(bin).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
function render(){
  const chat=pick("mode")[0]==="chat";
  $("techsec").hidden=chat;
  const g=gaps(),total=9,pct=Math.round((total-g.length)/total*100);
  $("bar").querySelector("i").style.width=pct+"%";$("bar").classList.toggle("ok",!g.length);
  $("pct").textContent=pct+"%";$("mpct").textContent=g.length?`${pct}% ready`:"Ready to copy";
  $("gaps").innerHTML=g.map(x=>`<li>${esc(x)}</li>`).join("");
  const pr=build(),q=encodeURIComponent(pr);
  $("prompt").textContent=pr;
  /* The main button always works: it copies the prompt (and in chat mode opens claude.ai to paste it).
     The deep links are extras: they only work where Claude Code or the Claude desktop app has registered
     the link type (claude-cli:// max 5,000 chars, claude:// ~14,000), so each click copies first and
     shows a fallback if nothing took focus. */
  const links=chat?[["Open in the Claude desktop app","claude://claude.ai/new?q="+q,14000]]:[["Open in Claude Code","claude-cli://open?q="+q,5000],["Open in the Claude desktop app","claude://code/new?q="+q,14000]];
  const ok=links.filter(l=>pr.length<=l[2]);
  [$("open1"),$("open2")].forEach((a,i)=>{const l=ok[i];a.hidden=!l;if(l){a.textContent=l[0];a.href=l[1]}});
  $("go").textContent=chat?"Copy prompt and open claude.ai":"Copy prompt";
  $("toolong").hidden=true;
  $("howto").textContent=chat?"Paste the prompt into the new chat (Ctrl+V or ⌘V) and send. The desktop-app button only works if the Claude app is installed on this computer.":"Then open a terminal in an empty folder, run claude, paste the prompt (Ctrl+V or ⌘V) and press Enter. The Open buttons only work on a computer where Claude Code or the Claude desktop app is already set up.";
  $("quote").href=val("name")?"/start#spec="+b64url(JSON.stringify(specV1())):"/#hire";
  preview();save();
}

const FIELDS=["name","tagline","problem","core","rules","payrule","notifyrule","like","logo","done","notnow","font","theme",...TECH.map(t=>"t_"+t[0])];
const KEY="et-prompt-builder-v1";
function snap(){return{lists:{roles:st.roles,screens:st.screens,data:st.data,integ:st.integ},colors:st.colors,f:Object.fromEntries(FIELDS.map(f=>[f,$(f).value])),p:Object.fromEntries(Object.keys(OPTS).map(n=>[n,pick(n)]))}}
let tm=null;function save(){clearTimeout(tm);tm=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(snap()))}catch{}},400)}
function load(d){
  for(const k of Object.keys(LISTS))st[k]=Array.isArray(d.lists?.[k])?d.lists[k].slice(0,30).map(x=>({n:String(x.n||""),d:String(x.d||""),w:String(x.w||"")})):[];
  setColors(CKEYS.map(([k],i)=>/^#[0-9a-f]{6}$/i.test(d.colors?.[k]||"")?d.colors[k]:PALETTES[0][1][i]));
  for(const f of FIELDS)if(typeof d.f?.[f]==="string"){const el=$(f);if(el.tagName==="SELECT"){if([...el.options].some(o=>o.value===d.f[f]))el.value=d.f[f]}else el.value=d.f[f].slice(0,2000)}
  for(const n of Object.keys(OPTS))if(Array.isArray(d.p?.[n]))setPick(n,d.p[n]);
  for(const k of Object.keys(LISTS))drawList(k);render();
}
const EXAMPLE={lists:{
  roles:[{n:"Customer",d:"browse tours, book a date, pay a 30% deposit, see and cancel own bookings"},{n:"Guide",d:"see today's tours and passenger list, mark a tour done"},{n:"Owner",d:"manage tours and prices, see all bookings and money, assign guides"}],
  screens:[{n:"Tour list",d:"photo, name, price, duration, seats left for the chosen date, Book button",w:"everyone"},{n:"Booking form",d:"date picker, number of people, name, WhatsApp number, total and deposit, Pay deposit",w:"customer"},{n:"My bookings",d:"upcoming and past bookings, cancel button with refund rule shown",w:"customer"},{n:"Guide's day",d:"today's tours with time, meeting point, passenger names and phones, Mark done",w:"guide"},{n:"Owner dashboard",d:"bookings this week, deposits collected, seats sold per tour, edit tours",w:"owner"}],
  data:[{n:"Tour",d:"name, description, photo, price per person (MXN), duration, max people, meeting point"},{n:"Booking",d:"tour, date, people, customer name, WhatsApp, total, deposit paid, status (pending/confirmed/cancelled/done), guide"},{n:"User",d:"name, phone or email, role"}],
  integ:[{n:"Google Calendar",d:"add each confirmed booking to the assigned guide's calendar"}]},
  colors:{primary:"#0E5E6F",accent:"#F2A541",bg:"#F7FAFA",text:"#13232B"},
  f:{name:"Reservas Bahía",tagline:"tour bookings with deposits for a small boat-tour company in Acapulco",problem:"We take bookings over WhatsApp and lose track of who paid and how many seats are left. Customers double-book full tours, and guides find out their passenger list at the dock.",core:"A tourist books a tour for a date and pays a 30% deposit from their phone",rules:"A tour can't be booked past its max people for a date\nBookings close 2 hours before departure\nCancelling 48 h or more before gives a full deposit refund; later gives none\nOnly the owner can change prices",payrule:"30% deposit at booking, rest paid in cash on the boat; refunds per the cancel rule",notifyrule:"Customer gets a WhatsApp confirmation and a reminder 3 h before; owner gets a daily summary at 8 pm",like:"airbnb.com experiences, getyourguide.com",logo:"text wordmark with a small wave mark",done:"I can book Sunset Cruise for Saturday for 2 people from my phone and pay the deposit in test mode\nThe deposit shows as paid on the owner dashboard\nThe guide sees my name on Saturday's passenger list\nBooking a full tour shows Sold out\nCancelling 3 days before marks the deposit refunded",notnow:"reviews, discount codes, English version, native iPhone app",font:"Space Grotesk|Inter",theme:"light","t_front":"Next.js (React)","t_back":"Next.js API routes","t_db":"PostgreSQL","t_orm":"Prisma","t_host":"Railway","t_css":"Tailwind CSS"},
  p:{mode:["code"],login:["phone"],pay:["mp"],notify:["whatsapp","email"],style:["minimal"],radius:["round"],density:["normal"],ui:["es"],device:["phone"]}};
const BLANK={lists:{roles:[{}],screens:[{},{}],data:[{}],integ:[]},colors:{},f:{},p:{mode:["code"],login:["none"],pay:["none"],style:["minimal"],radius:["soft"],density:["normal"],ui:["en"],device:["phone"]}};

document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.add){st[b.dataset.add].push({});drawList(b.dataset.add);render();const ins=$(b.dataset.add).querySelectorAll("input");ins[ins.length-cols(b.dataset.add)]?.focus();return}
  if(b.dataset.rm){st[b.dataset.rm].splice(+b.dataset.i,1);drawList(b.dataset.rm);render();return}
  if(b.dataset.pal){setColors(PALETTES[+b.dataset.pal][1]);render()}
});
const cols=k=>LISTS[k].length;
document.addEventListener("input",e=>{const t=e.target;if(t.dataset?.l)st[t.dataset.l][+t.dataset.i][t.dataset.f]=t.value;if(t.type==="color")st.colors[t.id.slice(2)]=t.value;render()});
document.addEventListener("change",render);
$("example").onclick=()=>{load(EXAMPLE);$("st").textContent="Example loaded"};
$("blank").onclick=()=>{FIELDS.forEach(f=>{const el=$(f);if(el.tagName==="SELECT")el.selectedIndex=0;else el.value=""});load(BLANK);$("st").textContent=""};
async function copyPrompt(){const t=$("prompt").textContent;try{await navigator.clipboard.writeText(t);$("st").textContent=`Copied, ${t.length.toLocaleString()} characters`;return true}catch{const r=document.createRange();r.selectNodeContents($("prompt"));const s=getSelection();s.removeAllRanges();s.addRange(r);$("st").textContent="Selected: press Ctrl+C or ⌘C";return false}}
$("go").onclick=async()=>{const chat=pick("mode")[0]==="chat";await copyPrompt();if(!chat)return;const w=window.open("https://claude.ai/new","_blank");if(w)w.opener=null;else $("st").textContent+=". Open claude.ai/new and paste it."};
let probe=null;
["open1","open2"].forEach(id=>$(id).addEventListener("click",()=>{
  copyPrompt();clearTimeout(probe);let left=false;
  const gone=()=>{left=true};window.addEventListener("blur",gone,{once:true});document.addEventListener("visibilitychange",gone,{once:true});
  probe=setTimeout(()=>{window.removeEventListener("blur",gone);if(!left){$("toolong").hidden=false;$("toolong").textContent="Nothing opened, so that app isn't set up on this computer. Your prompt is already copied: paste it into Claude Code or a new chat at claude.ai."}},1800);
}));

let saved=null;try{saved=JSON.parse(localStorage.getItem(KEY)||"null")}catch{}
const start=d=>load(d&&d.lists?d:(saved&&saved.lists?saved:EXAMPLE));
start(null);
}
