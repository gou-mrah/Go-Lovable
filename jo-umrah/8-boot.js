/* ---------- events ---------- */
document.querySelectorAll("#nav button").forEach(b=>b.onclick=()=>{F.tab=b.dataset.t;F.allA=0;render();scrollTo(0,0)});
$("add").onclick=()=>form();
$("m").onclick=e=>{if(e.target.id==="m")close()};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if($("dlg").classList.contains("on"))return;if($("m").classList.contains("on"))close()}});
const setRange=(a,b)=>{F.from=a;F.to=b;$("fFrom").value=a;$("fTo").value=b;render()};
const showD=on=>document.querySelectorAll("#fbar .fd").forEach(e=>e.hidden=!on),saveP=v=>{try{localStorage.setItem("jp",v)}catch(e){}};
$("fFrom").onchange=e=>{F.from=e.target.value;$("fQk").value="c";saveP("");render()};$("fTo").onchange=e=>{F.to=e.target.value;$("fQk").value="c";saveP("");render()};
$("fQ").oninput=e=>{F.q=e.target.value;render()};
$("fQk").onchange=e=>{const v=e.target.value,t=today(),m=t.slice(0,7);if(v==="c"){showD(1);return}showD(0);saveP(v);
  if(v==="m")setRange(m+"-01",t);else if(v==="pm"){const p=addM(m,-1);setRange(p+"-01",m+"-01"<=t?new Date(Date.parse(m+"-01T00:00:00")-864e5).toISOString().slice(0,10):t)}
  else if(v==="y")setRange(t.slice(0,4)+"-01-01",t);else if(v==="30")setRange(new Date(Date.parse(t+"T00:00:00")-29*864e5).toISOString().slice(0,10),t);else setRange("","")};
$("fClr").onclick=()=>{F.q="";$("fQ").value="";$("fQk").value="";showD(0);saveP("");setRange("","")};
/* الفترة الافتراضية: آخر اختيار، وإلا «هذا الشهر» */
{let v="m";try{const s=localStorage.getItem("jp");if(s!==null)v=s}catch(e){}$("fQk").value=v;if(v)$("fQk").onchange({target:$("fQk")})}
try{const t=localStorage.getItem("jt");if(t)applyTheme(t)}catch(e){}

/* ---------- boot ---------- */
async function init(){render();const tm=setTimeout(()=>{if(!ready){ready=true;render()}},9000);
  try{db=await claude.use("db")}catch(e){db=null}
  try{U=await claude.use("user")}catch(e){U=null}
  try{AS=await claude.use("assets")}catch(e){AS=null}
  if(U){try{ME.owner=!!(await U.isOwner());ME.edit=!!(await U.canEdit());ME.id=await U.id()}catch(e){}}
  if(!db){clearTimeout(tm);ready=true;setSt("off");render();return}
  setSt("ok");
  const subErr=()=>{setSt("err");if(!subErr.t){subErr.t=1;toast("انقطع التحديث المباشر من قاعدة البيانات — أعد تحميل الصفحة قبل أي تعديل",1)}};
  const sub=(col,f)=>db.collection(col).onSnapshot(s=>{f(s.docs.map(d=>clone(d.data())).filter(x=>x&&x.id));CC=new WeakMap();render()},subErr);
  sub("orders",a=>{orders=a;ready=true;clearTimeout(tm)});["expenses","transfers","bulk","trash","bank","adj","quests"].forEach(k=>sub(k,a=>{ST[k]=a}));
  db.doc("settings/bankrules").onSnapshot(s=>{BR=s.exists?clone(s.data()||{rules:[]}):{rules:[]};if(!BR.rules)BR.rules=[]},()=>{});
  db.doc("settings/lists").onSnapshot(s=>{if(s.exists)lists=mergeLists(clone(s.data()));render()},()=>{});
  db.doc("settings/roles").onSnapshot(s=>{ROLES=s.exists?clone(s.data()||{u:{}}):{u:{}};render()},()=>{});
  try{db.collection("logs").orderBy("t","desc").limit(300).onSnapshot(s=>{LOGS=s.docs.map(d=>clone(d.data()));if(F.tab==="s"&&F.ss==="log")render()},()=>{})}catch(e){}
  db.collection("people").onSnapshot(s=>{PEOPLE=s.docs.map(d=>({id:d.id,...clone(d.data()||{})}));if(F.tab==="s"&&F.ss==="users")render()},()=>{});
  if(ME.id)db.collection("people").doc(ME.id).set({seen:today()}).catch(()=>{})}
init();
