const fs=require('node:fs'),path=require('node:path'),dir=path.join(__dirname,'dist'),src=n=>fs.readFileSync(path.join(dir,'static',n+'.js'),'utf8');
let html=fs.readFileSync(path.join(dir,'index.html'),'utf8').replaceAll('"./static/','"/static/').replace('href="./"','href="/"').replace(/<script src="\/static\/demo\.js[^"]*"><\/script>/,'').replace('瀏覽器共用示範資料<br>非正式伺服器 API<br><button onclick="resetVenueDemo()">重設展示資料</button>','雲端 SQLite 相容資料庫<br>三端共用示範 API').replace('沿用 V3.2','V3.2').replace('三方共用模擬資料；','三方共用雲端 SQLite 相容模擬資料；').replace('瀏覽器內 API 模擬 / 三端共用資料','伺服器示範 API / SQLite 相容 D1 共用資料');
let assets={'/':{body:html,type:'text/html; charset=utf-8'}};
for(let n of fs.readdirSync(path.join(dir,'static')))if(n!=='demo.js')assets['/static/'+n]={body:fs.readFileSync(path.join(dir,'static',n),'utf8'),type:n.endsWith('.css')?'text/css; charset=utf-8':'application/javascript; charset=utf-8'};
const old=src('demo');
let begin=old.indexOf('window.fetch=async (url,opt={})=>{'),end=old.lastIndexOf('\n};');
let code=old.slice(begin,end+3).replace('window.fetch=async (url,opt={})=>{','async function dispatch(state,url,opt={},onSave){').replace("if(!String(url).startsWith('/api/v1'))return native(url,opt);","").replace('window.VenueFacility.init(window.VenueNext.init(window.VenueOps.init(load())))','window.VenueFacility.init(window.VenueNext.init(window.VenueOps.init(state)))').replace('save=()=>localStorage.setItem(KEY,JSON.stringify(d))','save=()=>onSave(d)');
let worker=`const window={};\n${['seed','roster','operations','next','facilities','enterprise','twinflow'].map(src).join('\n')}\nconst seed=window.VENUE_SEED, clone=x=>JSON.parse(JSON.stringify(x)), now=()=>new Date().toISOString(), sum=(a,k)=>a.reduce((s,x)=>s+(x[k]||0),0);\nfunction check(x,msg){if(!x)throw Error(msg)}\n${code}\nconst ASSETS=${JSON.stringify(assets)};\n`;
worker+=`
function json(x,status=200){return new Response(JSON.stringify(x),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}})}
function initial(){return window.VenueFacility.init(window.VenueNext.init(window.VenueOps.init({...clone(seed),revision:0,seq:1000,keys:{},votes:{}})))}
async function stateRow(db){
 let row=await db.prepare('SELECT version,payload FROM venue_state WHERE id=1').first();
 if(!row){await db.prepare('INSERT OR IGNORE INTO venue_state(id,version,payload) VALUES(1,1,?)').bind(JSON.stringify(initial())).run();row=await db.prepare('SELECT version,payload FROM venue_state WHERE id=1').first()}
 return row;
}
export default {async fetch(request,env){
 try{
 const url=new URL(request.url),p=url.pathname;
 if(p==='/api/v1/health'){await stateRow(env.DB);return json({status:'ok',environment:'sandbox',database:'D1 SQLite-compatible',live_payments:false})}
 if(p.startsWith('/api/v1/')){
 if(!['GET','POST'].includes(request.method))return json({detail:'不支援的請求方式'},405);
 let row=await stateRow(env.DB),state=JSON.parse(row.payload),saved=null;
 let body=request.method==='POST'?await request.text():'{}';if(body.length>32768)return json({detail:'請求資料太大'},413);
 let opts={method:request.method,body,headers:{Authorization:request.headers.get('Authorization')||'','Idempotency-Key':request.headers.get('Idempotency-Key')||''}};
 const res=await dispatch(state,p+url.search,opts,d=>{saved=d});
 if(saved&&res.ok){
 const payload=JSON.stringify(saved);if(new TextEncoder().encode(payload).length>900000)return json({detail:'示範資料已達容量上限；請管理員安排封存。'},507);
 const result=await env.DB.prepare('UPDATE venue_state SET payload=?,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=1 AND version=?').bind(payload,row.version).run();
 if(result.meta.changes!==1)return json({detail:'資料已有其他操作更新，請重新整理後再試。'},409);
 }
 return new Response(await res.text(),{status:res.status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
 }
 let a=ASSETS[p];if(!a)return new Response('Not Found',{status:404});return new Response(a.body,{headers:{'Content-Type':a.type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}});
 }catch(e){console.error(e.message);return json({detail:'伺服器資料庫錯誤，請稍後重試。'},500)}
}};
`;
fs.mkdirSync(path.join(dir,'server'),{recursive:true});fs.writeFileSync(path.join(dir,'server','index.js'),worker);
