/* ---------- service templates ---------- */
const SVC={"عمرة":[["title","عنوان البرنامج"],["days","عدد الأيام","number"],["travel","تاريخ السفر","date"],["room","نوع الغرفة","sel:"+ROOMS.join(",")+",سويت"]],
"فندق":[["hotel","اسم الفندق"],["city","المدينة","sel:مكة المكرمة,المدينة المنورة,جدة"],["nights","عدد الليالي","number"],["travel","تاريخ الوصول","date"],["room","نوع الغرفة","sel:"+ROOMS.join(",")+",سويت"]],
"طيران":[["from","من"],["to","إلى"],["dep","تاريخ الذهاب","date"],["ret","تاريخ العودة","date"]],
"تأشيرة":[["vtype","نوع التأشيرة"]],
"قطار":[["from","من","sel:مكة المكرمة,المدينة المنورة,جدة,مطار جدة"],["to","إلى","sel:مكة المكرمة,المدينة المنورة,جدة,مطار جدة"],["dep","تاريخ الرحلة","date"]]};
const ICON={"عمرة":"🕋","فندق":"🏨","طيران":"✈️","تأشيرة":"🛂","قطار":"🚄","نقل":"🚌"};
const tplFor=s=>SVC[Object.keys(SVC).find(k=>(s||"").includes(k))]||[["free","التفاصيل"]];
const svcIcon=s=>((lists.meta.services||{})[s]||{}).icon||(Object.entries(ICON).find(([k])=>(s||"").includes(k))||[])[1]||"🧾";

/* ---------- order wizard ---------- */
let W=null;
function form(id,dup){if(!can("w"))return;const ex=orders.find(x=>x.id===id),base=ex?clone(ex):{date:today(),joPct:n(lists.gen.defPct)||65,payments:[],pax:1};
  base.meta=base.meta||{};if(ex&&!Object.keys(base.meta).length&&base.details)base.meta.note=base.details;
  if(ex&&base.travel&&!base.meta.travel&&!base.meta.dep){const tf=tplFor(base.service).map(f=>f[0]);if(tf.includes("travel"))base.meta.travel=base.travel;else if(tf.includes("dep"))base.meta.dep=base.travel}
  base.costCur=cc(base.costCur);base.saleCur=cc(base.saleCur);base.status=base.status||"جديد";if(!n(base.rate))base.rate=n(lists.fx.rate);base.travelers=base.travelers||[];
  if(dup&&ex){base.payments=[];base.date=today();base.rate=n(lists.fx.rate);base.status="جديد";base.log=[];base.files=[];base.cancel=null;base.rseq=0;base.due="";delete base.plat;delete base.inst;delete base.stg}
  if(can("own"))base.marketer=ME.mk;
  W={edit:!!ex&&!dup,orig:ex&&!dup?clone(ex):null,o:base,step:1,pt:0,pay:{c_sup:"",c_jo:"",c_sup_cur:"EGP",c_jo_cur:"EGP",date:today(),source:base.source||""}};if(!W.edit)base.id=nextId();
  open(`<div class="row"><b id="wt"></b><button class="btn s" id="x">إغلاق</button></div><div id="prog"></div><div id="wz"></div>
  <div class="row" style="margin-top:14px;flex-wrap:nowrap"><button class="btn s" id="wb">→ السابق</button><button class="btn" id="wn" style="flex:1"></button></div>`);
  $("x").onclick=close;$("wb").onclick=()=>{W.step--;step()};$("wn").onclick=next;step()}
function step(){const o=W.o,s=W.step,tt=["الخدمة","العميل","الماليات","المراجعة"];
  $("wt").textContent=(W.edit?"تعديل ":"طلب جديد ")+o.id;
  $("prog").innerHTML=`<div class="stp">${tt.map((t,i)=>`<div class="${i+1===s?"on":i+1<s?"dn":""}"><b>${i+1<s?"✓":i+1}</b>${t}</div>`).join("")}</div>`;
  $("wb").style.visibility=s>1?"visible":"hidden";$("wn").textContent=s<4?"التالي ←":(W.edit?"✓ حفظ التعديلات":"✓ حفظ الطلب");
  $("wz").innerHTML=[0,s1,s2,s3,s4][s]();bindW();$("sheet").scrollTop=0}
const wsel=(arr,v,k,add)=>`<select id="w_${k}" data-w="${k}">${opts(arr,v,1)}${add?`<option value="__new">＋ إضافة جديد…</option>`:""}</select>`;
function fld(f){const v=W.o.meta[f[0]]??"",t=f[2]||"text",full=f[0]==="free"?' style="grid-column:1/-1"':"";
  const inp=t.startsWith("sel:")?`<select id="m_${f[0]}" data-m="${f[0]}">${opts(t.slice(4).split(","),v,1)}</select>`:`<input id="m_${f[0]}" data-m="${f[0]}" type="${t}" ${t==="number"?'inputmode="numeric" min="0"':""} value="${esc(v)}">`;
  return`<div${full}><label for="m_${f[0]}">${f[1]}</label>${inp}</div>`}
function s1(){const o=W.o,pk=lists.packages.filter(p=>p.service===o.service),G=lists.groups.filter(g=>g.id===o.group||!g.date||daysTo(g.date)>=0);
  return`<label>اختر الخدمة</label><div class="svg">${lists.services.map(s=>`<button type="button" class="svb ${o.service===s?"on":""}" data-svc="${esc(s)}"><span>${esc(svcIcon(s))}</span>${esc(s)}</button>`).join("")}</div>
  <div class="two"><div><label for="w_date">تاريخ الطلب</label><input id="w_date" type="date" data-w="date" value="${o.date}"></div><div><label for="w_pax">عدد المعتمرين / الأفراد</label><input id="w_pax" type="number" min="1" inputmode="numeric" data-w="pax" value="${esc(o.pax||1)}"></div></div>
  ${o.service?`${pk.length?`<label for="w_pkg">الباقة (تملأ الأسعار تلقائيًا)</label><select id="w_pkg" data-pk>${opts(pk.map(p=>[p.id,p.name]),o.pkg,1)}</select>`:""}
  ${G.length?`<label for="w_group">الفوج</label><select id="w_group" data-w="group">${opts(G.map(g=>[g.id,g.name+" · "+dSh(g.date)]),o.group,1)}</select>`:""}
  ${sep("تفاصيل "+esc(o.service))}<div class="two">${tplFor(o.service).map(fld).join("")}</div>`:""}
  <label for="w_tr">أسماء المعتمرين (اختياري، اسم في كل سطر)</label><textarea id="w_tr" rows="3" data-tr>${esc((o.travelers||[]).join("\n"))}</textarea>
  <label for="m_note">ملاحظات إضافية</label><textarea id="m_note" rows="2" data-m="note">${esc(o.meta.note||"")}</textarea>`}
function s2(){const o=W.o,cl=[...new Set(VO().map(x=>x.client).filter(Boolean))];
  return`<label for="w_client">اسم العميل</label><input id="w_client" data-w="client" list="cl" value="${esc(o.client)}" placeholder="اكتب أو اختر عميلًا سابقًا" autocomplete="off"><datalist id="cl">${cl.map(c=>`<option value="${esc(c)}">`).join("")}</datalist>
  <div class="mu" id="cinfo"></div><div class="two"><div><label for="w_phone">الجوال</label><input id="w_phone" data-w="phone" inputmode="tel" value="${esc(o.phone)}"></div><div><label for="w_email">البريد الإلكتروني</label><input id="w_email" data-w="email" type="email" value="${esc(o.email)}"></div></div>`}
function supInfo(s){if(!s)return"";const c=supCur(s),b=supBank(s);return c||b?`<div class="mu" style="margin:-4px 0 8px">🏦 ${c?"يتعامل بـ "+CUR[c]:""}${b?" · "+esc(b):""}</div>`:`<div class="mu" style="margin:-4px 0 8px">لا توجد بيانات حساب لهذا المورد — أضفها من الإعدادات ← الموردون.</div>`}
function s3(){const o=W.o;return`<div class="two"><div><label for="w_supplier">المورد</label>${wsel(lists.suppliers.map(s=>[s,supFull(s)]),o.supplier,"supplier",1)}</div><div><label for="w_marketer">المسوق</label>${can("own")?`<input id="w_marketer" value="${esc(ME.mk)}" disabled>`:wsel(lists.marketers,o.marketer,"marketer",1)}</div></div>
  ${supInfo(o.supplier)}
  <label for="w_cost">التكلفة (مستحقة للمورد) — الإجمالي</label><div class="cur"><input id="w_cost" data-w="cost" type="number" inputmode="decimal" value="${o.cost??""}">${curSel('data-w="costCur" aria-label="عملة التكلفة"',o.costCur)}</div>
  <label for="w_sale">سعر البيع (على العميل) — الإجمالي</label><div class="cur"><input id="w_sale" data-w="sale" type="number" inputmode="decimal" value="${o.sale??""}">${curSel('data-w="saleCur" aria-label="عملة البيع"',o.saleCur)}</div>
  <div id="rtrow"><label for="w_rate">سعر الصرف المثبّت على الطلب (جنيه لكل 1 ريال)</label><div class="cur"><input id="w_rate" data-w="rate" type="number" step="0.0001" inputmode="decimal" value="${o.rate}"><button type="button" class="btn s" id="rtb">الرسمي</button></div>
  <div class="mu">السعر الرسمي: ${nf4(lists.fx.rate)} بتاريخ ${lists.fx.date}${fxAge()>7?' <b class="bad">— قديم، حدّثه من الإعدادات</b>':""}</div></div>
  <label for="w_joPct">نسبة جو عمرة من الربح: <b id="pv_p">${o.joPct}</b>%</label><input id="w_joPct" class="rg" type="range" min="0" max="100" data-w="joPct" value="${o.joPct}" ${can("own")?"disabled":""}>
  ${can("own")?"":`<label for="w_mkFix">عمولة ثابتة للمسوق (اختياري، ج.م) — تحلّ محل النسبة</label><input id="w_mkFix" data-w="mkFix" type="number" inputmode="decimal" value="${o.mkFix||""}" placeholder="مثال: 500">`}
  <div class="card" id="pv" style="margin-top:8px"></div>
  <div class="two"><div><label for="w_due">موعد سداد المتبقي (اختياري)</label><input id="w_due" type="date" data-w="due" value="${esc(o.due||"")}"></div><div><label for="w_source">حساب التحويل الافتراضي</label>${wsel(lists.sources,o.source,"source",!can("own"))}</div></div>`}
function pv(){const o=W.o,e=$("pv");if(!e)return;const c=calc({...o,status:"جديد",payments:[]}),sar=o.costCur==="SAR"||o.saleCur==="SAR",jp=c.profit>0?n(o.joPct):0;
  $("pv_p").textContent=o.joPct;$("rtrow").hidden=!sar;
  e.innerHTML=(sar?`<div class="mu">التكلفة ${fm(c.costE)} · البيع ${fm(c.saleE)} (بسعر ${nf4(c.r)})</div>`:"")+`<div class="row"><span>الربح الكلي</span><b class="${c.profit<0?"bad":"ok"}">${fm(c.profit)}</b></div><div class="split" ${c.profit<=0?'style="background:var(--bad)"':""}><i style="width:${jp}%"></i><u ${c.profit<=0?'style="background:var(--bad)"':""}></u></div><div class="row mu"><span>🟡 جو عمرة ${fm(c.jo)}</span><span>🟢 المسوق ${fm(c.mk)}</span><span>هامش ${pct(c.profit,c.saleE)}</span></div>`+pvWarn(o,c)}
function pvWarn(o,c){const w=[],fx=n(lists.fx.rate),mism=o.costCur!==o.saleCur;
  if((o.costCur==="SAR"||o.saleCur==="SAR")&&fx>0&&Math.abs(c.r-fx)/fx>0.015)w.push(`سعر الصرف المثبّت ${nf4(c.r)} يختلف عن الرسمي ${nf4(fx)} بنسبة ${(Math.abs(c.r-fx)/fx*100).toFixed(1)}% — تأكد منه أو اضغط «الرسمي».`);
  if(c.saleE>0&&c.profit<0&&-c.profit/c.saleE>0.25){let m=`خسارة كبيرة (${pct(c.profit,c.saleE)} من البيع). راجع عملة التكلفة وسعر البيع`;
    if(mism){const alt=o.costCur==="SAR"?n(o.sale)-n(o.cost):n(o.sale)-n(o.cost);m+=` — العملتان مختلفتان: لو كان الرقمان بعملة واحدة لصار الربح ${nf(alt)}`}
    w.push(m+"، وهل الأرقام إجمالية لا للفرد؟")}
  return w.length?`<div class="card" style="border-color:var(--bad);margin-top:8px">${w.map(x=>`<div class="bad">⚠️ ${esc(x)}</div>`).join("")}</div>`:""}
function rv(){const o=W.o,e=$("rv");if(!e)return;const c=calc({...o,status:"جديد",payments:[...(o.payments||[]),{type:"c_sup",amount:W.pay.c_sup,cur:W.pay.c_sup_cur},{type:"c_jo",amount:W.pay.c_jo,cur:W.pay.c_jo_cur}]});
  e.innerHTML=`<div class="row"><span>مديونية العميل بعد الدفعات</span><b class="${cls(c.debt)}">${fm(Math.max(c.debt,0))}</b></div><div class="row"><span>مستحق للمورد على جو عمرة</span><b class="${cls(c.supDue)}">${fm(Math.max(c.supDue,0))}</b></div>${o.costCur==="SAR"?`<div class="row mu"><span>المستحق للمورد بالريال</span><b>${fc(Math.max(c.supDueNat,0),"SAR")}</b></div>`:""}`}
function s4(){const o=W.o,c=calc({...o,status:"جديد"});if(!W.pt){W.pay.c_sup_cur=o.costCur;W.pay.c_jo_cur=o.saleCur}
  const am=(v,cu,e)=>fc(v,cu)+(cu==="SAR"?` ≈ ${fm(e)}`:""),SO=STS.filter(x=>x!==CN||o.status===CN);
  return`<div class="card pt"><table style="white-space:normal">${[["الخدمة",svcIcon(o.service)+" "+o.service],["التاريخ",dAr(o.date)],["العميل",o.client+(o.phone?" · "+o.phone:"")],["المعتمرون",paxOf(o)+(o.group&&grp(o.group)?" · فوج "+grp(o.group).name:"")],["المورد",supFull(o.supplier)],["المسوق",o.marketer||"—"],["سعر البيع",am(o.sale,o.saleCur,c.saleE)],["التكلفة",am(o.cost,o.costCur,c.costE)],["الربح الكلي",fm(c.profit)],["جو عمرة ("+o.joPct+"%)",fm(c.jo)],["المسوق",fm(c.mk)],["موعد السداد",o.due?dAr(o.due):"—"]].map(r=>`<tr><td class="mu">${r[0]}</td><td><b>${esc(r[1])}</b></td></tr>`).join("")}</table></div>
  <label for="w_status">حالة الطلب</label><select id="w_status" data-w="status" ${o.status===CN?"disabled":""}>${opts(SO,o.status)}</select><div class="mu">اختر «عرض سعر» إن لم يؤكد العميل بعد؛ لا يدخل في الأرقام حتى تحوّله لطلب.</div>
  ${W.edit?"":`${sep("دفعات أولية (اختياري)")}<label for="p1">العميل ← المورد</label><div class="cur"><input id="p1" data-p="c_sup" type="number" inputmode="decimal" value="${W.pay.c_sup}">${curSel('data-p="c_sup_cur" aria-label="العملة"',W.pay.c_sup_cur)}</div><label for="p2">العميل ← جو عمرة</label><div class="cur"><input id="p2" data-p="c_jo" type="number" inputmode="decimal" value="${W.pay.c_jo}">${curSel('data-p="c_jo_cur" aria-label="العملة"',W.pay.c_jo_cur)}</div><div class="two"><div><label for="p3">تاريخ الدفع</label><input id="p3" data-p="date" type="date" value="${W.pay.date}"></div><div><label for="p4">الحساب المستلِم</label><select id="p4" data-p="source">${opts(lists.sources,W.pay.source,1)}</select></div></div>`}
  <div class="card" id="rv" style="margin-top:8px"></div>`}
function applyPkg(){const o=W.o,p=pkgOf(o.pkg);if(!p)return;const room=o.meta.room&&p.prices[o.meta.room]?o.meta.room:Object.keys(p.prices)[0];if(!room)return;
  o.meta.room=o.meta.room||room;const pr=p.prices[room]||{},px=paxOf(o);o.cost=r2(n(pr.c)*px);o.sale=r2(n(pr.s)*px);o.costCur=p.costCur;o.saleCur=p.saleCur;if(p.supplier)o.supplier=p.supplier;
  if(p.days&&!o.meta.days)o.meta.days=p.days;if(!o.meta.title)o.meta.title=p.name}
function bindW(){const q=s=>document.querySelectorAll("#sheet "+s);
  q("[data-svc]").forEach(b=>b.onclick=()=>{if(W.o.service!==b.dataset.svc){W.o.service=b.dataset.svc;if(W.o.marketer&&!W.pctT){const d=mkDef(W.o.marketer,W.o.service,W.o.pax);W.o.joPct=d.pct;if(!W.fixT)W.o.mkFix=d.fix||""}const nt=W.o.meta.note;W.o.meta=nt?{note:nt}:{};W.o.pkg=""}step()});
  q("[data-m]").forEach(e=>e.oninput=()=>{W.o.meta[e.dataset.m]=e.value;if(e.dataset.m==="room"&&W.o.pkg){W.o.meta.room=e.value;applyPkg();toast("تم تحديث السعر من الباقة")}});
  q("[data-tr]").forEach(e=>e.oninput=()=>{W.o.travelers=e.value.split("\n").map(s=>s.trim()).filter(Boolean);const pe=$("w_pax");if(W.o.travelers.length>n(W.o.pax)){W.o.pax=W.o.travelers.length;if(pe)pe.value=W.o.pax}});
  q("[data-pk]").forEach(e=>e.onchange=()=>{W.o.pkg=e.value;if(e.value){applyPkg();step();toast("تم تطبيق الباقة على المورد والأسعار")}});
  q("[data-p]").forEach(e=>e.oninput=()=>{W.pay[e.dataset.p]=e.value;if(e.dataset.p.endsWith("_cur"))W.pt=1;rv()});
  const rb=$("rtb");if(rb)rb.onclick=()=>{W.o.rate=n(lists.fx.rate);$("w_rate").value=W.o.rate;pv()};
  q("[data-w]").forEach(e=>e.oninput=async()=>{const k=e.dataset.w;let v=e.value;
    if(v==="__new"){const L={supplier:"suppliers",marketer:"marketers",source:"sources"}[k],nm=(await askText("الاسم الجديد:")).trim();
      if(nm&&!lists[L].includes(nm)){lists[L].push(nm);W.o[k]=nm;if(k==="marketer"){const mp=((lists.meta.marketers||{})[nm]||{}).pct;if(mp!=null)W.o.joPct=mp}saveLists("إضافة «"+nm+"» في "+LBL[L])}else e.value=W.o[k]||"";step();return}
    W.o[k]=v;
    if(k==="costCur")W.ct=1;
    if(k==="supplier"){const sc=supCur(v);if(sc&&!W.ct&&sc!==W.o.costCur){W.o.costCur=sc;toast("عملة التكلفة صارت "+CUR[sc]+" حسب حساب المورد")}step();return}
    if(k==="pax"&&W.o.pkg)applyPkg();
    if(k==="group"&&v){const g=grp(v);if(g){if(g.pkg&&!W.o.pkg){W.o.pkg=g.pkg;applyPkg()}if(g.supplier&&!W.o.supplier)W.o.supplier=g.supplier;if(g.date&&tplFor(W.o.service).some(f=>f[0]==="travel")){W.o.meta.travel=g.date}step()}}
    if(k==="joPct")W.pctT=1;if(k==="mkFix")W.fixT=1;
    if((k==="marketer"&&v)||(k==="pax"&&W.o.marketer)){const d=mkDef(W.o.marketer,W.o.service,W.o.pax);if(!W.pctT){W.o.joPct=d.pct;const r=$("w_joPct");if(r)r.value=W.o.joPct}if(!W.fixT){W.o.mkFix=d.fix||"";const f=$("w_mkFix");if(f)f.value=W.o.mkFix}}
    if(k==="client"){const m=VO().filter(x=>norm(x.client)===norm(v)),p=m[0];
      if(p){if(!W.o.phone){W.o.phone=p.phone||"";$("w_phone").value=W.o.phone}if(!W.o.email){W.o.email=p.email||"";$("w_email").value=W.o.email}}
      $("cinfo").textContent=m.length?`عميل سابق · ${m.length} طلب · مديونيات ${fm(S(m).debt)}`:""}
    pv()});
  pv();rv()}
let saving=false;
async function next(){if(saving)return;const o=W.o,s=W.step;
  if(s===1){if(!o.service)return toast("اختر الخدمة",1);if(!(n(o.pax)>=1))return toast("عدد المعتمرين يجب أن يكون 1 على الأقل",1);const td=o.meta.travel||o.meta.dep;if(td&&td<o.date&&!await ask("تاريخ السفر أقدم من تاريخ الطلب. متابعة؟"))return}
  if(s===2){if(!(o.client||"").trim())return toast("اسم العميل مطلوب",1);if(o.phone&&String(o.phone).replace(/\D/g,"").length<7)return toast("رقم الجوال غير صحيح (7 أرقام على الأقل)",1);if(o.email&&!/^\S+@\S+\.\S+$/.test(o.email))return toast("البريد غير صحيح",1)}
  if(s===3){if(!o.supplier)return toast("اختر المورد",1);if(!(n(o.sale)>0))return toast("أدخل سعر البيع",1);if(n(o.cost)<0)return toast("التكلفة غير صحيحة",1);
    if((o.costCur==="SAR"||o.saleCur==="SAR")&&!(n(o.rate)>0))return toast("أدخل سعر الصرف",1);
    if(calc({...o,status:"جديد",payments:[]}).profit<0&&!await ask("التكلفة أعلى من سعر البيع (خسارة). متابعة؟"))return}
  if(s<4){W.step++;step();return}
  const t=tplFor(o.service),parts=t.map(f=>o.meta[f[0]]?(f[0]==="free"?o.meta[f[0]]:f[1]+": "+o.meta[f[0]]):"").filter(Boolean);if(o.meta.note)parts.push(o.meta.note);
  const out={...o,mkFix:n(o.mkFix),client:(o.client||"").trim(),details:parts.length?parts.join(" · "):o.details||"",cost:n(o.cost),sale:n(o.sale),joPct:n(o.joPct),rate:n(o.rate)||n(lists.fx.rate),costCur:cc(o.costCur),saleCur:cc(o.saleCur),status:o.status||"جديد",pax:Math.max(1,n(o.pax)||1)};
  const tf=tplFor(o.service).map(f=>f[0]);out.travel=(o.meta.travel||o.meta.dep||((grp(o.group)||{}).date)||(tf.includes("travel")||tf.includes("dep")?"":o.travel)||"");
  if(W.edit){const cur=orders.find(x=>x.id===out.id);if(cur){
    /* النموذج لا يعدّل الدفعات والمرفقات والمراحل: تؤخذ من أحدث نسخة حتى لا تضيع إضافات مستخدم آخر */
    ["payments","files","stg","inst","plat","rseq","cancel","log"].forEach(k=>{if(k in cur)out[k]=clone(cur[k]);else delete out[k]});
    const core=x=>{const y={...x};["payments","files","stg","inst","plat","rseq","cancel","log"].forEach(k=>delete y[k]);return stab(y)};
    if(W.orig&&core(cur)!==core(W.orig)&&!await ask("عدّل مستخدم آخر بيانات هذا الطلب أثناء تعديلك.\nحفظ تعديلاتك فوق تعديله؟ (الدفعات والمرفقات محفوظة في الحالتين)",{ok:"حفظ تعديلاتي"}))return}}
  saving=true;try{if(!W.edit){out.id=await freshId();["c_sup","c_jo"].forEach(k=>{if(n(W.pay[k])>0){const p={type:k,amount:n(W.pay[k]),cur:cc(W.pay[k+"_cur"]),rate:out.rate,date:W.pay.date,source:W.pay.source};if(k==="c_jo"){out.rseq=(out.rseq||0)+1;p.no=out.id+"-R"+out.rseq}out.payments=[...(out.payments||[]),p]}})}
    logE(out,W.edit?"تعديل بيانات الطلب":"إنشاء الطلب");if(!await save(out,(W.edit?"تعديل الطلب ":"إنشاء الطلب ")+out.id+" · "+out.client))return;close();toast(W.edit?"تم حفظ التعديلات ✓":isQ(out)?"تم حفظ عرض السعر ✓":"تمت إضافة الطلب ✓")}finally{saving=false}}

/* ---------- order detail ---------- */
function sumView(o,c,sar,pays){const fin=can("fin"),mkm=((lists.meta.marketers||{})[o.marketer])||{},sm=supMeta(o.supplier),cx=isC(o);
  const P=(l,v,cls,sub)=>`<div class="kp"><span class="mu">${l}</span><b class="${cls||""}">${v}</b>${sub?`<span class="mu">${sub}</span>`:""}</div>`;
  const pct=c.saleE>0?Math.max(0,Math.min(100,c.cliPaid/c.saleE*100)):0;
  const mkC=n(o.mkFix)>0?"عمولة ثابتة":(o.joPct!=null?"حصة جو عمرة "+o.joPct+"%":"");
  const party=(ic,t,nm,lines)=>`<div class="pc"><div class="mu">${ic} ${t}</div><b>${nm}</b>${lines.filter(Boolean).map(x=>`<div class="mu">${x}</div>`).join("")}</div>`;
  const parties=`<div class="pg3">${party("👤","العميل",esc(o.client||"—"),[o.phone?"📞 <span class='sel'>"+esc(o.phone)+"</span>":"📞 لا يوجد رقم","✉️ "+(o.email?"<span class='sel'>"+esc(o.email)+"</span>":"لا يوجد إيميل"),"👥 "+paxOf(o)+" مسافر"])}
   ${party("🤝","المسوق",esc(o.marketer||"— غير محدد"),[o.marketer?(mkm.phone?"📞 <span class='sel'>"+esc(mkm.phone)+"</span>":"📞 لا يوجد رقم"):"",fin||can("own")?"💰 "+fm(c.mk)+(mkC?" ("+mkC+")":""):""])}
   ${fin?party("🏢","المورد",o.supplier?esc(supFull(o.supplier)):"— غير محدد",[sm.phone?"📞 <span class='sel'>"+esc(sm.phone)+"</span>":"",supCur(o.supplier)?"يتعامل بـ "+CUR[supCur(o.supplier)]:"",supBank(o.supplier)?"🏦 "+esc(supBank(o.supplier)):""]):""}</div>`;
  const kp=`<div class="kps">${P(cx?"رسوم الإلغاء":"سعر البيع",fm(c.saleE),"",sar&&c.sc==="SAR"?fc(c.saleN,"SAR"):"")}${fin?P(cx?"غرامة المورد":"التكلفة",fm(c.costE),"",c.kc==="SAR"?fc(c.costN,"SAR")+" × "+nf4(c.r):""):""}${fin?P("الربح الإجمالي",fm(c.profit),c.profit<0?"bad":"ok"):""}${fin?P("ربح جو عمرة",fm(c.jo),"ok",o.joPct!=null&&!(n(o.mkFix)>0)?o.joPct+"% من الربح":""):""}${P("ربح المسوق",fm(c.mk),"",mkC)}</div>`;
  const pay=fin?`<div class="card"><b>💳 من دفع لمن؟</b><div class="kps k2">${P("العميل ← جو عمرة",fm(c.cj))}${P("العميل ← المورد مباشرة",fm(c.cs))}${P("جو عمرة ← المورد",fm(c.js))}${P("جو عمرة ← المسوق",fm(c.jm))}</div>${c.sjo||c.scl||c.jcl?`<div class="mu">استردادات: المورد ← جو عمرة ${fm(c.sjo)} · المورد ← العميل ${fm(c.scl)} · جو عمرة ← العميل ${fm(c.jcl)}</div>`:""}</div>`:"";
  const dueSup=Math.max(0,c.supDue),dueMk=Math.max(0,c.mkDue),dueCl=Math.max(0,c.debt);
  const debts=`<div class="card"><b>📒 المديونيات</b><div class="mu" style="margin-top:4px">المحصّل من العميل ${fm(c.cliPaid)} من ${fm(c.saleE)}</div><div class="pgb"><i style="width:${pct}%"></i></div>
   <div class="kps k2">${P("على العميل (متبقي)",c.debt<-0.5?fm(-c.debt)+" استرداد":fm(c.debt),c.debt>0.5?"bad":"ok")}${fin?P("مستحق للمورد",c.supDue<-0.5?fm(-c.supDue)+" لنا":fm(c.supDue),c.supDue>0.5?"bad":"ok",c.kc==="SAR"?fc(c.supDueNat,"SAR"):""):""}${P("مستحق للمسوق",c.mkDue<-0.5?"زيادة "+fm(-c.mkDue):fm(c.mkDue),c.mkDue>0.5?"bad":"ok")}${fin?P("رصيد نقدي لدى جو عمرة",fm(c.cash),c.cash<-0.5?"bad":""):""}</div>
   ${fin?`<div class="tt"><span>إجمالي المستحقات المطلوب سدادها (المورد + المسوق)</span><b>${fm(dueSup+dueMk)}</b></div><div class="tt"><span>ربح جو عمرة بعد الجميع</span><b class="ok">${fm(c.jo)}</b></div>`:""}${Math.abs(c.fxd)>0.5&&fin?`<div class="mu">فروق العملة: ${fm(c.fxd)}</div>`:""}</div>`;
  return parties+kp+pay+debts}
function detail(id){const o0=orders.find(x=>x.id===id);if(!o0)return;const o=clone(o0),snap=stab(o0),sv=async m=>{const cur=orders.find(x=>x.id===id);if(cur&&stab(cur)!==snap){toast("عدّل مستخدم آخر هذا الطلب للتو — فُتح بأحدث نسخة، أعد المحاولة",1);detail(id);return false}return save(o,m)};const c=C(o),pays=o.payments||[],sar=c.kc==="SAR"||c.sc==="SAR"||pays.some(p=>p.cur==="SAR"),st=o.status||"جديد",w=can("w");
  const am=(v,cu,e)=>fc(v,cu)+(cc(cu)==="SAR"?` ≈ ${fm(e)}`:""),bal=(a,b,v)=>[v<-0.5?b:a,fm(Math.abs(v)),v>0.5?"bad":"ok"];
  const rows=[[isC(o)?"رسوم الإلغاء على العميل":"سعر البيع",am(c.saleN,c.sc,c.saleE)],[isC(o)?"غرامة المورد":"التكلفة",am(c.costN,c.kc,c.costE)],...(sar?[["سعر الصرف المثبّت",nf4(c.r)]]:[]),["الربح الكلي",fm(c.profit)],["ربح جو عمرة ("+o.joPct+"%)",fm(c.jo)],["ربح المسوق",fm(c.mk)],["المحصّل من العميل",fm(c.cliPaid)],...(Math.abs(c.fxd)>0.5?[["فروق العملة",fm(c.fxd)]]:[])];
  const rows2=[bal("مديونية العميل","مستحق استرداد للعميل",c.debt),bal("مستحق للمورد","مستحق استرداد من المورد",c.supDue),...(c.kc==="SAR"?[["مستحق للمورد بالريال",fc(c.supDueNat,"SAR"),c.supDueNat>0.5?"bad":"ok"]]:[]),bal("مستحق للمسوق","زيادة مصروفة للمسوق",c.mkDue)];
  const t=trv(o),g=grp(o.group),files=o.files||[];
  open(`<div class="row"><b>${esc(o.id)} · ${esc(o.client)}</b><button class="btn s" id="x">إغلاق</button></div>
  <div class="row" style="align-items:flex-start"><span class="mu" style="flex:1;min-width:0">${esc(svcIcon(o.service))} ${esc(o.service)} — ${esc(o.details)}<br>📅 ${dAr(o.date)}${t?" · ✈️ "+dSh(t):""} · 👥 ${paxOf(o)}${g?` · <a href="#" data-grp="${esc(g.id)}">${esc(g.name)}</a>`:""}<br>${o.due?`<br>موعد السداد ${dSh(o.due)}`:""}</span>
   ${w?`<select id="d_st" style="width:auto" aria-label="حالة الطلب">${opts(STS,st)}</select>`:tag(st,STC[st])}</div>
  ${isC(o)?`<div class="card warn-b"><b>طلب ملغي</b><div class="mu">رسوم الإلغاء ${fc(c.saleN,c.sc)} · غرامة المورد ${fc(c.costN,c.kc)}${(o.cancel||{}).note?" · "+esc(o.cancel.note):""}. سجّل الاستردادات من نموذج الدفعات بالأنواع «استرداد».</div>${w?'<button class="btn s" id="d_cx" style="margin-top:6px">تعديل بيانات الإلغاء</button>':""}</div>`:""}
  ${sumView(o,c,sar,pays)}
  <div class="row qa">${isQ(o)&&w?'<button class="btn" id="d_cv">✓ تحويل إلى طلب مؤكد</button>':""}<button class="btn s" id="d_wa">💬 واتساب</button><button class="btn s" id="d_doc">📄 ${isQ(o)?"عرض سعر PDF":"تأكيد حجز PDF"}</button>${w?'<button class="btn s" id="ed">✎ تعديل</button><button class="btn s" id="dup">⧉ نسخ</button>':""}${sar&&w?'<button class="btn s" id="d_fx">💱 سعر الصرف</button>':""}${can("del")?'<button class="btn s bad" id="del">🗑 حذف</button>':""}</div>
  ${(o.travelers||[]).length?sep("المعتمرون")+`<div class="chips">${o.travelers.map(x=>`<span>${esc(x)}</span>`).join("")}</div>`:""}
  ${isQ(o)?"":sep("مراحل التنفيذ ("+stgDone(o)+"/"+stagesFor(o).length+")")+`<div class="chips stg">${stagesFor(o).map(s=>`<button type="button" class="chip ${(o.stg||{})[s]?"on":""}" data-stg="${esc(s)}" ${w?"":"disabled"}>${(o.stg||{})[s]?"✓":"○"} ${esc(s)}</button>`).join("")}</div>`}
  ${isQ(o)||isC(o)?"":sep("جدول الأقساط")+instBox(o,c,w)}
  ${sep("الدفعات")}<div id="pl">${pays.map((p,i)=>`<div class="row card pay"><span>${PT[p.type]||p.type}${p.bulk?" "+tag("مجمّعة"):""}<br><span class="mu">${dSh(p.date)}${p.source?" · "+esc(p.source):""}${cc(p.cur)==="SAR"?" · سعر "+nf4(n(p.rate)||c.r):""}${p.no?" · إيصال "+esc(p.no):""}</span></span><span class="ac"><b>${am(p.amount,p.cur,conv(p.amount,p.cur,"EGP",n(p.rate)||c.r))}</b>${p.type==="c_jo"?`<button class="ib" data-rc="${i}">🧾 إيصال</button>`:""}${w?`<button class="ib d" data-d="${i}" aria-label="حذف الدفعة">✕</button>`:""}</span></div>`).join("")||'<div class="mu">لا توجد دفعات.</div>'}</div>
  ${w?`<div class="card"><div class="two"><div><label for="p_t">النوع</label><select id="p_t">${Object.keys(PT).filter(k=>can("finW")||k==="c_sup"||k==="c_jo").map(k=>`<option value="${k}">${PT[k]}</option>`).join("")}</select></div><div><label for="p_a">المبلغ</label><div class="cur"><input id="p_a" type="number" inputmode="decimal">${curSel('id="p_c" aria-label="العملة"',"EGP")}</div></div></div>
  <div id="p_rr" ${sar?"":"hidden"}><label for="p_r">سعر الصرف المطبّق</label><input id="p_r" type="number" step="0.0001" value="${c.r}"></div>
  <div class="two"><div><label for="p_d">التاريخ</label><input type="date" id="p_d" value="${today()}"></div><div><label for="p_s">الحساب</label><select id="p_s">${opts(lists.sources,o.source,1)}</select></div></div>
  <div class="mu" id="p_h"></div><button class="btn" id="p_add" style="width:100%;margin-top:10px">إضافة دفعة</button></div>`:""}
  ${sep("المرفقات")}<div class="files">${files.map((f,i)=>`<div class="fl">${/^image\//.test(f.type||"")?`<a href="${esc(f.url)}" target="_blank" rel="noopener"><img src="${esc(f.url)}" alt="${esc(f.name)}"></a>`:`<a class="fi" href="${esc(f.url)}" target="_blank" rel="noopener">📎</a>`}<span>${esc(f.name)}</span>${w&&AS?`<button class="ib d" data-fd="${i}" aria-label="حذف المرفق">✕</button>`:""}</div>`).join("")||'<span class="mu">لا توجد مرفقات.</span>'}</div>
  ${w&&AS?`<label class="btn s up" for="d_up">📎 إرفاق صور التحويلات أو المستندات</label><input type="file" id="d_up" multiple accept="image/*,application/pdf" hidden>`:w?'<div class="mu">رفع المرفقات متاح للمالك والمحررين فقط.</div>':""}
  ${sep("سجل النشاط")}${(o.log||[]).slice(-8).reverse().map(l=>`<div class="mu">• ${esc(l.t)} — ${esc(l.x)}${l.who?" ("+esc(who(l.who))+")":""}</div>`).join("")||'<div class="mu">—</div>'}`);
  needNames([...new Set((o.log||[]).map(l=>l.who))]);
  $("x").onclick=close;bindCards($("sheet"));
  const wr=$("d_wa");wr.onclick=()=>waDlg(o.phone,waMsg(o));
  document.querySelectorAll("[data-stg]").forEach(b=>b.onclick=async()=>{const k=b.dataset.stg;o.stg=o.stg||{};if(o.stg[k])delete o.stg[k];else o.stg[k]=today();logE(o,(o.stg[k]?"إنجاز مرحلة «":"إلغاء إنجاز مرحلة «")+k+"»");if(await sv("تحديث مراحل "+o.id))detail(id)});
  const ib=$("d_inst");if(ib)ib.onclick=async()=>{const a=await instDlg(o,c);if(!a)return;o.inst=a;logE(o,"جدولة المتبقي على "+(a.length)+" أقساط");if(await sv("جدولة أقساط "+o.id))detail(id)};
  const ic=$("d_ic");if(ic)ic.onclick=async()=>{delete o.inst;logE(o,"مسح جدول الأقساط");if(await sv("مسح أقساط "+o.id))detail(id)};$("d_doc").onclick=()=>orderDoc(o);
  if(!w)return;
  $("ed").onclick=()=>form(id);$("dup").onclick=()=>form(id,true);const dl0=$("del");if(dl0)dl0.onclick=()=>trashOrder(id);
  const cv=$("d_cv");if(cv)cv.onclick=async()=>{o.status="جديد";logE(o,"تحويل عرض السعر إلى طلب");await sv("تحويل عرض السعر "+o.id+" إلى طلب");detail(id);toast("تم تحويل العرض إلى طلب ✓")};
  const cx=$("d_cx");if(cx)cx.onclick=async()=>{const r=await cancelDlg(o);if(r){o.cancel=r;logE(o,"تعديل بيانات الإلغاء");await sv("تعديل إلغاء "+o.id);detail(id)}};
  $("d_st").onchange=async e=>{const v=e.target.value;if(v===CN){const r=await cancelDlg(o);if(!r){e.target.value=st;return}o.cancel=r}o.status=v;logE(o,"تغيير الحالة إلى «"+v+"»");await sv("تغيير حالة "+o.id+" إلى «"+v+"»");detail(id)};
  const fb=$("d_fx");if(fb)fb.onclick=async()=>{const v=n(await askText("سعر الصرف الجديد لهذا الطلب (جنيه لكل 1 ريال):",c.r,"number"));if(v>0){logE(o,"تغيير سعر الصرف من "+nf4(c.r)+" إلى "+nf4(v));o.rate=v;await sv("تغيير سعر صرف "+o.id);detail(id)}};
  const hint=()=>{const t=$("p_t").value,h={c_sup:`متبقٍ على العميل ${fc(Math.max(c.debtNat,0),c.sc)}`,c_jo:`متبقٍ على العميل ${fc(Math.max(c.debtNat,0),c.sc)}`,jo_sup:`متبقٍ للمورد ${fc(Math.max(c.supDueNat,0),c.kc)}`,jo_mk:`متبقٍ للمسوق ${fm(Math.max(c.mkDue,0))}`,jo_cli:`مستحق استرداد للعميل ${fc(Math.max(-c.debtNat,0),c.sc)}`,sup_jo:`مستحق استرداد من المورد ${fc(Math.max(-c.supDueNat,0),c.kc)}`,sup_cli:`مستحق استرداد للعميل ${fc(Math.max(-c.debtNat,0),c.sc)}`}[t];$("p_h").textContent=h||""};
  const sdef=()=>{const t=$("p_t").value,sc=supCur(o.supplier);if((t==="jo_sup"||t==="c_sup"||t==="sup_jo")&&sc){$("p_c").value=sc;$("p_rr").hidden=!(sar||sc==="SAR")}const b=supBank(o.supplier);$("p_h").textContent=($("p_h").textContent||"")+((t==="jo_sup"||t==="c_sup")&&b?" · حساب المورد: "+b:"")};
  $("p_t").onchange=()=>{hint();sdef()};hint();sdef();$("p_c").onchange=e=>$("p_rr").hidden=!(sar||e.target.value==="SAR");
  $("p_add").onclick=async()=>{const a=n($("p_a").value),t=$("p_t").value,cu=cc($("p_c").value);if(a<=0)return toast("أدخل المبلغ",1);const rate=n($("p_r").value)||c.r;
    const np={type:t,amount:a,cur:cu,rate,date:$("p_d").value||today(),source:$("p_s").value},c2=calc({...o,payments:[...pays,np]}),wn=[];
    if((t==="c_sup"||t==="c_jo")&&c2.debt<-0.5)wn.push("إجمالي مدفوعات العميل سيتجاوز المطلوب");
    if((t==="c_sup"||t==="jo_sup")&&c2.supDue<-0.5)wn.push("المدفوع للمورد سيتجاوز التكلفة");
    if(t==="jo_mk"&&c2.mkDue<-0.5)wn.push("المصروف للمسوق سيتجاوز عمولته");
    if(CASH[t]<0&&c2.cash<-0.5)wn.push("المبلغ أكبر من الرصيد النقدي المحصّل على هذا الطلب");
    if(CASH[t]&&!np.source)wn.push("لم تحدد الحساب، فلن تظهر الحركة في رصيد حساب محدد");
    if(wn.length&&!await ask("تنبيه:\n• "+wn.join("\n• ")+"\nهل تريد المتابعة؟"))return;
    if(t==="c_jo"){o.rseq=(o.rseq||0)+1;np.no=o.id+"-R"+o.rseq}
    o.payments=[...pays,np];logE(o,"دفعة "+PT[t]+" "+fc(a,cu));if(await sv("دفعة "+PT[t]+" "+fc(a,cu)+" على "+o.id)){detail(id);toast("تمت إضافة الدفعة ✓",0,t==="c_jo"?{l:"🧾 إيصال",f:()=>receipt(o,np)}:null)}};
  document.querySelectorAll("#pl [data-d]").forEach(a=>a.onclick=async()=>{const p=pays[+a.dataset.d];if(!await ask(`حذف دفعة «${PT[p.type]}» بقيمة ${fc(p.amount,p.cur)}؟${p.bulk?"\nهذه الدفعة جزء من دفعة مجمّعة؛ سيبقى سجل الدفعة المجمّعة كما هو.":""}`,{danger:1,ok:"حذف"}))return;
    logE(o,"حذف دفعة "+PT[p.type]+" "+fc(p.amount,p.cur));o.payments=pays.filter((_,j)=>j!==+a.dataset.d);await sv("حذف دفعة من "+o.id);detail(id)});
  document.querySelectorAll("#pl [data-rc]").forEach(b=>b.onclick=()=>receipt(o,pays[+b.dataset.rc]));
  const up=$("d_up");if(up)up.onchange=async e=>{const fs=[...e.target.files];if(!fs.length)return;toast("جارٍ رفع "+fs.length+" ملف…");const add=[];
    for(const f of fs){if(f.size>20*1048576){toast(`«${f.name}» أكبر من 20 ميجابايت`,1);continue}try{const r=await AS.upload(f,{type:f.type});add.push({id:r.id,url:r.url,name:f.name,type:r.contentType||f.type,size:r.sizeBytes,date:today()})}catch(x){toast(`تعذر رفع «${f.name}»`,1)}}
    if(add.length){o.files=[...files,...add];logE(o,"إرفاق "+add.length+" ملف");await sv("إرفاق ملفات على "+o.id);detail(id);toast("تم رفع المرفقات ✓")}};
  document.querySelectorAll("[data-fd]").forEach(b=>b.onclick=async()=>{const f=files[+b.dataset.fd];if(!await ask(`حذف المرفق «${f.name}»؟`,{danger:1,ok:"حذف"}))return;try{if(AS)await AS.delete(f.id)}catch(x){}
    o.files=files.filter((_,j)=>j!==+b.dataset.fd);logE(o,"حذف مرفق "+f.name);await sv();detail(id)})}
function cancelDlg(o){const c=calc({...o,status:"جديد"}),cx=o.cancel||{};
  return dlgOpen(`<div class="dm"><b>إلغاء الطلب ${esc(o.id)}</b><br><span class="mu">المحصّل من العميل حتى الآن ${fc(c.cliPaid/(c.sc==="SAR"?c.r:1),c.sc)}. حدد الرسوم والغرامة، ثم سجّل الاستردادات من الدفعات.</span></div>
   <label for="cx_f">رسوم إلغاء على العميل (${CUR[c.sc]})</label><input id="cx_f" type="number" inputmode="decimal" value="${esc(cx.fee??0)}">
   <label for="cx_p">غرامة المورد على جو عمرة (${CUR[c.kc]})</label><input id="cx_p" type="number" inputmode="decimal" value="${esc(cx.pen??0)}">
   <label for="cx_n">سبب الإلغاء</label><input id="cx_n" value="${esc(cx.note||"")}">
   <div class="row" style="margin-top:12px"><button class="btn s" id="dn">رجوع</button><button class="btn dg" id="dy">تأكيد الإلغاء</button></div>`,
   done=>{$("dn").onclick=()=>done(null);$("dy").onclick=()=>done({fee:n($("cx_f").value),pen:n($("cx_p").value),note:$("cx_n").value.trim(),date:today()})})}

/* ---------- WhatsApp & documents ---------- */
function waNum(p){let d=String(p||"").replace(/\D/g,"");if(d.startsWith("00"))d=d.slice(2);else if(/^01\d{9}$/.test(d))d="2"+d;else if(/^05\d{8}$/.test(d))d="966"+d.slice(1);else if(/^5\d{8}$/.test(d))d="966"+d;return d}
function instBox(o,c,w){const I=o.inst||[];let P=c.saleN-c.debtNat;const rows=I.map(x=>{const a=n(x.amount),ok=P>=a-0.5;P-=Math.min(P,a);const late=!ok&&daysTo(x.date)<0;return`<div class="row card"><span>${dSh(x.date)}</span><b>${fc(a,c.sc)}</b><span class="${ok?"ok":late?"bad":"warn"}">${ok?"✓ مسدد":late?"متأخر "+(-daysTo(x.date))+" يوم":"قادم"}</span></div>`}).join("");
  return(rows||'<div class="mu">لا يوجد جدول أقساط.</div>')+(w&&c.debtNat>0.5?'<div class="row"><button class="btn s" id="d_inst">📅 '+(I.length?"إعادة جدولة المتبقي":"جدولة المتبقي على أقساط")+'</button>'+(I.length?'<button class="btn s" id="d_ic">مسح الجدول</button>':'')+'</div>':"")}
async function instDlg(o,c){const r=await dlgOpen(`<div class="dm"><b>جدولة المتبقي ${fc(Math.max(c.debtNat,0),c.sc)}</b></div><label for="i_n">عدد الأقساط</label><input id="i_n" type="number" min="1" max="24" value="3"><label for="i_d">تاريخ أول قسط</label><input id="i_d" type="date" value="${addDays(today(),14)}"><label for="i_g">الفاصل بين الأقساط (يوم)</label><input id="i_g" type="number" min="1" value="30"><div class="row" style="margin-top:10px"><button class="btn s" id="dn">إلغاء</button><button class="btn" id="dy">إنشاء</button></div>`,done=>{$("dn").onclick=()=>done(null);$("dy").onclick=()=>done({n:Math.min(24,Math.max(1,Math.round(n($("i_n").value)))),d:$("i_d").value||today(),g:Math.max(1,n($("i_g").value)||30)})});
  if(!r)return null;const tot=Math.max(c.debtNat,0),each=Math.floor(tot/r.n*100)/100,paid=c.saleN-c.debtNat,arr=[];
  // الأقساط تراكمية: المسدَّد حتى الآن يُحتسب أولًا فتبدأ الجدولة بما يغطي المتبقي فقط
  if(paid>0.5)arr.push({date:o.date||today(),amount:r2(paid)});
  for(let i=0;i<r.n;i++){arr.push({date:addDays(r.d,i*r.g),amount:i===r.n-1?r2(tot-each*(r.n-1)):each})}return arr}
function waMsg(o){const c=C(o),t=trv(o);return`السلام عليكم ${o.client}\nتفاصيل ${isQ(o)?"عرض السعر":"حجزك"} رقم ${o.id} لدى ${lists.gen.company}:\n${o.service}${o.details?"\n"+o.details:""}${t?"\nتاريخ السفر: "+t:""}\nعدد الأفراد: ${paxOf(o)}\nالإجمالي: ${fc(c.saleN,c.sc)}`+(isQ(o)?`\nالعرض صالح لمدة ${lists.gen.quoteDays} أيام.`:`\nالمدفوع: ${fc(c.saleN-c.debtNat,c.sc)}\nالمتبقي: ${fc(Math.max(c.debtNat,0),c.sc)}${o.due&&c.debtNat>0.5?"\nموعد السداد: "+o.due:""}${nextInst(o)?"\nالقسط القادم: "+fc(nextInst(o).due,c.sc)+" بتاريخ "+nextInst(o).date:""}`)+`\nشكرًا لثقتكم 🌙`}
function waDlg(phone,msg){const num=waNum(phone);dlgOpen(`<div class="dm"><b>💬 رسالة واتساب</b>${num?` <span class="mu">إلى ${esc(num)}</span>`:' <span class="mu">لا يوجد رقم جوال</span>'}</div><textarea id="wa_t" rows="9">${esc(msg)}</textarea>
  <div class="row" style="margin-top:10px"><button class="btn s" id="dn">إغلاق</button><button class="btn s" id="wa_c">نسخ النص</button>${num?`<a class="btn" id="wa_o" target="_blank" rel="noopener" href="https://wa.me/${num}?text=${encodeURIComponent(msg)}">فتح واتساب</a>`:""}</div><div class="mu" style="margin-top:6px">إن لم يفتح واتساب، انسخ النص وأرسله يدويًا.</div>`,
  done=>{$("dn").onclick=()=>done();const t=$("wa_t");$("wa_c").onclick=()=>copyTxt(t.value,t);t.oninput=()=>{const a=$("wa_o");if(a)a.href=`https://wa.me/${num}?text=${encodeURIComponent(t.value)}`}})}
function kvTable(rows){return`<table style="width:100%;border-collapse:collapse;font-size:14px">${rows.map((r,i)=>`<tr style="background:${i%2?"#f4f8f7":"#fff"}"><td style="padding:9px 10px;color:#587170;width:38%;border-bottom:1px solid #d6e3e1">${esc(r[0])}</td><td style="padding:9px 10px;font-weight:700;border-bottom:1px solid #d6e3e1">${esc(r[1])}</td></tr>`).join("")}</table>`}
function receipt(o,p){const c=C(o);const big=`<div style="text-align:center;margin:6px 0 18px"><div style="font-size:13px;color:#587170">المبلغ المستلم</div><div style="font-size:34px;font-weight:800;color:#215352">${esc(fc(p.amount,p.cur))}</div></div>`;
  const inner=big+kvTable([["رقم الإيصال",p.no||o.id],["التاريخ",dAr(p.date)],["استلمنا من",o.client],["الجوال",o.phone||"—"],["وذلك عن",o.service+(o.details?" — "+o.details:"")],["رقم الطلب",o.id],["طريقة الاستلام",p.source||"—"],["إجمالي الطلب",fc(c.saleN,c.sc)],["إجمالي المدفوع حتى تاريخه",fc(c.saleN-c.debtNat,c.sc)],["المتبقي",fc(Math.max(c.debtNat,0),c.sc)]])+
    `<div style="display:flex;justify-content:space-between;margin-top:40px;font-size:13px;color:#587170"><span>توقيع المستلم: ..................</span><span>الختم</span></div>`;
  pdfHtml(docWrap("إيصال استلام نقدية","رقم "+(p.no||o.id),inner,820),`إيصال-${p.no||o.id}.pdf`)}
function orderDoc(o){const c=C(o),q=isQ(o),t=trv(o);
  const inner=kvTable([["رقم "+(q?"العرض":"الحجز"),o.id],["التاريخ",dAr(o.date)],["العميل",o.client],["الجوال",o.phone||"—"],["الخدمة",o.service],["التفاصيل",o.details||"—"],["تاريخ السفر",t?dAr(t):"—"],["عدد الأفراد",String(paxOf(o))],...((o.travelers||[]).length?[["المعتمرون",o.travelers.join("، ")]]:[]),["الإجمالي",fc(c.saleN,c.sc)],...(q?[["صلاحية العرض",lists.gen.quoteDays+" أيام من تاريخه"]]:[["المدفوع",fc(c.saleN-c.debtNat,c.sc)],["المتبقي",fc(Math.max(c.debtNat,0),c.sc)],...(o.due?[["موعد سداد المتبقي",dAr(o.due)]]:[])])]);
  pdfHtml(docWrap(q?"عرض سعر":"تأكيد حجز",o.id+" · "+o.client,inner,820),`${q?"عرض-سعر":"تأكيد-حجز"}-${o.id}.pdf`)}
