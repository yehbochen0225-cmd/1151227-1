import {DatabaseSync} from 'node:sqlite';
import {createServer} from 'node:http';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import worker from './dist/server/index.js';
const sqlite=new DatabaseSync(':memory:');
sqlite.exec(fs.readFileSync('drizzle/0000_venue_state.sql','utf8'));
const DB={prepare(sql){let params=[];return {bind(...args){params=args;return this},async first(){return sqlite.prepare(sql).get(...params)||null},async run(){let r=sqlite.prepare(sql).run(...params);return {meta:{changes:r.changes}}}}}};
const server=createServer(async(req,res)=>{let chunks=[];for await(let c of req)chunks.push(c);let r=await worker.fetch(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,...(req.method==='POST'?{body:Buffer.concat(chunks)}:{})}),{DB});res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
let token='';
async function api(p,x){let r=await fetch(origin+'/api/v1'+p,{headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(x!==undefined?{method:'POST',body:JSON.stringify(x)}:{})});let data=await r.json();if(!r.ok)throw Error(r.status+' '+data.detail);return data}
async function login(a,id){token=(await api('/auth/demo',{account:a,staff_id:id})).token;return api('/auth/me')}
try{
 let root=await fetch(origin);assert.equal(root.status,200);let html=await root.text();assert.ok(!html.includes('static/demo.js'));assert.ok(html.includes('身分驗證／打卡'));
 for(let [,asset] of html.matchAll(/(?:src|href)="(\/static\/[^"]+)"/g))assert.equal((await fetch(origin+asset)).status,200);
 console.log('HTTP document, styles and scripts pass');
 assert.equal((await api('/health')).status,'ok');
 await login('admin');let ent=await api('/enterprise');assert.equal(ent.roles.length,26);assert.equal(ent.centers.length,8);await api('/enterprise/candidate',{code:'R15'});let ec=(await api('/enterprise')).candidates[0];await api('/enterprise/candidate/'+ec.id+'/interview',{score:80});await login('reviewer');await api('/enterprise/candidate/'+ec.id+'/approve',{reason:'獨立覆核'});await login('member');assert.equal((await api('/enterprise')).candidates.length,0);await login('admin');assert.equal((await api('/enterprise')).candidates[0].status,'建議任用（待人工）');console.log('V3.3 HTTP + SQLite enterprise records, privacy and independent approval passed');for(let b of [1,2,3]){let d=await api('/floorplan?branch_id='+b);assert.equal(d.assets.length,80);assert.ok(d.rooms.some(r=>r.room_type==='parking'));assert.ok(d.rooms.some(r=>r.room_type==='kitchen'));assert.equal(d.rooms.filter(r=>r.room_type==='server_room').length,1);let room=d.rooms.find(r=>r.room_type==='server_room');assert.equal(d.assets.filter(a=>a.room_id===room.room_id).length,3);assert.equal(d.rooms.filter(r=>r.room_type==='livestream').length,2)}
 let total=0;for(let b of [1,2,3]){let q=await api('/identity?branch_id='+b);total+=q.cases.length;assert.ok(q.cases.every(r=>r.methods.face.enrolled&&r.methods.fingerprint.enrolled))}assert.equal(total,300);console.log('All 300 employees have both demonstration identity enrollment records');
 let all=await api('/planning');assert.equal(all.rows.reduce((a,b)=>a+b.head,0),300);
 await login('member');await assert.rejects(api('/services',{branch_id:1,service_id:17,staff_id:13,public_place:true,venue:'公開美術館',day:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}),slot:'10:00',duration:120,safety_ack:true}),/級距/);
 await login('member4');await api('/services',{branch_id:1,service_id:17,staff_id:13,public_place:true,venue:'公開美術館',day:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}),slot:'10:00',duration:120,safety_ack:true});let id=(await api('/services?branch_id=1')).orders[0].id;
 await login('escort');await api('/services/'+id+'/accept',{});
 for(let i=0;i<3;i++)await api('/identity/verify',{method:'face',success:false});assert.equal((await api('/identity')).bio.status,'locked');
 await login('admin');await api('/services/'+id+'/approve',{reason:'已核對公開活動與員工意願'});await api('/identity/unlock',{staff_id:13,reason:'完成模擬人工核驗'});
 await login('escort');await api('/identity/verify',{method:'face',success:true});await api('/services/'+id+'/start',{});
 await login('admin');for(let i=0;i<5;i++)await api('/services/'+id+'/tick',{});assert.equal((await api('/services?branch_id=1')).orders[0].alerts.length,3);
 await login('escort');await api('/services/'+id+'/arrive',{});await api('/services/'+id+'/return',{});
 await login('admin');await api('/services/'+id+'/resolve',{reason:'安全回報確認'});
 await login('escort');await api('/services/'+id+'/complete',{});
 await login('member4');await api('/tips',{branch_id:1,staff_id:13,service_ref:id,amount_minor:100000,receipt_mode:'company_collected',acknowledged:true});
 assert.ok((await api('/tips?branch_id=1')).some(t=>t.service_ref===id&&t.company_minor===20000));
 // Real HTTP, second-branch role/permit/bio guards, entry/exit and audit.
 await login('staff');await assert.rejects(api('/access',{branch_id:1,room_id:1801,reason:'不合格職務'}),/授權/);await login('member');assert.ok(!(await api('/floorplan?branch_id=2')).rooms.some(r=>r.room_type==='server_room'));await assert.rejects(api('/access?branch_id=2'),/無權/);
 await login('admin');let rooms=await api('/access?branch_id=2'),room=rooms.rooms.find(r=>r.room_type==='server_room'),staff=(await api('/staff?branch_id=2')).find(s=>s.code==='R09');
 assert.ok(staff);await login('worker',staff.staff_id);await assert.rejects(api('/access',{branch_id:1,room_id:room.room_id,reason:'錯館'}),/本館/);await api('/access',{branch_id:2,room_id:room.room_id,reason:'機房修繕 測試工單'});
 let permit=(await api('/access?branch_id=2')).permits[0],pid=permit.id;
 await assert.rejects(api('/access/'+pid+'/enter',{branch_id:2}),/核准/);
 await login('reviewer');await assert.rejects(api('/access/'+pid+'/approve',{branch_id:2,reason:'未授權'}),/無權/);
 await login('admin');await api('/access/'+pid+'/approve',{branch_id:2,reason:'確認工單及職責'});
 await login('worker',staff.staff_id);await assert.rejects(api('/access/'+pid+'/enter',{branch_id:2}),/五分鐘/);
 await api('/identity/verify',{method:'face',success:true});await assert.rejects(api('/access/'+pid+'/enter',{branch_id:2}),/雙重/);await api('/identity/verify',{method:'fingerprint',success:true});await api('/access/'+pid+'/enter',{branch_id:2});assert.equal((await api('/floorplan?branch_id=2')).rooms.find(r=>r.room_type==='server_room').occupancy,1);
 for(let i=0;i<3;i++)await api('/identity/verify',{method:'face',success:false});
 await api('/access/'+pid+'/exit',{branch_id:2});assert.equal((await api('/floorplan?branch_id=2')).rooms.find(r=>r.room_type==='server_room').occupancy,0);
 await login('admin');await api('/access/'+pid+'/close',{branch_id:2,reason:'進出時間與修繕驗收確認'});
 assert.equal((await api('/access?branch_id=2')).permits[0].status,'closed');
 console.log('Restricted-room authorization, expiry policy, 2nd branch, safe exit while locked and close passed');
 // Seasonal claim: jointly shared across member, employee and manager, active season only.
 await login('member');let benefits=await api('/benefits?branch_id=1'),active=benefits.activeSeasons.at(-1),campaign=benefits.catalog.find(c=>c.season===active&&c.tier===1),future=benefits.catalog.find(c=>c.season&&!benefits.activeSeasons.includes(c.season)&&c.tier===1);assert.equal(benefits.catalog.filter(c=>c.season).length,30);assert.equal(benefits.catalog.filter(c=>c.offsite).length,10);
 let employee=(await api('/staff?branch_id=1')).find(s=>s.code===campaign.role&&s.availability==='available');assert.ok(employee);await assert.rejects(api('/services',{branch_id:1,service_id:future.id,staff_id:employee.staff_id}),/尚未開放/);
 await api('/services',{branch_id:1,service_id:campaign.id,staff_id:employee.staff_id});let campaignOrder=(await api('/services?branch_id=1')).orders.find(q=>q.season===active),cid=campaignOrder.id;assert.equal((await api('/benefits')).remaining.season[active],0);
 await login('worker',employee.staff_id);await api('/services/'+cid+'/accept',{});await login('admin');await api('/services/'+cid+'/approve',{reason:'確認季節活動名額與工作安排'});await login('worker',employee.staff_id);await api('/services/'+cid+'/start',{});await api('/services/'+cid+'/complete',{});await login('member');assert.equal((await api('/services?branch_id=1')).orders.find(q=>q.id===cid).status,'completed');await assert.rejects(api('/services',{branch_id:1,service_id:campaign.id,staff_id:employee.staff_id}),/名額/);
 // Outdoor quota and emergency stopping protocol: manager cannot close before employee confirms safe departure.
 await login('member4');await assert.rejects(api('/services',{branch_id:1,service_id:17,staff_id:13,public_place:true,venue:'公開市集',day:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}),slot:'10:00',duration:120,safety_ack:true}),/名額/);
 await login('member5');let outdoor={branch_id:1,service_id:17,staff_id:13,public_place:true,venue:'公開公園文化活動',day:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}),slot:'13:00',duration:180,safety_ack:true};await assert.rejects(api('/services',{...outdoor,duration:240}),/時間上限/);await api('/services',outdoor);let oid=(await api('/services?branch_id=1')).orders.find(q=>q.offsite).id;await login('escort');await api('/services/'+oid+'/accept',{});await login('admin');await api('/services/'+oid+'/approve',{reason:'員工同意、公開活動及安全安排'});await login('escort');await api('/identity/verify',{method:'fingerprint',success:true});await api('/services/'+oid+'/start',{});await api('/services/'+oid+'/cancel',{reason:'員工要求安全停止'});await login('admin');await assert.rejects(api('/services/'+oid+'/close_stop',{reason:'未取得安全回報'}),/安全離場/);await login('escort');await api('/services/'+oid+'/safe_return',{});await login('admin');await api('/services/'+oid+'/close_stop',{reason:'員工已確認安全，查核結案'});await login('member5');assert.equal((await api('/services?branch_id=1')).orders.find(q=>q.id===oid).status,'cancelled');console.log('Seasonal quotas, 30 campaign offers, active-date gating, 10 outdoor options, tier quota, emergency stop confirmation passed');
 // V3.3.1 independent role case flow persisted across HTTP requests
 await login('member');let tf=(await api('/twinflow',{branch_id:1,code:'R04',note:'示範社交接待'})).id;await login('admin');let td=await api('/twinflow?branch_id=1');assert.equal(td.spec.length,18);let ts=td.staff.find(s=>s.code==='R04');assert.ok(ts);await api('/twinflow/'+tf+'/assign',{branch_id:1,staff:ts.id,note:'同館同職務派工'});await login('worker',ts.id);await api('/twinflow/'+tf+'/accept',{branch_id:1,note:'自願接受'});await api('/identity/verify',{method:'device',success:true});await api('/identity/clock',{action:'in'});await api('/twinflow/'+tf+'/start',{branch_id:1,note:'開始執行'});await api('/twinflow/'+tf+'/submit',{branch_id:1,note:'交接完成',rating:5});await login('admin');await api('/twinflow/'+tf+'/verify',{branch_id:1,note:'管理驗收完成'});await login('member');await api('/twinflow/'+tf+'/confirm',{branch_id:1,note:'會員確認完成',rating:5});await api('/twinflow/'+tf+'/reverse',{branch_id:1,note:'提出異常回報'});await login('reviewer');await api('/twinflow/'+tf+'/resolve',{branch_id:1,decision:'rework',note:'退回重辦'});let stored=JSON.parse(sqlite.prepare('SELECT payload FROM venue_state').get().payload);assert.equal(stored.twinFlow.cases.find(q=>q.id===tf).status,'rework');assert.equal(stored.twinFlow.cases.find(q=>q.id===tf).events.length,9);console.log('V3.3.1 HTTP + SQLite 18-role forward/reverse state machine passed');
 // V3.3.3 role report uses the actual server and database, not browser memory.
 await login('worker',ts.id);let rr={branch_id:1,code:'R04',planned:10,done:9,checks:[true,true,false],reason:'示範交接尚有一項待辦'};
 await api('/enterprise/role-report',rr);await assert.rejects(api('/enterprise/role-report',rr),/已提交/);
 assert.equal((await api('/enterprise')).roleReports[0].done,9);
 await login('member');assert.equal((await api('/enterprise')).roleReports.length,0);
 await login('admin');assert.equal((await api('/enterprise')).roleReports[0].staff,ts.id);
 assert.equal((await api('/enterprise?branch_id=2')).roleReports.length,0);
 assert.equal(JSON.parse(sqlite.prepare('SELECT payload FROM venue_state').get().payload).enterprise.roleReports[0].planned,10);
 console.log('V3.3.3 HTTP + SQLite daily role report persistence, duplicate, branch scope, member privacy passed');
 // query actual stored SQLite state, not browser objects
 let row=sqlite.prepare('SELECT version,payload FROM venue_state').get();let state=JSON.parse(row.payload);assert.equal(state.next.services.find(q=>q.id===id).status,'completed');assert.equal(state.next.services.find(q=>q.id===cid).status,'completed');assert.equal(state.next.services.find(q=>q.id===oid).status,'cancelled');assert.equal(state.next.access[0].status,'closed');assert.equal(sqlite.prepare("SELECT COUNT(*) n FROM venue_state_events WHERE target_id=? AND event_type='access'").get(pid).n,5);assert.ok(sqlite.prepare("SELECT COUNT(*) n FROM venue_state_events WHERE target_id=? AND event_type='service_orders'").get(id).n>=5);
 assert.equal(sqlite.prepare("SELECT COUNT(*) n FROM venue_branch_records WHERE collection='assets'").get().n,240);
 console.log('Actual HTTP + SQLite persisted three-party workflow, 3 alerts, biometric lock/unlock, three reports, service-linked tips, 240 assets + state audit passed',row.version);
}finally{server.close();sqlite.close()}
