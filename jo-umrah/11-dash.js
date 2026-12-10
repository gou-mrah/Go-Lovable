/* ---------- comprehensive financial dashboard (admin/accountant) ---------- */
function dashFull(L,T){
  /* الملغي يدخل هنا بأرصدته فقط؛ S() يستبعده من المبيعات والأرباح والعدّ */
  const live=L,act=L.filter(o=>!isC(o)),by=f=>agg(live,f),svc=by(o=>o.service).sort((a,b)=>b.sale-a.sale);
  const sv=nm=>svc.find(x=>x.k===nm)||{n:0,pax:0,sale:0,profit:0,jo:0,mk:0};
  const um=sv("برنامج عمرة"),vi=sv("إصدار تأشيرة"),other=svc.filter(x=>x.k!=="برنامج عمرة"&&x.k!=="إصدار تأشيرة");
  const cliPaid=live.reduce((a,o)=>a+C(o).cliPaid,0),platPaid=live.reduce((a,o)=>a+n((o.plat||{}).paid),0),hasPlat=live.some(o=>o.plat),
    toSup=T.cs+T.js-T.sjo-T.scl,aj=adjSum(),cr=mkCredit(),toMk=T.jm+cr,mkRem=T.mkDue+aj-cr;
  const first=act.map(o=>o.date||"").filter(Boolean).sort()[0]||"",P=(l,v,t,s)=>kpi(l,v,0,t,s);
  const stats=`<div class="kg">${kpi("برامج العمرة المحجوزة",um.n,1,"",um.pax+" معتمر · مبيعات "+fm(um.sale))}${kpi("تأشيرات العمرة المطلوبة",vi.n,1,"",vi.pax+" شخص · مبيعات "+fm(vi.sale))}${other.map(x=>P(x.k,x.n,"",x.pax+" · "+fm(x.sale))).join("")}${P("إجمالي الطلبات",T.n,"",T.pax+" معتمر · "+T.cx+" ملغي")}</div>`;
  const money=`<div class="kg">${P("إجمالي المبيعات",fm(T.sale))}${P("إجمالي التكلفة",fm(T.cost))}${kpi("إجمالي العمولات (الربح الكلي)",fm(T.profit),2)}${P("عمولات جو عمرة",fm(T.jo),"ok")}${P("عمولات المسوقين",fm(T.mk))}${Math.abs(aj)>0.004?P("مكافآت المسوقين (صافي)",fm(aj),aj>0?"warn":"ok","تُخصم من صافي ربح الشركة"):""}
   ${P("المحصّل من العملاء",fm(cliPaid),"",hasPlat?"حسب المنصة: "+fm(platPaid):"")}${P("المتبقي على العملاء",fm(T.debt),T.debt>0.5?"bad":"ok")}${P("المدفوع للموردين",fm(toSup))}${P("المتبقي للموردين",fm(T.supDue),T.supDue>0.5?"bad":"ok")}${P("المدفوع للمسوقين",fm(toMk))}${P("المتبقي للمسوقين",fm(mkRem),mkRem>0.5?"warn":"ok")}</div>`;
  const pc=(a,b)=>b>0?Math.round(a/b*100)+"%":"—";
  const tS=table(["الخدمة","الطلبات","المعتمرون","المبيعات","التكلفة","الربح الكلي","جو عمرة","المسوقون","نسبة من الأرباح"],svc.map(x=>[x.k,x.n,x.pax,x.sale,x.cost,x.profit,x.jo,x.mk,pc(x.profit,T.profit)]),["الإجمالي",T.n,T.pax,T.sale,T.cost,T.profit,T.jo,T.mk,""]);
  const ord=act.slice().sort((a,b)=>C(b).profit-C(a).profit),mxP=Math.max(1,...ord.map(o=>Math.abs(C(o).profit)));
  const tO=`<div class="xl"><table><thead><tr>${["الطلب","العميل","الخدمة","المبيعات","الربح الكلي","جو عمرة","المسوق","توزيع الربح"].map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${ord.map(o=>{const c=C(o),w=Math.max(0,Math.abs(c.profit)/mxP*100),j=c.profit>0?c.jo/c.profit*100:0;
    return`<tr data-id="${esc(o.id)}"><td>${esc(o.id)}</td><td>${esc(o.client)}</td><td>${esc(o.service)}</td><td class="num">${nf(c.saleE)}</td><td class="num">${nf(c.profit)}</td><td class="num">${nf(c.jo)}</td><td class="num">${nf(c.mk)}</td><td style="min-width:120px"><div class="pgb" style="margin:0;width:${w}%;min-width:6px"><i style="width:100%;background:linear-gradient(90deg,var(--pr2) ${j}%,var(--gold) ${j}%)"></i></div></td></tr>`}).join("")}</tbody></table></div><div class="mu" style="margin-top:4px">الشريط: <b style="color:var(--pr2)">أخضر = حصة جو عمرة</b> · <b style="color:#b8893f">ذهبي = حصة المسوق</b>. اضغط الصف لفتح الطلب.</div>`;
  const sup=by(o=>o.supplier?supFull(o.supplier):"— بلا مورد").sort((a,b)=>b.supDue-a.supDue),mk=by(o=>o.marketer||"— بلا مسوق").sort((a,b)=>b.mk-a.mk);
  const tSup=table(["المورد","الطلبات","التكلفة","المدفوع","المتبقي"],sup.map(x=>[x.k,x.n,x.cost,x.cs+x.js-x.sjo-x.scl,x.supDue]),["الإجمالي",T.n,T.cost,toSup,T.supDue]);
  const mkX=[...mk,...[...new Set(ST.adj.filter(a=>inRange(a.date||"")).map(a=>a.mk))].filter(k=>k&&!mk.some(x=>x.k===k)).map(k=>({k,n:0,sale:0,mk:0,jm:0,mkDue:0}))];
  const tMk=table(["المسوق","الطلبات","المبيعات","عمولته","مكافأة / خصم","المصروف له","المتبقي له"],mkX.map(x=>{const a=adjSum(x.k),c=mkCredit(x.k);return[x.k,x.n,x.sale,x.mk,a,x.jm+c,x.mkDue+a-c]}),["الإجمالي",T.n,T.sale,T.mk,aj,toMk,mkRem]);
  /* data-readiness checks: what is still missing for an exact picture */
  const chk=[],noPay=act.filter(o=>!(o.payments||[]).length&&!hist(o)),noSup=act.filter(o=>!o.supplier||!n(o.cost)),stale=fxAge()>7;
  if(noPay.length)chk.push(["bad",`${noPay.length} من ${act.length} طلبات بلا أي دفعة مسجّلة (مبيعاتها ${fm(noPay.reduce((a,o)=>a+C(o).saleE,0))}). لذلك «المحصّل» و«المدفوع للموردين» أقل من الواقع و«المتبقي» أكبر منه حتى تُربط التحويلات البنكية بالطلبات.`]);
  if(hasPlat&&Math.abs(platPaid-cliPaid)>1)chk.push(["warn",`المنصة تسجّل مدفوعات عملاء ${fm(platPaid)} بينما المسجّل هنا ${fm(cliPaid)} — الفرق ${fm(platPaid-cliPaid)} يُغلق بربط الدفعات البنكية.`]);
  if(noSup.length)chk.push(["warn",`طلبات بلا مورد أو بلا تكلفة: ${noSup.map(o=>esc(o.id)).join("، ")} — ربحها غير دقيق.`]);
  let nb=0;try{nb=bkLines().filter(l=>l.st==="new").length}catch(e){}
  if(nb)chk.push(["warn",`${nb} حركة بنكية لم تُربط بعد (في المالية ← مطابقة البنك).`]);
  if(stale)chk.push(["warn",`سعر الصرف قديم (${dSh(lists.fx.date)}) — حدّثه لتصحيح قيم الريال.`]);
  const gap=`${sep("جاهزية البيانات: ما الذي ينقص لدقة الصورة")}${chk.map(c=>`<div class="card ${c[0]==="bad"?"warn-b":""}">${c[0]==="bad"?"⚠️":"ℹ️"} ${c[1]}</div>`).join("")||'<div class="card ok">✅ البيانات مكتملة — الأرقام أعلاه دقيقة.</div>'}`;
  return `${sep("الموقف المالي الشامل"+(first?" · من "+dSh(first):""))}<div class="mu" style="margin-bottom:6px">${rangeTxt()} · بالجنيه المصري · الطلبات الملغاة وعروض الأسعار مستبعدة من العدّ</div>${stats}${money}${gap}${sep("توزيع الأرباح حسب القسم (الخدمة)")}${tS}${sep("توزيع الأرباح على الطلبات")}${tO}${sep("الموردون: المدفوع والمتبقي")}${tSup}${sep("المسوقون: العمولات")}${tMk}`}
