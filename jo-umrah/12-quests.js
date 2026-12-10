/* ---------- مهام المطابقة (لعبة تصحيح الفروق بين النظام وأوراق المحاسبة) ----------
   كل مهمة مستند في مجموعة quests. تُحَل تلقائيًا حين يطابق الطلب أرقام الورقة (check)،
   أو يدويًا بزر (done). المكافأة الكبرى (boss) تُفتح بعد حل الباقي. */
const QLV=[[0,"🧭","مستكشف الأرقام"],[60,"🔍","محقق المطابقة"],[140,"🧮","خبير التسويات"],[230,"🏆","سيد الشهر"]];
const QM={p:"profit",j:"jo",m:"mk"};
let QSEEN=null;
function qCheck(q){const c=q.check;if(!c)return false;const tol=n(c.tol)||5;
  const near=(cc,e)=>Object.keys(e||{}).every(k=>Math.abs(n(cc[QM[k]])-n(e[k]))<=tol);
  if(c.type==="order"){const o=orders.find(x=>x.id===q.order);return!!o&&near(C(o),q.paper)}
  if(c.type==="filled"){const o=orders.find(x=>x.id===q.order);return!!o&&!!o.supplier&&n(o.cost)>0}
  if(c.type==="exists")return orders.some(o=>LIVE(o)&&!isC(o)&&o.marketer===c.marketer&&o.service===c.service&&(o.date||"").startsWith(c.month)&&near(C(o),q.paper));
  if(c.type==="adj")return(q.adj||[]).every(a=>ST.adj.some(x=>x.mk===a.mk&&Math.abs(n(x.amount)-n(a.amount))<1&&(x.date||"").startsWith(c.month)));
  return false}
const qSolved=q=>!!q.done||qCheck(q);
function qStats(){const Q=ST.quests.slice().sort((a,b)=>n(a.n)-n(b.n)),sv=Q.filter(qSolved),xp=sv.reduce((a,q)=>a+n(q.xp),0),tot=Q.reduce((a,q)=>a+n(q.xp),0);
  const lv=QLV.filter(l=>xp>=l[0]).pop()||QLV[0],nx=QLV.find(l=>l[0]>xp);return{Q,sv,xp,tot,lv,nx,left:Q.length-sv.length,pc:Q.length?Math.round(sv.length/Q.length*100):0}}
function qBanner(){if(!can("all")||!ST.quests.length)return"";const s=qStats();
  return`<div class="card qban" id="qban"><div class="row"><b>🎯 مهام المطابقة</b><span>${s.left?`باقي <b>${s.left}</b> من ${s.Q.length}`:"🏆 اكتملت كلها!"}</span></div><div class="qbar"><i style="width:${s.pc}%"></i></div><div class="row mu"><span>${s.lv[1]} ${s.lv[2]} · ${s.xp} نقطة</span><span>${s.left?"العب الآن ←":"عرض الإنجاز ←"}</span></div></div>`}
function qBoom(t){const b=document.createElement("div");b.className="qboom";const E=["🎉","✨","⭐","💰","🎊","✅","🌙"];
  b.innerHTML=Array.from({length:28},(_,i)=>`<span style="left:${Math.random()*100}%;animation-delay:${(Math.random()*.4).toFixed(2)}s;font-size:${18+Math.random()*16|0}px">${E[i%E.length]}</span>`).join("")+(t?`<b dir="ltr">${esc(t)}</b>`:"");
  document.body.appendChild(b);setTimeout(()=>b.remove(),2600)}
function qCmp(q){const o=q.order?orders.find(x=>x.id===q.order):null,c=o?C(o):null,P=q.paper;if(!P)return"";
  const cell=(k)=>{const sys=c?n(c[QM[k]]):null,ok=sys!=null&&Math.abs(sys-n(P[k]))<=(n((q.check||{}).tol)||5);return`<td>${nf(P[k])}</td><td class="${sys==null?"mu":ok?"ok":"bad"}">${sys==null?"—":nf(sys)}${sys!=null?(ok?" ✓":" ✗"):""}</td>`};
  return`<table class="qt"><thead><tr><th></th><th>📄 الورقة</th><th>💻 النظام</th></tr></thead><tbody>${[["p","الإجمالي"],["j","لنا"],["m","له / لها"]].map(([k,l])=>`<tr><td class="mu">${l}</td>${cell(k)}</tr>`).join("")}</tbody></table>`}
function qCard(q,s){const ok=qSolved(q),lock=q.boss&&s.left>(ok?0:1),o=q.order?orders.find(x=>x.id===q.order):null;
  const how=q.done?{fix:"بالحل المقترح",accept:"اعتُمد رقم النظام",manual:"تم يدويًا",info:"تمت القراءة"}[q.how]||"تم":"طابق تلقائيًا";
  return`<div class="card qc ${ok?"qok":""} ${lock?"qlock":""}" id="qc_${esc(q.id)}">
   <div class="row"><span><span class="qn">${ok?"✓":lock?"🔒":q.n}</span> <b>${esc(q.title)}</b></span><span class="qxp" dir="ltr">${ok?"":"+"}${n(q.xp)} XP</span></div>
   <div class="mu" style="margin:4px 0">${esc(q.who||"")}${q.order?` · <a href="#" data-qo="${esc(q.order)}">${esc(q.order)}${o?" · "+esc(o.client||""):""}</a>`:""}</div>
   ${lock?`<div class="mu">تُفتح بعد حل كل المهام السابقة — اقتربت! 💪</div>`:`
   <div class="qs">${esc(q.story||"").replace(/\n/g,"<br>")}</div>${qCmp(q)}
   ${ok?`<div class="ok" style="margin-top:8px">🎉 محلولة · ${how}${q.note?" — "+esc(q.note):""}</div>${q.done?`<button class="btn s qsm" data-qu="${esc(q.id)}">↺ إعادة فتح</button>`:""}`:`
   <div class="qa">${(q.fixes||[]).map((f,i)=>`<button class="btn" data-qf="${esc(q.id)}" data-i="${i}">⚡ ${esc(f.label)}</button>`).join("")}
   ${q.create?`<button class="btn" data-qn="${esc(q.id)}">＋ أنشئ الطلب</button>`:""}
   ${q.adj?`<button class="btn" data-qb="${esc(q.id)}">🎁 سجّل المكافآت والخصم</button>`:""}
   ${q.order&&o?`<button class="btn s" data-qo="${esc(q.order)}">✎ افتح الطلب وعدّله بنفسك</button>`:""}
   ${q.accept?`<button class="btn s" data-qa="${esc(q.id)}">✓ ${esc(q.accept)}</button>`:""}
   ${q.info?`<button class="btn g" data-qi="${esc(q.id)}">👍 ${esc(q.info)}</button>`:""}</div>`}`}</div>`}
function qOpen(keep){if(!can("all"))return;const s=qStats(),sh=$("sheet"),y=keep&&sh?sh.scrollTop:0;
  const now=new Set(s.sv.map(q=>q.id)),fresh=QSEEN?[...now].filter(id=>!QSEEN.has(id)):[];QSEEN=now;
  const nx=s.nx?`${s.nx[0]-s.xp} نقطة للمستوى التالي: ${s.nx[1]} ${s.nx[2]}`:"وصلت لأعلى مستوى!";
  const todo=s.Q.filter(q=>!qSolved(q)),done=s.Q.filter(qSolved);
  open(`<div class="row"><b>🎯 مهام المطابقة — نوفمبر</b><button class="btn s" id="x">إغلاق</button></div>
   <div class="card qhd"><div class="row"><span style="font-size:30px">${s.lv[1]}</span><span style="flex:1;margin-inline-start:8px"><b>${s.lv[2]}</b><br><span class="mu">${nx}</span></span><b style="font-size:22px" dir="ltr">${s.xp}<small class="mu"> / ${s.tot} XP</small></b></div>
   <div class="qbar big"><i style="width:${s.pc}%"></i></div>
   <div class="row"><span>✅ محلولة <b>${s.sv.length}</b></span><span>⏳ باقية <b>${s.left}</b></span><span>📊 <b>${s.pc}%</b></span></div>
   <div class="qdots">${s.Q.map(q=>`<i class="${qSolved(q)?"on":""}" title="${esc(q.title)}"></i>`).join("")}</div></div>
   ${s.left?"":`<div class="card qwin">🏆 <b>مبروك! نوفمبر مطابق للأوراق 100%</b><br><span class="mu">افتح التقارير ← تسوية الشهر لترى النتيجة النهائية.</span></div>`}
   ${todo.length?sep("المهام الباقية"):""}${todo.map(q=>qCard(q,s)).join("")}
   ${done.length?sep("أنجزتها 💪"):""}${done.map(q=>qCard(q,s)).join("")}`);
  $("x").onclick=()=>{close();render()};$("sheet").scrollTop=y;
  const Q=id=>ST.quests.find(q=>q.id===id),mark=async(q,how,extra)=>{if(await put("quests",{...q,done:true,how,at:today(),by:ME.id||"",...(extra||{})},"إنجاز مهمة: "+q.title))return true;return false};
  const after=()=>setTimeout(()=>qOpen(true),350);
  document.querySelectorAll("#sheet [data-qo]").forEach(b=>b.onclick=e=>{e.preventDefault();detail(b.dataset.qo)});
  document.querySelectorAll("#sheet [data-qf]").forEach(b=>b.onclick=async()=>{const q=Q(b.dataset.qf),f=q.fixes[+b.dataset.i],o0=orders.find(x=>x.id===q.order);if(!o0)return toast("الطلب غير موجود",1);
    if(!await ask(`${f.label}\nعلى الطلب ${q.order}؟`,{ok:"نفّذ"}))return;const o=clone(o0);Object.assign(o,f.patch);logE(o,"تصحيح مطابقة: "+q.title+" — "+f.label);
    if(await save(o,"مهمة مطابقة: "+q.title)&&await mark(q,"fix",{note:f.label}))after()});
  document.querySelectorAll("#sheet [data-qa]").forEach(b=>b.onclick=async()=>{const q=Q(b.dataset.qa);if(await mark(q,"accept",{note:q.accept}))after()});
  document.querySelectorAll("#sheet [data-qi]").forEach(b=>b.onclick=async()=>{const q=Q(b.dataset.qi);if(await mark(q,"info"))after()});
  document.querySelectorAll("#sheet [data-qu]").forEach(b=>b.onclick=async()=>{const q=Q(b.dataset.qu),x=clone(q);delete x.done;delete x.how;delete x.at;delete x.by;delete x.note;if(await put("quests",x)){QSEEN.delete(q.id);after()}});
  document.querySelectorAll("#sheet [data-qb]").forEach(b=>b.onclick=async()=>{const q=Q(b.dataset.qb),m=(q.check||{}).month||"2026-11";
    if(!await ask("تسجيل:\n"+q.adj.map(a=>`${a.amount>=0?"مكافأة":"خصم"} ${nf(Math.abs(a.amount))} — ${a.mk}`).join("\n"),{ok:"سجّل"}))return;
    for(const a of q.adj)if(!ST.adj.some(x=>x.mk===a.mk&&Math.abs(n(x.amount)-n(a.amount))<1&&(x.date||"").startsWith(m)))if(!await put("adj",{id:"A"+uid(),mk:a.mk,date:m+"-30",amount:n(a.amount),note:a.note||(n(a.amount)>=0?"مكافأة":"خصم")+" "+mAr(m)}))return;
    after()});
  document.querySelectorAll("#sheet [data-qn]").forEach(b=>b.onclick=()=>{const q=Q(b.dataset.qn),c=q.create;form();Object.assign(W.o,{service:c.service,marketer:c.marketer,supplier:c.supplier||"",pax:c.pax||1,date:c.date||W.o.date,joPct:c.joPct??W.o.joPct,sale:c.sale??"",cost:c.cost??"",status:c.status||"مؤكد"});if(c.mkFix)W.o.mkFix=c.mkFix;W.pctT=1;W.fixT=1;step();toast("املأ اسم العميل والبيع والتكلفة ثم احفظ")});
  if(fresh.length){const xp=fresh.reduce((a,id)=>a+n((Q(id)||{}).xp),0);qBoom(`+${xp} XP`);toast(s.left?`🎉 أحسنت! باقي ${s.left} ${s.left===1?"مهمة":"مهام"}`:"🏆 خلصت كل المهام!")}}
