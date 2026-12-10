/* ---------- render ---------- */
const render=()=>{cancelAnimationFrame(rq);rq=requestAnimationFrame(renderNow)};
const TABS={d:"اللوحة",o:"الطلبات",g:"الأفواج",f:"المالية",r:"التقارير",s:"الإعدادات"};
function tabOK(t){if(t==="f")return can("fin");if(t==="s")return can("set");return true}
function renderNow(){CC=new WeakMap();syncMe();$("hT").textContent=lists.gen.company;if($("logo").getAttribute("src")!==LOGO)$("logo").src=LOGO;
  const R=myRole();$("rlc").textContent=ROLE[R].n+(ME.mk?" · "+ME.mk:"");
  document.querySelectorAll("#nav button").forEach(b=>{b.hidden=R==="pending"||!tabOK(b.dataset.t);b.classList.toggle("on",b.dataset.t===F.tab)});
  if(!tabOK(F.tab))F.tab="d";
  $("fbar").hidden=F.tab==="s"||R==="pending";$("qbox").hidden=F.tab!=="o";$("add").hidden=!can("w")||!["d","o","g"].includes(F.tab);
  if(!ready){$("main").innerHTML='<div class="card mu">جارٍ تحميل البيانات…</div>';return}
  if(R==="pending"){$("main").innerHTML=`<div class="card"><b>حسابك بانتظار التفعيل</b><div class="mu" style="margin-top:6px;line-height:1.9">اطلب من مدير النظام أن يحدد دورك من الإعدادات ← المستخدمون والصلاحيات. بعدها ستظهر لك الأقسام المناسبة تلقائيًا.</div></div>`;return}
  ({d:vDash,o:vOrders,g:vGroups,f:vFin,r:vReports,s:vSettings})[F.tab]()}

/* ---------- dashboard ---------- */
function alertRow(a){const L={e:["عاجل","bad"],w:["تنبيه","warn"],i:["معلومة","mu"]}[a.sev];
  return`<div class="card row al ${a.sev}" ${a.o?`data-id="${esc(a.o.id)}"`:a.g?`data-grp="${esc(a.g.id)}"`:a.pl?`data-pl="1"`:""}><span>${tag(L[0],L[1])} ${a.o?`<b>${esc(a.o.id)} · ${esc(a.o.client)}</b><br>`:""}<span class="mu">${esc(a.msg)}</span></span><span class="mu">←</span></div>`}
function vDash(){const L=filt(),T=S(L),fx=n(lists.fx.rate),own=can("own"),al=alerts(),ex=can("all")?EXPF().reduce((a,x)=>a+expE(x),0):0;
  const g=agg(L,o=>(o.date||"").slice(0,7)).slice(-6),up=VO().filter(o=>LIVE(o)&&!isC(o)&&trv(o)&&daysTo(trv(o))>=0&&daysTo(trv(o))<=30).sort((a,b)=>trv(a).localeCompare(trv(b)));
  const pend=can("w")?VO().filter(isP):[];
  let h=qBanner()+(pend.length?`<div class="card row pendc" id="pendc"><span>⏳ <b>${pend.length}</b> ${pend.length===1?"طلب معلق":"طلبات معلقة"} لاستكمال البيانات (بلا مورد) — خارج كل الحسابات</span><span class="mu">أكمِلها ←</span></div>`:"")+`<div class="strip"><div class="card row" id="fxc"><span>💱 1 ريال = <b>${nf4(fx)}</b> جنيه <span class="mu">(${dSh(lists.fx.date)})</span></span>${tag(fxAge()>7?"يحتاج تحديث":"محدّث",fxAge()>7?"bad":"ok")}</div>
   <div class="card row"><span>🔔 تنبيهات: <b>${al.length}</b> ${al.filter(a=>a.sev==="e").length?`· <b class="bad">${al.filter(a=>a.sev==="e").length} عاجلة</b>`:""}</span><span class="mu">${rangeTxt()}</span></div></div>`;
  if(own){const m=lists.meta.marketers[ME.mk]||{},cm=today().slice(0,7),ms=S(VO().filter(o=>LIVE(o)&&(o.date||"").startsWith(cm))).sale;
    h+=`<div class="kg">${kpi("مبيعاتي",fm(T.sale),1)}${kpi("عمولتي",fm(T.mk),2)}${(()=>{const aj=adjSum(ME.mk),cr=mkCredit(ME.mk),rem=T.mkDue+aj-cr;return(Math.abs(aj)>0.004?kpi(aj>=0?"مكافآتي":"خصومات عليّ",fm(Math.abs(aj)),0,aj>=0?"ok":"bad"):"")+kpi("المصروف لي",fm(T.jm+cr))+kpi("المتبقي لي",fm(rem),0,rem>0.5?"warn":"")})()}${kpi("طلباتي",T.n,0,"",T.pax+" معتمر")}${kpi("مديونيات عملائي",fm(T.debt),0,T.debt>0.5?"bad":"")}</div>
    ${n(m.target)?`${sep("هدف هذا الشهر")}<div class="card"><div class="row"><span>${fm(ms)} من ${fm(m.target)}</span><b>${pct(ms,n(m.target))}</b></div>${prog(ms,n(m.target))}</div>`:""}`}
  else{const acc=can("fin")?coAccounts().reduce((a,x)=>a+x.balE,0):null,pl=can("fin")?partnerLedger().rows.reduce((a,r)=>a+r.balE,0):0,net=T.jo+T.fxd+sf()-ex-adjSum();
    h+=`<div class="kg">${kpi("إجمالي المبيعات",fm(T.sale),1,"",`≈ ${nf(T.sale/fx)} ر.س`)}${kpi("ربح جو عمرة",fm(T.jo),2)}${kpi("صافي الربح",fm(net),0,net<0?"bad":"ok","بعد المصروفات وفروق العملة ومكافآت المسوقين")}${kpi("ربح المسوقين",fm(T.mk))}${kpi("الطلبات",T.n,0,"",`${T.pax} معتمر · ${T.cx} ملغي · ${T.q} عرض سعر`)}${kpi("مديونيات العملاء",fm(T.debt),0,T.debt>0.5?"bad":"")}${kpi("مستحق للموردين",fm(T.supDue),0,T.supDue>0.5?"bad":"")}${acc!==null?kpi("رصيد خزينة الشركة",fm(acc),0,"","حسابات الشركة بالجنيه"):""}${acc!==null&&Math.abs(pl)>0.5?kpi(pl>0?"عهدة لدى الشريك":"مستحق للشريك",fm(Math.abs(pl)),0,"warn","لم تُسوَّ بعد"):""}</div>`}
  if(!own&&can("fin"))h+=dashFull(L,T);
  h+=`${sep("تنبيهات تحتاج متابعة")}${al.slice(0,F.allA?99:6).map(alertRow).join("")||'<div class="card ok">✅ لا توجد تنبيهات.</div>'}${al.length>6&&!F.allA?`<button class="btn s" id="allA" style="width:100%">عرض كل التنبيهات (${al.length})</button>`:""}
  ${sep("رحلات خلال 30 يومًا")}${up.slice(0,8).map(o=>{const c=C(o),d=daysTo(trv(o));return`<div class="card row" data-id="${esc(o.id)}"><span><b>${esc(o.client)}</b> ${tag(paxOf(o)+" معتمر")}<br><span class="mu">${esc(o.id)} · ${esc(o.service)} · ${dSh(trv(o))}</span></span><span style="text-align:left">${tag(d===0?"اليوم":"بعد "+d+" يوم",d<=7?"bad":"")}<br><b class="${cls(c.debt)}" style="font-size:13px">${c.debt>0.5?"عليه "+fm(c.debt):"مسدد"}</b></span></div>`}).join("")||'<div class="card mu">لا توجد رحلات قريبة.</div>'}
  ${sep("حالة الطلبات")}<div class="chips">${STS.map(x=>`<span>${x} <b>${filtAll().filter(o=>(o.status||"جديد")===x).length}</b></span>`).join("")}</div>
  ${sep("المبيعات الشهرية (ج.م)")}<div class="card">${bars(g.map(x=>({l:mAr(x.k),v:x.sale})))}</div>
  ${sep("أعلى الخدمات ربحًا (ج.م)")}<div class="card">${bars(agg(L,o=>o.service).sort((a,b)=>b.profit-a.profit).slice(0,5).map(x=>({l:x.k,v:x.profit})))}</div>`;
  if(!own)h+=`${sep("أكبر مديونيات العملاء")}${L.filter(o=>C(o).debt>0.5).sort((a,b)=>C(b).debt-C(a).debt).slice(0,5).map(o=>`<div class="card row" data-id="${esc(o.id)}"><span><b>${esc(o.client)}</b><br><span class="mu">${esc(o.id)} · ${esc(o.service)}</span></span><b class="bad">${fm(C(o).debt)}</b></div>`).join("")||'<div class="card mu">لا توجد مديونيات 🎉</div>'}`;
  $("main").innerHTML=h;
  $("fxc").onclick=()=>{if(can("set")){F.tab="s";F.ss="fx";render()}};const aa=$("allA");if(aa)aa.onclick=()=>{F.allA=1;render()};const qb=$("qban");if(qb)qb.onclick=()=>qOpen();const pc=$("pendc");if(pc)pc.onclick=()=>{F.tab="o";F.st=PN;render()};bindCards($("main"))}
const fxAge=()=>Math.max(0,daysTo(today())-daysTo(lists.fx.date||today()));

/* ---------- orders ---------- */
const OC=["رقم الطلب","الحالة","التاريخ","تاريخ السفر","الخدمة","التفاصيل","العميل","الجوال","المعتمرون","الفوج","المورد","المسوق","التكلفة (أصلية)","عملة التكلفة","البيع (أصلي)","عملة البيع","سعر الصرف","التكلفة (ج.م)","البيع (ج.م)","الربح الكلي","ربح جو عمرة","ربح المسوق","المحصّل من العميل","مدفوع للمورد","مديونية العميل","مستحق للمورد","موعد السداد"];
function orderRow(o){const c=C(o),x=isC(o)||isP(o)?0:1;const r=[o.id,isP(o)?"معلق — ينقصه المورد":o.status||"جديد",o.date||"",trv(o),o.service||"",o.details||"",o.client||"",o.phone||"",paxOf(o),(grp(o.group)||{}).name||"",supFull(o.supplier),o.marketer||"",c.costN,c.kc,c.saleN,c.sc,c.r,x*c.costE,x*c.saleE,x*c.profit,x*c.jo,x*c.mk,c.cliPaid,c.cs+c.js-c.sjo-c.scl,c.debt,c.supDue,o.due||""];r._id=o.id;return r}
function orderTotal(list){const t=S(list);return["الإجمالي (بدون عروض الأسعار · الملغي خارج المبيعات والأرباح)","","","","","","","",t.pax,"","","","","","","","",t.cost,t.sale,t.profit,t.jo,t.mk,t.cs+t.cj-t.jcl-t.scl,t.cs+t.js-t.sjo-t.scl,t.debt-t.cred,t.supDue-t.supOver,""]}
const matchQ=o=>{const q=norm(F.q);return!q||norm([o.id,o.client,o.phone,o.supplier,o.marketer,o.service,o.details,(o.travelers||[]).join(" ")].join(" ")).includes(q)};
const stF=o=>!F.st||(F.st===PN?isP(o):(o.status||"جديد")===F.st&&!isP(o));
const curOrders=()=>filtAll().filter(matchQ).filter(stF).sort((a,b)=>b.id.localeCompare(a.id));
const ordersSpec=()=>{const L=curOrders();return{name:"الطلبات",title:"سجل الطلبات",cols:OC,rows:L.map(orderRow),total:orderTotal(L)}};
function orderCard(o){const c=C(o),st=o.status||"جديد",t=trv(o);
  return`<div class="card oc ${isC(o)?"cx":""}" data-id="${esc(o.id)}"><div class="row"><b>${esc(o.id)} · ${esc(o.client)}</b><span>${isP(o)?tag("⏳ معلق","warn"):tag(st,STC[st])} ${tag(o.service)}</span></div>${isP(o)?`<div class="warn" style="margin:4px 0">ينقصه المورد — لا يدخل في أي حسابات حتى تُكمل بياناته</div>`:""}
  <div class="mu">${esc(o.details||"")}</div><div class="mu">📅 ${dSh(o.date)}${t?" · ✈️ "+dSh(t):""} · 👥 ${paxOf(o)}${o.group&&grp(o.group)?" · فوج "+esc(grp(o.group).name):""}</div>
  <div class="mu">المورد: ${esc(supFull(o.supplier)||"—")}${c.kc==="SAR"?" ("+fc(c.costN,"SAR")+")":""} · المسوق: ${esc(o.marketer||"—")}</div>
  <div class="row" style="margin-top:6px"><span>البيع ${fm(c.saleE)}</span><b class="${cls(c.debt)}">${c.debt<-0.5?"رصيد دائن "+fm(-c.debt):"مديونية "+fm(Math.max(c.debt,0))}</b></div>
  <div class="row mu"><span>مستحق للمورد: <b class="${cls(c.supDue)}">${fm(Math.max(c.supDue,0))}</b></span><span>ربحنا ${fm(c.jo)}</span></div>
  <div class="row" style="margin-top:8px;justify-content:flex-end">${acts(o.id)}</div></div>`}
function vOrders(){const L=curOrders(),sp=ordersSpec();
  const head=(can("set")&&syncLast()?`<div class="mu" style="margin-bottom:6px">آخر مزامنة مع لافابل: ${esc(syncLast())}</div>`:"")+`<div class="pills">${[["","الكل"],...STS.map(s=>[s,s]),[PN,"⏳ معلق"]].map(s=>`<button data-st="${s[0]}" class="${F.st===s[0]?"on":""}">${s[1]} <small>${s[0]?filtAll().filter(matchQ).filter(o=>s[0]===PN?isP(o):(o.status||"جديد")===s[0]&&!isP(o)).length:filtAll().filter(matchQ).length}</small></button>`).join("")}</div>
  <div class="row" style="margin-bottom:10px"><div class="pills" style="margin:0"><button data-v="table" class="${F.view==="table"?"on":""}">📊 جدول</button><button data-v="cards" class="${F.view==="cards"?"on":""}">🗂 بطاقات</button></div><div class="row">${can("set")?`<button class="btn" id="sy" title="قراءة فقط من لافابل">🔄 مزامنة لافابل</button>`:""}<button class="btn g" id="xo">Excel</button><button class="btn" id="po">PDF</button></div></div>`;
  const CC=["رقم الطلب","الحالة","العميل","البيع","التكلفة","ربح جو عمرة","المحصّل","المتبقي على العميل","المورد","المسوق","التاريخ","الخدمة","إجراءات"];
  const crow=o=>{const c=C(o),p=isP(o),k=isC(o)||p?0:1,x=[o.id,p?"⏳ معلق — ينقصه المورد":o.status||"جديد",o.client||"",k*c.saleE,k*c.costE,k*c.jo,c.cliPaid,c.debt,o.supplier?supFull(o.supplier):"—",o.marketer||"—",o.date||"",o.service||"",{h:acts(o.id),t:""}];x._id=o.id;x._cls=isC(o)?"cx":p?"pend":"";return x};
  const live=L.filter(o=>LIVE(o)),sm=(f,all)=>live.reduce((a,o)=>a+(all||!isC(o)?f(C(o)):0),0),ctot=["الإجمالي","","",sm(c=>c.saleE),sm(c=>c.costE),sm(c=>c.jo),sm(c=>c.cliPaid,1),sm(c=>c.debt,1),"","","","",""];
  const body=F.view==="table"?'<div class="mu" style="margin-bottom:6px">اضغط على أي طلب لعرض تفاصيله كاملة. (كل الأعمدة التفصيلية متاحة في Excel/PDF.)</div>'+table(CC,L.map(crow),ctot):(L.map(orderCard).join("")||'<div class="card mu">لا توجد طلبات مطابقة.</div>');
  $("main").innerHTML=head+body;
  document.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{F.view=b.dataset.v;render()});document.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>{F.st=b.dataset.st;render()});
  if($("sy"))$("sy").onclick=syncRun;$("xo").onclick=()=>xlsx([sp],`طلبات-${today()}.xlsx`);$("po").onclick=()=>pdf(sp,`طلبات-${today()}.pdf`,true);bindCards($("main"))}

/* ---------- groups ---------- */
const gOrders=id=>VO().filter(o=>o.group===id&&LIVE(o)&&!isC(o));
function vGroups(){const G=lists.groups.slice().sort((a,b)=>(a.date||"").localeCompare(b.date||"")),past=G.filter(g=>g.date&&daysTo(g.date)<0),fut=G.filter(g=>!g.date||daysTo(g.date)>=0);
  const card=g=>{const os=gOrders(g.id),pax=os.reduce((a,o)=>a+paxOf(o),0),T=S(os),d=g.date?daysTo(g.date):null,cap=n(g.cap);
    return`<div class="card gc" data-grp="${esc(g.id)}"><div class="row"><b>🕋 ${esc(g.name)}</b>${d===null?"":tag(d<0?"انتهى":d===0?"اليوم":"بعد "+d+" يوم",d>=0&&d<=7?"bad":"")}</div>
    <div class="mu">${dAr(g.date)}${g.pkg&&pkgOf(g.pkg)?" · باقة "+esc(pkgOf(g.pkg).name):""}${g.supplier?" · "+esc(g.supplier):""}</div>
    <div class="row" style="margin-top:6px"><span>👥 <b>${pax}</b>${cap?" من "+cap:""} معتمر · ${os.length} طلب</span>${cap?`<b class="${pax>cap?"bad":pax>=cap?"ok":""}">${pax>cap?"تجاوز السعة":pax>=cap?"مكتمل":"متاح "+(cap-pax)}</b>`:""}</div>${cap?prog(pax,cap):""}
    <div class="row mu"><span>المبيعات ${fm(T.sale)}</span><span class="${cls(T.debt)}">مديونيات ${fm(T.debt)}</span></div></div>`};
  $("main").innerHTML=`<div class="row"><b style="font-size:17px">الأفواج والرحلات (${G.length})</b>${can("w")&&can("all")?'<button class="btn" id="gAdd">＋ فوج جديد</button>':""}</div>
   <div class="mu" style="margin:4px 0 8px">اربط الطلبات بفوج من خطوة «الخدمة» عند إضافة الطلب، ليظهر عدد المعتمرين وتوزيع الغرف وكشف الأسماء.</div>
   ${sep("الأفواج القادمة")}<div class="gg">${fut.map(card).join("")||'<div class="card mu">لا توجد أفواج قادمة. أضف فوجًا بتاريخ السفر وسعته.</div>'}</div>
   ${past.length?sep("أفواج سابقة")+'<div class="gg">'+past.reverse().map(card).join("")+"</div>":""}`;
  const a=$("gAdd");if(a)a.onclick=()=>groupForm();bindCards($("main"))}
function groupForm(id){const g=id?clone(grp(id)):{id:"G"+uid(),name:"",date:"",cap:"",pkg:"",supplier:"",note:""};
  open(`<div class="row"><b>${id?"تعديل فوج":"فوج جديد"}</b><button class="btn s" id="x">إغلاق</button></div>
  <label for="g_n">اسم الفوج</label><input id="g_n" value="${esc(g.name)}" placeholder="مثال: فوج منتصف يناير">
  <div class="two"><div><label for="g_d">تاريخ السفر</label><input id="g_d" type="date" value="${esc(g.date)}"></div><div><label for="g_c">السعة (عدد المعتمرين)</label><input id="g_c" type="number" inputmode="numeric" value="${esc(g.cap)}"></div></div>
  <div class="two"><div><label for="g_p">الباقة (اختياري)</label><select id="g_p">${opts(lists.packages.map(p=>[p.id,p.name]),g.pkg,1)}</select></div><div><label for="g_s">المورد (اختياري)</label><select id="g_s">${opts(lists.suppliers,g.supplier,1)}</select></div></div>
  <label for="g_t">ملاحظات</label><textarea id="g_t" rows="2">${esc(g.note)}</textarea><button class="btn" id="g_ok" style="width:100%;margin-top:12px">حفظ الفوج</button>`);
  $("x").onclick=close;$("g_ok").onclick=()=>{g.name=$("g_n").value.trim();g.date=$("g_d").value;g.cap=n($("g_c").value)||"";g.pkg=$("g_p").value;g.supplier=$("g_s").value;g.note=$("g_t").value.trim();
    if(!g.name)return toast("اكتب اسم الفوج",1);if(!g.date)return toast("حدد تاريخ السفر",1);
    const i=lists.groups.findIndex(x=>x.id===g.id);if(i<0)lists.groups.push(g);else lists.groups[i]=g;saveLists((id?"تعديل":"إضافة")+" الفوج «"+g.name+"»");close();toast("تم حفظ الفوج ✓")}}
function groupDetail(id){const g=grp(id);if(!g)return;const os=gOrders(id),pax=os.reduce((a,o)=>a+paxOf(o),0),T=S(os),rooms={};
  os.forEach(o=>{const r=(o.meta||{}).room||"غير محدد";rooms[r]=rooms[r]||{o:0,p:0};rooms[r].o++;rooms[r].p+=paxOf(o)});
  const names=[];os.forEach(o=>{const t=(o.travelers||[]).filter(Boolean);if(t.length)t.forEach(x=>names.push([x,o.client,o.id,(o.meta||{}).room||""]));else names.push([o.client+" (+"+(paxOf(o)-1)+")",o.client,o.id,(o.meta||{}).room||""])});
  const spec={name:"كشف "+g.name,title:"كشف فوج: "+g.name,sub:dAr(g.date)+" · "+pax+" معتمر",cols:["م","الاسم","صاحب الطلب","رقم الطلب","الغرفة"],rows:names.map((r,i)=>[String(i+1),...r])};
  const fspec={name:"مالية "+g.name,title:"ملخص مالي: "+g.name,cols:["رقم الطلب","العميل","المعتمرون","الغرفة","البيع (ج.م)","المحصّل","مديونية","مستحق للمورد"],rows:os.map(o=>{const c=C(o);return[o.id,o.client,paxOf(o),(o.meta||{}).room||"",c.saleE,c.cliPaid,c.debt,c.supDue]}),total:["الإجمالي","",pax,"",T.sale,T.cs+T.cj,T.debt,T.supDue]};
  open(`<div class="row"><b>🕋 ${esc(g.name)}</b><button class="btn s" id="x">إغلاق</button></div><div class="mu">${dAr(g.date)}${g.note?" · "+esc(g.note):""}</div>
  <div class="kg" style="margin-top:10px">${kpi("المعتمرون",pax+(n(g.cap)?" / "+g.cap:""),1)}${kpi("الطلبات",os.length)}${kpi("المبيعات",fm(T.sale))}${kpi("مديونيات",fm(T.debt),0,"bad")}</div>${n(g.cap)?prog(pax,n(g.cap)):""}
  ${sep("توزيع الغرف")}<div class="chips">${Object.entries(rooms).map(([r,v])=>`<span>${esc(r)} <b>${v.o}</b> طلب · ${v.p} فرد</span>`).join("")||'<span class="mu">—</span>'}</div>
  ${sep("الطلبات")}${table(fspec.cols,fspec.rows.map((r,i)=>{r._id=os[i].id;return r}),fspec.total)}
  ${sep("كشف الأسماء")}${table(spec.cols,spec.rows)}
  <div class="row" style="margin-top:12px"><button class="btn" id="gp">PDF كشف الأسماء</button><button class="btn g" id="gx">Excel</button>${can("w")&&can("all")?'<button class="btn s" id="ge">تعديل</button><button class="btn s bad" id="gd">حذف الفوج</button>':""}</div>`);
  $("x").onclick=close;$("gp").onclick=()=>pdf(spec,`كشف-${g.name}.pdf`);$("gx").onclick=()=>xlsx([spec,fspec],`فوج-${g.name}.xlsx`);
  const ge=$("ge");if(ge){ge.onclick=()=>groupForm(id);$("gd").onclick=async()=>{if(!await ask(`حذف الفوج «${g.name}»؟ الطلبات المرتبطة به تبقى كما هي لكن بدون فوج.`,{danger:1,ok:"حذف"}))return;
    lists.groups=lists.groups.filter(x=>x.id!==id);for(const o0 of orders.filter(o=>o.group===id)){const o=clone(o0);o.group="";await save(o)}saveLists("حذف الفوج «"+g.name+"»");close()}}
  bindCards($("sheet"))}
