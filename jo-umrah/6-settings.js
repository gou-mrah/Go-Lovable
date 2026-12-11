/* ---------- settings ---------- */
const SC={services:{f:[["icon","الأيقونة (رمز تعبيري)","text"]],use:o=>o.service,fld:"service"},
 suppliers:{f:[["company","اسم الشركة (المورد غالبًا شركة، والاسم أعلاه هو المسؤول عنها)","text"],["alias","اسم/أسماء كما تظهر في كشف البنك (مفصولة بفاصلة)","text"],["cur","عملة التعامل والتسديد للمورد","cur"],["bank","اسم البنك","text"],["holder","اسم صاحب الحساب","text"],["acc","رقم الحساب / IBAN","text"],["phone","رقم الجوال","tel"],["note","ملاحظات","text"]],use:o=>o.supplier,fld:"supplier"},
 marketers:{f:[["phone","رقم الجوال","tel"],["pct","نسبة جو عمرة الافتراضية %","number"],["alias","اسم/أسماء كما تظهر في كشف البنك (مفصولة بفاصلة)","text"],["svcPct","نسبة جو عمرة حسب الخدمة (مثال: حجز فندق:40؛ حجز طيران:50)","text"],["fixPax","عمولة ثابتة للمسوق عن كل معتمر (ج.م) — بدل النسبة","number"],["target","الهدف الشهري للمبيعات (ج.م)","number"]],use:o=>o.marketer,fld:"marketer"},
 sources:{f:[["cur","عملة الحساب","cur"],["kind","نوع الحساب","kind"],["owner","صاحب الحساب الشخصي (للحساب الشخصي فقط)","text"],["open","الرصيد الافتتاحي (لحسابات الشركة فقط)","number"],["off","الحالة","off"],["note","ملاحظات","text"]],use:o=>(o.payments||[]).some(p=>p.source)?o.payments.map(p=>p.source):[],fld:"source"},
 expCats:{f:[],use:()=>null,fld:null}};
function applyTheme(t){const r=document.documentElement;if(t==="auto")r.removeAttribute("data-theme");else r.dataset.theme=t;try{localStorage.setItem("jt",t)}catch(e){}}
function vSettings(){const T=[["gen","⚙️ عام"],["services","🧾 الخدمات"],["suppliers","🏢 الموردون"],["marketers","🤝 المسوقون"],["sources","🏦 الحسابات"],["expCats","🏷 فئات المصروفات"],["packages","📦 الباقات"],["fx","💱 العملات"],["audit","🔍 التدقيق"],
  ...(can("users")&&(ME.owner||ME.edit||!U)?[["users","👥 المستخدمون"]]:[]),["log","📜 السجل"],["trash","🗑 السلة"],...(can("data")?[["data","💾 البيانات"]]:[])];
  if(!T.some(t=>t[0]===F.ss))F.ss="gen";
  $("main").innerHTML=`<div class="pills">${T.map(t=>`<button data-ss="${t[0]}" class="${F.ss===t[0]?"on":""}">${t[1]}</button>`).join("")}</div><div id="set"></div>`;
  document.querySelectorAll("[data-ss]").forEach(b=>b.onclick=()=>{F.ss=b.dataset.ss;render()});
  const V={gen:sGen,packages:sPkg,fx:sFx,audit:sAudit,users:sUsers,log:sLog,trash:sTrash,data:sData};(V[F.ss]||(()=>sList(F.ss)))()}
const usedBy=(k,nm)=>orders.filter(o=>{const u=SC[k].use(o);return Array.isArray(u)?u.includes(nm):u===nm}).length+(k==="sources"?ST.expenses.filter(x=>x.source===nm).length:k==="expCats"?ST.expenses.filter(x=>x.cat===nm).length:0);
function sList(k){const c=SC[k],M=lists.meta[k]||{};
  $("set").innerHTML=`<div class="row"><b>${LBL[k]} (${lists[k].length})</b><button class="btn" data-ae="${k}|">＋ إضافة</button></div>${sep(LBL[k])}`+(lists[k].map((nm,i)=>{const m=M[nm]||{},u=usedBy(k,nm);
    const info=k==="sources"?[CUR[acCur(nm)],"افتتاحي "+nf(acOpen(nm)),m.note]:[k==="suppliers"&&m.cur?CUR[cc(m.cur)]:"",k==="suppliers"?m.bank:"",k==="suppliers"?m.acc:"",m.phone,k==="marketers"&&m.pct!=null?"نسبة جو عمرة "+m.pct+"%":"",k==="marketers"&&m.target?"الهدف "+fm(m.target):"",m.note];
    return`<div class="card row"><span>${k==="services"?`<span style="font-size:24px">${esc(m.icon||svcIcon(nm))}</span> `:""}<b>${esc(k==="suppliers"?supFull(nm):nm)}</b><br><span class="mu">${[...info,u?u+" استخدام":""].filter(Boolean).map(esc).join(" · ")||"—"}</span></span><span class="ac"><button class="ib" data-ae="${k}|${i}">✎ تعديل</button><button class="ib d" data-dl="${k}|${i}">🗑</button></span></div>`}).join("")||'<div class="card mu">القائمة فارغة.</div>');
  document.querySelectorAll("[data-ae]").forEach(b=>b.onclick=()=>{const[k2,i]=b.dataset.ae.split("|");editItem(k2,i)});
  document.querySelectorAll("[data-dl]").forEach(b=>b.onclick=async()=>{const[k2,i]=b.dataset.dl.split("|"),nm=lists[k2][+i],u=usedBy(k2,nm);
    if(!await ask(u?`«${nm}» مستخدم في ${u} سجل. سيبقى اسمه في السجلات القديمة. حذفه من القائمة؟`:`حذف «${nm}»؟`,{danger:1,ok:"حذف"}))return;
    lists[k2].splice(+i,1);if(lists.meta[k2])delete lists.meta[k2][nm];saveLists("حذف «"+nm+"» من "+LBL[k2]);toast("تم الحذف")})}
function editItem(k,i){const c=SC[k],isNew=i===""||i==null,old=isNew?"":lists[k][+i],m=((lists.meta[k]||{})[old])||{};
  open(`<div class="row"><b>${isNew?"إضافة":"تعديل"} — ${LBL[k]}</b><button class="btn s" id="x">إغلاق</button></div><label for="e_name">الاسم</label><input id="e_name" value="${esc(old)}">
  ${c.f.map(f=>`<label for="e_${f[0]}">${f[1]}</label>${f[2]==="cur"?curSel(`id="e_${f[0]}"`,m.cur||acCur(old)):f[2]==="off"?`<select id="e_${f[0]}"><option value="">نشط</option><option value="1" ${m.off?"selected":""}>موقوف — يبقى بتاريخه ولا يظهر في الاختيارات الجديدة</option></select>`:f[2]==="kind"?`<select id="e_${f[0]}"><option value="co" ${(m.kind||(old?acKind(old):"co"))==="co"?"selected":""}>حساب الشركة</option><option value="pr" ${(m.kind||(old?acKind(old):"co"))==="pr"?"selected":""}>حساب شخصي — أموال الشركة فيه عهدة وما يُدفع منه دَين على الشركة</option></select>`:`<input id="e_${f[0]}" type="${f[2]}" ${f[2]==="number"?'inputmode="decimal"':""} value="${esc(m[f[0]]??"")}">`}`).join("")}
  <button class="btn" id="e_save" style="width:100%;margin-top:14px">حفظ</button>`);
  $("x").onclick=close;
  $("e_save").onclick=async()=>{const name=$("e_name").value.trim();if(!name)return toast("الاسم مطلوب",1);
    if(lists[k].some((x,j)=>x===name&&(isNew||j!==+i)))return toast("الاسم موجود مسبقًا",1);
    const nm={};c.f.forEach(f=>{const v=$("e_"+f[0]).value.trim();if(v!=="")nm[f[0]]=f[2]==="number"?n(v):v});
    if(lists.meta[k]){}else if(k!=="expCats")lists.meta[k]={};
    if(isNew)lists[k].push(name);else{lists[k][+i]=name;if(old!==name){if(lists.meta[k])delete lists.meta[k][old];await rename(k,old,name)}}
    if(lists.meta[k])lists.meta[k][name]=nm;close();saveLists((isNew?"إضافة":"تعديل")+" «"+name+"» في "+LBL[k]);toast("تم الحفظ ✓")}}
async function rename(k,a,b){const f=SC[k].fld;
  for(const o0 of orders){const o=clone(o0);let ch=false;if(f&&o[f]===a){o[f]=b;ch=true}if(k==="sources")(o.payments||[]).forEach(p=>{if(p.source===a){p.source=b;ch=true}});if(ch)await save(o)}
  if(k==="sources"||k==="expCats")for(const x0 of ST.expenses){const x=clone(x0);const fl=k==="sources"?"source":"cat";if(x[fl]===a){x[fl]=b;await put("expenses",x)}}
  if(k==="sources")for(const t0 of ST.transfers){const t=clone(t0);let ch=false;if(t.from===a){t.from=b;ch=true}if(t.to===a){t.to=b;ch=true}if(ch)await put("transfers",t)}
  /* الدفعات المجمّعة: الجهة أو الحساب */
  const bt={suppliers:"sup",marketers:"mk"}[k];
  for(const b0 of ST.bulk){const x=clone(b0);let ch=false;if(bt&&x.type===bt&&x.party===a){x.party=b;ch=true}if(k==="sources"&&x.source===a){x.source=b;ch=true}if(ch)await put("bulk",x)}
  if(k==="marketers")for(const a0 of ST.adj)if(a0.mk===a){const x=clone(a0);x.mk=b;await put("adj",x)}
  /* كشوف البنك المستوردة على هذا الحساب */
  if(k==="sources")for(const d0 of ST.bank)if(d0.acct===a){const x=clone(d0);x.acct=b;await put("bank",x)}
  /* الأفواج والباقات (تُحفظ مع الإعدادات بعد الإعادة) */
  if(k==="suppliers"){lists.groups.forEach(g=>{if(g.supplier===a)g.supplier=b});lists.packages.forEach(p=>{if(p.supplier===a)p.supplier=b})}
  /* ربط المستخدم بدور «مسوق» */
  if(k==="marketers"&&Object.values(ROLES.u||{}).some(r=>r&&r.mk===a)){const u=clone(ROLES.u||{});Object.values(u).forEach(r=>{if(r&&r.mk===a)r.mk=b});
    try{if(db)await db.doc("settings/roles").set({u});ROLES={u}}catch(e){toast("غُيّر الاسم، لكن تعذر تحديث ربط المستخدم بالمسوق — حدّثه من المستخدمون والصلاحيات",1)}}
  /* قواعد مطابقة البنك المتعلّمة */
  if(["suppliers","marketers","sources"].includes(k)&&BR.rules.some(r=>r.name===a)){BR.rules=BR.rules.map(r=>r.name===a?{...r,name:b}:r);if(db)db.doc("settings/bankrules").set(clone(BR)).catch(()=>{})}}
function sGen(){const g=lists.gen,th=document.documentElement.dataset.theme||"auto";
  $("set").innerHTML=`<div class="card"><b>بيانات الشركة والنظام</b><label for="g_c">اسم الشركة (يظهر في الترويسة والمستندات)</label><input id="g_c" value="${esc(g.company)}">
  <div class="two"><div><label for="g_p">بادئة رقم الطلب</label><input id="g_p" value="${esc(g.prefix)}" maxlength="6"></div><div><label for="g_d">نسبة جو عمرة الافتراضية %</label><input id="g_d" type="number" value="${g.defPct}"></div></div>
  <div class="two"><div><label for="g_a">تنبيه قبل السفر بـ (يوم)</label><input id="g_a" type="number" value="${g.alertDays}"></div><div><label for="g_q">صلاحية عرض السعر (يوم)</label><input id="g_q" type="number" value="${g.quoteDays}"></div></div>
  <label for="g_oa">أسماء/أرقام حساباتك الشخصية كما تظهر في الكشوف (لاكتشاف التحويلات الداخلية، بفاصلة)</label><input id="g_oa" value="${esc(g.ownAlias||"")}" placeholder="SHADI AHMED, 100065208401">
  <label for="g_o">احتساب عمولة المسوق</label><select id="g_o"><option value="sale" ${g.commOn!=="collect"?"selected":""}>عند البيع (كامل العمولة فور تسجيل الطلب)</option><option value="collect" ${g.commOn==="collect"?"selected":""}>عند التحصيل (بنسبة ما حصّله العميل فعليًا)</option></select>
  <label for="g_cl">إقفال الحسابات حتى تاريخ (لا يُعدَّل شيء قبله إلا بتأكيد المدير)</label><div class="cur"><input id="g_cl" type="date" value="${esc(g.closedUntil||"")}"><button class="btn s" id="g_cm" type="button">إقفال الشهر الماضي</button></div>
  <div class="mu" style="margin-top:6px">الطلب القادم: <b>${esc(nextId())}</b></div><button class="btn" id="g_s" style="width:100%;margin-top:10px">حفظ الإعدادات</button></div>
  ${sep("المظهر")}<div class="pills">${[["auto","تلقائي"],["light","☀️ فاتح"],["dark","🌙 داكن"]].map(t=>`<button data-th="${t[0]}" class="${th===t[0]?"on":""}">${t[1]}</button>`).join("")}</div>`;
  $("g_s").onclick=()=>{const p=($("g_p").value||"JU").replace(/[^A-Za-z]/g,"").toUpperCase()||"JU";
    lists.gen={...lists.gen,commOn:$("g_o").value,ownAlias:$("g_oa").value.trim(),closedUntil:$("g_cl").value||"",company:$("g_c").value.trim()||"جو عمرة",prefix:p,defPct:Math.min(100,Math.max(0,n($("g_d").value))),alertDays:Math.max(1,n($("g_a").value)||30),quoteDays:Math.max(1,n($("g_q").value)||7)};saveLists("تعديل الإعدادات العامة");toast("تم حفظ الإعدادات ✓")};
  $("g_cm").onclick=()=>{const d=new Date();d.setDate(0);$("g_cl").value=isoL(d);toast("اضغط «حفظ الإعدادات» لتثبيت الإقفال")};
  document.querySelectorAll("[data-th]").forEach(b=>b.onclick=()=>{applyTheme(b.dataset.th);render()})}
function sPkg(){$("set").innerHTML=`<div class="row"><b>الباقات (${lists.packages.length})</b><button class="btn" id="pkA">＋ باقة</button></div><div class="mu" style="margin:4px 0">الباقة تملأ المورد والتكلفة وسعر البيع تلقائيًا حسب نوع الغرفة وعدد المعتمرين عند إضافة الطلب. الأسعار للفرد الواحد.</div>
  ${lists.packages.map(p=>`<div class="card"><div class="row"><b>📦 ${esc(p.name)}</b><span class="ac"><button class="ib" data-pe="${p.id}">✎ تعديل</button><button class="ib d" data-pd="${p.id}">🗑</button></span></div>
   <div class="mu">${esc(p.service||"")}${p.supplier?" · "+esc(p.supplier):""}${p.days?" · "+p.days+" يوم":""}</div>
   <div class="chips">${ROOMS.filter(r=>p.prices&&p.prices[r]&&(n(p.prices[r].c)||n(p.prices[r].s))).map(r=>`<span>${r}: تكلفة <b>${fc(p.prices[r].c,p.costCur)}</b> · بيع <b>${fc(p.prices[r].s,p.saleCur)}</b></span>`).join("")}</div></div>`).join("")||'<div class="card mu">لا توجد باقات بعد.</div>'}`;
  $("pkA").onclick=()=>pkgForm();document.querySelectorAll("[data-pe]").forEach(b=>b.onclick=()=>pkgForm(b.dataset.pe));
  document.querySelectorAll("[data-pd]").forEach(b=>b.onclick=async()=>{const p=pkgOf(b.dataset.pd);if(p&&await ask(`حذف الباقة «${p.name}»؟`,{danger:1,ok:"حذف"})){lists.packages=lists.packages.filter(x=>x.id!==p.id);saveLists("حذف الباقة «"+p.name+"»")}})}
function pkgForm(id){const p=id?clone(pkgOf(id)):{id:"P"+uid(),name:"",service:lists.services[0],supplier:"",days:"",costCur:"EGP",saleCur:"EGP",prices:{}};
  open(`<div class="row"><b>${id?"تعديل باقة":"باقة جديدة"}</b><button class="btn s" id="x">إغلاق</button></div>
  <label for="p_n">اسم الباقة</label><input id="p_n" value="${esc(p.name)}" placeholder="مثال: عمرة 15 يوم اقتصادي">
  <div class="two"><div><label for="p_s">الخدمة</label><select id="p_s">${opts(lists.services,p.service)}</select></div><div><label for="p_u">المورد</label><select id="p_u">${opts(lists.suppliers,p.supplier,1)}</select></div></div>
  <div class="two"><div><label for="p_d">عدد الأيام</label><input id="p_d" type="number" value="${esc(p.days)}"></div><div class="two"><div><label for="p_cc">عملة التكلفة</label>${curSel('id="p_cc"',p.costCur)}</div><div><label for="p_sc">عملة البيع</label>${curSel('id="p_sc"',p.saleCur)}</div></div></div>
  ${sep("الأسعار للفرد")}${ROOMS.map(r=>`<div class="two"><div><label for="pc_${r}">${r} — التكلفة</label><input id="pc_${r}" type="number" inputmode="decimal" value="${esc(((p.prices||{})[r]||{}).c||"")}"></div><div><label for="ps_${r}">${r} — البيع</label><input id="ps_${r}" type="number" inputmode="decimal" value="${esc(((p.prices||{})[r]||{}).s||"")}"></div></div>`).join("")}
  <button class="btn" id="p_ok" style="width:100%;margin-top:12px">حفظ الباقة</button>`);
  $("x").onclick=close;$("p_ok").onclick=()=>{p.name=$("p_n").value.trim();if(!p.name)return toast("اكتب اسم الباقة",1);p.service=$("p_s").value;p.supplier=$("p_u").value;p.days=n($("p_d").value)||"";p.costCur=cc($("p_cc").value);p.saleCur=cc($("p_sc").value);
    p.prices={};ROOMS.forEach(r=>{const c=n($("pc_"+r).value),s=n($("ps_"+r).value);if(c||s)p.prices[r]={c,s}});if(!Object.keys(p.prices).length)return toast("أدخل سعرًا لنوع غرفة واحد على الأقل",1);
    const i=lists.packages.findIndex(x=>x.id===p.id);if(i<0)lists.packages.push(p);else lists.packages[i]=p;saveLists((id?"تعديل":"إضافة")+" الباقة «"+p.name+"»");close();toast("تم حفظ الباقة ✓")}}
function audit(){const out=[],push=(sev,o,msg)=>out.push({sev,o,msg});
  if(fxAge()>7)out.push({sev:"w",msg:`سعر الصرف الرسمي لم يُحدَّث منذ ${fxAge()} يومًا`});
  orders.filter(LIVE).forEach(o=>{const c=C(o),pay=o.payments||[];if(isC(o))return;
    if(c.profit<0)push("e",o,"الطلب يحقق خسارة (التكلفة أعلى من سعر البيع)");
    if(c.debt<-0.5)push("w",o,`العميل دفع أكثر من المطلوب بمقدار ${fm(-c.debt)}`);
    if(c.supDue<-0.5)push("w",o,`دُفع للمورد أكثر من التكلفة بمقدار ${fm(-c.supDue)}`);
    if(c.cash<-0.5)push("e",o,"المدفوع من جو عمرة أكبر من المحصّل من العميل — رصيد نقدي سالب على الطلب");
    if(c.mkDue<-0.5)push("w",o,"عمولة المسوق المصروفة أكبر من المستحق");
    if(!o.phone)push("i",o,"لا يوجد رقم جوال للعميل");
    if(!o.marketer&&c.mk>0)push("i",o,"ربح مسوق بدون تحديد مسوق");
    if(pay.some(p=>(CASH[p.type])&&!p.source))push("i",o,"دفعة نقدية بدون تحديد الحساب — لن تظهر في رصيد حساب محدد");
    if(pay.some(p=>p.date&&p.date<o.date))push("w",o,"توجد دفعة بتاريخ أقدم من تاريخ الطلب");
    if(n(o.joPct)<0||n(o.joPct)>100)push("e",o,"نسبة جو عمرة خارج النطاق 0–100");
    if(n(o.sale)>0&&c.debt<=0.5&&c.supDue<=0.5&&c.mkDue<=0.5&&(o.status||"جديد")!=="مكتمل")push("i",o,"الطلب مسدد بالكامل — يمكن تحويله إلى «مكتمل»")});
  const ph={};orders.forEach(o=>{const p=String(o.phone||"").replace(/\D/g,"");if(p)(ph[p]=ph[p]||new Set()).add((o.client||"").trim())});
  Object.entries(ph).forEach(([p,s])=>{if(s.size>1)out.push({sev:"w",msg:`نفس الجوال ${p} مسجل لأكثر من اسم: ${[...s].join("، ")}`})});
  return out.sort((a,b)=>"ewi".indexOf(a.sev)-"ewi".indexOf(b.sev))}
function sAudit(){const a=[...alerts(),...audit()];
  $("set").innerHTML=`<div class="card"><b>🔍 تدقيق البيانات والتنبيهات</b><div class="mu">يفحص كل الطلبات بحثًا عن تناقضات مالية وحقول ناقصة ومواعيد تحتاج متابعة. اضغط أي ملاحظة لفتح الطلب.</div></div>`+(a.map(alertRow).join("")||'<div class="card ok">✅ لا توجد ملاحظات — البيانات سليمة.</div>');bindCards($("set"))}
function sFx(){const f=lists.fx,age=fxAge();
  $("set").innerHTML=`<div class="card"><div class="row"><b>سعر الصرف الرسمي (ريال ← جنيه)</b>${tag(f.note||"")}</div><div style="font-size:26px;font-weight:800;margin:6px 0">1 ريال = ${nf4(f.rate)} جنيه</div>
  <div class="mu">آخر تحديث: ${dAr(f.date)} <b class="${age>7?"bad":"ok"}">(${age<1?"اليوم":"منذ "+age+" يومًا"})</b><br>السعر يُثبَّت على كل طلب وقت إنشائه، وتحديثه لا يغيّر الطلبات القديمة. الفرق بين سعر الطلب وسعر الدفع الفعلي يظهر في «فروق العملة».</div></div>
  ${sep("تحديث السعر")}<div class="card"><div class="two"><div><label for="x_r">السعر الجديد (جنيه لكل 1 ريال)</label><input id="x_r" type="number" step="0.0001" inputmode="decimal" value="${f.rate}"></div><div><label for="x_d">التاريخ</label><input id="x_d" type="date" value="${today()}"></div></div>
  <label for="x_n">المصدر / ملاحظة</label><input id="x_n" value="${esc(f.note)}"><button class="btn" id="x_s" style="width:100%;margin-top:10px">حفظ السعر</button></div>
  ${sep("محوّل العملات")}<div class="card"><div class="two"><div><label for="c_s">ريال سعودي</label><input id="c_s" type="number" inputmode="decimal"></div><div><label for="c_e">جنيه مصري</label><input id="c_e" type="number" inputmode="decimal"></div></div></div>
  ${sep("سجل الأسعار")}${table(["التاريخ","السعر","المصدر"],(f.history||[]).slice().reverse().map(h=>[h.date,nf4(h.rate),h.note||""]))}`;
  $("x_s").onclick=()=>{const r=n($("x_r").value);if(!(r>1&&r<100))return toast("أدخل سعرًا صحيحًا",1);const d=$("x_d").value||today(),nt=$("x_n").value.trim();
    lists.fx={rate:r,date:d,note:nt,history:[...(lists.fx.history||[]),{rate:r,date:d,note:nt}].slice(-90)};saveLists("تحديث سعر الصرف إلى "+nf4(r));toast("تم تحديث سعر الصرف ✓")};
  const s=$("c_s"),e=$("c_e"),r=n(lists.fx.rate);s.oninput=()=>e.value=s.value?r2(n(s.value)*r):"";e.oninput=()=>s.value=e.value?r2(n(e.value)/r):""}
function sUsers(){const ids=[...new Set([...PEOPLE.map(p=>p.id),...Object.keys(ROLES.u||{})])].filter(Boolean);needNames(ids);
  const RO=[["pending","بدون صلاحية"],["acc","محاسب"],["mk","مسوق"],["view","مشاهد"]];
  $("set").innerHTML=`<div class="card"><b>👥 المستخدمون والصلاحيات</b><div class="mu" style="line-height:1.9;margin-top:4px">مالك الصفحة ومن تشاركه بصلاحية «محرر» يحصلون على دور <b>مدير</b> تلقائيًا. من تشاركه بصلاحية «مساهم» يظهر هنا بعد أول فتح للصفحة، فحدد دوره:<br>• <b>محاسب</b>: كل شيء عدا المستخدمين والبيانات.<br>• <b>مسوق</b>: طلباته فقط وعمولته وكشف حسابه.<br>• <b>مشاهد</b>: يطّلع على كل شيء بدون تعديل.<br>الأدوار تتحكم فيما يظهر لكل مستخدم داخل النظام، ولا تُعد حماية كاملة من شخص متمرس تقنيًا لديه صلاحية «مساهم».</div></div>
  ${ids.filter(i=>i!==ME.id).map(i=>{const r=(ROLES.u||{})[i]||{role:"pending"},p=PEOPLE.find(x=>x.id===i)||{};return`<div class="card"><div class="row"><b>${esc(who(i))}</b><span class="mu">آخر دخول ${dSh(p.seen)}</span></div>
   <div class="two"><div><label for="ur_${i}">الدور</label><select id="ur_${i}" data-ur="${i}">${opts(RO,r.role)}</select></div><div><label for="um_${i}">اسم المسوق المرتبط</label><select id="um_${i}" data-um="${i}">${opts(lists.marketers,r.mk,1)}</select></div></div></div>`}).join("")||'<div class="card mu">لم يفتح أحد غيرك الصفحة بعد. شاركها من زر المشاركة بصلاحية «مساهم» ثم اطلب منهم فتحها.</div>'}
  ${ids.filter(i=>i!==ME.id).length?'<button class="btn" id="ur_s" style="width:100%">حفظ الصلاحيات</button>':""}`;
  const b=$("ur_s");if(b)b.onclick=async()=>{const u={...(ROLES.u||{})};document.querySelectorAll("[data-ur]").forEach(s=>{const i=s.dataset.ur;u[i]={role:s.value,mk:$("um_"+i).value}});
    const bad=Object.entries(u).find(([i,r])=>r.role==="mk"&&!r.mk);if(bad)return toast("اختر اسم المسوق لكل مستخدم بدور «مسوق»",1);
    try{if(db)await db.doc("settings/roles").set({u});ROLES={u};logW("تعديل صلاحيات المستخدمين");toast("تم حفظ الصلاحيات ✓");render()}catch(e){toast("تعذر الحفظ: إدارة الصلاحيات للمالك والمحررين فقط",1)}}}
function sLog(){needNames([...new Set(LOGS.map(l=>l.who))]);
  $("set").innerHTML=`<div class="row" style="margin-bottom:8px"><b>📜 سجل النشاط (آخر ${LOGS.length} عملية)</b><button class="btn g" id="lx">Excel</button></div>`+table(["الوقت","المستخدم","العملية","المرجع"],LOGS.map(l=>{const r=[new Date(l.t).toLocaleString("ar-EG"),who(l.who),l.x,l.ref||""];if(orders.some(o=>o.id===l.ref))r._id=l.ref;return r}));
  $("lx").onclick=()=>xlsx([{name:"السجل",title:"سجل النشاط",cols:["الوقت","المستخدم","العملية","المرجع"],rows:LOGS.map(l=>[new Date(l.t).toLocaleString("ar-EG"),who(l.who),l.x,l.ref||""])}],`سجل-${today()}.xlsx`);bindCards($("set"))}
function sTrash(){const L=ST.trash.slice().sort((a,b)=>(b.deletedAt||"").localeCompare(a.deletedAt||""));needNames([...new Set(L.map(t=>t.deletedBy))]);
  $("set").innerHTML=`<div class="row" style="margin-bottom:8px"><b>🗑 سلة المحذوفات (${L.length})</b>${L.length&&can("data")?'<button class="btn s bad" id="trE">تفريغ السلة</button>':""}</div>
  ${L.map(t=>`<div class="card row"><span><b>${esc(t.id)} · ${esc(t.client)}</b><br><span class="mu">${esc(t.service)} · ${fm(calc(t).saleE)} · حُذف ${t.deletedAt?new Date(t.deletedAt).toLocaleString("ar-EG"):""} بواسطة ${esc(who(t.deletedBy))}</span></span><span class="ac">${can("w")?`<button class="ib" data-tr="${esc(t.id)}">↩ استرجاع</button>`:""}${can("data")?`<button class="ib d" data-tp="${esc(t.id)}">حذف نهائي</button>`:""}</span></div>`).join("")||'<div class="card mu">السلة فارغة.</div>'}`;
  document.querySelectorAll("[data-tr]").forEach(b=>b.onclick=()=>restoreOrder(b.dataset.tr));
  document.querySelectorAll("[data-tp]").forEach(b=>b.onclick=async()=>{if(await ask(`حذف ${b.dataset.tp} نهائيًا؟ لا يمكن التراجع.`,{danger:1,ok:"حذف نهائي"}))del("trash",b.dataset.tp,"حذف نهائي للطلب "+b.dataset.tp)});
  const e=$("trE");if(e)e.onclick=async()=>{if(await askText("للتأكيد اكتب كلمة: حذف")!=="حذف")return toast("لم يتم التفريغ");for(const t of ST.trash.slice())await del("trash",t.id);logW("تفريغ سلة المحذوفات");toast("تم تفريغ السلة")}}
function sData(){const pc=orders.reduce((a,o)=>a+(o.payments||[]).length,0),cl=new Set(orders.map(o=>norm(o.client))).size;
  $("set").innerHTML=`<div class="card"><b>☁️ كيف تُحفظ بياناتك؟</b><div class="mu" style="line-height:1.9;margin-top:6px">كل طلب ومصروف وتحويل ودفعة مجمّعة يُحفظ فور الضغط على «حفظ» كسجل مستقل في قاعدة بيانات هذه الصفحة على خوادم Claude، وكذلك الإعدادات والباقات والأفواج وسعر الصرف. تبقى البيانات بعد إغلاق الصفحة وتظهر من أي جهاز، وتتحدث فورًا عند كل من تشاركهم الصفحة بصلاحية «مساهم» فأعلى. المرفقات تُحفظ في مخزن ملفات الصفحة نفسها.</div>
  <div style="margin-top:6px">الحالة الآن: <b class="${db?"ok":"bad"}">${db?"متصل ومحفوظ سحابيًا":"غير متصل (بيانات مؤقتة)"}</b></div></div>
  <div class="kg">${kpi("الطلبات",orders.length)}${kpi("الدفعات",pc)}${kpi("العملاء",cl)}${kpi("المصروفات",ST.expenses.length)}${kpi("في السلة",ST.trash.length)}</div>${sep("النسخ الاحتياطي")}
  <div class="card"><div class="row"><span><b>تنزيل نسخة احتياطية</b><br><span class="mu">ملف JSON بكل البيانات والإعدادات</span></span><button class="btn g" id="d_ex">تنزيل</button></div></div>
  <div class="card"><b>استرجاع نسخة</b><div class="mu">يدمج البيانات (السجل بنفس الرقم يُستبدل)</div><input type="file" id="d_im" accept=".json,application/json" style="margin-top:8px"></div>
  ${sep("منطقة الخطر")}<div class="card row"><span><b class="bad">نقل كل الطلبات إلى السلة</b><br><span class="mu">يمكن الاسترجاع من السلة</span></span><button class="btn s bad" id="d_del">نقل الكل</button></div>`;
  $("d_ex").onclick=()=>{lists.gen.lastBackup=today();saveLists();dl(`نسخة-احتياطية-${today()}.json`,new Blob([JSON.stringify({v:5,orders,lists,expenses:ST.expenses,transfers:ST.transfers,bulk:ST.bulk,trash:ST.trash,bank:ST.bank,adj:ST.adj,bankrules:BR},null,1)],{type:"application/json"}))};
  $("d_im").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=async()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.orders))throw 0;
    if(!await ask(`استيراد ${d.orders.length} طلب${d.expenses?` و${d.expenses.length} مصروف`:""}${d.bank?` و${d.bank.length} شهر من كشوف البنك`:""}؟`,{ok:"استيراد"}))return;
    for(const o of d.orders)if(o&&o.id)await save(o);for(const k of["expenses","transfers","bulk","trash","bank","adj"])for(const x of(d[k]||[]))if(x&&x.id)await put(k,x);
    if(d.bankrules&&Array.isArray(d.bankrules.rules)){BR={rules:d.bankrules.rules.slice(-200)};try{if(db)await db.doc("settings/bankrules").set(clone(BR))}catch(x){toast("تعذر استرجاع قواعد مطابقة البنك",1)}}
    if(d.lists){lists=mergeLists(d.lists);await saveLists()}logW("استيراد نسخة احتياطية");toast("تم الاسترجاع ✓")}catch(x){toast("ملف غير صالح",1)}};r.readAsText(f)};
  $("d_del").onclick=async()=>{if(await askText("للتأكيد اكتب كلمة: حذف")!=="حذف")return toast("لم يتم النقل");for(const o of orders.slice()){await put("trash",{...clone(o),deletedAt:new Date().toISOString(),deletedBy:ME.id||""});await del("orders",o.id)}logW("نقل كل الطلبات إلى السلة");toast("نُقلت كل الطلبات إلى السلة")}}
