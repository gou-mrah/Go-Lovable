(()=>{const store=window.__seedObj||{};const subs=[];let ac=0;
const dfz=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(dfz);Object.freeze(x)}return x};const cp=x=>JSON.parse(JSON.stringify(x));const cpf=x=>dfz(cp(x));const chk=(x,p)=>{if(x===undefined)throw{code:'transform_error',message:'undefined at '+p};if(typeof x==='number'&&!isFinite(x))throw{code:'transform_error',message:'NaN at '+p};if(typeof x==='function')throw{code:'transform_error',message:'fn at '+p};if(x&&typeof x==='object'){if(!Array.isArray(x)&&Object.getPrototypeOf(x)!==Object.prototype)throw{code:'transform_error',message:'proto at '+p};for(const k in x)chk(x[k],p+'.'+k)}};
const mkdoc=p=>({id:p.split('/').pop(),path:p,
 get:async()=>({id:p.split('/').pop(),exists:p in store,data:()=>cp(store[p])}),
 set:async d=>{chk(d,p);if(window.__failWrites)throw{code:"permission_denied"};store[p]=cp(d);fire()},
 update:async d=>{store[p]={...(store[p]||{}),...cp(d)};fire()},
 delete:async()=>{delete store[p];fire()},
 onSnapshot:(f)=>{subs.push({p,f,doc:1});setTimeout(()=>f({exists:p in store,data:()=>cpf(store[p])}),5);return()=>{}}});
const snap=(c,q)=>{let ks=Object.keys(store).filter(k=>k.startsWith(c+'/')&&k.split('/').length===2);let d=ks.map(k=>({id:k.split('/')[1],data:()=>cpf(store[k])}));
 if(q&&q.ob)d.sort((a,b)=>{const x=a.data()[q.ob],y=b.data()[q.ob];return (x>y?1:x<y?-1:0)*(q.dir==="desc"?-1:1)});if(q&&q.lim)d=d.slice(0,q.lim);return{docs:d,size:d.length,empty:!d.length}};
const mkq=(c,q)=>({orderBy:(f,dir)=>mkq(c,{...q,ob:f,dir}),limit:l=>mkq(c,{...q,lim:l}),get:async()=>snap(c,q),onSnapshot:f=>{subs.push({c,q,f});setTimeout(()=>f(snap(c,q)),5);return()=>{}}});
const mkcol=c=>({...mkq(c,{}),path:c,doc:id=>mkdoc(c+'/'+(id||Math.random().toString(36).slice(2))),add:async d=>{const id="a"+(++ac);store[c+'/'+id]=cp(d);fire();return mkdoc(c+'/'+id)}});
function fire(){subs.forEach(s=>{if(s.c)s.f(snap(s.c,s.q));else s.f({exists:s.p in store,data:()=>cpf(store[s.p])})})}
window.__store=store;window.__dl=[];window.__assets={};
const R=window.__role||{owner:true,edit:true,id:"u_owner"};
window.claude={use:async n=>{
 if(n==='db')return{collection:mkcol,doc:mkdoc};
 if(n==='user')return{isOwner:async()=>R.owner,canEdit:async()=>R.edit,id:async()=>R.id,profiles:async ids=>Object.fromEntries([].concat(ids).map(i=>[i,{id:i,name:{u_owner:"نور",u_acc:"أحمد المحاسب",u_mk:"سارة"}[i]||"",isMe:i===R.id}]))};
 if(n==='assets')return R.edit?{upload:async(b)=>{const id="as"+Object.keys(window.__assets).length;window.__assets[id]=1;return{id,url:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",sizeBytes:b.size,contentType:b.type||"image/png"}},delete:async id=>{delete window.__assets[id];return{deleted:true}},list:async()=>({assets:[]})}:null;
 if(n==='mcp')return window.__noMcp?null:{callTool:async(sv,t,inp)=>{window.__mcpCalls=(window.__mcpCalls||[]);window.__mcpCalls.push({sv,t,inp});if(window.__mcpErr)throw window.__mcpErr;return{payload:{rows:window.__mcpRows||[]}}}};
 if(n==='downloads')return{save:async r=>{window.__dl.push({f:r.filename,size:(r.data.size||r.data.length)});return{status:'saved'}}};return null}};})();
