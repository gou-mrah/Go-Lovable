/* ---------- اللوحة: المختصر المفيد فقط ----------
   رقم رئيسي (ربح جو عمرة للفترة) + ما يحتاج إجراء + المسوقون + رحلات قريبة + ثلاث أرصدة.
   التفاصيل في صفحاتها: الموقف المالي (المالية)، الرسوم والخدمات (التقارير)، التنبيهات كاملة (نافذة). */
const fr=v=>nf(Math.round(n(v)))+" ج.م";
function inPer(a,b,fn){const f=F.from,t=F.to;F.from=a;F.to=b;try{return fn()}finally{F.from=f;F.to=t}}
function prevPer(){if(!F.from||!F.to)return null;const m=F.from.slice(0,7);if(F.from!==m+"-01"||F.to.slice(0,7)!==m)return null;const p=addM(m,-1);return[p+"-01",lastDay(p),mAr(p)]}
const perTxt=()=>{const v=($("fQk")||{}).value;return{m:"هذا الشهر",pm:"الشهر الماضي",30:"آخر 30 يومًا",y:"هذه السنة"}[v]||(F.from||F.to?rangeTxt():"منذ البداية")};
function actItems(){const A=[],go=(t,x)=>()=>{Object.assign(F,x||{});F.tab=t;render()};
  if(can("all")&&ST.quests.length){const s=qStats();if(s.left)A.push(["🎯",`مهام المطابقة: باقي <b>${s.left}</b> من ${s.Q.length}`,()=>qOpen(),"warn"])}
  const pend=can("w")?VO().filter(isP):[];if(pend.length)A.push(["⏳",`<b>${pend.length}</b> ${pend.length===1?"طلب معلق":"طلبات معلقة"} بلا مورد — خارج الحسابات`,go("o",{st:PN}),"warn"]);
  if(can("fin")){let nb=0;try{nb=bkLines().filter(l=>l.st==="new").length}catch(e){}if(nb)A.push(["🏦",`<b>${nb}</b> حركة بنكية لم تُربط`,go("f",{fin:"rc"}),"warn"])}
  if(fxAge()>7&&can("set"))A.push(["💱",`سعر الصرف قديم (${dSh(lists.fx.date)}) — ${nf4(lists.fx.rate)}`,go("s",{ss:"fx"}),"bad"]);
  const al=alerts(),e=al.filter(a=>a.sev==="e").length;if(al.length)A.push(["🔔",`<b>${al.length}</b> تنبيه${e?` · <b class="bad">${e} عاجل</b>`:""}`,alertsSheet,e?"bad":""]);
  return A}
function alertsSheet(){const al=alerts();open(`<div class="row"><b>🔔 التنبيهات (${al.length})</b><button class="btn s" id="x">إغلاق</button></div>${al.map(alertRow).join("")||'<div class="card ok">✅ لا توجد تنبيهات.</div>'}`);$("x").onclick=close;bindCards($("sheet"))}
function vDash(){const own=can("own"),L=filt(),T=S(L),A=actItems(),pp=prevPer();let h="";
  const tile=(l,v,tone,id,sub)=>`<div class="ht1 ${id?"clk":""}" ${id?`id="${id}"`:""}><small>${l}</small><b class="${tone||""}">${v}</b>${sub?`<small>${sub}</small>`:""}</div>`;
  if(own){const aj=adjSum(ME.mk),cr=mkCredit(ME.mk),rem=T.mkDue+aj-cr,m=lists.meta.marketers[ME.mk]||{},cm=today().slice(0,7),ms=S(VO().filter(o=>LIVE(o)&&(o.date||"").startsWith(cm))).sale;
    h+=`<div class="hero"><small>عمولتي — ${esc(perTxt())}</small><b>${fr(T.mk+aj)}</b><div class="hsub"><span>${T.n} طلب</span><span>مبيعات ${fm(T.sale)}</span>${Math.abs(aj)>0.004?`<span>${aj>=0?"مكافأة":"خصم"} ${fm(Math.abs(aj))}</span>`:""}</div></div>
    <div class="tiles">${tile("المتبقي لي",fr(rem),rem>0.5?"warn":"ok")}${tile("المصروف لي",fr(T.jm+cr))}${tile("مديونيات عملائي",fr(T.debt),T.debt>0.5?"bad":"")}</div>
    ${n(m.target)?`<div class="card"><div class="row"><span>🎯 هدف هذا الشهر</span><b>${pct(ms,n(m.target))}</b></div>${prog(ms,n(m.target))}<div class="mu">${fm(ms)} من ${fm(m.target)}</div></div>`:""}`}
  else{const net=joNet(T),pv=pp?inPer(pp[0],pp[1],()=>joNet(S(filt()))):null,ch=pv!=null&&Math.abs(pv)>0.5?(net-pv)/Math.abs(pv)*100:null;
    h+=`<div class="hero"><small>ربح جو عمرة — ${esc(perTxt())}</small><b>${fr(net)}</b>${ch!=null?`<span class="hch ${ch>=0?"up":"dn"}">${ch>=0?"▲":"▼"} ${Math.abs(ch).toFixed(0)}% عن ${esc(pp[2])}</span>`:""}
     <div class="hsub"><span>مبيعات ${fr(T.sale)}</span><span>${T.n} طلب · ${T.pax} معتمر</span><span>المسوقون ${fr(T.mk+adjSum())}</span>${Math.abs(drawSum())>0.5?`<span>مسحوبات ${esc(OWNER())} ${fr(drawSum())} · المتبقي له ${fr(net-drawSum())}</span>`:""}</div></div>`;
    if(can("fin")){const acc=coAccounts().reduce((a,x)=>a+x.balE,0),D=S(VO().filter(LIVE));
      h+=`<div class="tiles">${tile("خزينة الشركة",fr(acc),acc<0?"bad":"","t_acc")}${tile("على العملاء",fr(D.debt),D.debt>0.5?"warn":"ok","t_debt","كل الفترات")}${tile("للموردين",fr(D.supDue),D.supDue>0.5?"bad":"ok","t_sup","كل الفترات")}</div>`}}
  if(A.length)h+=`<div class="card act"><b class="acth">يحتاج إجراء</b>${A.map((a,i)=>`<div class="ai ${a[3]}" data-ai="${i}"><span>${a[0]}</span><span>${a[1]}</span><span class="mu">←</span></div>`).join("")}</div>`;
  else h+=`<div class="card ok" style="text-align:center">✅ لا شيء يحتاج إجراء</div>`;
  if(!own){const mk=agg(L,o=>o.marketer).filter(x=>x.k!==UNK).map(x=>({k:x.k,n:x.n,v:x.mk+adjSum(x.k),j:x.jo})).sort((a,b)=>b.v-a.v),mx=Math.max(1,...mk.map(x=>x.v));
    if(mk.length)h+=`${sep("المسوقون — "+esc(perTxt()))}<div class="card mkl">${mk.slice(0,F.allM?99:6).map(x=>`<div class="mkr" data-mk="${esc(x.k)}"><span class="mkn">${esc(x.k)}</span><span class="mu">${x.n} طلب</span><span class="mkb"><i style="width:${Math.max(3,x.v/mx*100)}%"></i></span><b>${nf(Math.round(x.v))}</b></div>`).join("")}${mk.length>6&&!F.allM?`<button class="btn s" id="allM" style="width:100%;margin-top:6px">عرض الكل (${mk.length})</button>`:""}<div class="mu" style="margin-top:6px">المستحق لكل مسوق شامل المكافآت · اضغط الاسم لكشف حسابه</div></div>`}
  const up=VO().filter(o=>LIVE(o)&&!isC(o)&&trv(o)&&daysTo(trv(o))>=0&&daysTo(trv(o))<=14).sort((a,b)=>trv(a).localeCompare(trv(b)));
  if(up.length)h+=`${sep("رحلات خلال 14 يومًا")}${up.slice(0,5).map(o=>{const c=C(o),d=daysTo(trv(o));return`<div class="card row trp" data-id="${esc(o.id)}"><span><b>${esc(o.client)}</b> <span class="mu">· ${paxOf(o)} · ${esc(o.service)}</span></span><span>${tag(d===0?"اليوم":d===1?"غدًا":"بعد "+d+" يوم",d<=3?"bad":"")} ${c.debt>0.5?`<b class="bad">عليه ${fm(c.debt)}</b>`:'<span class="ok">مسدد</span>'}</span></div>`}).join("")}${up.length>5?`<div class="mu" style="text-align:center">+ ${up.length-5} رحلات أخرى في صفحة الطلبات</div>`:""}`;
  $("main").innerHTML=h;
  document.querySelectorAll("[data-ai]").forEach(e=>e.onclick=A[+e.dataset.ai][2]);
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
  on("t_acc",()=>{F.tab="f";F.fin="tr";render()});on("t_debt",()=>{F.tab="f";F.fin="pos";render()});on("t_sup",()=>{F.tab="f";F.fin="pos";render()});on("allM",()=>{F.allM=1;render()});
  document.querySelectorAll("[data-mk]").forEach(e=>e.onclick=()=>{F.tab="f";F.fin="st";F.stK="marketer";F.stP=e.dataset.mk;render()});
  bindCards($("main"))}
