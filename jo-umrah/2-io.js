/* ---------- status / toast / dialogs ---------- */
const ST_T={ok:"محفوظ سحابيًا",off:"غير متصل — بيانات مؤقتة",sv:"جارٍ الحفظ…",err:"لم يُحفظ آخر تعديل — تحقق من الاتصال"};
function setSt(k){const e=$("stc");if(!e)return;e.className="st "+k;e.querySelector("b").textContent=ST_T[k]||k}
function toast(t,err,act){const e=$("toast");e.className="toast"+(err?" err":"");e.textContent="";e.append(String(t));
  if(act){const b=document.createElement("button");b.textContent=act.l;b.onclick=()=>{e.style.display="none";act.f()};e.append(b)}
  e.style.display="flex";clearTimeout(toast.t);toast.t=setTimeout(()=>{e.style.display="none"},act?9000:err?4500:2400)}
function dlgOpen(html,init){return new Promise(res=>{const d=$("dlg");d.innerHTML='<div class="dbox" role="dialog" aria-modal="true">'+html+'</div>';d.classList.add("on");
  const done=v=>{d.classList.remove("on");d.innerHTML="";d.onclick=null;res(v)};d.onclick=e=>{if(e.target===d)done(null)};init(done)})}
function ask(msg,o={}){return dlgOpen('<div class="dm">'+esc(msg).replace(/\n/g,"<br>")+'</div><div class="row"><button class="btn s" id="dn">إلغاء</button><button class="btn'+(o.danger?" dg":"")+'" id="dy">'+esc(o.ok||"تأكيد")+'</button></div>',
  done=>{$("dn").onclick=()=>done(false);$("dy").onclick=()=>done(true);$("dy").focus()}).then(v=>!!v)}
function askText(msg,def,type){def=def==null?"":def;return dlgOpen('<div class="dm">'+esc(msg)+'</div><input id="dI" type="'+(type||"text")+'" '+(type==="number"?'step="0.0001" inputmode="decimal" ':"")+'value="'+esc(def)+'"><div class="row" style="margin-top:12px"><button class="btn s" id="dn">إلغاء</button><button class="btn" id="dy">موافق</button></div>',
  done=>{const i=$("dI");$("dn").onclick=()=>done(null);$("dy").onclick=()=>done(i.value);i.onkeydown=e=>{if(e.key==="Enter")done(i.value)};i.focus()}).then(v=>v==null?"":v)}
const open=h=>{$("sheet").innerHTML=h;$("m").classList.add("on");$("sheet").scrollTop=0},close=()=>{$("m").classList.remove("on");$("sheet").innerHTML=""};
async function copyTxt(t,ta){try{await navigator.clipboard.writeText(t);toast("تم النسخ ✓")}catch(e){if(ta){ta.focus();ta.select()}toast("حدّد النص وانسخه يدويًا",1)}}

/* ---------- storage ---------- */
/* ---------- closed periods ---------- */
const closedAt=()=>lists.gen.closedUntil||"";
async function closedOK(hit,what){const cu=closedAt();if(!cu||!hit)return true;
  if(myRole()!=="admin"){toast("الفترة مقفلة حتى "+dAr(cu)+" — لا يمكن "+what+". اطلب من المدير.",1);return false}
  if(!await ask("الفترة مقفلة حتى "+dAr(cu)+".\nهل تريد "+what+" كإجراء استثنائي؟ سيُسجَّل في سجل النشاط.",{danger:1,ok:"تعديل استثنائي"}))return false;logW("إجراء استثنائي في فترة مقفلة: "+what);return true}
function orderLocked(o){const cu=closedAt();if(!cu)return false;const old=orders.find(x=>x.id===o.id),np=o.payments||[];
  if(!old)return(o.date||"")<=cu||np.some(p=>rowLocked(p.date));
  const strip=x=>{const y={...x};delete y.payments;delete y.log;delete y.stg;return stab(y)},op=old.payments||[];
  /* بيانات الطلب نفسه: مقفلة إن كان تاريخه القديم أو الجديد داخل الفترة المقفلة */
  if(((old.date||"")<=cu||(o.date||"")<=cu)&&strip(old)!==strip(o))return true;
  /* الدفعات: أي دفعة أُضيفت أو حُذفت أو عُدّلت وتاريخها (قبل أو بعد) داخل الفترة المقفلة — مهما كان تاريخ الطلب */
  const ok=op.map(stab),nk=np.map(stab),gone=op.filter((p,i)=>!nk.includes(ok[i])),added=np.filter((p,i)=>!ok.includes(nk[i]));
  return[...gone,...added].some(p=>rowLocked(p.date))}
const rowLocked=(d)=>{const cu=closedAt();return !!cu&&!!d&&d<=cu};
async function save(o,msg){if(!await closedOK(orderLocked(o),"تعديل الطلب "+o.id))return false;setSt("sv");
  try{if(db)await db.collection("orders").doc(o.id).set(o)}catch(e){setSt("err");toast("تعذر الحفظ ("+((e&&(e.code||e.message))||"؟")+"): تحقق من صلاحيتك أو من الاتصال",1);return false}
  const i=orders.findIndex(x=>x.id===o.id);if(i<0)orders.push(o);else orders[i]=o;CC=new WeakMap();setSt(db?"ok":"off");if(msg)logW(msg,o.id);render();return true}
async function put(col,o,msg){if(col!=="trash"&&col!=="bank"){const old=(ST[col]||[]).find(x=>x.id===o.id);if(!await closedOK(rowLocked(o.date)||(old&&rowLocked(old.date)),"حفظ سجل بتاريخ داخل فترة مقفلة"))return false}setSt("sv");
  try{if(db)await db.collection(col).doc(o.id).set(o)}catch(e){setSt("err");toast("تعذر الحفظ ("+((e&&(e.code||e.message))||"؟")+"): تحقق من صلاحيتك أو من الاتصال",1);return false}
  const A=ST[col],i=A.findIndex(x=>x.id===o.id);if(i<0)A.push(o);else A[i]=o;setSt(db?"ok":"off");if(msg)logW(msg,o.id);render();return true}
async function del(col,id,msg){if(col!=="trash"&&col!=="orders"){const old=(ST[col]||[]).find(x=>x.id===id);if(old&&!await closedOK(rowLocked(old.date),"حذف سجل داخل فترة مقفلة"))return false}if(col==="orders"){const old=orders.find(x=>x.id===id);if(old&&!await closedOK(rowLocked(old.date)||(old.payments||[]).some(p=>rowLocked(p.date)),"حذف الطلب "+id))return false}setSt("sv");
  try{if(db)await db.collection(col).doc(id).delete()}catch(e){setSt("err");toast("تعذر الحذف: تحقق من صلاحيتك",1);return false}
  if(col==="orders")orders=orders.filter(x=>x.id!==id);else ST[col]=ST[col].filter(x=>x.id!==id);setSt(db?"ok":"off");if(msg)logW(msg,id);render();return true}
async function saveLists(msg){setSt("sv");try{if(db)await db.doc("settings/lists").set(lists)}catch(e){setSt("err");toast("تعذر حفظ الإعدادات ("+((e&&(e.code||e.message))||"؟")+") — لم يُحفظ التعديل",1);render();return false}setSt(db?"ok":"off");if(msg)logW(msg);render();return true}
function logW(x,ref){const e={t:new Date().toISOString(),who:ME.id||"",x:String(x),ref:ref||""};LOGS.unshift(e);if(db)db.collection("logs").add(e).catch(()=>{})}
function logE(o,x){(o.log=o.log||[]).push({t:new Date().toLocaleString("ar-EG"),x,who:ME.id||""});o.log=o.log.slice(-40)}
function nextId(){const p=lists.gen.prefix||"JU",all=[...orders,...ST.trash],m=all.reduce((a,o)=>Math.max(a,parseInt(String(o.id).replace(/\D/g,""))||0),0);return p+"-"+String(m+1).padStart(4,"0")}
/* no = رقم طلب المنصة: إن وُجد طلب حُفظ للتو من جهاز آخر بنفس الرقم تُرجع null (منع الاستيراد المكرر) */
async function freshId(no){if(no&&orders.some(o=>o.plat&&o.plat.no===no))return null;let id=nextId();if(!db)return id;const p=lists.gen.prefix||"JU";let k=parseInt(id.replace(/\D/g,""))||1;
  for(let i=0;i<60;i++){try{const x=await db.collection("orders").doc(id).get(),y=await db.collection("trash").doc(id).get();if(!x.exists&&!y.exists)return id;
    const d=x.exists?x.data():y.data();if(no&&d&&d.plat&&d.plat.no===no)return null}catch(e){return id}k++;id=p+"-"+String(k).padStart(4,"0")}return id}
async function trashOrder(id){const o=orders.find(x=>x.id===id);if(!o)return;
  if(!await ask(`نقل الطلب ${o.id} (${o.client||""}) إلى سلة المحذوفات؟\nيمكنك استرجاعه لاحقًا من الإعدادات ← سلة المحذوفات.\nلإخفائه من التقارير فقط غيّر حالته إلى «ملغي».`,{danger:1,ok:"نقل إلى السلة"}))return;
  const t={...clone(o),deletedAt:new Date().toISOString(),deletedBy:ME.id||""};
  if(!await put("trash",t))return;if(!await del("orders",id,"حذف الطلب "+id+" إلى السلة"))return;close();
  toast("نُقل "+id+" إلى السلة",0,{l:"تراجع",f:()=>restoreOrder(id)})}
async function restoreOrder(id){const t=ST.trash.find(x=>x.id===id);if(!t)return;const o=clone(t);delete o.deletedAt;delete o.deletedBy;
  if(orders.some(x=>x.id===id))return toast("يوجد طلب بنفس الرقم",1);if(await save(o,"استرجاع الطلب "+id)){await del("trash",id);toast("تمت استعادة "+id+" ✓")}}

/* ---------- UI bits ---------- */
const sep=t=>`<div class="sep"><em>◆</em>${t}<em>◆</em></div>`;
const kpi=(l,v,big,tone,sub)=>`<div class="k${big===2?" gld":big?" big":""}"><small>${l}</small><b class="${tone||""}">${v}</b>${sub?`<small>${sub}</small>`:""}</div>`;
const opts=(arr,sel,blank)=>(blank?'<option value="">— اختر —</option>':'')+arr.map(x=>Array.isArray(x)?`<option value="${esc(x[0])}"${x[0]===sel?" selected":""}>${esc(x[1])}</option>`:`<option${x===sel?" selected":""}>${esc(x)}</option>`).join("");
const curSel=(attr,v)=>`<select ${attr}><option value="EGP"${cc(v)==="EGP"?" selected":""}>ج.م</option><option value="SAR"${cc(v)==="SAR"?" selected":""}>ر.س</option></select>`;
const tag=(t,c)=>`<span class="tag ${c||""}">${esc(t)}</span>`;
function table(cols,rows,total){const cell=v=>v&&v.h!==undefined?`<td>${v.h}</td>`:typeof v==="number"?`<td class="num">${nf(v)}</td>`:`<td>${esc(v)}</td>`;
  return`<div class="xl"><table><thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr${r._id?` data-id="${esc(r._id)}"`:""}${r._cls?` class="${r._cls}"`:""}>${r.map(cell).join("")}</tr>`).join("")||`<tr><td colspan="${cols.length}" class="mu">لا توجد بيانات في هذه الفترة.</td></tr>`}${total?`<tr class="tot">${total.map(cell).join("")}</tr>`:""}</tbody></table></div>`}
function bars(items,fmt){fmt=fmt||nf;const mx=Math.max(1,...items.map(i=>Math.abs(i.v)));return items.map(i=>`<div class="bar"><span>${esc(i.l)}</span><div><i style="width:${Math.max(2,Math.abs(i.v)/mx*100)}%${i.v<0?";background:var(--bad)":""}"></i></div><b>${fmt(i.v)}</b></div>`).join("")||'<div class="mu">لا توجد بيانات في هذه الفترة.</div>'}
const prog=(v,max)=>`<div class="pg"><i style="width:${Math.min(100,max?v/max*100:0)}%;${max&&v>max?"background:var(--bad)":""}"></i></div>`;
const acts=id=>can("w")?`<span class="ac"><button class="ib" data-edit="${esc(id)}">✎ تعديل</button>${can("del")?`<button class="ib d" data-del-o="${esc(id)}">🗑 حذف</button>`:""}</span>`:"";
function bindCards(root){root=root||document;root.querySelectorAll("[data-id]").forEach(e=>{if(e.dataset.id)e.onclick=()=>detail(e.dataset.id)});
  root.querySelectorAll("[data-edit]").forEach(b=>b.onclick=ev=>{ev.stopPropagation();form(b.dataset.edit)});
  root.querySelectorAll("[data-del-o]").forEach(b=>b.onclick=ev=>{ev.stopPropagation();trashOrder(b.dataset.delO)});
  root.querySelectorAll("[data-pl]").forEach(b=>b.onclick=()=>{F.tab="f";F.fin="tr";render()});
  root.querySelectorAll("[data-grp]").forEach(b=>b.onclick=ev=>{ev.stopPropagation();groupDetail(b.dataset.grp)})}
const rangeTxt=()=>[F.from&&"من "+F.from,F.to&&"إلى "+F.to].filter(Boolean).join(" ")||"كل الفترات";
function needNames(ids){const miss=ids.filter(i=>i&&!(i in NAMES));if(!U||!miss.length)return;miss.forEach(i=>NAMES[i]=null);
  U.profiles(miss).then(p=>{miss.forEach(i=>NAMES[i]=p[i]||{name:""});render()}).catch(()=>{})}
const who=id=>!id?"—":id===ME.id?"أنت":(NAMES[id]===null?"…":((NAMES[id]||{}).name||"مستخدم"));

/* ---------- exports ---------- */
async function dl(name,data){try{const d=await claude.use("downloads");if(!d)return toast("التنزيل غير متاح في هذا العرض",1);await d.save({filename:name,data})}catch(e){if(!e||e.code!=="declined")toast("تعذر التنزيل",1)}}
function xlsx(sheets,name){if(!window.XLSX)return toast("مكتبة Excel لم تُحمّل بعد، أعد المحاولة",1);const wb=XLSX.utils.book_new();wb.Workbook={Views:[{RTL:true}]};const used={};
  sheets.forEach(s=>{const plain=r=>r.map(v=>v&&v.h!==undefined?(v.t||""):v);const aoa=[[lists.gen.company+" — "+(s.title||s.name)],["الفترة: "+rangeTxt()],...(s.kpis||[]).map(k=>[k[0],typeof k[1]==="number"&&!k[3]?r2(k[1]):k[1]]),[],s.cols,...s.rows.map(plain),...(s.total?[plain(s.total)]:[])];
    const ws=XLSX.utils.aoa_to_sheet(aoa);ws["!cols"]=s.cols.map((c,i)=>({wch:i?Math.max(13,String(c).length+4):22}));let nm=String(s.name).replace(/[\\/?*[\]:]/g,"").slice(0,28)||"ورقة";while(used[nm])nm+="_";used[nm]=1;XLSX.utils.book_append_sheet(wb,ws,nm)});
  dl(name,new Blob([XLSX.write(wb,{type:"array",bookType:"xlsx"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}))}
function docWrap(title,sub,inner,W){return`<div style="width:${W}px;background:#fff;color:#14302f;font-family:Tajawal,Arial,sans-serif;direction:rtl"><div style="background:linear-gradient(135deg,#17403f,#215352 55%,#2f7370);color:#fff;padding:20px 26px;border-bottom:5px solid #e5ba83;display:flex;align-items:center;gap:18px"><div style="background:#fff;border-radius:12px;padding:6px 12px;border:2px solid #e5ba83"><img src="${LOGO}" style="height:62px;display:block"></div><div><div style="font-size:24px;font-weight:800">${esc(lists.gen.company)}</div><div style="font-size:17px;margin-top:2px">${esc(title)}</div><div style="font-size:12px;opacity:.85">${esc(sub)}</div></div></div><div style="padding:20px 26px">${inner}<div style="margin-top:18px;text-align:center;color:#c99a5c;font-size:12px">◆ ${esc(lists.gen.company)} — مستند صادر من نظام المتابعة بتاريخ ${today()} ◆</div></div></div>`}
function pdfTable(cols,rows,total){const plain=v=>v&&v.h!==undefined?(v.t||""):v;const td=(v,t)=>{v=plain(v);return`<td style="padding:7px;border-bottom:1px solid #d6e3e1;font-size:12px;${typeof v==="number"?"text-align:left;":""}${t?"font-weight:800;background:#fbf2e4;border-top:2px solid #e5ba83;":""}">${typeof v==="number"?nf(v):esc(v)}</td>`};
  return`<table style="width:100%;border-collapse:collapse"><thead><tr>${cols.map(c=>`<th style="background:#215352;color:#fff;padding:8px 7px;font-size:12px;text-align:right;white-space:nowrap">${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r,i)=>`<tr style="background:${i%2?"#f4f8f7":"#fff"}">${r.map(v=>td(v)).join("")}</tr>`).join("")}${total?`<tr>${total.map(v=>td(v,1)).join("")}</tr>`:""}</tbody></table>`}
const kv=k=>typeof k[1]==="string"?k[1]:(k[3]?nf(k[1]):fm(k[1]));
function pdfSpec(s,W){const kp=s.kpis?`<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px">${s.kpis.map(k=>`<div style="flex:1 1 150px;border:1px solid #d6e3e1;border-top:3px solid #e5ba83;border-radius:8px;padding:8px 10px"><div style="font-size:11px;color:#587170">${esc(k[0])}</div><div style="font-size:15px;font-weight:800">${esc(kv(k))}</div></div>`).join("")}</div>`:"";
  return docWrap(s.title||s.name,s.sub||("الفترة: "+rangeTxt()),kp+pdfTable(s.cols,s.rows,s.total),W)}
async function pdfHtml(html,name,land){if(!window.html2canvas||!window.jspdf)return toast("مكتبة PDF لم تُحمّل بعد، أعد المحاولة",1);
  const host=document.createElement("div");host.style.cssText="position:fixed;left:-99999px;top:0";host.innerHTML=html;document.body.appendChild(host);toast("جارٍ تجهيز PDF…");
  try{await document.fonts.ready;const im=host.querySelector("img");if(im&&!im.complete)await new Promise(r=>{im.onload=im.onerror=r});
    const cv=await html2canvas(host.firstChild,{scale:2,backgroundColor:"#ffffff"});
    const p=new jspdf.jsPDF(land?"l":"p","mm","a4"),pw=p.internal.pageSize.getWidth(),ph=p.internal.pageSize.getHeight(),iw=pw-10,ih=cv.height*iw/cv.width,img=cv.toDataURL("image/jpeg",.92);
    let y=0;do{if(y>0)p.addPage();p.addImage(img,"JPEG",5,5-y,iw,ih);y+=ph-10}while(y<ih-2);
    await dl(name,p.output("blob"))}catch(e){toast("تعذر إنشاء PDF",1)}finally{host.remove()}}
const pdf=(s,name,land)=>pdfHtml(pdfSpec(s,land?1500:820),name,land);
