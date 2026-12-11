/* ---------- reports ---------- */
const K=(l,v,tone,raw)=>[l,v,tone,raw];
function monthsSpan(L){if(F.from&&F.to){const a=F.from.slice(0,7),b=F.to.slice(0,7);let k=1,m=a;while(m<b&&k<240){m=addM(m,1);k++}return k}const ms=[...new Set(L.map(o=>(o.date||"").slice(0,7)).filter(Boolean))];return Math.max(1,ms.length)}
function report(k,list){const T=S(list),EX=EXPF(),ex=EX.reduce((a,x)=>a+expE(x),0);
  /* تسوية الشهر كما في أوراق المحاسبة: لكل مسوق طلباته (الإجمالي / لنا / له) ثم المكافأة أو الخصم ثم الصافي */
  if(k==="stl"){const own=can("own"),act=list.filter(o=>LIVE(o)&&!isC(o)&&!isQ(o)),g=agg(act,o=>o.marketer),
      names=[...new Set([...g.map(x=>x.k),...(own?[]:ST.adj.filter(a=>inRange(a.date||"")).map(a=>a.mk))])].filter(Boolean),rows=[],sum=[];
    let tP=0,tJ=0,tM=0,tX=0,tA=0;
    names.forEach(mk=>{const L=(g.find(x=>x.k===mk)||{list:[]}).list.slice().sort((a,b)=>(a.date||"").localeCompare(b.date||"")),A=ST.adj.filter(a=>a.mk===mk&&inRange(a.date||""));
      let p=0,j=0,m=0,x=0;L.forEach((o,i)=>{const c=C(o);p+=c.profit;j+=c.jo;m+=c.mk;x+=paxOf(o);const r=[i+1,i?"":mk,o.service+(o.supplier?" ("+o.supplier+")":""),paxOf(o),c.profit,c.jo,c.mk];r._id=o.id;rows.push(r)});
      let aj=0;A.forEach(a=>{const v=n(a.amount);aj+=v;const r=["",L.length?"":mk,(v>=0?"مكافأة":"خصم")+(a.note?" — "+a.note:""),"","",-v,v];r._cls="adj";rows.push(r)});
      const r=["","صافي "+mk,"",x,p,j-aj,m+aj];r._cls="sub";rows.push(r);sum.push({mk,p,j:j-aj,m:m+aj});tP+=p;tJ+=j;tM+=m;tX+=x;tA+=aj});
    const net=tJ-tA+(own?0:T.fxd+sf()-ex);
    return{name:"تسوية الشهر",title:own?"تسويتي: عمولاتي ومكافآتي":"تسوية المسوقين وربح الشركة",sub:rangeTxt(),
      kpis:own?[K("عمولتي",tM),K("مكافأة / خصم",tA,tA<0?"bad":"ok"),K("المستحق لي",tM+tA)]:
        [K("ربح جو عمرة",net,net<0?"bad":"ok"),K("مستحقات المسوقين (لهم)",tM+tA),K("الربح الكلي",tP),K("الطلبات",act.length,"",1)],
      chart:{t:own?"صافي عمولتي (ج.م)":"لنا لكل مسوق (ج.م)",items:sum.map(x=>({l:x.mk,v:own?x.m:x.j}))},
      cols:["#","المسوق","الخدمة (المورد)","الأفراد","الإجمالي","لنا","له"],rows,total:["","الإجمالي","",tX,tP,tJ-tA,tM+tA]}}
  if(k==="jo"){const g=agg(list,o=>(o.date||"").slice(0,7)),exm={};EX.forEach(x=>{const m=(x.date||"").slice(0,7);exm[m]=(exm[m]||0)+expE(x)});
    const ms=[...new Set([...g.map(x=>x.k),...Object.keys(exm),...sfMonths()])].sort(),gm=Object.fromEntries(g.map(x=>[x.k,x])),Z=S([]);
    const AJ=adjSum(),rows=ms.map(m=>{const x=gm[m]||Z,e=exm[m]||0,f=x.fxd+sf(m),a=adjSum(undefined,m);return[mAr(m),x.n,x.sale,x.cost,x.profit,x.jo,x.mk,a,f,e,x.jo+f-e-a]});
    return{name:"تقرير جو عمرة",title:"تقرير أداء جو عمرة",
    kpis:[K("إجمالي المبيعات",T.sale),K("إجمالي التكلفة",T.cost),K("الربح الكلي",T.profit),K("هامش الربح",pct(T.profit,T.sale)),K("ربح جو عمرة",T.jo+T.fxd+sf()-ex-AJ,T.jo+T.fxd+sf()-ex-AJ<0?"bad":"ok"),K("ربح المسوقين (شامل المكافآت)",T.mk+AJ),...(DRWF().length?[K("مسحوبات "+OWNER()+" الشخصية",drawSum(),"warn"),K("المتبقي لـ"+OWNER()+" بعد مسحوباته",T.jo+T.fxd+sf()-ex-AJ-drawSum())]:[]),K("مديونيات العملاء",T.debt,"bad"),K("مستحق للموردين",T.supDue,"bad"),K("المعتمرون",T.pax,"",1)],
    chart:{t:"ربح جو عمرة شهريًا (ج.م)",items:rows.map(r=>({l:r[0],v:r[10]}))},
    cols:["الشهر","الطلبات","المبيعات","التكلفة","الربح الكلي","حصة جو عمرة من الطلبات","ربح المسوقين","مكافآت المسوقين","فروق العملة","المصروفات","ربح جو عمرة"],rows,
    total:["الإجمالي",T.n,T.sale,T.cost,T.profit,T.jo,T.mk,AJ,T.fxd+sf(),ex,T.jo+T.fxd+sf()-ex-AJ]}}
  if(k==="mk"){const g=agg(list,o=>o.marketer),sp=monthsSpan(list),rk=g.filter(x=>x.k!==UNK).sort((a,b)=>b.sale-a.sale);
    const AJ=adjSum(),CR=mkCredit(),rows=g.map(x=>{const tg=n((lists.meta.marketers[x.k]||{}).target)*sp,a=adjSum(x.k),c=mkCredit(x.k);return[x.k,x.n,x.sale,x.profit,x.mk,a,x.jm+c,x.mkDue+a-c,tg||"",tg?pct(x.sale,tg):"—"]});
    return{name:"تقرير المسوقين",title:"المسوقون: العمولات والأهداف",kpis:[K("إجمالي العمولات",T.mk),K("مكافآت / خصومات",AJ),K("المصروف للمسوقين",T.jm+CR),K("المتبقي للمسوقين",T.mkDue+AJ-CR,"bad"),K("الأعلى مبيعًا",rk[0]?rk[0].k:"—","",1),K("أشهر الفترة",sp,"",1)],
    chart:{t:"لوحة الصدارة: المبيعات (ج.م)",items:rk.map((x,i)=>({l:(i<3?["🥇","🥈","🥉"][i]+" ":"")+x.k,v:x.sale}))},
    cols:["المسوق","الطلبات","المبيعات","الربح الكلي","العمولة","مكافأة / خصم","المصروف","المتبقي","الهدف","التحقيق"],rows,total:["الإجمالي",T.n,T.sale,T.profit,T.mk,AJ,T.jm+CR,T.mkDue+AJ-CR,"",""]}}
  if(k==="sup"){const g=agg(list,o=>o.supplier);const cr=p=>ST.bulk.filter(b=>b.type==="sup"&&b.party===p).reduce((a,b)=>a+conv(b.credit,b.cur,"EGP",n(b.rate)||n(lists.fx.rate)),0);
    return{name:"تقرير الموردين",title:"الموردون والمستحقات",kpis:[K("إجمالي التكلفة",T.cost),K("مدفوع من العملاء للموردين",T.cs),K("مدفوع من جو عمرة",T.js),K("المستحق للموردين",T.supDue,"bad"),K("أرصدة على الحساب",g.reduce((a,x)=>a+cr(x.k),0))],
    chart:{t:"المستحق لكل مورد (ج.م)",items:g.map(x=>({l:x.k,v:x.supDue}))},
    cols:["المورد","عملة التعامل","الطلبات","المعتمرون","التكلفة","مدفوع من العملاء","مدفوع من جو عمرة","المستحق (ج.م)","المستحق بعملة المورد","رصيد على الحساب","حساب المورد"],rows:g.map(x=>{const nat={};list.filter(o=>o.supplier===x.k&&LIVE(o)).forEach(o=>{const c=C(o);nat[c.kc]=(nat[c.kc]||0)+c.supDueNat});const nt=Object.entries(nat).filter(([,v])=>Math.abs(v)>0.5).map(([cu,v])=>fc(v,cu)).join(" + ")||"—";return[x.k,supCur(x.k)?CUR[supCur(x.k)]:"—",x.n,x.pax,x.cost,x.cs,x.js,x.supDue,nt,cr(x.k),supBank(x.k)||"—"]}),total:["الإجمالي","",T.n,T.pax,T.cost,T.cs,T.js,T.supDue,"","",""]}}
  if(k==="srv"){const g=agg(list,o=>o.service);
    return{name:"تقرير الخدمات",title:"الخدمات",kpis:[K("إجمالي المبيعات",T.sale),K("الربح الكلي",T.profit),K("عدد الطلبات",T.n,"",1),K("المعتمرون",T.pax,"",1),K("أعلى خدمة مبيعًا",g.slice().sort((a,b)=>b.sale-a.sale)[0]?.k||"—","",1)],
    chart:{t:"مبيعات كل خدمة (ج.م)",items:g.map(x=>({l:x.k,v:x.sale}))},
    cols:["الخدمة","الطلبات","المعتمرون","المبيعات","التكلفة","الربح الكلي","ربح جو عمرة","هامش الربح","نسبة من المبيعات"],rows:g.map(x=>[x.k,x.n,x.pax,x.sale,x.cost,x.profit,x.jo,pct(x.profit,x.sale),pct(x.sale,T.sale)]),total:["الإجمالي",T.n,T.pax,T.sale,T.cost,T.profit,T.jo,pct(T.profit,T.sale),"100%"]}}
  if(k==="cmp"){const all=VO().filter(LIVE),end=(F.to||today()).slice(0,7),ms=[];for(let i=11;i>=0;i--)ms.push(addM(end,-i));
    const st=m=>S(all.filter(o=>(o.date||"").startsWith(m))),exm=m=>ST.expenses.filter(x=>(x.date||"").startsWith(m)&&!isDraw(x)).reduce((a,x)=>a+expE(x),0),ch=(a,b)=>b?((a-b)/Math.abs(b)*100).toFixed(1)+"%":"—";
    const rows=ms.map(m=>{const x=st(m),p=st(addM(m,-1)),y=st(addM(m,-12)),e=exm(m);return[mAr(m),x.n,x.sale,ch(x.sale,p.sale),y.sale,ch(x.sale,y.sale),x.jo,x.jo+x.fxd+sf(m)-e-adjSum(undefined,m)]});
    const cur=st(end),prev=st(addM(end,-1)),ly=st(addM(end,-12));
    return{name:"المقارنات",title:"مقارنة الأشهر والمواسم",sub:"آخر 12 شهرًا حتى "+mAr(end),kpis:[K("مبيعات "+mAr(end),cur.sale),K("مقابل الشهر السابق",ch(cur.sale,prev.sale),cur.sale>=prev.sale?"ok":"bad",1),K("مقابل نفس الشهر العام الماضي",ch(cur.sale,ly.sale),cur.sale>=ly.sale?"ok":"bad",1)],
    chart:{t:"المبيعات آخر 12 شهرًا (ج.م)",items:rows.map(r=>({l:r[0],v:r[2]}))},cols:["الشهر","الطلبات","المبيعات","تغير عن الشهر السابق","نفس الشهر العام الماضي","تغير سنوي","حصة جو عمرة من الطلبات","ربح جو عمرة"],rows}}
  if(k==="exp"){const by=agg2(EX,x=>x.cat),m={};EX.forEach(x=>{const k2=(x.date||"").slice(0,7);m[k2]=(m[k2]||0)+expE(x)});
    return{name:"تقرير المصروفات",title:"المصروفات التشغيلية",kpis:[K("إجمالي المصروفات",ex,"bad"),K("نسبتها من ربح جو عمرة",pct(ex,T.jo),"",1),K("ربح جو عمرة",T.jo+T.fxd+sf()-ex-adjSum())],
    chart:{t:"المصروفات شهريًا (ج.م)",items:Object.keys(m).sort().map(k2=>({l:mAr(k2),v:m[k2]}))},cols:["الفئة","عدد البنود","الإجمالي (ج.م)","النسبة"],rows:by.map(x=>[x.k,EX.filter(e=>(e.cat||UNK)===x.k).length,x.v,pct(x.v,ex)]),total:["الإجمالي",EX.length,ex,"100%"]}}
  if(k==="age"||k==="cf"){const L2=VO().filter(o=>LIVE(o)&&!isC(o)||(LIVE(o)&&isC(o))),td=today(),fxr=n(lists.fx.rate),
      B=[["متأخر أكثر من 30 يومًا",d=>d<-30],["متأخر 8–30 يومًا",d=>d>=-30&&d<-7],["متأخر حتى 7 أيام",d=>d>=-7&&d<0],["يستحق خلال 7 أيام",d=>d>=0&&d<=7],["8–14 يومًا",d=>d>7&&d<=14],["15–30 يومًا",d=>d>14&&d<=30],["بعد 30 يومًا",d=>d>30]];
    const inD=o=>daysTo(o.due||(o.inst&&nextInst(o)?nextInst(o).date:"")||trv(o)||o.date||td),outD=o=>daysTo(trv(o)||o.date||td);
    const rows=B.map(([nm,f])=>{let ci=0,co=0,cs=0,n1=0,n2=0;L2.forEach(o=>{const c=C(o);if(c.debt>0.5&&f(inD(o))){ci+=c.debt;n1++}if(c.supDue>0.5&&f(outD(o))){co+=c.supDue;n2++;if(c.kc==="SAR")cs+=c.supDueNat}});return[nm,n1,ci,n2,co,cs,ci-co]});
    const tin=rows.reduce((a,r)=>a+r[2],0),tout=rows.reduce((a,r)=>a+r[4],0),cash=coAccounts().reduce((a,x)=>a+x.balE,0),sp=sarPos();
    if(k==="age")return{name:"أعمار الديون",title:"أعمار الديون: العملاء والموردون (الوضع الحالي)",kpis:[K("مستحق على العملاء",tin,"warn"),K("مستحق للموردين",tout,"bad"),K("متأخر على العملاء",rows.slice(0,3).reduce((a,r)=>a+r[2],0),"bad"),K("متأخر للموردين",rows.slice(0,3).reduce((a,r)=>a+r[4],0),"bad")],
      chart:{t:"المستحق على العملاء حسب التأخر (ج.م)",items:rows.map(r=>({l:r[0],v:r[2]}))},cols:["الفئة","عدد (عملاء)","على العملاء","عدد (موردون)","للموردين","منها بالريال","الصافي"],rows,total:["الإجمالي",rows.reduce((a,r)=>a+r[1],0),tin,rows.reduce((a,r)=>a+r[3],0),tout,rows.reduce((a,r)=>a+r[5],0),tin-tout]};
    let run=cash;const rows2=rows.map(r=>{run+=r[6];return[r[0],r[2],r[4],r[6],run]});
    return{name:"التدفق النقدي",title:"التدفق النقدي المتوقع (30 يومًا وما قبلها)",kpis:[K("رصيد خزينة الشركة الآن",cash),K("متوقع تحصيله",tin,"ok"),K("متوقع سداده للموردين",tout,"bad"),K("الرصيد المتوقع بعد الكل",cash+tin-tout,cash+tin-tout<0?"bad":"ok"),K("مركز الريال الصافي",fc(sp.net,"SAR")+" ≈ "+fm(sp.netE),sp.net<0?"bad":"ok",1)],
      chart:{t:"الرصيد المتوقع التراكمي (ج.م)",items:rows2.map(r=>({l:r[0],v:r[4]}))},cols:["الفترة","وارد متوقع","صادر متوقع","الصافي","الرصيد التراكمي"],rows:rows2,total:["الإجمالي",tin,tout,tin-tout,cash+tin-tout]}}
  if(k==="cli"){const m={};VO().forEach(o=>{if(isQ(o))return;const key=(o.phone&&String(o.phone).replace(/\D/g,"").slice(-9))||(o.client||"").trim();if(!key)return;(m[key]=m[key]||{name:o.client,phone:o.phone,L:[]}).L.push(o)});
    const G=Object.values(m).map(g=>{const live=g.L.filter(LIVE),T2=S(live);return{...g,n:g.L.length,cx:g.L.filter(isC).length,sale:T2.sale,profit:T2.profit,debt:T2.debt,last:g.L.map(o=>o.date||"").sort().pop()}}).sort((a,b)=>b.sale-a.sale),rep=G.filter(g=>g.n-g.cx>1).length,tot=G.reduce((a,g)=>a+g.n,0),cxs=G.reduce((a,g)=>a+g.cx,0);
    return{name:"العملاء",title:"ملف العملاء",kpis:[K("عدد العملاء",G.length,"",1),K("عملاء متكررون",rep,"ok",1),K("نسبة التكرار",pct(rep,G.length),"",1),K("نسبة الإلغاء",pct(cxs,tot),cxs/Math.max(tot,1)>0.15?"bad":"",1)],
      chart:{t:"أعلى العملاء مبيعًا (ج.م)",items:G.slice(0,8).map(g=>({l:g.name||"—",v:g.sale}))},cols:["العميل","الجوال","الطلبات","الملغاة","المبيعات","الربح","مديونية","آخر طلب"],rows:G.map(g=>[g.name||"—",g.phone||"—",g.n,g.cx,g.sale,g.profit,g.debt,g.last?dSh(g.last):"—"]),total:["الإجمالي","",tot,cxs,G.reduce((a,g)=>a+g.sale,0),G.reduce((a,g)=>a+g.profit,0),G.reduce((a,g)=>a+g.debt,0),""]}}
  if(k==="fx"){const rows=["SAR","EGP"].map(cu=>{const L=list.filter(o=>cc(o.costCur)===cu);let nat=0,e=0,due=0,f=0;L.forEach(o=>{const c=C(o);nat+=c.costN;e+=c.costE;due+=Math.max(c.supDue,0);f+=c.fxd});return[cu==="SAR"?"ريال سعودي":"جنيه مصري",L.length,nat,e,due,f]});
    const sar=list.filter(o=>LIVE(o)&&cc(o.costCur)==="SAR"),dN=sar.reduce((a,o)=>a+Math.max(C(o).supDueNat,0),0),fx=n(lists.fx.rate);
    return{name:"تقرير العملات",title:"العملات وسعر الصرف وفروقه",kpis:[K("سعر الصرف الحالي",nf4(fx)+" ج.م / ريال","",1),K("مستحق للموردين بالريال",nf(dN)+" ر.س","bad",1),K("يعادل بالسعر الحالي",dN*fx),K("أرباح/خسائر فروق العملة",T.fxd,T.fxd<0?"bad":"ok")],
    chart:{t:"فروق العملة لكل طلب (ج.م)",items:list.filter(o=>Math.abs(C(o).fxd)>0.5).map(o=>({l:o.id,v:C(o).fxd}))},
    cols:["عملة التكلفة","الطلبات","التكلفة الأصلية","التكلفة (ج.م)","مستحق للموردين (ج.م)","فروق العملة"],rows,total:["الإجمالي",rows[0][1]+rows[1][1],"",rows[0][3]+rows[1][3],rows[0][4]+rows[1][4],rows[0][5]+rows[1][5]]}}}
function vReports(){const own=can("own"),R=own?[["stl","تسويتي"],["me","كشف حسابي"],["srv","خدماتي"]]:[["stl","تسوية الشهر"],["jo","جو عمرة"],["cmp","المقارنات"],["mk","المسوقون"],["sup","الموردون"],["srv","الخدمات"],["exp","المصروفات"],["fx","العملات"],["age","أعمار الديون"],["cf","التدفق النقدي"],["cli","العملاء"]];
  if(!R.some(r=>r[0]===F.rep))F.rep=R[0][0];const L=filt();
  if(F.rep==="me"){const s=stmtSpec("marketer",ME.mk);$("main").innerHTML=`<div class="pills">${R.map(r=>`<button data-r="${r[0]}" class="${F.rep===r[0]?"on":""}">${r[1]}</button>`).join("")}</div>
    <div class="row"><b style="font-size:17px">${esc(s.title)}</b><div class="row"><button class="btn g" id="rx">Excel</button><button class="btn" id="rp">PDF</button></div></div>${sep("الرصيد")}<div class="kg">${s.kpis.map(k=>kpi(k[0],k[1],1)).join("")}</div>${sep("الحركات")}${table(s.cols,s.rows)}`;
    $("rx").onclick=()=>xlsx([s],`كشف-حسابي-${today()}.xlsx`);$("rp").onclick=()=>pdf(s,`كشف-حسابي-${today()}.pdf`)}
  else{const s=report(F.rep,L),PRI=["ربح جو عمرة","مستحقات المسوقين (لهم)","إجمالي المبيعات","الربح الكلي","ربح المسوقين (شامل المكافآت)","إجمالي العمولات","المتبقي للمسوقين"],rk=k=>{const i=PRI.indexOf(k[0]);return i<0?99:i};s.kpis=s.kpis.map((k,i)=>[k,i]).sort((a,b)=>rk(a[0])-rk(b[0])||a[1]-b[1]).map(x=>x[0]);
    $("main").innerHTML=`<div class="pills">${R.map(r=>`<button data-r="${r[0]}" class="${F.rep===r[0]?"on":""}">${r[1]}</button>`).join("")}</div>
    <div class="row"><b style="font-size:17px">${esc(s.title)}</b><div class="row"><button class="btn g" id="rx">Excel</button><button class="btn" id="rp">PDF</button>${own?"":'<button class="btn s" id="ra">Excel شامل</button>'}</div></div>
    <div class="kg">${s.kpis.slice(0,4).map((k,i)=>kpi(k[0],kv(k),i?0:1,k[2])).join("")}</div>${s.kpis.length>4?`<details class="more"><summary>مؤشرات أخرى (${s.kpis.length-4})</summary><div class="kg">${s.kpis.slice(4).map(k=>kpi(k[0],kv(k),0,k[2])).join("")}</div></details>`:""}${sep(s.chart.t)}<div class="card">${bars(s.chart.items)}</div>${sep("التفاصيل")}${table(s.cols,s.rows,s.total)}`;
    $("rx").onclick=()=>xlsx([s],`${s.name}-${today()}.xlsx`);$("rp").onclick=()=>pdf(s,`${s.name}-${today()}.pdf`,s.cols.length>8);
    const ra=$("ra");if(ra)ra.onclick=()=>xlsx([...["stl","jo","cmp","mk","sup","srv","exp","fx","age","cf","cli"].map(k=>report(k,L)),ordersSpec()],`جو-عمرة-تقارير-شاملة-${today()}.xlsx`)}
  document.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{F.rep=b.dataset.r;render()})}

/* ---------- SAR position ---------- */
function sarPos(){const live=VO().filter(LIVE),fx=n(lists.fx.rate);
  const cash=coAccounts().filter(x=>x.cur==="SAR").reduce((a,x)=>a+x.bal,0),cust=partnerLedger().rows.filter(r=>r.cur==="SAR").reduce((a,r)=>a+r.bal,0);
  const rec=live.reduce((a,o)=>{const c=C(o);return a+(c.sc==="SAR"&&c.debtNat>0?c.debtNat:0)},0),pay=live.reduce((a,o)=>{const c=C(o);return a+(c.kc==="SAR"&&c.supDueNat>0?c.supDueNat:0)},0);
  const net=cash+cust+rec-pay;return{cash,cust,rec,pay,net,netE:net*fx,risk:net*fx*0.01}}
