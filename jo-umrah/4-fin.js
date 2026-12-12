/* ---------- finance ---------- */
function vFin(){const T=[["pos","📊 الموقف المالي"],["tr","🏦 الخزينة"],["st","📒 كشوف الحساب"],["ex","🧾 المصروفات"],["bk","💸 دفعات مجمّعة"],["tf","🔁 التحويلات"],["rc","🏦 كشف البنك"]];
  $("main").innerHTML=`<div class="pills">${T.map(t=>`<button data-fn="${t[0]}" class="${F.fin===t[0]?"on":""}">${t[1]}</button>`).join("")}</div><div id="fin"></div>`;
  document.querySelectorAll("[data-fn]").forEach(b=>b.onclick=()=>{F.fin=b.dataset.fn;render()});
  ({pos:fPos,tr:fTreasury,st:fStmt,ex:fExp,bk:fBulk,tf:fTrf,rc:fBank})[F.fin]()}
function fTreasury(){const A=accounts(),CO=A.filter(x=>acKind(x.a)!=="pr"),PR=A.filter(x=>acKind(x.a)==="pr"),PL=partnerLedger().rows,fx=n(lists.fx.rate),w=can("finW"),tot=CO.reduce((a,x)=>a+x.balE,0),plE=PL.reduce((a,r)=>a+r.balE,0);
  const accCard=x=>`<div class="card acc" data-ac="${esc(x.a)}"><div class="row"><b>${esc(x.a)}</b><span>${acMeta(x.a).off?tag("موقوف","warn")+" ":""}${tag(CUR[x.cur])}</span></div><div class="big ${x.bal<0?"bad":""}">${fc(x.bal,x.cur)}</div>${x.cur==="SAR"?`<div class="mu">≈ ${fm(x.balE)}</div>`:""}
   <div class="row mu"><span>وارد ${nf(x.inP)}</span><span>صادر ${nf(x.outP)}</span><span>${x.cnt} حركة</span></div></div>`;
  $("fin").innerHTML=`<div class="kg">${kpi("رصيد خزينة الشركة",fm(tot),1,"","حسابات الشركة بالجنيه بسعر الصرف الحالي")}${kpi(plE>=0?"عهدة لدى الشريك":"مستحق للشريك",fm(Math.abs(plE)),0,Math.abs(plE)>0.5?"warn":"","صافي حساب الشريك الجاري")}${kpi("مركز الشركة الصافي",fm(tot+plE),2,"","الخزينة + العهدة − المستحق للشريك")}</div>
  <div class="row" style="margin:10px 0"><b>حسابات الشركة</b>${w?'<button class="btn s" id="tfA">🔁 تحويل بين الحسابات</button>':""}</div>
  <div class="gg">${CO.map(accCard).join("")||'<div class="card mu">لا توجد حسابات للشركة.</div>'}</div>
  ${(()=>{const p=sarPos();if(!p.cash&&!p.cust&&!p.rec&&!p.pay)return"";return`${sep("مركز الريال")}<div class="card"><div class="row"><span>خزينة ريال</span><b>${fc(p.cash,"SAR")}</b></div><div class="row"><span>عهدة/مستحق للشريك بالريال</span><b>${fc(p.cust,"SAR")}</b></div><div class="row"><span>مستحق على العملاء بالريال</span><b>${fc(p.rec,"SAR")}</b></div><div class="row"><span>مستحق للموردين بالريال</span><b>${fc(-p.pay,"SAR")}</b></div><div class="row"><b>صافي مركز الريال</b><b class="${p.net<0?"bad":"ok"}">${fc(p.net,"SAR")} ≈ ${fm(p.netE)}</b></div><div class="mu">${p.net<0?"عليك التزامات بالريال أكبر مما تملك: ارتفاع الريال 1% يكلّف نحو "+fm(Math.abs(p.risk))+".":"تملك ريالًا أكثر من التزاماتك: انخفاض الريال 1% يخسّرك نحو "+fm(Math.abs(p.risk))+"."}</div></div>`})()}
  ${sep("حساب الشريك الجاري (الحسابات الشخصية)")}
  ${PL.length?PL.map((r,i)=>{const pos=r.bal>0.005,z=Math.abs(r.bal)<=0.005;return`<div class="card"><div class="row"><b>${esc(r.owner)}</b>${tag(CUR[r.cur])}</div>
    <div class="big ${pos?"warn":z?"":"bad"}">${z?"مُسوّى — لا رصيد":(pos?"عليه للشركة: ":"مستحق له على الشركة: ")+fc(Math.abs(r.bal),r.cur)}</div>${r.cur!=="EGP"&&!z?`<div class="mu">≈ ${fm(Math.abs(r.balE))} بسعر الصرف الحالي · القيمة المثبتة وقت الحركة ${fm(Math.abs(r.bk))}</div>`:""}
    <div class="mu">${pos?"أموال حصّلها من العملاء على حسابه الشخصي ولم تُحوَّل للشركة بعد":z?"":"سدّد من حسابه الشخصي تكاليف للشركة ولم يُسترد بعد"} · ${r.accts.map(esc).join("، ")}</div>
    ${w&&!z?`<button class="btn s" data-st="${i}" style="margin-top:8px">⚖️ تسوية الآن</button>`:""}</div>`}).join("")
   :'<div class="card mu">لا حسابات شخصية. من الإعدادات ← الحسابات اختر «نوع الحساب = حساب شخصي» للحساب الذي يستلم أو يدفع باسم الشركة.</div>'}
  ${PR.length?`<div class="gg">${PR.map(accCard).join("")}</div>`:""}
  ${(()=>{const f=partnerLedger().ev.filter(e=>inRange(e.d));return f.length?`<div class="card row"><span>فروق العملة المحققة عند تسويات الشريك</span><b class="${f.reduce((a,e)=>a+e.v,0)<0?"bad":"ok"}">${fm(f.reduce((a,e)=>a+e.v,0))}</b></div>`:""})()}
  <div class="mu" style="margin-top:8px"><b>قاعدة العمل:</b> أي مبلغ يُستلم من عميل على حساب شخصي = عهدة على صاحب الحساب للشركة. أي مبلغ يُدفع من حساب شخصي لمورد أو مسوق = دَين له على الشركة. العهدة والدَّين يُجمعان لكل عملة فتُقاصّ الدفعتان إن اختلف اتجاههما، ولا يُسوّى إلا الصافي بتحويل بين الحسابين. رصيد الحسابات الشخصية لا يدخل في «خزينة الشركة» لأنه ليس نقدًا تملكه الشركة فعليًا في حساباتها.</div>`;
  document.querySelectorAll("[data-ac]").forEach(c=>c.onclick=()=>{F.fin="st";F.stK="acct";F.stP=c.dataset.ac;render()});const b=$("tfA");if(b)b.onclick=()=>trfForm();
  document.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>settleForm(PL[+b.dataset.st]))}
function settleForm(r){const co=lists.sources.filter(a=>acKind(a)!=="pr"),pr=r.accts.find(a=>true),pos=r.bal>0,amt=Math.abs(r.bal);
  const to=co.find(a=>acCur(a)==="EGP")||co.find(a=>acCur(a)===r.cur)||co[0]||"";
  trfForm(pos?{from:pr,to,amount:r2(amt),note:"تسوية عهدة "+r.owner}:{from:to,to:pr,amountTo:r2(amt),note:"سداد مستحقات "+r.owner,rev:1})}


/* ---------- bank reconciliation ---------- */
const RC={acct:"",lines:[],tol:3,res:null};
function parseNum(s){s=String(s==null?"":s).trim().replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٫]/g,".").replace(/[٬،\s]/g,"");const neg=/^\(.*\)$/.test(s)||/-$/.test(s);s=s.replace(/[()]/g,"").replace(/-$/,"");const v=parseFloat(s.replace(/,/g,""));return isNaN(v)?NaN:(neg?-Math.abs(v):v)}
function parseDate(s){s=String(s||"").trim().replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));let m=s.match(/(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);if(m)return m[1]+"-"+m[2].padStart(2,"0")+"-"+m[3].padStart(2,"0");m=s.match(/(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/);if(m){const y=m[3].length===2?"20"+m[3]:m[3];return y+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0")}return""}
function parseBank(txt){const rows=[];const L=String(txt||"").split(/\r?\n/).filter(x=>x.trim());if(!L.length)return rows;const sep=(L[0].match(/\t/g)||[]).length?"\t":((L[0].match(/;/g)||[]).length>(L[0].match(/,/g)||[]).length?";":",");
  const cut=l=>{const o=[];let c="",q=0;for(const ch of l){if(ch==='"')q=!q;else if(ch===sep&&!q){o.push(c);c=""}else c+=ch}o.push(c);return o.map(x=>x.trim())};
  let H=cut(L[0]),hasH=!parseDate(H[0])&&!H.some(x=>parseDate(x));const body=hasH?L.slice(1):L;
  const find=(re)=>hasH?H.findIndex(h=>re.test(h)):-1;let iD=find(/تاريخ|date/i),iDesc=find(/بيان|وصف|desc|narr|details|تفاصيل/i),iDr=find(/مدين|سحب|debit|withdraw/i),iCr=find(/دائن|إيداع|ايداع|credit|deposit/i),iAm=find(/مبلغ|amount|قيمة/i);
  body.forEach(l=>{const c=cut(l);let d=iD>=0?parseDate(c[iD]):(c.map(parseDate).find(Boolean)||"");if(!d)return;let a=NaN;
    if(iDr>=0||iCr>=0){const dr=iDr>=0?parseNum(c[iDr]):NaN,cr=iCr>=0?parseNum(c[iCr]):NaN;a=(isNaN(cr)?0:Math.abs(cr))-(isNaN(dr)?0:Math.abs(dr))}
    else if(iAm>=0)a=parseNum(c[iAm]);else{const nums=c.map(parseNum).filter(x=>!isNaN(x));a=nums.length?nums[0]:NaN}
    if(isNaN(a)||a===0)return;const desc=iDesc>=0?c[iDesc]:c.filter(x=>x&&isNaN(parseNum(x))&&!parseDate(x)).join(" ");rows.push({d,a:r2(a),desc:desc||""})});return rows}
function reconcile(acct,lines,tol){const mv=moves().filter(m=>m.a===acct&&m.kind!=="op").map((m,i)=>({...m,i,used:0})),out=[],dd=(a,b)=>Math.abs((new Date(a)-new Date(b))/864e5);
  lines.forEach(l=>{let best=-1,bd=1e9;mv.forEach((m,i)=>{if(m.used||Math.abs(m.v-l.a)>0.01)return;const g=dd(m.d,l.d);if(g<=tol&&g<bd){bd=g;best=i}});if(best>=0){mv[best].used=1;out.push({l,m:mv[best],ok:1})}else out.push({l,m:null})});
  return{pairs:out,missing:out.filter(x=>!x.m).map(x=>x.l),extra:mv.filter(m=>!m.used&&(!lines.length||(m.d>=lines.reduce((a,l)=>l.d<a?l.d:a,"9999")&&m.d<=lines.reduce((a,l)=>l.d>a?l.d:a,"")))),matched:out.filter(x=>x.m)}}
function fRecon(){const A=lists.sources.filter(a=>a!=="حساب المورد");if(!A.includes(RC.acct))RC.acct=A[0]||"";
  const cu=acCur(RC.acct);
  $("fin").innerHTML=`<div class="card"><b>مطابقة كشف حساب البنك</b><div class="mu">ارفع كشف الحساب (CSV أو نص منسوخ من Excel) لمطابقته مع الحركات المسجلة. تُطابَق الحركة إن تساوى المبلغ وتقاربت التواريخ. + وارد للحساب، − صادر منه.</div>
  <div class="two"><div><label for="rc_a">الحساب</label><select id="rc_a">${opts(A,RC.acct)}</select></div><div><label for="rc_t">فارق الأيام المسموح</label><input id="rc_t" type="number" min="0" max="15" value="${RC.tol}"></div></div>
  <label for="rc_f">ملف الكشف (CSV / TXT)</label><input id="rc_f" type="file" accept=".csv,.txt,.tsv,text/csv,text/plain">
  <label for="rc_x">أو الصق الأسطر هنا (التاريخ، البيان، مدين، دائن — أو التاريخ والمبلغ)</label><textarea id="rc_x" rows="4" placeholder="2026-11-15, تحويل وارد, , 35000"></textarea>
  <button class="btn" id="rc_go" style="width:100%;margin-top:8px">مطابقة</button></div><div id="rc_o"></div>`;
  $("rc_a").onchange=e=>{RC.acct=e.target.value;RC.res=null;fRecon()};
  $("rc_f").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$("rc_x").value=String(r.result||"");toast("تم تحميل الملف — اضغط «مطابقة»")};r.readAsText(f,"utf-8")};
  $("rc_go").onclick=()=>{RC.tol=Math.max(0,n($("rc_t").value));const lines=parseBank($("rc_x").value);if(!lines.length)return toast("لم أجد أسطرًا صالحة (تاريخ + مبلغ). تأكد من الأعمدة.",1);RC.lines=lines;RC.res=reconcile(RC.acct,lines,RC.tol);showRecon()};
  if(RC.res)showRecon()}
function showRecon(){const R=RC.res,cu=acCur(RC.acct),f=v=>fc(v,cu),sum=a=>a.reduce((s,x)=>s+x,0);
  const bankNet=sum(RC.lines.map(l=>l.a)),missing=R.missing,extra=R.extra;
  $("rc_o").innerHTML=`<div class="kg">${kpi("أسطر الكشف",RC.lines.length,0,"",f(bankNet))}${kpi("متطابقة",R.matched.length,0,"ok","")}${kpi("في البنك وغير مسجلة",missing.length,0,missing.length?"bad":"ok",f(sum(missing.map(l=>l.a))))}${kpi("مسجلة وغير ظاهرة بالبنك",extra.length,0,extra.length?"warn":"ok",f(sum(extra.map(m=>m.v))))}</div>
  ${missing.length?`${sep("في البنك ولم تُسجَّل في النظام")}${table(["التاريخ","البيان","المبلغ"],missing.map(l=>[dSh(l.d),l.desc,{h:`<b class="${l.a<0?"bad":"ok"}">${f(l.a)}</b>`}]))}`:""}
  ${extra.length?`${sep("مسجلة في النظام ولم تظهر في البنك")}${table(["التاريخ","الوصف","المرجع","المبلغ"],extra.map(m=>[dSh(m.d),m.desc||"",m.ref||"",{h:`<b class="${m.v<0?"bad":"ok"}">${f(m.v)}</b>`}]))}`:""}
  <div class="row" style="margin-top:10px"><button class="btn s" id="rc_xl">تصدير النتيجة Excel</button></div>`;
  $("rc_xl").onclick=()=>xlsx([{name:"مطابقة",title:"مطابقة كشف "+RC.acct,cols:["الحالة","التاريخ","الوصف","المرجع","المبلغ"],rows:[...R.matched.map(x=>["متطابقة",x.l.d,x.l.desc,x.m.ref||"",x.l.a]),...missing.map(l=>["في البنك فقط",l.d,l.desc,"",l.a]),...extra.map(m=>["في النظام فقط",m.d,m.desc||"",m.ref||"",m.v])]}],"مطابقة-"+RC.acct+".xlsx")}

/* statements */
const SK={client:{t:"عميل",a:"المطلوب",b:"المدفوع",bal:"المتبقي على العميل"},supplier:{t:"مورد",a:"المستحق للمورد",b:"المدفوع للمورد",bal:"المتبقي للمورد"},marketer:{t:"مسوق",a:"العمولة",b:"المصروف",bal:"المتبقي للمسوق"},acct:{t:"حساب",a:"وارد",b:"صادر",bal:"الرصيد"}};
function parties(k){const L=VO();if(k==="client")return[...new Set(L.map(o=>(o.client||"").trim()).filter(Boolean))].sort();
  if(k==="supplier")return[...new Set([...lists.suppliers,...L.map(o=>o.supplier).filter(Boolean)])];
  if(k==="marketer")return can("all")?[...new Set([...lists.marketers,...L.map(o=>o.marketer).filter(Boolean)])]:[ME.mk];return accounts().map(x=>x.a)}
function stmtRows(k,p){const R=[];
  if(k==="client")orders.filter(o=>LIVE(o)&&norm(o.client)===norm(p)).forEach(o=>{const c=C(o),r=c.r;R.push({d:o.date,desc:(isC(o)?"رسوم إلغاء — ":"")+o.service+(o.details?" — "+o.details:""),ref:o.id,a:c.saleN,b:0,cur:c.sc});
    (o.payments||[]).forEach(q=>{const v=conv(q.amount,q.cur,c.sc,n(q.rate)||r);if(q.type==="c_sup"||q.type==="c_jo")R.push({d:q.date,desc:PT[q.type]+(q.source?" ("+q.source+")":""),ref:o.id,a:0,b:v,cur:c.sc});if(q.type==="jo_cli"||q.type==="sup_cli")R.push({d:q.date,desc:PT[q.type],ref:o.id,a:-v,b:0,cur:c.sc})})});
  if(k==="supplier"){orders.filter(o=>LIVE(o)&&o.supplier===p).forEach(o=>{const c=C(o),r=c.r;R.push({d:o.date,desc:(isC(o)?"غرامة إلغاء — ":"تكلفة — ")+o.service+" · "+(o.client||""),ref:o.id,a:c.costN,b:0,cur:c.kc});
    (o.payments||[]).forEach(q=>{const v=conv(q.amount,q.cur,c.kc,n(q.rate)||r);if(q.type==="c_sup"||q.type==="jo_sup")R.push({d:q.date,desc:PT[q.type]+(q.bulk?" (دفعة مجمّعة)":""),ref:o.id,a:0,b:v,cur:c.kc});if(q.type==="sup_jo"||q.type==="sup_cli")R.push({d:q.date,desc:PT[q.type],ref:o.id,a:0,b:-v,cur:c.kc})})});
    ST.bulk.filter(b=>b.type==="sup"&&b.party===p&&n(b.credit)>0).forEach(b=>R.push({d:b.date,desc:"دفعة على الحساب غير مخصصة",ref:b.id,a:0,b:n(b.credit),cur:cc(b.cur)}))}
  if(k==="marketer"){orders.filter(o=>LIVE(o)&&o.marketer===p).forEach(o=>{const c=C(o);if(c.mk)R.push({d:o.date,desc:"عمولة — "+o.service+" · "+(o.client||""),ref:o.id,a:c.mk,b:0,cur:"EGP"});
    (o.payments||[]).forEach(q=>{if(q.type==="jo_mk")R.push({d:q.date,desc:PT.jo_mk+(q.bulk?" (دفعة مجمّعة)":""),ref:o.id,a:0,b:conv(q.amount,q.cur,"EGP",n(q.rate)||c.r),cur:"EGP"})})});
    ST.adj.filter(x=>x.mk===p).forEach(x=>R.push({d:x.date,desc:(n(x.amount)>=0?"مكافأة":"خصم")+(x.note?" — "+x.note:""),ref:x.id,a:n(x.amount),b:0,cur:"EGP"}));
    ST.bulk.filter(b=>b.type==="mk"&&b.party===p&&n(b.credit)>0).forEach(b=>R.push({d:b.date,desc:"دفعة على الحساب غير مخصصة",ref:b.id,a:0,b:conv(b.credit,b.cur,"EGP",n(b.rate)||n(lists.fx.rate)),cur:"EGP"}))}
  if(k==="acct"){const cur=acCur(p);moves().filter(x=>x.a===p).forEach(x=>R.push({d:x.d,desc:x.desc,ref:x.ref,a:x.v>0?x.v:0,b:x.v<0?-x.v:0,cur}))}
  /* الطلب التاريخي (قبل بدء التشغيل) مسدد خارج النظام: سطر مقابل يصفّر أثره في الكشف */
  if(k!=="acct"){const H=new Set(orders.filter(o=>C(o).hist).map(o=>o.id)),add=[];R.forEach(x=>{if(H.has(x.ref)&&x.a>0.004)add.push({d:x.d,desc:"مسدد قبل بدء النظام",ref:x.ref,a:0,b:x.a,cur:x.cur})});R.push(...add)}
  return R.sort((x,y)=>(x.d||"").localeCompare(y.d||""))}
function stmt(k,p){const R=stmtRows(k,p),curs=[...new Set(R.map(x=>x.cur))];if(k==="acct"&&!curs.length)curs.push(acCur(p));
  return curs.map(cur=>{let bal=k==="acct"?acOpen(p):0;const rows=[];let tA=0,tB=0;
    R.filter(x=>x.cur===cur).forEach(x=>{if(F.from&&x.d<F.from){bal+=x.a-x.b;return}if(F.to&&x.d>F.to)return;bal+=x.a-x.b;tA+=x.a;tB+=x.b;rows.push([x.d||"",x.desc,x.ref,r2(x.a),r2(x.b),r2(bal)])});
    const open=bal-tA+tB;return{cur,open,rows,tA,tB,close:bal}})}
function stmtSpec(k,p){const K=SK[k],secs=stmt(k,p),rows=[];secs.forEach(s=>{if(secs.length>1)rows.push(["",`— بال${s.cur==="SAR"?"ريال السعودي":"جنيه المصري"} —`,"","","",""]);rows.push(["","رصيد أول الفترة","","","",r2(s.open)]);rows.push(...s.rows);rows.push(["","الإجمالي / رصيد آخر الفترة","",r2(s.tA),r2(s.tB),r2(s.close)])});
  return{name:"كشف "+K.t,title:`كشف حساب ${K.t}: ${p}`,kpis:secs.map(s=>[K.bal+" ("+CUR[s.cur]+")",nf(s.close)]),cols:["التاريخ","البيان","المرجع",K.a,K.b,"الرصيد"],rows,secs}}
function fStmt(){const ks=can("all")?["client","supplier","marketer","acct"]:["marketer"];if(!ks.includes(F.stK))F.stK=ks[0];const P=parties(F.stK);if(!P.includes(F.stP))F.stP=P[0]||"";
  let h=`<div class="fb"><div><label for="sk">نوع الكشف</label><select id="sk">${opts(ks.map(k=>[k,SK[k].t]),F.stK)}</select></div><div style="flex:2"><label for="sp">${SK[F.stK].t}</label><select id="sp">${opts(P,F.stP)}</select></div></div>`;
  if(!F.stP){$("fin").innerHTML=h+'<div class="card mu">لا توجد بيانات لهذا النوع بعد.</div>';bindSt();return}
  const s=stmtSpec(F.stK,F.stP);
  h+=`<div class="kg">${s.secs.map(x=>kpi(SK[F.stK].bal+" — "+CUR[x.cur],fc(x.close,x.cur),1,x.close>0.5&&F.stK!=="acct"?"":"",`أول الفترة ${nf(x.open)} · ${SK[F.stK].a} ${nf(x.tA)} · ${SK[F.stK].b} ${nf(x.tB)}`)).join("")}</div>
  <div class="row" style="margin:10px 0"><b>${esc(s.title)}</b><div class="row"><button class="btn g" id="sx">Excel</button><button class="btn" id="sP">PDF</button>${F.stK==="client"?'<button class="btn s" id="sw">واتساب</button>':""}</div></div>
  ${table(s.cols,s.rows.map(r=>{const x=r.slice();if(x[2]&&orders.some(o=>o.id===x[2]))x._id=x[2];if(x[1]&&String(x[1]).startsWith("—")||x[1]==="رصيد أول الفترة"||String(x[1]).startsWith("الإجمالي"))x._cls="sub";return x}))}`;
  if(F.stK==="marketer"&&can("finW")){const A=ST.adj.filter(x=>x.mk===F.stP).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
    h+=`${sep("مكافآت وخصومات "+esc(F.stP))}<button class="btn s" id="adjN">＋ مكافأة / خصم</button>${A.map(x=>`<div class="card row"><span><b class="${n(x.amount)>=0?"ok":"bad"}">${n(x.amount)>=0?"مكافأة":"خصم"} ${fm(Math.abs(n(x.amount)))}</b><br><span class="mu">${dSh(x.date)}${x.note?" · "+esc(x.note):""}</span></span><span class="ac"><button class="ib" data-aje="${esc(x.id)}">✎</button><button class="ib d" data-ajd="${esc(x.id)}">🗑</button></span></div>`).join("")}`}
  $("fin").innerHTML=h;bindSt();bindCards($("fin"));
  {const b=$("adjN");if(b)b.onclick=()=>adjForm(F.stP)}
  document.querySelectorAll("[data-aje]").forEach(b=>b.onclick=()=>adjForm(F.stP,b.dataset.aje));
  document.querySelectorAll("[data-ajd]").forEach(b=>b.onclick=async()=>{const x=ST.adj.find(a=>a.id===b.dataset.ajd);if(x&&await ask(`حذف ${n(x.amount)>=0?"مكافأة":"خصم"} ${fm(Math.abs(n(x.amount)))} لـ ${x.mk}؟`,{danger:1,ok:"حذف"})&&await del("adj",x.id,"حذف مكافأة/خصم "+x.mk))toast("تم الحذف")});
  $("sx").onclick=()=>xlsx([s],`${s.name}-${F.stP}-${today()}.xlsx`);$("sP").onclick=()=>pdf(s,`${s.name}-${F.stP}-${today()}.pdf`);
  const w=$("sw");if(w)w.onclick=()=>{const o=orders.find(x=>norm(x.client)===norm(F.stP));waDlg(o?o.phone:"",`السلام عليكم ${F.stP}\nكشف حسابكم لدى ${lists.gen.company}:\n`+s.secs.map(x=>`الإجمالي المطلوب: ${fc(x.tA,x.cur)}\nالمدفوع: ${fc(x.tB,x.cur)}\nالمتبقي: ${fc(x.close,x.cur)}`).join("\n")+`\nشكرًا لثقتكم.`)}}
function adjForm(mk,id){const x0=id?ST.adj.find(a=>a.id===id):null,x=x0?clone(x0):{id:"A"+uid(),mk,date:today(),amount:"",note:""},neg=n(x.amount)<0;
  open(`<div class="row"><b>${id?"تعديل":"إضافة"} مكافأة / خصم — ${esc(mk)}</b><button class="btn s" id="x">إغلاق</button></div>
  <label for="aj_t">النوع</label><select id="aj_t">${opts([["+","مكافأة (تُضاف لمستحقه وتُخصم من ربح الشركة)"],["-","خصم (يُنقص مستحقه ويُضاف لربح الشركة)"]],neg?"-":"+")}</select>
  <div class="two"><div><label for="aj_a">المبلغ (ج.م)</label><input id="aj_a" type="number" inputmode="decimal" min="0" value="${x.amount===""?"":Math.abs(n(x.amount))}"></div><div><label for="aj_d">التاريخ</label><input id="aj_d" type="date" value="${esc(x.date)}"></div></div>
  <label for="aj_n">السبب / ملاحظة</label><input id="aj_n" value="${esc(x.note||"")}" placeholder="مثال: مكافأة شهر نوفمبر">
  <button class="btn" id="aj_s" style="width:100%;margin-top:12px">✓ حفظ</button>`);
  $("x").onclick=close;$("aj_s").onclick=async()=>{const a=n($("aj_a").value);if(!(a>0))return toast("أدخل المبلغ",1);x.amount=r2($("aj_t").value==="-"?-a:a);x.date=$("aj_d").value||today();x.note=$("aj_n").value.trim();
    if(await put("adj",x,(x.amount>=0?"مكافأة ":"خصم ")+fm(Math.abs(x.amount))+" لـ "+mk)){close();toast("تم الحفظ ✓")}}}
function bindSt(){$("sk").onchange=e=>{F.stK=e.target.value;F.stP="";render()};const p=$("sp");if(p)p.onchange=e=>{F.stP=e.target.value;render()}}

/* expenses */
function fExp(){const L=ST.expenses.filter(x=>inRange(x.date||"")).sort((a,b)=>(b.date||"").localeCompare(a.date||"")),tot=L.filter(x=>!isOff(x)).reduce((a,x)=>a+expE(x),0),pre=L.filter(isPre).reduce((a,x)=>a+expE(x),0),drw=L.filter(isDraw).reduce((a,x)=>a+expE(x),0),by=agg2(L,x=>x.cat),w=can("finW");
  const spec={name:"المصروفات",title:"المصروفات التشغيلية",kpis:[["إجمالي المصروفات",tot]],cols:["التاريخ","الفئة","المبلغ","العملة","بالجنيه","الحساب","ملاحظات"],rows:L.map(x=>{const r=[x.date,x.cat,n(x.amount),CUR[cc(x.cur)],expE(x),x.source||"",x.note||""];r._ex=x.id;return r}),total:["الإجمالي","","","",tot,"",""]};
  $("fin").innerHTML=`<div class="kg">${kpi("مصروفات الفترة",fm(tot),1,"","تُخصم من ربح الشركة")}${Math.abs(drw)>0.004?kpi("مسحوبات شادي الشخصية",fm(drw),0,"warn","من حساب الشركة — لا تُخصم من الربح"):""}${Math.abs(pre)>0.004?kpi("تسويات ما قبل النظام",fm(pre),0,"","تقفيل أكتوبر — ليست مصروف الفترة"):""}${kpi("عدد البنود",L.length)}${kpi("أكبر فئة",by[0]?by[0].k:"—")}</div>
  <div class="row" style="margin:10px 0"><b>بنود المصروفات</b><div class="row">${w?'<button class="btn" id="exA">＋ مصروف</button>':""}<button class="btn g" id="exX">Excel</button><button class="btn s" id="exP">PDF</button></div></div>
  ${table([...(w?["إجراءات"]:[]),...spec.cols],spec.rows.map(r=>w?[{h:`<span class="ac"><button class="ib" data-xe="${r._ex}">✎</button><button class="ib d" data-xd="${r._ex}">🗑</button></span>`,t:""},...r]:r),w?["",...spec.total]:spec.total)}
  ${sep("حسب الفئة (ج.م)")}<div class="card">${bars(by.map(x=>({l:x.k,v:x.v})))}</div>`;
  const a=$("exA");if(a)a.onclick=()=>expForm();$("exX").onclick=()=>xlsx([spec],`مصروفات-${today()}.xlsx`);$("exP").onclick=()=>pdf(spec,`مصروفات-${today()}.pdf`);
  document.querySelectorAll("[data-xe]").forEach(b=>b.onclick=()=>expForm(b.dataset.xe));
  document.querySelectorAll("[data-xd]").forEach(b=>b.onclick=async()=>{const x=ST.expenses.find(e=>e.id===b.dataset.xd);if(x&&await ask(`حذف مصروف «${x.cat}» بقيمة ${fc(x.amount,x.cur)}؟`,{danger:1,ok:"حذف"}))del("expenses",x.id,"حذف مصروف "+x.cat+" "+fc(x.amount,x.cur))})}
function agg2(L,kf){const m={};L.forEach(x=>{const k=kf(x)||UNK;m[k]=(m[k]||0)+expE(x)});return Object.entries(m).map(([k,v])=>({k,v})).sort((a,b)=>b.v-a.v)}
function expForm(id){const x=id?clone(ST.expenses.find(e=>e.id===id)):{id:"X"+uid(),date:today(),cat:lists.expCats[0],amount:"",cur:"EGP",rate:n(lists.fx.rate),source:"",note:""};
  open(`<div class="row"><b>${id?"تعديل مصروف":"مصروف جديد"}</b><button class="btn s" id="x">إغلاق</button></div>
  <div class="two"><div><label for="e_d">التاريخ</label><input id="e_d" type="date" value="${esc(x.date)}"></div><div><label for="e_c">الفئة</label><select id="e_c">${opts(lists.expCats,x.cat)}</select></div></div>
  <label for="e_a">المبلغ</label><div class="cur"><input id="e_a" type="number" inputmode="decimal" value="${esc(x.amount)}">${curSel('id="e_u"',x.cur)}</div>
  <div id="e_rr" ${cc(x.cur)==="SAR"?"":"hidden"}><label for="e_r">سعر الصرف</label><input id="e_r" type="number" step="0.0001" value="${esc(x.rate)}"></div>
  <label for="e_s">دُفع من حساب</label><select id="e_s">${opts(srcL(x.source),x.source,1)}</select>
  <label for="e_n">ملاحظات</label><input id="e_n" value="${esc(x.note)}"><button class="btn" id="e_ok" style="width:100%;margin-top:12px">حفظ</button>`);
  $("x").onclick=close;$("e_u").onchange=e=>$("e_rr").hidden=e.target.value!=="SAR";
  $("e_ok").onclick=async()=>{x.date=$("e_d").value||today();x.cat=$("e_c").value;x.amount=n($("e_a").value);x.cur=cc($("e_u").value);x.rate=n($("e_r").value)||n(lists.fx.rate);x.source=$("e_s").value;x.note=$("e_n").value.trim();
    if(!(x.amount>0))return toast("أدخل المبلغ",1);if(await put("expenses",x,(id?"تعديل":"إضافة")+" مصروف "+x.cat+" "+fc(x.amount,x.cur))){close();toast("تم حفظ المصروف ✓")}}}

/* transfers */
function fTrf(){const L=ST.transfers.filter(t=>inRange(t.date||"")).sort((a,b)=>(b.date||"").localeCompare(a.date||"")),w=can("finW");
  $("fin").innerHTML=`<div class="row" style="margin-bottom:10px"><b>التحويلات بين الحسابات</b>${w?'<button class="btn" id="tfA">＋ تحويل</button>':""}</div>
  ${table([...(w?["إجراءات"]:[]),"التاريخ","من","إلى","المبلغ المحوَّل","المبلغ الواصل","ملاحظات"],L.map(t=>{const r=[t.date,t.from,t.to,fc(t.amount,acCur(t.from)),fc(t.amountTo,acCur(t.to)),t.note||""];return w?[{h:`<button class="ib d" data-td="${t.id}">🗑</button>`,t:""},...r]:r}))}`;
  const a=$("tfA");if(a)a.onclick=()=>trfForm();document.querySelectorAll("[data-td]").forEach(b=>b.onclick=async()=>{const t=ST.transfers.find(x=>x.id===b.dataset.td);if(t&&await ask(`حذف تحويل ${fc(t.amount,acCur(t.from))} من ${t.from} إلى ${t.to}؟`,{danger:1,ok:"حذف"}))del("transfers",t.id,"حذف تحويل من "+t.from+" إلى "+t.to)})}
function trfForm(pre){pre=pre||{};const S0=srcL();const t={id:"T"+uid(),date:today(),from:pre.from||S0[0]||"",to:pre.to||S0[1]||"",amount:"",rate:n(lists.fx.rate),amountTo:"",note:pre.note||""};
  open(`<div class="row"><b>تحويل بين الحسابات</b><button class="btn s" id="x">إغلاق</button></div>
  <div class="two"><div><label for="t_f">من حساب</label><select id="t_f">${opts(S0,t.from)}</select></div><div><label for="t_t">إلى حساب</label><select id="t_t">${opts(S0,t.to)}</select></div></div>
  <div class="two"><div><label for="t_a">المبلغ المحوَّل <span id="t_fc"></span></label><input id="t_a" type="number" inputmode="decimal"></div><div id="t_rr"><label for="t_r">سعر الصرف</label><input id="t_r" type="number" step="0.0001" value="${t.rate}"></div></div>
  <label for="t_b">المبلغ الواصل <span id="t_tc"></span></label><input id="t_b" type="number" inputmode="decimal">
  <div class="two"><div><label for="t_d">التاريخ</label><input id="t_d" type="date" value="${t.date}"></div><div><label for="t_n">ملاحظات</label><input id="t_n"></div></div>
  <button class="btn" id="t_ok" style="width:100%;margin-top:12px">حفظ التحويل</button>`);
  const up=()=>{const fcu=acCur($("t_f").value),tcu=acCur($("t_t").value);$("t_fc").textContent="("+CUR[fcu]+")";$("t_tc").textContent="("+CUR[tcu]+")";$("t_rr").hidden=fcu===tcu;$("t_b").value=$("t_a").value?r2(conv($("t_a").value,fcu,tcu,n($("t_r").value)||1)):""};
  ["t_f","t_t","t_a","t_r"].forEach(i=>$(i).oninput=up);if(pre.amount)$("t_a").value=pre.amount;if(pre.amountTo&&!pre.amount){const fcu=acCur(t.from),tcu=acCur(t.to);$("t_a").value=r2(fcu===tcu?pre.amountTo:conv(pre.amountTo,tcu,fcu,n(t.rate)||1))}$("t_n").value=t.note;up();$("x").onclick=close;
  $("t_ok").onclick=async()=>{t.from=$("t_f").value;t.to=$("t_t").value;t.amount=n($("t_a").value);t.amountTo=n($("t_b").value);t.rate=n($("t_r").value);t.date=$("t_d").value||today();t.note=$("t_n").value.trim();
    if(t.from===t.to)return toast("اختر حسابين مختلفين",1);if(!(t.amount>0&&t.amountTo>0))return toast("أدخل المبلغ",1);
    if(await put("transfers",t,"تحويل "+fc(t.amount,acCur(t.from))+" من "+t.from+" إلى "+t.to)){close();toast("تم حفظ التحويل ✓")}}}

/* bulk payments */
function allocPlan(type,party,amount,cur,rate){let left=n(amount);const plan=[];
  const os=orders.filter(o=>LIVE(o)&&(type==="sup"?o.supplier===party:o.marketer===party)).sort((a,b)=>(a.date||"").localeCompare(b.date||"")||a.id.localeCompare(b.id));
  for(const o of os){if(left<=0.004)break;const c=C(o),r=cc(cur)==="SAR"?(n(rate)||rt(o)):rt(o);
    const need=type==="sup"?(c.supDueNat>0.5?conv(c.supDueNat,c.kc,cur,r):0):(c.mkDue>0.5?conv(c.mkDue,"EGP",cur,r):0);if(need<=0)continue;
    const x=r2(Math.min(left,need));plan.push({o,amt:x,r});left-=x}
  return{plan,left:r2(Math.max(left,0))}}
/* تنفيذ دفعة مجمّعة: يُحفظ سجلها أولًا (فتبقى قابلة للإلغاء دائمًا) ثم تُوزَّع على الطلبات؛ ما يتعذر توزيعه يبقى رصيدًا على الحساب */
async function bulkExec(b,plan,left,src){b.alloc=plan.map(x=>({o:x.o.id,amt:x.amt}));b.credit=left;
  if(!await put("bulk",b,"دفعة مجمّعة "+fc(b.amount,b.cur)+" لـ "+b.party))return false;
  const done=[];let miss=0;
  for(const x of plan){const cur=orders.find(o=>o.id===x.o.id);if(!cur){miss+=x.amt;continue}const o=clone(cur);
    o.payments=[...(o.payments||[]),{id:uid(),type:b.type==="sup"?"jo_sup":"jo_mk",amount:x.amt,cur:b.cur,rate:b.cur==="SAR"?b.rate:x.r,date:b.date,source:b.source,bulk:b.id,note:b.note||""}];
    logE(o,"دفعة مجمّعة "+fc(x.amt,b.cur)+(src?" ("+src+")":""));if(await save(o))done.push({o:o.id,amt:x.amt});else miss+=x.amt}
  if(miss>0.004){b.alloc=done;b.credit=r2(left+miss);await put("bulk",b);toast("تعذر توزيع "+fc(miss,b.cur)+" على بعض الطلبات — بقي رصيدًا على الحساب",1)}
  return true}
function fBulk(){const L=ST.bulk.filter(b=>inRange(b.date||"")).sort((a,b)=>(b.date||"").localeCompare(a.date||"")),w=can("finW");
  $("fin").innerHTML=`<div class="card"><b>💸 الدفعات المجمّعة</b><div class="mu" style="margin-top:4px;line-height:1.8">سجّل مبلغًا واحدًا لمورد أو مسوق، ويوزّعه النظام تلقائيًا على أقدم المستحقات طلبًا بطلب. ما يزيد يبقى رصيدًا على الحساب في كشفه.</div>${w?'<button class="btn" id="bkA" style="margin-top:8px">＋ دفعة مجمّعة</button>':""}</div>
  ${L.map(b=>`<div class="card"><div class="row"><b>${b.type==="sup"?"🏢 مورد":"🤝 مسوق"}: ${esc(b.party)}</b><b>${fc(b.amount,b.cur)}</b></div><div class="mu">${dAr(b.date)}${b.source?" · من "+esc(b.source):""}${b.note?" · "+esc(b.note):""}</div>
   <div class="mu">وُزّعت على ${(b.alloc||[]).length} طلب: ${(b.alloc||[]).map(a=>esc(a.o)+" ("+nf(a.amt)+")").join("، ")||"—"}${n(b.credit)?` · <b>رصيد على الحساب ${fc(b.credit,b.cur)}</b>`:""}</div>
   ${w?`<div class="row" style="justify-content:flex-end;margin-top:6px"><button class="ib d" data-bd="${b.id}">🗑 إلغاء الدفعة وتوزيعها</button></div>`:""}</div>`).join("")||'<div class="card mu">لا توجد دفعات مجمّعة في هذه الفترة.</div>'}`;
  const a=$("bkA");if(a)a.onclick=()=>bulkForm();
  document.querySelectorAll("[data-bd]").forEach(x=>x.onclick=async()=>{const b=ST.bulk.find(y=>y.id===x.dataset.bd);if(!b||!await ask(`إلغاء الدفعة المجمّعة ${fc(b.amount,b.cur)} لـ ${b.party}؟\nستُحذف الدفعات التي وُزّعت منها على الطلبات.`,{danger:1,ok:"إلغاء الدفعة"}))return;
    for(const o0 of orders.filter(o=>(o.payments||[]).some(p=>p.bulk===b.id))){const o=clone(o0);o.payments=o.payments.filter(p=>p.bulk!==b.id);logE(o,"إلغاء توزيع دفعة مجمّعة");if(!await save(o))return}
    await del("bulk",b.id,"إلغاء دفعة مجمّعة "+fc(b.amount,b.cur)+" لـ "+b.party);toast("تم إلغاء الدفعة ✓")})}
function bulkForm(){const b={id:"B"+uid(),type:"sup",party:lists.suppliers[0]||"",amount:"",cur:"EGP",rate:n(lists.fx.rate),date:today(),source:"",note:""};
  open(`<div class="row"><b>دفعة مجمّعة</b><button class="btn s" id="x">إغلاق</button></div>
  <div class="two"><div><label for="b_t">الجهة</label><select id="b_t"><option value="sup">مورد</option><option value="mk">مسوق</option></select></div><div><label for="b_p">الاسم</label><select id="b_p"></select></div></div>
  <label for="b_a">المبلغ</label><div class="cur"><input id="b_a" type="number" inputmode="decimal">${curSel('id="b_c"',"EGP")}</div>
  <div id="b_rr" hidden><label for="b_r">سعر الصرف</label><input id="b_r" type="number" step="0.0001" value="${b.rate}"></div>
  <div class="two"><div><label for="b_d">التاريخ</label><input id="b_d" type="date" value="${b.date}"></div><div><label for="b_s">من حساب</label><select id="b_s">${opts(srcL(),"",1)}</select></div></div>
  <label for="b_n">ملاحظات</label><input id="b_n"><div class="card" id="b_pv" style="margin-top:10px"></div><button class="btn" id="b_ok" style="width:100%">تأكيد وتوزيع الدفعة</button>`);
  const fillP=()=>{const t=$("b_t").value,P=t==="sup"?parties("supplier"):parties("marketer");$("b_p").innerHTML=opts(P,P[0]);supC()};
  const supC=()=>{if($("b_t").value==="sup"){const sc=supCur($("b_p").value);if(sc)$("b_c").value=sc}};
  const pv=()=>{const t=$("b_t").value,p=$("b_p").value,cu=cc($("b_c").value),r=n($("b_r").value);$("b_rr").hidden=cu!=="SAR";const{plan,left}=allocPlan(t,p,$("b_a").value,cu,r);
    const due=allocPlan(t,p,1e12,cu,r).plan.reduce((a,x)=>a+x.amt,0);
    $("b_pv").innerHTML=`<div class="row"><span>إجمالي المستحق لـ ${esc(p||"—")}</span><b>${fc(due,cu)}</b></div>${t==="sup"&&supBank(p)?`<div class="mu">🏦 ${esc(supBank(p))}</div>`:""}${plan.length?plan.map(x=>`<div class="row mu"><span>${esc(x.o.id)} · ${esc(x.o.client)} · ${dSh(x.o.date)}</span><b>${fc(x.amt,cu)}</b></div>`).join(""):'<div class="mu">أدخل المبلغ لمعاينة التوزيع.</div>'}${left>0?`<div class="row"><span>يبقى رصيدًا على الحساب</span><b class="warn">${fc(left,cu)}</b></div>`:""}`};
  $("b_t").onchange=()=>{fillP();pv()};["b_a","b_c","b_r"].forEach(i=>$(i).oninput=pv);$("b_p").oninput=()=>{supC();pv()};fillP();pv();$("x").onclick=close;
  $("b_ok").onclick=async()=>{b.type=$("b_t").value;b.party=$("b_p").value;b.amount=n($("b_a").value);b.cur=cc($("b_c").value);b.rate=n($("b_r").value)||n(lists.fx.rate);b.date=$("b_d").value||today();b.source=$("b_s").value;b.note=$("b_n").value.trim();
    if(!b.party)return toast("اختر الجهة",1);if(!(b.amount>0))return toast("أدخل المبلغ",1);
    const{plan,left}=allocPlan(b.type,b.party,b.amount,b.cur,b.rate);
    if(!await ask(`توزيع ${fc(b.amount,b.cur)} على ${plan.length} طلب${left>0?` ويبقى ${fc(left,b.cur)} رصيدًا على الحساب`:""}؟`,{ok:"تأكيد"}))return;
    if(await bulkExec(b,plan,left)){close();toast("تم توزيع الدفعة ✓")}}}
