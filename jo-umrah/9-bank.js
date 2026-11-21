/* ====================== كشف البنك الذكي ====================== */
/* الكشف هو مصدر الحقيقة للحركات الفعلية. كل سطر يُحفظ، ثم يقترح النظام ربطه بـ: دفعة مسجلة (مطابقة)،
   دفعة جديدة على طلب، دفعة مجمّعة لمورد/مسوق، تحويل داخلي بين حساباتك، أو مصروف. */
let BR={rules:[]};
const BK={acct:"",f:"new",lim:60,busy:0};
const bhash=s=>{let h=5381;for(const c of String(s))h=((h<<5)+h+c.charCodeAt(0))>>>0;return h.toString(36)};
const bdoc=(a,m)=>"b"+bhash(a)+"_"+m;
const bkLines=()=>ST.bank.flatMap(d=>(d.lines||[]).map(l=>({...l,acct:d.acct,doc:d.id})));
const bkWords=s=>norm(s).replace(/[0-9٠-٩]+/g," ").replace(/[^؀-ۿa-z ]/g," ").split(" ").filter(w=>w.length>=3&&!BK_STOP.has(w));
const BK_STOP=new Set(["تحويل","حساب","بنك","الى","إلى","من","عن","رقم","محول","محوّل","instapay","transfer","from","cib","the","and","for","وارد","صادر","مبلغ","إيداع","ايداع","سحب","دفع","خدمة","شركة","مؤسسة","للسياحة","السياحة","السفر","للسفر","عميل","اهلا","شكرا","شكراً"]);
const digitsOf=s=>String(s||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g,"");
const nrm=s=>norm(s).replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[ًٌٍَُِّْ]/g,"");
const noAl=w=>w.replace(/^ال/,"");
function nameHit1(desc,name){const d=nrm(desc),full=nrm(name);if(!full)return 0;if(d.includes(full))return 1;const words=bkWords(full).map(noAl).filter(w=>w.length>=3);if(!words.length)return 0;const dn=d.replace(/(^| )ال/g,"$1"),hit=words.filter(w=>dn.includes(w)).length;return hit>=2?0.8:(hit===1&&words.length===1?0.7:(hit===1?0.3:0))}
function nameHit(desc,name,alias){let b=nameHit1(desc,name);String(alias||"").split(/[,،;؛\n]+/).map(x=>x.trim()).filter(x=>x.length>=3).forEach(a=>{const d=nrm(desc),x=nrm(a);if(d.includes(x))b=Math.max(b,0.95)});return b}
const dayDiff=(a,b)=>Math.abs(Math.round((Date.parse(a+"T00:00:00")-Date.parse(b+"T00:00:00"))/864e5));
const ownAccts=()=>lists.sources.filter(a=>a!=="حساب المورد");

/* --- العناصر المسجلة أصلًا في النظام (لمنع التكرار) --- */
function bkEntries(acct){const cu=acCur(acct),E=[],used=new Set(bkLines().map(l=>l.lk&&l.lk.key).filter(Boolean));
  orders.forEach(o=>(o.payments||[]).forEach((p,i)=>{if(p.source!==acct||p.bk||p.bulk||!CASH[p.type])return;const v=conv(n(p.amount),cc(p.cur),cu,n(p.rate)||rt(o))*CASH[p.type];E.push({t:"pay",oid:o.id,i,v,d:p.date,lab:`${PT[p.type]} · ${o.id} · ${o.client}`})}));
  ST.bulk.forEach(b=>{if(b.source!==acct||b.bk)return;E.push({t:"bulk",id:b.id,v:-conv(n(b.amount),cc(b.cur),cu,n(b.rate)||1),d:b.date,lab:`دفعة مجمّعة ${b.type==="sup"?"لمورد":"لمسوق"} ${b.party}`})});
  ST.expenses.forEach(x=>{if(x.source!==acct||x.bk)return;E.push({t:"exp",id:x.id,v:-conv(n(x.amount),cc(x.cur),cu,n(x.rate)||1),d:x.date,lab:`مصروف ${x.cat}`})});
  ST.transfers.forEach(t=>{if(t.from===acct&&!t.bkF)E.push({t:"trf",id:t.id,side:"F",v:-n(t.amount),d:t.date,lab:`تحويل إلى ${t.to}`});if(t.to===acct&&!t.bkT)E.push({t:"trf",id:t.id,side:"T",v:n(t.amountTo),d:t.date,lab:`تحويل من ${t.from}`})});
  return E}
function bkLinkedKeys(){const s=new Set();orders.forEach(o=>(o.payments||[]).forEach(p=>p.bk&&s.add(p.bk)));ST.bulk.forEach(b=>b.bk&&s.add(b.bk));ST.expenses.forEach(x=>x.bk&&s.add(x.bk));ST.transfers.forEach(t=>{t.bkF&&s.add(t.bkF);t.bkT&&s.add(t.bkT)});return s}

/* --- محرك الاقتراح --- */
function bkSuggest(l,ents,lines){const S=[],cu=acCur(l.acct),inn=l.a>0,amt=Math.abs(l.a),push=(s)=>{s.score=Math.max(0,Math.min(100,Math.round(s.score)));S.push(s)};
  const rule=BR.rules.find(r=>l.desc&&nrm(l.desc).includes(nrm(r.tok)));
  /* 1) مطابقة لما هو مسجّل */
  ents.filter(e=>Math.sign(e.v)===Math.sign(l.a)&&Math.abs(Math.abs(e.v)-amt)<=Math.max(0.01,amt*0.002)&&dayDiff(e.d,l.d)<=5).forEach(e=>push({k:"ex",e,score:97-dayDiff(e.d,l.d)*3,label:"مطابقة: "+e.lab}));
  /* 2) تحويل داخلي بين حساباتك */
  if(lines)lines.forEach(o=>{if(o.k===l.k||o.acct===l.acct||o.st==="lk"||o.st==="ign"||Math.sign(o.a)===Math.sign(l.a)||dayDiff(o.d,l.d)>3)return;const ca=acCur(o.acct),same=ca===cu,exp=conv(amt,cu,ca,n(lists.fx.rate)),ok=same?Math.abs(Math.abs(o.a)-amt)<=0.01:Math.abs(Math.abs(o.a)-exp)/Math.max(exp,1)<=0.04;if(!ok)return;const rf=x=>new Set((String(x).match(/\b(?:FT|CHG)\d{5}[A-Z0-9]{4,6}\b/g)||[])),ra=rf(l.desc),shared=[...rf(o.desc)].some(x=>ra.has(x)),oa=String(lists.gen.ownAlias||"").split(/[,،;؛\n]+/).map(x=>nrm(x.trim())).filter(x=>x.length>=4),hint=oa.some(x=>nrm(l.desc).includes(x)||nrm(o.desc).includes(x));push({k:"int",o,score:shared?97:(hint?(same?93:88):(same?62:48)),label:`تحويل داخلي ${inn?"من":"إلى"} ${o.acct}${shared?" (نفس رقم العملية)":(hint?"":" — تطابق مبلغ فقط، تأكد")}`})});
  if(rule&&rule.kind==="int"&&!S.some(s=>s.k==="int"))push({k:"int1",to:rule.name,score:70,label:`تحويل إلى/من ${rule.name} (قاعدة محفوظة)`});
  /* 3) مصروف بنكي */
  if(!inn){const D=nrm(l.desc),cats=[[/عمول|مصاريف بنك|رسوم|fee|charge|vat|ضريب/,"عمولات بنكية",amt<=500?92:60],[/ايجار|إيجار|rent/,"إيجار",70],[/مرتب|راتب|salary/,"رواتب",70],[/اعلان|إعلان|facebook|meta|google|ads|tiktok/,"إعلانات",72]];
    cats.forEach(([re,cat,sc])=>{if(re.test(D)&&lists.expCats.includes(cat))push({k:"exp",cat,score:sc,label:"مصروف: "+cat})});
    if(rule&&rule.kind==="cat"&&lists.expCats.includes(rule.name))push({k:"exp",cat:rule.name,score:85,label:"مصروف: "+rule.name+" (قاعدة محفوظة)"})}
  /* 4) دفعات على الطلبات */
  const live=orders.filter(o=>LIVE(o)),fxr=n(lists.fx.rate);
  const toCur=(v,o,cur)=>conv(v,cu,cur,rt(o)||fxr);
  if(inn){live.forEach(o=>{const c=C(o),owe=c.debtNat;if(owe<=0.5)return;const la=cu===c.sc?amt:conv(amt,cu,c.sc,rt(o)),inst=nextInst(o);let sc=0;
      const nh=nameHit(l.desc,o.client);sc+=nh*38;if(rule&&rule.kind==="cli"&&rule.name===o.client)sc+=32;
      if(new RegExp("(^|[^A-Za-z0-9])"+(o.id||"").replace(/[-]/g,"[- ]?")+"([^0-9]|$)","i").test(String(l.desc||"")))sc+=60;
      const ph=digitsOf(o.phone).slice(-9);if(ph.length>=8&&digitsOf(l.desc).includes(ph))sc+=42;
      const eq=Math.abs(la-owe)/owe<=0.005,eqI=inst&&Math.abs(la-inst.due)/Math.max(inst.due,1)<=0.005;
      if(eq)sc+=(nh>0||sc>0)?52:26;else if(eqI)sc+=(nh>0||sc>0)?50:24;else if(la<owe)sc+=sc>0?8:2;else sc-=30;
      if(dayDiff(l.d,o.date||l.d)<=60)sc+=3;
      if(sc>=25)push({k:"pay",type:"c_jo",o,score:sc,label:`دفعة عميل على ${o.id} · ${o.client}${eq?" (تسديد كامل)":eqI?" (قسط)":" (جزئي)"}`})});
    /* استرداد من مورد */
    lists.suppliers.forEach(s=>{const nh=Math.max(nameHit(l.desc,s,supMeta(s).alias),nameHit(l.desc,supMeta(s).holder||""));if(nh<0.7)return;live.filter(o=>o.supplier===s).forEach(o=>{const c=C(o);if(c.js<=0.5&&c.jsN<=0.5)return;push({k:"pay",type:"sup_jo",o,score:50+nh*20,label:`استرداد من المورد ${s} على ${o.id}`})})})}
  else{
    lists.suppliers.forEach(s=>{const m=supMeta(s),acc=digitsOf(m.acc).slice(-8),ah=acc.length>=6&&digitsOf(l.desc).includes(acc),nh=Math.max(nameHit(l.desc,s),nameHit(l.desc,m.holder||""));let base=(ah?55:0)+nh*35+((rule&&rule.kind==="sup"&&rule.name===s)?40:0);if(base<20)return;
      const os=live.filter(o=>o.supplier===s&&C(o).supDueNat>0.5).sort((a,b)=>(a.date||"").localeCompare(b.date||""));let any=0;
      os.forEach(o=>{const c=C(o),need=conv(c.supDueNat,c.kc,cu,rt(o)),eq=Math.abs(need-amt)/Math.max(need,1)<=0.005;if(eq){any=1;push({k:"pay",type:"jo_sup",o,score:base+40,label:`دفعة مورد ${s} على ${o.id} · ${o.client} (تسديد كامل)`})}});
      const tot=os.reduce((a,o)=>{const c=C(o);return a+conv(c.supDueNat,c.kc,cu,rt(o))},0);
      if(!any&&os.length){push({k:"bulk",party:s,btype:"sup",score:base+(Math.abs(tot-amt)/Math.max(tot,1)<=0.005?35:10),label:`دفعة مجمّعة لـ ${s} — توزيع على الأقدم (${os.length} طلب)`})}
      else if(!os.length&&base>=40)push({k:"bulk",party:s,btype:"sup",score:base*0.8,label:`دفعة مقدّمة للمورد ${s} (رصيد على الحساب)`})});
    lists.marketers.forEach(mk=>{const nh=nameHit(l.desc,mk,((lists.meta.marketers||{})[mk]||{}).alias);let base=nh*38+((rule&&rule.kind==="mk"&&rule.name===mk)?40:0);if(base<20)return;
      const os=live.filter(o=>o.marketer===mk&&C(o).mkDue>0.5).sort((a,b)=>(a.date||"").localeCompare(b.date||"")),tot=os.reduce((a,o)=>a+conv(C(o).mkDue,"EGP",cu,rt(o)),0);let any=0;
      os.forEach(o=>{const need=conv(C(o).mkDue,"EGP",cu,rt(o));if(Math.abs(need-amt)/Math.max(need,1)<=0.005){any=1;push({k:"pay",type:"jo_mk",o,score:base+40,label:`عمولة ${mk} على ${o.id} (تسديد كامل)`})}});
      if(!any)push({k:"bulk",party:mk,btype:"mk",score:base+(Math.abs(tot-amt)/Math.max(tot,1)<=0.005?35:10),label:`عمولات ${mk} — توزيع على الأقدم (${os.length} طلب)`})});
    live.forEach(o=>{const nh=nameHit(l.desc,o.client);if(nh<0.7)return;const c=C(o);if(!(isC(o)||c.debtNat<-0.5))return;push({k:"pay",type:"jo_cli",o,score:45+nh*25,label:`استرداد للعميل ${o.client} على ${o.id}`})})}
  S.sort((a,b)=>b.score-a.score);
  /* إزالة المكرر (نفس الهدف) */
  const seen=new Set();return S.filter(s=>{const key=s.k+"|"+(s.e?s.e.t+(s.e.id||s.e.oid)+s.e.i:s.o&&s.o.id||s.party||s.cat||"")+"|"+(s.type||"");if(seen.has(key))return false;seen.add(key);return true}).slice(0,3)}

/* --- التطبيق --- */
async function bkSaveLine(l,patch){const d=clone(ST.bank.find(x=>x.id===l.doc));if(!d)return false;const i=d.lines.findIndex(x=>x.k===l.k);if(i<0)return false;d.lines[i]={...d.lines[i],...patch};return put("bank",d)}
function bkLearn(l,kind,name){const ws=bkWords(l.desc);if(!ws.length||!name)return;const tok=ws.slice(0,2).join(" ");if(tok.length<4)return;if(BR.rules.some(r=>r.tok===tok&&r.kind===kind&&r.name===name))return;BR.rules=[...BR.rules.filter(r=>r.tok!==tok),{tok,kind,name}].slice(-200);if(db)db.collection("settings").doc("bankrules").set(clone(BR)).catch(()=>{})}
async function bkApply(l,s,opt){opt=opt||{};const cu=acCur(l.acct),amt=Math.abs(l.a),note="من كشف البنك — "+(l.desc||"").slice(0,60);
  try{
  if(s.k==="ex"){const e=s.e;
    if(e.t==="pay"){const o=clone(orders.find(x=>x.id===e.oid));o.payments[e.i].bk=l.k;logE(o,"ربط بكشف البنك");if(!await save(o))return false}
    else if(e.t==="bulk"){const b=clone(ST.bulk.find(x=>x.id===e.id));b.bk=l.k;if(!await put("bulk",b))return false}
    else if(e.t==="exp"){const x=clone(ST.expenses.find(y=>y.id===e.id));x.bk=l.k;if(!await put("expenses",x))return false}
    else if(e.t==="trf"){const t=clone(ST.transfers.find(y=>y.id===e.id));t["bk"+e.side]=l.k;if(!await put("transfers",t))return false}
    return bkSaveLine(l,{st:"lk",lk:{t:e.t,key:e.id||e.oid}})}
  if(s.k==="pay"){const o=clone(orders.find(x=>x.id===s.o.id)),r=(cu==="SAR")?(opt.rate||n(lists.fx.rate)):rt(o);const p={id:uid(),type:s.type,amount:r2(amt),cur:cu,rate:r,date:l.d,source:l.acct,bk:l.k,note};
    o.payments=[...(o.payments||[]),p];logE(o,PT[s.type]+" "+fc(amt,cu)+" (كشف البنك)");if(!await save(o))return false;if(s.learn)bkLearn(l,s.learn[0],s.learn[1]);return bkSaveLine(l,{st:"lk",lk:{t:"pay",key:o.id}})}
  if(s.k==="bulk"){const b={id:"B"+uid(),type:s.btype,party:s.party,amount:r2(amt),cur:cu,rate:(cu==="SAR"?n(lists.fx.rate):1),date:l.d,source:l.acct,note,bk:l.k},{plan,left}=allocPlan(b.type,b.party,b.amount,b.cur,b.rate);b.alloc=[];
    for(const x of plan){const o=clone(x.o);o.payments=[...(o.payments||[]),{id:uid(),type:b.type==="sup"?"jo_sup":"jo_mk",amount:x.amt,cur:b.cur,rate:b.cur==="SAR"?b.rate:x.r,date:b.date,source:b.source,bulk:b.id,note}];logE(o,"دفعة مجمّعة "+fc(x.amt,b.cur)+" (كشف البنك)");if(!await save(o))return false;b.alloc.push({o:o.id,amt:x.amt})}
    b.credit=left;if(!await put("bulk",b,"دفعة مجمّعة "+fc(b.amount,b.cur)+" لـ "+b.party))return false;bkLearn(l,b.type==="sup"?"sup":"mk",b.party);return bkSaveLine(l,{st:"lk",lk:{t:"bulk",key:b.id}})}
  if(s.k==="exp"){const x={id:"X"+uid(),date:l.d,cat:s.cat,amount:r2(amt),cur:cu,rate:n(lists.fx.rate),source:l.acct,note:(l.desc||"").slice(0,80),bk:l.k};if(!await put("expenses",x,"مصروف "+fc(amt,cu)+" ("+s.cat+")"))return false;if(s.learn)bkLearn(l,"cat",s.cat);return bkSaveLine(l,{st:"lk",lk:{t:"exp",key:x.id}})}
  if(s.k==="int"||s.k==="int1"){const inn=l.a>0,o=s.o||null,other=o?o.acct:s.to,from=inn?other:l.acct,to=inn?l.acct:other,aF=inn?(o?Math.abs(o.a):conv(amt,cu,acCur(other),n(lists.fx.rate))):amt,aT=inn?amt:(o?Math.abs(o.a):conv(amt,cu,acCur(other),n(lists.fx.rate)));
    const t={id:"T"+uid(),date:l.d,from,to,amount:r2(aF),amountTo:r2(aT),rate:acCur(from)===acCur(to)?1:r2(aT/aF>1?aT/aF:aF/aT),note:"تحويل داخلي — كشف البنك"};if(inn)t.bkT=l.k;else t.bkF=l.k;if(o){if(inn)t.bkF=o.k;else t.bkT=o.k}
    if(!await put("transfers",t,"تحويل "+fc(t.amount,acCur(from))+" من "+from+" إلى "+to))return false;
    if(o){const od=ST.bank.find(x=>x.id===o.doc);if(od)await bkSaveLine(o,{st:"lk",lk:{t:"trf",key:t.id}})}
    return bkSaveLine(l,{st:"lk",lk:{t:"trf",key:t.id}})}
  if(s.k==="ign")return bkSaveLine(l,{st:"ign"});
  }catch(e){toast("تعذر التطبيق: "+(e&&(e.message||e.code)||"؟"),1);return false}
  return false}

/* --- الاستيراد --- */
function bkParse(txt){const L=String(txt||"").split(/\r?\n/).filter(x=>x.trim());if(!L.length)return[];const sep=(L[0].match(/\t/g)||[]).length?"\t":((L[0].match(/;/g)||[]).length>(L[0].match(/,/g)||[]).length?";":",");
  const cut=l=>{const o=[];let c="",q=0;for(const ch of l){if(ch==='"')q=!q;else if(ch===sep&&!q){o.push(c);c=""}else c+=ch}o.push(c);return o.map(x=>x.trim())};
  const H=cut(L[0]),hasH=!parseDate(H[0])&&!H.some(x=>parseDate(x)),body=hasH?L.slice(1):L,find=re=>hasH?H.findIndex(h=>re.test(h)):-1;
  const iD=find(/تاريخ|date/i),iDesc=find(/بيان|وصف|desc|narr|details|تفاصيل|مرجع|reference/i),iDr=find(/مدين|سحب|debit|withdraw/i),iCr=find(/دائن|إيداع|ايداع|credit|deposit/i),iAm=find(/^(مبلغ|amount|قيمة)$/i)>=0?find(/^(مبلغ|amount|قيمة)$/i):find(/مبلغ|amount|قيمة/i),iBal=find(/رصيد|balance/i);
  const out=[];body.forEach(l=>{const c=cut(l),d=iD>=0?parseDate(c[iD]):(c.map(parseDate).find(Boolean)||"");if(!d)return;let a=NaN;
    if(iDr>=0||iCr>=0){const dr=iDr>=0?parseNum(c[iDr]):NaN,cr=iCr>=0?parseNum(c[iCr]):NaN;a=(isNaN(cr)?0:Math.abs(cr))-(isNaN(dr)?0:Math.abs(dr))}
    else if(iAm>=0)a=parseNum(c[iAm]);else{const ns=c.map(parseNum).filter(x=>!isNaN(x));a=ns.length?ns[0]:NaN}
    if(isNaN(a)||a===0)return;const bal=iBal>=0?parseNum(c[iBal]):NaN;const desc=iDesc>=0?c[iDesc]:c.filter(x=>x&&isNaN(parseNum(x))&&!parseDate(x)).join(" ");out.push({d,a:r2(a),desc:(desc||"").slice(0,200),bal:isNaN(bal)?null:r2(bal)})});return out}
async function bkImport(acct,rows){const have=new Map();bkLines().filter(l=>l.acct===acct).forEach(l=>{const b=l.k.replace(/#\d+$/,"");have.set(b,(have.get(b)||0)+1)});
  const seen=new Map(),fresh=[],dup=[];rows.forEach(r=>{const base=bhash([acct,r.d,r.a,nrm(r.desc),r.bal==null?"":r.bal].join("|")),j=(seen.get(base)||0);seen.set(base,j+1);const k=base+"#"+j;if(j<(have.get(base)||0))dup.push(r);else fresh.push({k,d:r.d,a:r.a,desc:r.desc,bal:r.bal,st:"new"})});
  if(!fresh.length){toast("لا أسطر جديدة — كلها مستوردة من قبل ("+dup.length+")");return}
  if(!await ask(`حساب «${acct}» (${CUR[acCur(acct)]})\nأسطر جديدة: ${fresh.length}\nمكررة (سبق استيرادها): ${dup.length}\nالمدة: ${dSh(fresh.map(x=>x.d).sort()[0])} — ${dSh(fresh.map(x=>x.d).sort().pop())}\nالوارد: ${fc(fresh.filter(x=>x.a>0).reduce((a,x)=>a+x.a,0),acCur(acct))} · الصادر: ${fc(-fresh.filter(x=>x.a<0).reduce((a,x)=>a+x.a,0),acCur(acct))}\n\nاستيراد؟`,{ok:"استيراد"}))return;
  const byM={};fresh.forEach(x=>(byM[x.d.slice(0,7)]=byM[x.d.slice(0,7)]||[]).push(x));let done=0;
  for(const m of Object.keys(byM)){const id=bdoc(acct,m),old=ST.bank.find(x=>x.id===id),d=old?clone(old):{id,acct,m,lines:[]};d.lines=[...d.lines,...byM[m]].sort((a,b)=>a.d.localeCompare(b.d));if(!await put("bank",d)){toast("توقف الاستيراد عند شهر "+m,1);return}done+=byM[m].length;toast("تم استيراد "+done+"/"+fresh.length)}
  logW("استيراد كشف حساب «"+acct+"»: "+fresh.length+" سطر");toast("تم استيراد "+fresh.length+" سطر ✓")}

/* --- الواجهة --- */
function fBank(){const A=ownAccts();if(!A.includes(BK.acct))BK.acct=A[0]||"";const all=bkLines(),LK=bkLinkedKeys(),mine=all.filter(l=>l.acct===BK.acct).sort((a,b)=>b.d.localeCompare(a.d)||0),cu=acCur(BK.acct);
  const state=l=>l.st==="ign"?"ign":(l.st==="lk"||LK.has(l.k))?"lk":"new",ents=bkEntries(BK.acct),pending=mine.filter(l=>state(l)==="new");
  const sug=new Map();pending.forEach(l=>sug.set(l.k,bkSuggest(l,ents,all.filter(x=>x.acct!==BK.acct&&state(x)==="new"))));
  const ready=pending.filter(l=>(sug.get(l.k)[0]||{}).score>=90),F2=BK.f,list=mine.filter(l=>F2==="all"?1:F2==="rdy"?ready.includes(l):state(l)===F2);
  const lastBal=(()=>{const x=[...mine].filter(l=>l.bal!=null).sort((a,b)=>a.d.localeCompare(b.d))[0];const y=[...mine].filter(l=>l.bal!=null).sort((a,b)=>b.d.localeCompare(a.d))[0];return y?y.bal:null})();
  const sysBal=(accounts().find(x=>x.a===BK.acct)||{}).bal||0,w=can("finW");
  $("fin").innerHTML=`<div class="card"><div class="row"><b>كشف البنك الذكي</b>${w?'<button class="btn" id="bk_imp">⬆ استيراد كشف</button>':""}</div>
   <div class="mu">يُحفظ كل سطر من كشف الحساب، ويقترح النظام ربطه بالطلبات والدفعات تلقائيًا. «مؤكد» = مطابقة قوية يمكن قبولها بنقرة.</div>
   <label for="bk_a">الحساب</label><select id="bk_a">${A.map(a=>`<option ${a===BK.acct?"selected":""} value="${esc(a)}">${esc(a)} — ${CUR[acCur(a)]}${acKind(a)==="pr"?" (شخصي)":""}</option>`).join("")}</select></div>
   <div class="kg">${kpi("أسطر الكشف",mine.length,0,"",mine.length?dSh(mine[mine.length-1].d)+" ← "+dSh(mine[0].d):"")}${kpi("بانتظار الربط",pending.length,0,pending.length?"warn":"ok",fc(pending.reduce((a,l)=>a+l.a,0),cu))}${kpi("مؤكد جاهز",ready.length,0,ready.length?"ok":"","قبول بنقرة")}${lastBal!=null?kpi("رصيد البنك − النظام",fc(lastBal-sysBal,cu),1,Math.abs(lastBal-sysBal)>0.5?"bad":"ok","رصيد آخر سطر "+fc(lastBal,cu)+" مقابل النظام "+fc(sysBal,cu)):""}</div>
   <div class="pills">${[["new","بانتظار الربط"],["rdy","مؤكد"],["lk","مرتبط"],["ign","متجاهل"],["all","الكل"]].map(([k,t])=>`<button data-bf="${k}" class="${F2===k?"on":""}">${t}</button>`).join("")}</div>
   ${w&&ready.length?`<div class="row" style="margin:8px 0"><button class="btn" id="bk_all">✓ قبول كل المؤكد (${ready.length})</button></div>`:""}
   <div id="bk_l">${list.slice(0,BK.lim).map(l=>{const st=state(l),S=sug.get(l.k)||[],top=S[0];return`<div class="card bkl" data-k="${esc(l.k)}"><div class="row"><span>${dSh(l.d)}</span><b class="${l.a<0?"bad":"ok"}">${fc(l.a,cu)}</b></div><div class="mu" style="margin:4px 0">${esc(l.desc||"—")}</div>
     ${st==="lk"?`<div class="row"><span class="ok">✓ مرتبط${l.lk?" · "+esc(({pay:"دفعة طلب",bulk:"دفعة مجمّعة",exp:"مصروف",trf:"تحويل"})[l.lk.t]||"")+" "+esc(l.lk.key||""):""}</span>${w?`<button class="btn s" data-un="${esc(l.k)}">فك الربط</button>`:""}</div>`:st==="ign"?`<div class="row"><span class="mu">متجاهل</span>${w?`<button class="btn s" data-un="${esc(l.k)}">استعادة</button>`:""}</div>`
     :`${S.map((s,i)=>`<div class="row" style="gap:6px;margin-top:6px"><span class="${s.score>=90?"ok":s.score>=60?"warn":"mu"}" style="flex:1">${s.score>=90?"مؤكد":s.score>=60?"مرجّح":"ضعيف"} ${s.score}% — ${esc(s.label)}</span>${w?`<button class="btn ${i?"s":""}" data-ac="${i}">${i?"اختيار":"✓ قبول"}</button>`:""}</div>`).join("")||'<div class="mu">لا اقتراح — اختر يدويًا.</div>'}${w?`<div class="row" style="margin-top:6px"><button class="btn s" data-mn="${esc(l.k)}">يدويًا…</button><button class="btn s" data-ig="${esc(l.k)}">تجاهل</button></div>`:""}`}</div>`}).join("")||'<div class="card mu">لا أسطر هنا. استورد كشف الحساب من الزر أعلاه.</div>'}</div>
   ${list.length>BK.lim?'<button class="btn s" id="bk_more" style="width:100%">عرض المزيد</button>':""}
   ${mine.length?`<div class="row" style="margin-top:10px"><button class="btn s" id="bk_xl">تصدير Excel</button></div>`:""}`;
  $("bk_a").onchange=e=>{BK.acct=e.target.value;BK.lim=60;fBank()};
  document.querySelectorAll("[data-bf]").forEach(b=>b.onclick=()=>{BK.f=b.dataset.bf;BK.lim=60;fBank()});
  const mo=$("bk_more");if(mo)mo.onclick=()=>{BK.lim+=60;fBank()};
  const im=$("bk_imp");if(im)im.onclick=()=>bkImportDlg();
  const lk=k=>mine.find(l=>l.k===k);
  const run=async(l,s)=>{if(BK.busy)return;BK.busy=1;try{if(await bkApply(l,s))toast("تم الربط ✓")}finally{BK.busy=0}fBank()};
  document.querySelectorAll(".bkl [data-ac]").forEach(b=>b.onclick=()=>{const l=lk(b.closest(".bkl").dataset.k);run(l,sug.get(l.k)[+b.dataset.ac])});
  document.querySelectorAll("[data-ig]").forEach(b=>b.onclick=()=>run(lk(b.dataset.ig),{k:"ign"}));
  document.querySelectorAll("[data-mn]").forEach(b=>b.onclick=()=>bkManual(lk(b.dataset.mn)));
  document.querySelectorAll("[data-un]").forEach(b=>b.onclick=()=>bkUnlink(lk(b.dataset.un)));
  const ba=$("bk_all");if(ba)ba.onclick=async()=>{if(!await ask(`سيتم قبول ${ready.length} اقتراحًا مؤكدًا (97–90%) دفعة واحدة.\nكل واحد يُنشئ أو يربط الدفعة/التحويل/المصروف المقترح.\nراجع القائمة قبل التأكيد.`,{ok:"قبول الكل"}))return;BK.busy=1;let ok=0;try{for(const l of ready){const cur=bkLines().find(x=>x.k===l.k);if(!cur||cur.st==="lk")continue;const s=bkSuggest(cur,bkEntries(cur.acct),bkLines().filter(x=>x.acct!==cur.acct&&x.st==="new"))[0];if(s&&s.score>=90&&await bkApply(cur,s))ok++}}finally{BK.busy=0}toast("تم ربط "+ok+" من "+ready.length+" ✓");fBank()};
  const xl=$("bk_xl");if(xl)xl.onclick=()=>xlsx([{name:"كشف البنك",title:"كشف "+BK.acct,cols:["التاريخ","البيان","المبلغ","الرصيد","الحالة","مرتبط بـ"],rows:mine.slice().reverse().map(l=>[l.d,l.desc,l.a,l.bal==null?"":l.bal,({new:"بانتظار الربط",lk:"مرتبط",ign:"متجاهل"})[state(l)],l.lk?(l.lk.t+" "+(l.lk.key||"")):""])}],"كشف-"+BK.acct+".xlsx")}
async function bkUnlink(l){if(!l||!await ask("فك الربط؟ لن تُحذف الدفعة أو المصروف المسجل، لكنه سيعود متاحًا للمطابقة.",{ok:"فك الربط"}))return;
  for(const o of orders){const i=(o.payments||[]).findIndex(p=>p.bk===l.k);if(i>=0){const c=clone(o);delete c.payments[i].bk;await save(c)}}
  for(const b of ST.bulk)if(b.bk===l.k){const c=clone(b);delete c.bk;await put("bulk",c)}
  for(const x of ST.expenses)if(x.bk===l.k){const c=clone(x);delete c.bk;await put("expenses",c)}
  for(const t of ST.transfers){if(t.bkF===l.k||t.bkT===l.k){const c=clone(t);if(c.bkF===l.k)delete c.bkF;if(c.bkT===l.k)delete c.bkT;await put("transfers",c)}}
  await bkSaveLine(l,{st:"new",lk:null});toast("تم فك الربط");fBank()}
async function bkImportDlg(){const r=await dlgOpen(`<div class="dm"><b>استيراد كشف حساب «${esc(BK.acct)}»</b><div class="mu">CSV أو نص منسوخ من Excel. الأعمدة: تاريخ، بيان، مدين/دائن (أو مبلغ)، رصيد (اختياري). المكرر يُتجاهل تلقائيًا فيمكن رفع كشف متداخل.</div></div><input id="bi_f" type="file" accept=".csv,.txt,.tsv,text/csv,text/plain"><textarea id="bi_x" rows="6" placeholder="الصق الأسطر هنا"></textarea><div class="row" style="margin-top:10px"><button class="btn s" id="dn">إلغاء</button><button class="btn" id="dy">قراءة الكشف</button></div>`,done=>{$("bi_f").onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{$("bi_x").value=String(rd.result||"")};rd.readAsText(f,"utf-8")};$("dn").onclick=()=>done(null);$("dy").onclick=()=>done($("bi_x").value)});
  if(!r)return;const rows=bkParse(r);if(!rows.length)return toast("لم أجد أسطرًا صالحة (تاريخ + مبلغ). تحقق من الأعمدة.",1);await bkImport(BK.acct,rows);fBank()}
function bkManual(l){const inn=l.a>0,cu=acCur(l.acct),KS=inn?[["pay:c_jo","دفعة عميل على طلب"],["pay:sup_jo","استرداد من مورد على طلب"],["int","تحويل داخلي بين حساباتي"],["ign","تجاهل"]]:[["pay:jo_sup","دفعة لمورد على طلب"],["bulk:sup","دفعة مجمّعة لمورد (توزيع على الأقدم)"],["pay:jo_mk","عمولة مسوق على طلب"],["bulk:mk","عمولات مسوق (توزيع على الأقدم)"],["pay:jo_cli","استرداد لعميل"],["exp","مصروف"],["int","تحويل داخلي بين حساباتي"],["ign","تجاهل"]];
  const oo=orders.filter(o=>LIVE(o)).sort((a,b)=>(b.date||"").localeCompare(a.date||"")).map(o=>{const c=C(o);return`<option value="${esc(o.id)}">${esc(o.id)} · ${esc(o.client)} · متبقي ${fc(Math.max(c.debtNat,0),c.sc)}</option>`}).join("");
  dlgOpen(`<div class="dm"><b>${fc(l.a,cu)} — ${dSh(l.d)}</b><div class="mu">${esc(l.desc||"")}</div></div><label for="m_k">نوع الحركة</label><select id="m_k">${KS.map(k=>`<option value="${k[0]}">${k[1]}</option>`).join("")}</select>
   <div id="m_o"><label for="m_ord">الطلب</label><select id="m_ord">${oo}</select></div><div id="m_p" hidden><label for="m_pp">الجهة</label><select id="m_pp"></select></div><div id="m_x" hidden><label for="m_c">الفئة</label><select id="m_c">${opts(lists.expCats,lists.expCats[0])}</select></div><div id="m_t" hidden><label for="m_ac">الحساب المقابل</label><select id="m_ac">${opts(ownAccts().filter(a=>a!==l.acct),"")}</select></div>
   <label class="row" style="gap:8px;margin-top:8px"><input type="checkbox" id="m_l" checked style="width:auto"> تذكّر هذا الاسم للمرات القادمة</label>
   <div class="row" style="margin-top:10px"><button class="btn s" id="dn">إلغاء</button><button class="btn" id="dy">تطبيق</button></div>`,done=>{
    const sh=()=>{const v=$("m_k").value;$("m_o").hidden=!v.startsWith("pay");$("m_p").hidden=!v.startsWith("bulk");$("m_x").hidden=v!=="exp";$("m_t").hidden=v!=="int";if(v.startsWith("bulk"))$("m_pp").innerHTML=opts(v==="bulk:sup"?lists.suppliers:lists.marketers,"")};$("m_k").onchange=sh;sh();
    $("dn").onclick=()=>done(null);$("dy").onclick=()=>{const v=$("m_k").value;done({v,ord:$("m_ord").value,pp:$("m_pp").value,cat:$("m_c").value,ac:$("m_ac").value,learn:$("m_l").checked})}}).then(async r=>{if(!r)return;let s=null;
      if(r.v==="ign")s={k:"ign"};else if(r.v==="exp")s={k:"exp",cat:r.cat,learn:r.learn?["cat",r.cat]:null};else if(r.v==="int"){if(!r.ac)return toast("اختر الحساب المقابل",1);s={k:"int1",to:r.ac}}
      else if(r.v.startsWith("bulk")){if(!r.pp)return toast("اختر الجهة",1);s={k:"bulk",btype:r.v.split(":")[1],party:r.pp}}
      else{const o=orders.find(x=>x.id===r.ord);if(!o)return toast("اختر الطلب",1);const t=r.v.split(":")[1];s={k:"pay",type:t,o,learn:r.learn?[t==="c_jo"?"cli":t==="jo_sup"||t==="sup_jo"?"sup":t==="jo_mk"?"mk":"cli",t==="c_jo"||t==="jo_cli"?o.client:t==="jo_mk"?o.marketer:o.supplier]:null}}
      if(await bkApply(l,s))toast("تم ✓");fBank()})}
