/* ---------- Lovable sync (read-only: SELECT only) ---------- */
const SYNC={pid:"762619ab-e347-4ef9-bd55-2716cbc572f1",floor:"2000-01-01",busy:0};
const SYNC_SV={umrah:"برنامج عمرة",visa:"إصدار تأشيرة",flight:"حجز طيران",train:"حجز قطار الحرمين",other:"خدمة أخرى"};
const SYNC_ST={pending:"جديد",confirmed:"مؤكد",completed:"مكتمل",cancelled:"ملغي",canceled:"ملغي"};
const syncFrom=()=>{const g=String(lists.gen.syncFrom||"");return /^\d{4}-\d{2}-\d{2}$/.test(g)&&g>SYNC.floor?g:SYNC.floor};
const syncSql=()=>"SELECT o.id, o.order_number, o.order_date, o.customer_name, o.customer_phone, o.section, o.description, o.status, o.payment_status, o.selling_price, o.cost_price, o.marketer_commission, o.platform_net, o.amount_paid, o.adults_count, o.children_count, o.infants_count, o.updated_at, s.name_ar AS supplier_name, s.company_name AS supplier_company, m.full_name AS marketer_name FROM sales_orders o LEFT JOIN suppliers s ON s.id=o.supplier_id LEFT JOIN marketers m ON m.id=o.marketer_id WHERE o.order_date >= '"+syncFrom()+"' ORDER BY o.order_date, o.created_at";
const syncLast=()=>{try{return localStorage.getItem("jsync")||""}catch(e){return""}};
const syncNk=s=>String(s||"").replace(/[‎‏‪-‮⁦-⁩]/g,"").replace(/[\sً-ٟ]+/g," ").trim().toLowerCase();
function syncRes(kind,name){/* map a platform name to our list name via exact match, then aliases */
  name=String(name||"").replace(/[‎‏‪-‮⁦-⁩]/g,"").trim();if(!name)return{name:"",isNew:false};
  const L=lists[kind],M=lists.meta[kind]||{},k=syncNk(name);
  let hit=L.find(x=>syncNk(x)===k);if(hit)return{name:hit,isNew:false};
  hit=L.find(x=>String((M[x]||{}).alias||"").split(/[,،;؛\n]+/).some(a=>syncNk(a)===k));if(hit)return{name:hit,isNew:false};
  return{name,isNew:true}}
function syncPhone(p){let s=String(p||"").replace(/[‎‏‪-‮⁦-⁩\s]/g,"");if(/\+$/.test(s))s="+"+s.slice(0,-1);return s}
function syncMap(r){const sale=n(r.selling_price),cost=n(r.cost_price),comm=n(r.marketer_commission),net=n(r.platform_net),profit=sale-cost;
  const sup=syncRes("suppliers",r.supplier_name),mk=syncRes("marketers",r.marketer_name);
  return{no:String(r.order_number),date:String(r.order_date).slice(0,10),client:String(r.customer_name||"").trim(),phone:syncPhone(r.customer_phone),
    service:SYNC_SV[r.section]||"خدمة أخرى",supplier:sup.name,supNew:sup.isNew&&!!sup.name,comp:String(r.supplier_company||'').trim(),marketer:mk.name,mkNew:mk.isNew&&!!mk.name,
    sale,cost,comm,net,joPct:profit>0?r2(net/profit*100):100,pax:Math.max(1,n(r.adults_count)+n(r.children_count)+n(r.infants_count)),
    status:SYNC_ST[String(r.status).toLowerCase()]||"جديد",raw:String(r.status||""),paid:n(r.amount_paid),pay:String(r.payment_status||""),upd:String(r.updated_at||""),desc:String(r.description||"").trim()}}
function syncNewOrder(x,id){if(!x.supplier){const d=defSup({service:x.service,desc:x.desc});if(d)x={...x,supplier:d,supNew:false}}const note=x.desc+(x.supplier?"":" ⚠️ ملاحظة: المورد غير محدد على المنصة — حدّده من تعديل الطلب"),meta={note};if(!x.supplier)meta.alert="المورد والتكلفة غير محددين";
  const o={id,date:x.date,client:x.client,phone:x.phone,service:x.service,supplier:x.supplier,marketer:x.marketer,sale:x.sale,cost:x.cost,saleCur:"EGP",costCur:"EGP",rate:n(lists.fx.rate),joPct:x.joPct,pax:x.pax,status:x.status,meta,payments:[],travelers:[],files:[],rseq:0,
    plat:{no:x.no,paid:x.paid,status:x.pay,st:x.raw,comm:x.comm,net:x.net,sale:x.sale,cost:x.cost,upd:x.upd}};
  if(x.comm>0)o.mkFix=x.comm;return o}
function syncDiff(o,x){const d=[],add=(k,l,a,b,on)=>{if(String(a)!==String(b))d.push({k,l,a,b,on})};
  const pl=o.plat||{},kept=(k)=>pl[k]==null||r2(n(pl[k]))===r2(n(o[k]));/* unchecked if edited locally since last sync */
  add("sale","سعر البيع",r2(n(o.sale)),r2(x.sale),kept("sale"));add("cost","التكلفة",r2(n(o.cost)),r2(x.cost),kept("cost"));
  add("comm","عمولة المسوق",r2(n(o.mkFix)),r2(x.comm),pl.comm==null||r2(n(pl.comm))===r2(n(o.mkFix)));/* عمولة عُدّلت محليًا (مثل تصحيح مطابقة) لا تُستبدل تلقائيًا */
  if(o.plat&&o.plat.st!=null&&o.plat.st!==x.raw)add("status","الحالة",o.status||"جديد",x.status,1);
  add("supplier","المورد",o.supplier||"",x.supplier||"",!o.supplier&&!!x.supplier);
  add("marketer","المسوق",o.marketer||"",x.marketer||"",!o.marketer&&!!x.marketer);
  add("pax","عدد المسافرين",n(o.pax)||1,x.pax,1);
  return d.filter(z=>!(z.k==="supplier"&&!z.b)&&!(z.k==="marketer"&&!z.b))}
function syncApply(o,x,keys){const c=JSON.parse(JSON.stringify(o)),ch=[];
  keys.forEach(k=>{if(k==="sale"){c.sale=x.sale;ch.push("البيع "+nf(x.sale))}else if(k==="cost"){c.cost=x.cost;ch.push("التكلفة "+nf(x.cost))}
    else if(k==="comm"){if(x.comm>0)c.mkFix=x.comm;else delete c.mkFix;ch.push("العمولة "+nf(x.comm))}
    else if(k==="status"){c.status=x.status;ch.push("الحالة "+x.status)}else if(k==="supplier"){c.supplier=x.supplier;ch.push("المورد "+x.supplier);if(c.meta&&c.meta.alert==="المورد والتكلفة غير محددين")delete c.meta.alert}
    else if(k==="marketer"){c.marketer=x.marketer;ch.push("المسوق "+x.marketer)}else if(k==="pax"){c.pax=x.pax;ch.push("المسافرون "+x.pax)}});
  if(keys.some(k=>k==="sale"||k==="cost"||k==="comm"))c.joPct=x.joPct;
  c.plat=Object.assign({},c.plat||{},{no:x.no,paid:x.paid,status:x.pay,st:x.raw,comm:x.comm,net:x.net,sale:x.sale,cost:x.cost,upd:x.upd});
  logE(c,"مزامنة لافابل: "+ch.join("، "));return c}
function syncErr(e){const c=e&&e.code,m={needs_reauth:"انتهت صلاحية الدخول إلى لافابل — أعد ربط الموصّل من إعدادات Claude ثم أعد المحاولة.",server_not_connected:"موصّل لافابل غير متصل لهذا الحساب.",approval_required:"يلزم الموافقة على استعلام لافابل — وافق ثم أعد المحاولة.",not_in_manifest:"هذه الصفحة غير مصرّح لها بقراءة لافابل.",blocked_by_policy:"سياسة المؤسسة تمنع قراءة لافابل.",tool_error:"لافابل رفض الاستعلام: "+((e&&e.message)||"")};
  return m[c]||("تعذرت المزامنة ("+(c||(e&&e.message)||"؟")+")")}
async function syncFetch(){const mcp=await claude.use("mcp");if(!mcp)throw{code:"server_not_connected"};
  let last;for(let i=0;i<2;i++){try{const r=await mcp.callTool("Lovable","query_database",{project_id:SYNC.pid,sql:syncSql()});
      let p=r&&r.payload;if(typeof p==="string"){try{p=JSON.parse(p)}catch(e){}}
      const rows=Array.isArray(p)?p:(p&&p.rows);if(!Array.isArray(rows))throw{code:"tool_error",message:"استجابة غير متوقعة"};return rows}
    catch(e){last=e;if(!(e&&e.retryable))break}}
  throw last}
async function syncRun(){if(SYNC.busy)return;SYNC.busy=1;const b=$("sy");if(b){b.disabled=true;b.textContent="⏳ جارٍ المزامنة…"}
  try{const rows=await syncFetch(),X=rows.map(syncMap).filter(x=>x.date>=syncFrom()),have=new Map(orders.filter(o=>o.plat&&o.plat.no).map(o=>[o.plat.no,o]));
    const inTrash=new Map(ST.trash.filter(o=>o.plat&&o.plat.no).map(o=>[o.plat.no,o])),trashed=[];
    const nw=[],chg=[];X.forEach(x=>{const o=have.get(x.no);if(!o){if(inTrash.has(x.no))trashed.push(inTrash.get(x.no));else nw.push(x)}else{const d=syncDiff(o,x);if(d.length)chg.push({o,x,d})}});
    const seen=new Set(X.map(x=>x.no)),gone=orders.filter(o=>o.plat&&o.plat.no&&(o.date||"")>=syncFrom()&&!seen.has(o.plat.no));
    const fill=X.filter(x=>x.supplier&&!x.supNew&&x.comp&&!supMeta(x.supplier).company&&x.comp!==x.supplier);
    if(fill.length){fill.forEach(x=>{(lists.meta.suppliers=lists.meta.suppliers||{})[x.supplier]=Object.assign({},supMeta(x.supplier),{company:x.comp})});await saveLists("مزامنة لافابل: أسماء شركات الموردين")}
    try{localStorage.setItem("jsync",new Date().toLocaleString("ar-EG"))}catch(e){}
    if(!nw.length&&!chg.length&&!gone.length){toast("لا جديد — الطلبات متطابقة مع لافابل ("+X.length+" طلب)"+(trashed.length?" · "+trashed.length+" في سلة المحذوفات لم تُستورد":""));return}
    await syncDlg(nw,chg,gone,X.length,trashed)}
  catch(e){toast(syncErr(e),1)}
  finally{SYNC.busy=0;if(F.tab==="o"||document.getElementById("sy"))render()}}
async function syncDlg(nw,chg,gone,total,trashed){trashed=trashed||[];
  const cb=(id,on,t)=>`<label style="display:flex;gap:8px;align-items:flex-start;margin:4px 0;font-weight:400"><input type="checkbox" id="${id}" ${on?"checked":""} style="width:auto;margin-top:4px"><span>${t}</span></label>`;
  const nHtml=nw.length?`<b>🆕 طلبات جديدة (${nw.length})</b>`+nw.map((x,i)=>cb("sn"+i,1,`${esc(x.client)} · ${esc(x.service)} · ${dSh(x.date)}<br><span class="mu">بيع ${nf(x.sale)} · تكلفة ${nf(x.cost)} · ${esc(x.supplier?supFull(x.supplier):"⚠️ بدون مورد")} · ${esc(x.marketer||"—")}${x.supNew||x.mkNew?" · سيُضاف إلى القوائم: "+[x.supNew?x.supplier:"",x.mkNew?x.marketer:""].filter(Boolean).map(esc).join("، "):""}</span>`)).join(""):"";
  const cHtml=chg.length?`<b style="display:block;margin-top:10px">✏️ طلبات تغيّرت على المنصة (${chg.length})</b>`+chg.map((c,i)=>`<div style="margin:6px 0"><b>${esc(c.o.id)}</b> · ${esc(c.o.client)}`+c.d.map((z,j)=>cb(`sc${i}_${j}`,z.on,`${esc(z.l)}: <s>${esc(typeof z.a==="number"?nf(z.a):z.a||"—")}</s> ← <b>${esc(typeof z.b==="number"?nf(z.b):z.b||"—")}</b>`)).join("")+`</div>`).join(""):"";
  const gHtml=(gone.length?`<div class="mu" style="margin-top:10px">⚠️ غير موجودة الآن على المنصة (لم تُمسّ): ${gone.map(o=>esc(o.id)).join("، ")}</div>`:"")+(trashed.length?`<div class="mu" style="margin-top:10px">🗑 موجودة في سلة المحذوفات فلم تُستورد من جديد: ${trashed.map(o=>esc(o.id)+" · "+esc(o.client||"")).join("، ")} — استرجعها من الإعدادات ← السلة إن أردتها.</div>`:"");
  const r=await dlgOpen(`<div class="dm"><b>🔄 نتيجة المزامنة مع لافابل</b><div class="mu">فُحص ${total} طلبًا منذ ${dSh(syncFrom())}. القراءة فقط — لا يُكتب شيء في لافابل. ما تلغي تحديده لن يُطبّق.</div></div><div style="max-height:55vh;overflow:auto;margin:8px 0">${nHtml}${cHtml}${gHtml}</div><div class="row"><button class="btn s" id="dn">إغلاق</button>${nw.length||chg.length?'<button class="btn" id="dy">تطبيق المحدد</button>':""}</div>`,
    done=>{$("dn").onclick=()=>done(null);const y=$("dy");if(y)y.onclick=()=>done({nw:nw.filter((x,i)=>$("sn"+i).checked),ch:chg.map((c,i)=>({c,keys:c.d.filter((z,j)=>$("sc"+i+"_"+j).checked).map(z=>z.k)})).filter(z=>z.keys.length)})});
  if(!r)return;let a=0,u=0;
  const newSup=[...new Set(r.nw.filter(x=>x.supNew).map(x=>x.supplier))],newMk=[...new Set(r.nw.filter(x=>x.mkNew).map(x=>x.marketer))];
  r.ch.forEach(z=>{if(z.keys.includes("supplier")&&z.c.x.supNew&&!newSup.includes(z.c.x.supplier))newSup.push(z.c.x.supplier);if(z.keys.includes("marketer")&&z.c.x.mkNew&&!newMk.includes(z.c.x.marketer))newMk.push(z.c.x.marketer)});
  if(newSup.length||newMk.length){newSup.forEach(s=>{if(!lists.suppliers.includes(s)){lists.suppliers.push(s);(lists.meta.suppliers=lists.meta.suppliers||{})[s]={note:"أُضيف من مزامنة لافابل",cur:"EGP",company:((r.nw.concat(r.ch.map(z=>z.c.x))).find(x=>x.supplier===s)||{}).comp||""}}});
    newMk.forEach(s=>{if(!lists.marketers.includes(s)){lists.marketers.push(s);(lists.meta.marketers=lists.meta.marketers||{})[s]={note:"أُضيف من مزامنة لافابل"}}});await saveLists("مزامنة لافابل: إضافة أسماء جديدة إلى القوائم")}
  for(const x of r.nw){const o=syncNewOrder(x,await freshId());logE(o,"استيراد من لافابل ("+x.no+")");if(await save(o,"مزامنة لافابل: طلب جديد "+o.id))a++}
  for(const z of r.ch){if(await save(syncApply(z.c.o,z.c.x,z.keys),"مزامنة لافابل: تحديث "+z.c.o.id))u++}
  toast("تمت المزامنة: "+a+" طلب جديد، "+u+" محدّث")}
