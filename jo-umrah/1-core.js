document.documentElement.setAttribute("dir","rtl");document.documentElement.setAttribute("lang","ar");
const LOGO="__LOGO__";
/* ---------- helpers ---------- */
const $=id=>document.getElementById(id);
const clone=x=>JSON.parse(JSON.stringify(x));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const n=v=>{const x=Number(v);return isFinite(x)?x:0};
const r2=v=>Math.round(n(v)*100)/100;
const z0=v=>{const x=n(v);return Math.abs(x)<0.005?0:x};const nf=v=>z0(v).toLocaleString("en-US",{maximumFractionDigits:2}),nf4=v=>n(v).toLocaleString("en-US",{maximumFractionDigits:4});
const cc=c=>c==="SAR"?"SAR":"EGP";
const CUR={EGP:"ج.م",SAR:"ر.س"};
const fm=v=>nf(v)+" ج.م",fc=(v,c)=>nf(v)+" "+CUR[cc(c)];
const addDays=(d,k)=>{const t=new Date(d+"T00:00:00");t.setDate(t.getDate()+k);return new Date(t.getTime()-t.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const dAr=d=>{if(!d)return"—";try{return new Date(d+"T00:00:00").toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}catch(e){return d}};
const dSh=d=>{if(!d)return"—";try{return new Date(d+"T00:00:00").toLocaleDateString("ar-EG",{day:"numeric",month:"short",year:"numeric"})}catch(e){return d}};
const mAr=m=>{try{return new Date(m+"-01T00:00:00").toLocaleDateString("ar-EG",{month:"long",year:"numeric"})}catch(e){return m}};
const daysTo=d=>Math.round((Date.parse(d+"T00:00:00")-Date.parse(today()+"T00:00:00"))/864e5);
const pct=(a,b)=>b?(a/b*100).toFixed(1)+"%":"0%";
const cls=v=>v>0.5?"bad":"ok";
const stab=x=>JSON.stringify(x,(k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,k2)=>(a[k2]=v[k2],a),{}):v);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const norm=s=>String(s||"").trim().replace(/\s+/g," ").toLowerCase();
const addM=(m,k)=>{const[y,mo]=m.split("-").map(Number);const d=new Date(y,mo-1+k,1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};

/* ---------- constants ---------- */
const ROOMS=["ثنائي","ثلاثي","رباعي","خماسي"];
const DEF={meta:{services:{},suppliers:{},marketers:{},sources:{}},
 gen:{company:"جو عمرة",prefix:"JU",defPct:65,alertDays:30,quoteDays:7},
 fx:{rate:14.26,date:"2026-11-14",note:"البنك المركزي المصري – سعر البيع",history:[{rate:14.26,date:"2026-11-14",note:"البنك المركزي المصري – سعر البيع"}]},
 services:["برنامج عمرة","حجز فندق","حجز طيران","إصدار تأشيرة","حجز قطار الحرمين","نقل ومواصلات"],
 suppliers:["رواد البيت"],marketers:["سارة دنيور"],sources:["حساب توعية CIB","حساب توعية الراجحي","حساب شخصي"],
 expCats:["إعلانات","رواتب","إيجار","عمولات بنكية","مصروفات إدارية","أخرى"],packages:[],groups:[]};
const LBL={services:"الخدمات",suppliers:"الموردون",marketers:"المسوقون",sources:"الحسابات",expCats:"فئات المصروفات"};
const PT={c_sup:"العميل ← المورد",c_jo:"العميل ← جو عمرة",jo_sup:"جو عمرة ← المورد",jo_mk:"جو عمرة ← المسوق",jo_cli:"استرداد: جو عمرة ← العميل",sup_jo:"استرداد: المورد ← جو عمرة",sup_cli:"استرداد: المورد ← العميل"};
const CASH={c_jo:1,sup_jo:1,jo_sup:-1,jo_mk:-1,jo_cli:-1};
const STS=["عرض سعر","جديد","مؤكد","مكتمل","ملغي"],QT="عرض سعر",CN="ملغي";
const STC={"عرض سعر":"warn","ملغي":"bad","مكتمل":"ok","مؤكد":"ok"};
const ROLE={admin:{n:"مدير",w:1,del:1,fin:1,finW:1,all:1,set:1,users:1,data:1},acc:{n:"محاسب",w:1,del:1,fin:1,finW:1,all:1,set:1},mk:{n:"مسوق",w:1,own:1},view:{n:"مشاهد",fin:1,all:1},pending:{n:"بانتظار التفعيل"}};
const UNK="— غير محدد —";

/* ---------- state ---------- */
let orders=[],lists=clone(DEF),ST={expenses:[],transfers:[],bulk:[],trash:[],bank:[],adj:[],quests:[]},LOGS=[],PEOPLE=[],ROLES={u:{}},db=null,U=null,AS=null,NAMES={};
const ME={id:null,owner:false,edit:false,mk:""};
let ready=false,rq=0,CC=new WeakMap();
const F={from:"",to:"",q:"",view:"",st:"",rep:"stl",tab:"d",fin:"pos",stK:"client",stP:"",ss:"gen"};

function mergeLists(d){d=clone(d||{});const o={...clone(DEF),...d};o.gen={...DEF.gen,...(d.gen||{})};o.fx={...DEF.fx,...(d.fx||{})};
  o.meta={};["services","suppliers","marketers","sources"].forEach(k=>o.meta[k]={...(((d.meta||{})[k])||{})});
  ["services","suppliers","marketers","sources","expCats","packages","groups"].forEach(k=>{if(!Array.isArray(o[k]))o[k]=clone(DEF[k])});return o}

/* ---------- roles ---------- */
function myRole(){if(!db)return"admin";if(!U)return"pending";if(ME.owner||ME.edit)return"admin";const r=(ROLES.u||{})[ME.id];if(!r)return"pending";if(r.role==="mk"&&!r.mk)return"pending";return ROLE[r.role]?r.role:"pending"}
const can=k=>!!(ROLE[myRole()]||{})[k];
function syncMe(){const r=(ROLES.u||{})[ME.id];ME.mk=myRole()==="mk"&&r?r.mk:""}

/* ---------- money ---------- */
const rt=o=>n(o.rate)||n(lists.fx.rate)||1;
const conv=(v,a,b,r)=>cc(a)===cc(b)?n(v):(cc(a)==="SAR"?n(v)*r:n(v)/r);
/* طلب بلا مورد = «معلق» لاستكمال البيانات: خارج كل الحسابات (مبيعات، أرباح، عمولات، مديونيات، تسويات)
   حتى يُحدَّد مورده؛ دفعاته الفعلية تبقى في أرصدة الحسابات البنكية لأنها نقد حقيقي */
const PN="معلق",isP=o=>!!o&&o.status!==QT&&o.status!==CN&&!String(o.supplier||"").trim();
const LIVE=o=>o.status!==QT&&!isP(o),isC=o=>o.status===CN,isQ=o=>o.status===QT;
const grp=id=>lists.groups.find(g=>g.id===id);
const pkgOf=id=>lists.packages.find(p=>p.id===id);
const trv=o=>o.travel||(o.meta&&(o.meta.travel||o.meta.dep))||((grp(o.group)||{}).date)||"";
const paxOf=o=>Math.max(1,n(o.pax)||((o.travelers||[]).length)||1);
/* طلبات ما قبل بدء التشغيل الفعلي (liveFrom، افتراضيًا 1 نوفمبر 2026): تاريخية مسدّدة خارج النظام —
   تدخل في المبيعات والأرباح والتسويات، لكن لا مديونية ولا مستحق مورد/مسوق ما لم تُسجَّل لها دفعات */
const CUT=()=>{const g=String((lists.gen||{}).liveFrom||"");return/^\d{4}-\d{2}-\d{2}$/.test(g)?g:"2026-11-01"},hist=o=>!!o&&!!o.date&&o.date<CUT();
function calc(o){const r=rt(o),pay=o.payments||[],pr=p=>n(p.rate)||r,sc=cc(o.saleCur),kc=cc(o.costCur),cx=isC(o);
  const saleN=cx?n((o.cancel||{}).fee):n(o.sale),costN=cx?n((o.cancel||{}).pen):n(o.cost);
  const E=p=>conv(p.amount,p.cur,"EGP",pr(p)),N=(p,c)=>conv(p.amount,p.cur,c,pr(p));
  const sum=(ts,f)=>pay.reduce((a,p)=>ts.includes(p.type)?a+f(p):a,0);
  const costE=conv(costN,kc,"EGP",r),saleE=conv(saleN,sc,"EGP",r),profit=saleE-costE;
  const fixc=n(o.mkFix),jo=cx?0:profit>0?(fixc>0?profit-Math.min(profit,fixc):profit*n(o.joPct)/100):profit,mk=!cx&&profit>0?profit-jo:0;
  const cs=sum(["c_sup"],E),cj=sum(["c_jo"],E),js=sum(["jo_sup"],E),jm=sum(["jo_mk"],E),jcl=sum(["jo_cli"],E),sjo=sum(["sup_jo"],E),scl=sum(["sup_cli"],E);
  const cliNat=sum(["c_sup","c_jo"],p=>N(p,sc))-sum(["jo_cli","sup_cli"],p=>N(p,sc));
  const supNat=sum(["c_sup","jo_sup"],p=>N(p,kc))-sum(["sup_jo","sup_cli"],p=>N(p,kc));
  const H=hist(o)&&!pay.some(p=>!p.pid),debtNat=H?0:saleN-cliNat,supDueNat=H?0:costN-supNat,at=(p,c)=>conv(N(p,c),c,"EGP",r);
  const cliE=cs+cj-jcl-scl,fr=(lists.gen.commOn==="collect"&&!cx)?(saleE>0?Math.min(1,Math.max(0,cliE/saleE)):0):1,mkE=mk*fr;
  let fxd=0;pay.forEach(p=>{if(p.type==="c_sup"||p.type==="jo_sup")fxd+=at(p,kc)-E(p);if(p.type==="c_sup"||p.type==="c_jo")fxd+=E(p)-at(p,sc)});
  return{r,sc,kc,saleN,costN,costE,saleE,profit,jo,mk,cs,cj,js,jm,jcl,sjo,scl,cliPaid:H?saleE:cs+cj-jcl-scl,hist:H,debtNat,supDueNat,
    debt:conv(debtNat,sc,"EGP",r),supDue:conv(supDueNat,kc,"EGP",r),mkEarn:mkE,mkDue:H?0:mkE-jm,cash:cj+sjo-js-jm-jcl,fxd}}
function nextInst(o){const I=o.inst;if(!I||!I.length)return null;let P=C(o).saleN-C(o).debtNat;for(const x of I){const a=n(x.amount);if(P>=a-0.5){P-=a;continue}return{date:x.date,due:a-Math.max(P,0)}}return null}
const STG=[[/عمرة|برنامج/,["دفع العميل","التأشيرة","تذكرة الطيران","الفندق","تسليم المستندات"]],[/تأشيرة/,["استلام الأوراق","إصدار التأشيرة","تسليم العميل"]],[/طيران/,["حجز التذكرة","إصدار التذكرة","تسليم العميل"]],[/فندق/,["تأكيد الحجز","إرسال الفاوتشر"]],[/قطار/,["حجز التذكرة","تسليم التذكرة"]],[/نقل|مواصلات/,["تأكيد السائق","تسليم تفاصيل النقل"]]];
const stagesFor=o=>{const s=(STG.find(x=>x[0].test(o.service||""))||[0,["تنفيذ الخدمة","التسليم"]])[1];return s};
const stgDone=o=>stagesFor(o).filter(s=>(o.stg||{})[s]).length;
const C=o=>{let v=CC.get(o);if(!v){v=calc(o);CC.set(o,v)}return v};
const VO=()=>can("all")?orders:orders.filter(o=>o.marketer&&o.marketer===ME.mk);
const inRange=d=>(!F.from||d>=F.from)&&(!F.to||d<=F.to);
const filtAll=()=>VO().filter(o=>inRange(o.date||""));
const filt=()=>filtAll().filter(LIVE);
function S(list){const t={n:0,q:0,cx:0,pax:0,sale:0,cost:0,profit:0,jo:0,mk:0,cs:0,cj:0,js:0,jm:0,jcl:0,sjo:0,scl:0,cash:0,fxd:0,debt:0,cred:0,supDue:0,supOver:0,mkDue:0};
  list.forEach(o=>{if(!LIVE(o)){t.q++;return}const c=C(o);/* الملغي: خارج المبيعات والأرباح، لكن دفعاته ومديونياته تبقى في الأرصدة */
    if(isC(o))t.cx++;else{t.n++;t.pax+=paxOf(o);t.sale+=c.saleE;t.cost+=c.costE;["profit","jo","mk","fxd"].forEach(k=>t[k]+=c[k])}
    ["cs","cj","js","jm","jcl","sjo","scl","cash"].forEach(k=>t[k]+=c[k]);
    if(c.debt>0)t.debt+=c.debt;else t.cred-=c.debt;if(c.supDue>0)t.supDue+=c.supDue;else t.supOver-=c.supDue;if(c.mkDue>0)t.mkDue+=c.mkDue});return t}
function agg(list,kf){const m={};list.forEach(o=>{const k=kf(o)||UNK;(m[k]=m[k]||[]).push(o)});return Object.keys(m).sort().map(k=>({k,list:m[k],...S(m[k])}))}

/* ---------- expenses & treasury ---------- */
const expE=x=>conv(x.amount,x.cur,"EGP",n(x.rate)||n(lists.fx.rate));
/* «مسحوبات» = مصروفات شخصية للشريك من حساب الشركة: تخرج من الخزينة لكنها لا تُخصم من ربح الشركة، وتظهر منفصلة لتُخصم من نصيبه */
const isDraw=x=>/مسحوبات/.test((x&&x.cat)||"");
/* نصيب شادي = ربح جو عمرة؛ مسحوباته الشخصية تُخصم منه */
const OWNER=()=>String((lists.gen||{}).ownerName||"شادي"),drawSum=()=>ST.expenses.filter(x=>inRange(x.date||"")&&isDraw(x)).reduce((a,x)=>a+expE(x),0);
/* «تسويات ما قبل النظام»: فلوس خرجت في نوفمبر لتقفيل أكتوبر (عمولات/موردين) — نقد حقيقي لكنها ليست مصروف الفترة */
const isPre=x=>/قبل النظام/.test((x&&x.cat)||""),isOff=x=>isDraw(x)||isPre(x);
const EXPF=()=>ST.expenses.filter(x=>inRange(x.date||"")&&!isOff(x)),DRWF=()=>ST.expenses.filter(x=>inRange(x.date||"")&&isDraw(x));
/* مكافآت (+) وخصومات (−) المسوقين بالجنيه: المكافأة تزيد مستحقه وتنقص صافي ربح الشركة، والخصم بالعكس */
/* «ربح جو عمرة» بطاقة واحدة = نصيب الشركة من الطلبات ± فروق العملة − المصروفات − صافي مكافآت المسوقين */
const joNet=T=>T.jo+T.fxd+sf()-EXPF().reduce((a,x)=>a+expE(x),0)-adjSum();
const adjSum=(mk,m)=>ST.adj.filter(x=>(mk===undefined||x.mk===mk)&&(m?(x.date||"").startsWith(m):inRange(x.date||""))).reduce((a,x)=>a+n(x.amount),0);
/* المبلغ غير المخصص من دفعات المسوق المجمّعة (يغطي مكافأته) */
const mkCredit=mk=>ST.bulk.filter(b=>b.type==="mk"&&(mk===undefined||b.party===mk)&&inRange(b.date||"")&&n(b.credit)>0).reduce((a,b)=>a+conv(b.credit,b.cur,"EGP",n(b.rate)||n(lists.fx.rate)),0);
const acMeta=a=>((lists.meta.sources||{})[a])||{};
const acCur=a=>acMeta(a).cur?cc(acMeta(a).cur):(/راجحي|ريال|SAR/i.test(a||"")?"SAR":"EGP");
const svcPctMap=m=>{const o={};String(m||"").split(/[;؛\n]+/).forEach(x=>{const[k,v]=x.split(/[:=]/);if(k&&v!=null&&!isNaN(parseFloat(v)))o[k.trim()]=parseFloat(v)});return o};
const mkDef=(mk,svc,pax)=>{const m=((lists.meta.marketers||{})[mk])||{},sp=svcPctMap(m.svcPct);let pct=sp[svc]!=null?sp[svc]:(m.pct!=null&&m.pct!==""?n(m.pct):(n(lists.gen.defPct)||65));return{pct,fix:n(m.fixPax)>0?n(m.fixPax)*Math.max(1,n(pax)||1):0}};
/* المورد الافتراضي حسب الخدمة (قرار المستخدم): كل طيران ← NDC (بوابة حجز طيران)، كل قطار ← قطار الحرمين، تأشيرة الترانزيت ← عمرو نجيب */
const DEFSUP=[[o=>/ترانزيت|تأشيرة المرور/.test([o.service,o.desc,o.details,(o.meta||{}).note].join(" ")),"عمرو نجيب"],[o=>/طيران/.test(o.service||""),"بوابة حجز طيران"],[o=>/قطار/.test(o.service||""),"قطار الحرمين الشريفين"]];
const defSup=o=>{const r=DEFSUP.find(([f,s])=>f(o)&&lists.suppliers.includes(s));return r?r[1]:""};
const supMeta=s=>((lists.meta.suppliers||{})[s])||{};
const supFull=s=>{const c=String(supMeta(s).company||"").trim();return c&&c!==s?c+" — "+s:(s||"")};
const supCur=s=>{const c=supMeta(s).cur;return c?cc(c):""};
const supBank=s=>{const m=supMeta(s);return[m.bank,m.holder,m.acc].filter(Boolean).join(" · ")};
/* حساب موقوف (meta.off): يبقى بتاريخه وأرصدته، ويختفي من قوائم الاختيار الجديدة */
const srcL=v=>{const A=lists.sources.filter(a=>!acMeta(a).off);return v&&!A.includes(v)&&lists.sources.includes(v)?[...A,v]:A};
const acKind=a=>{const k=acMeta(a).kind;return k==="pr"||k==="co"?k:(/شخصي|الشريك/.test(a||"")?"pr":"co")};
const acOwner=a=>String(acMeta(a).owner||"").trim()||"صاحب الشركة";
const acOpen=a=>acKind(a)==="pr"?0:n(acMeta(a).open);
function moves(){const m=[],fx=n(lists.fx.rate);
  const add=(a,d,amt,cur,rate,desc,ref,kind,t,o,w)=>{a=a||UNK;const r=n(rate)||fx;m.push({a,d:d||"",v:conv(amt,cur,acCur(a),r),e:conv(amt,cur,"EGP",r),desc,ref:ref||"",kind,t,o,w})};
  orders.forEach(o=>(o.payments||[]).forEach(p=>{const s=CASH[p.type];if(s&&!p.pre)add(p.source,p.date,s*n(p.amount),p.cur,n(p.rate)||rt(o),PT[p.type]+" · "+(o.client||""),o.id,"pay")}));
  ST.expenses.forEach(x=>!x.pre&&add(x.source,x.date,-n(x.amount),x.cur,x.rate,"مصروف: "+x.cat+(x.note?" — "+x.note:""),"","exp"));
  ST.bulk.forEach(b=>{const cr=n(b.credit);if(cr>0.004&&!b.pre)add(b.source,b.date,-cr,b.cur,b.rate,"دفعة مقدّمة غير مخصصة لـ "+(b.party||""),b.id,"bulk")});
  ST.transfers.forEach(t=>{add(t.from,t.date,-n(t.amount),acCur(t.from),1,"تحويل إلى "+t.to+(t.note?" — "+t.note:""),t.id,"tf",t,t.to,n(t.amountTo));add(t.to,t.date,n(t.amountTo),acCur(t.to),1,"تحويل من "+t.from+(t.note?" — "+t.note:""),t.id,"tf",t,t.from,n(t.amount))});
  return m.sort((a,b)=>a.d.localeCompare(b.d))}
function accounts(){const M=moves(),names=[...new Set([...lists.sources,...M.map(x=>x.a)])];
  return names.map(a=>{const mv=M.filter(x=>x.a===a),cur=acCur(a),open=acOpen(a),bal=open+mv.reduce((s,x)=>s+x.v,0),inR=mv.filter(x=>inRange(x.d));
    return{a,cur,open,bal,balE:conv(bal,cur,"EGP",n(lists.fx.rate)),inP:inR.filter(x=>x.v>0).reduce((s,x)=>s+x.v,0),outP:-inR.filter(x=>x.v<0).reduce((s,x)=>s+x.v,0),cnt:mv.length}}).filter(x=>x.a!==UNK||x.cnt)}


/* ---------- partner current account (عهدة / حساب الشريك الجاري) ---------- */
/* لكل صاحب حساب شخصي وعملة: الرصيد = صافي أموال الشركة عنده (+ عليه للشركة / − مستحق له على الشركة)،
   وتُحسب القيمة الدفترية بالجنيه بمتوسط سعر الإثبات لقياس فرق العملة المحقَّق عند التسوية. */
let _PL=null,_PLk="";
function partnerLedger(){const M=moves(),fx=n(lists.fx.rate)||1,key=M.map(x=>x.a+"~"+x.d+"~"+r2(x.v)+"~"+r2(x.e)+"~"+(x.w||"")+"~"+x.kind).join("|")+"|"+fx+"|"+JSON.stringify(lists.meta.sources||{});if(_PL&&_PLk===key)return _PL;
  const L={},ev=[],accs={};
  M.forEach(x=>{if(x.a===UNK||acKind(x.a)!=="pr")return;const cu=acCur(x.a),k=acOwner(x.a)+"|"+cu,r=L[k]=L[k]||{owner:acOwner(x.a),cur:cu,bal:0,bk:0,accts:[]};if(!r.accts.includes(x.a))r.accts.push(x.a);
    if(x.kind==="tf"){const oc=acKind(x.o)==="co"&&cu!=="EGP"&&acCur(x.o)==="EGP",avg=r.bal?r.bk/r.bal:fx,v=x.v,cl=(r.bal&&Math.sign(v)!==Math.sign(r.bal))?Math.min(Math.abs(v),Math.abs(r.bal)):0,rem=Math.abs(v)-cl,imp=oc&&v?Math.abs(x.w/v):fx;
      r.bk+=Math.sign(v)*(cl*avg+rem*imp);
      if(oc&&cl>0&&v){const frac=cl/Math.abs(v),s=v<0?1:-1,g=s*(Math.abs(x.w)*frac-cl*avg);if(Math.abs(g)>0.005)ev.push({d:x.d,v:g,ref:x.ref,o:r.owner,cur:cu})}}
    else r.bk+=x.e;
    r.bal+=x.v;accs[x.a]=1});
  Object.values(L).forEach(r=>{r.balE=conv(r.bal,r.cur,"EGP",fx);r.bkE=r.bk});
  return _PLk=key,_PL={rows:Object.values(L).filter(r=>Math.abs(r.bal)>0.005||r.accts.length),ev}}
const sf=m=>partnerLedger().ev.filter(e=>inRange(e.d)&&(m==null||(e.d||"").slice(0,7)===m)).reduce((a,e)=>a+e.v,0);
const sfMonths=()=>[...new Set(partnerLedger().ev.filter(e=>inRange(e.d)).map(e=>(e.d||"").slice(0,7)))];
const coAccounts=()=>accounts().filter(x=>acKind(x.a)!=="pr");

/* ---------- alerts ---------- */
function alerts(){const out=[],ad=n(lists.gen.alertDays)||30,qd=n(lists.gen.quoteDays)||7;
  VO().forEach(o=>{if(isQ(o)){const d=-daysTo(o.date||today());if(d>qd)out.push({sev:"w",o,msg:`عرض سعر لم يُحسم منذ ${d} يومًا`});return}
    if(isC(o)){const c=C(o);if(c.debt<-0.5)out.push({sev:"w",o,msg:`طلب ملغي: مستحق استرداد للعميل ${fm(-c.debt)}`});if(c.supDue<-0.5)out.push({sev:"i",o,msg:`طلب ملغي: مستحق استرداد من المورد ${fm(-c.supDue)}`});return}
    const c=C(o),t=trv(o);
    if(t){const d=daysTo(t);if(d>=0&&d<=ad&&c.debt>0.5)out.push({sev:d<=7?"e":"w",o,msg:`يسافر بعد ${d} يوم وعليه ${fm(c.debt)}`});
      if(d>=0&&d<=7&&c.supDue>0.5)out.push({sev:"e",o,msg:`السفر بعد ${d} يوم ولم يُسدَّد للمورد ${fm(c.supDue)}`})}
    if(o.due&&o.due<today()&&c.debt>0.5)out.push({sev:"e",o,msg:`تجاوز موعد السداد بـ ${-daysTo(o.due)} يوم — المتبقي ${fm(c.debt)}`})});
  lists.groups.forEach(g=>{const p=orders.filter(o=>o.group===g.id&&LIVE(o)&&!isC(o)).reduce((a,o)=>a+paxOf(o),0);if(n(g.cap)&&p>n(g.cap))out.push({sev:"e",g,msg:`الفوج «${g.name}» محجوز بأكثر من سعته (${p} من ${g.cap})`})});
  {const fd=lists.fx.date||"";if(fd&&-daysTo(fd)>2)out.push({sev:"w",msg:`سعر الصرف لم يُحدَّث منذ ${-daysTo(fd)} أيام (آخر تحديث ${fd}) — حدّثه من الإعدادات ← العملات`})}
  {const lb=lists.gen.lastBackup||"";if(orders.length>0&&myRole()==="admin"&&(!lb||-daysTo(lb)>7))out.push({sev:"i",msg:lb?`آخر نسخة احتياطية منذ ${-daysTo(lb)} أيام — نزّل نسخة جديدة من الإعدادات ← البيانات`:"لم تُنزَّل أي نسخة احتياطية بعد — نزّل واحدة من الإعدادات ← البيانات"})}
  VO().forEach(o=>{if(!LIVE(o)||isC(o))return;const ni=nextInst(o);if(ni&&daysTo(ni.date)<0)out.push({sev:"e",o,msg:`قسط متأخر ${-daysTo(ni.date)} يوم بقيمة ${fc(ni.due,cc(o.saleCur))}`});else if(ni&&daysTo(ni.date)<=3)out.push({sev:"w",o,msg:`قسط يستحق بعد ${daysTo(ni.date)} يوم بقيمة ${fc(ni.due,cc(o.saleCur))}`});
    const t=trv(o);if(t){const d=daysTo(t),tt=stagesFor(o).length,dn=stgDone(o);if(d>=0&&d<=10&&dn<tt)out.push({sev:d<=3?"e":"w",o,msg:`مراحل التنفيذ ${dn}/${tt} وتسافر بعد ${d} يوم`})}});
  partnerLedger().rows.forEach(r=>{if(Math.abs(r.bal)>0.5)out.push({sev:"w",pl:1,msg:r.bal>0?`عهدة لدى ${r.owner}: ${fc(r.bal,r.cur)} من أموال الشركة لم تُسوَّ`:`مستحق لـ ${r.owner} على الشركة: ${fc(-r.bal,r.cur)} لم يُسدَّد`})});
  return out.sort((a,b)=>"ewi".indexOf(a.sev)-"ewi".indexOf(b.sev))}
