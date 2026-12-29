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
 // Consolidated payroll ledger and member/employee dispute workflow.
 let month=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}).slice(0,7);
 await login('worker',1);let base=(await api('/payroll?period='+month)).calendar;
 assert.equal(base.days.length,365);assert.equal(new Set(base.days.map(t=>t.date)).size,365);
 await login('member');let t1=(await api('/tips',{branch_id:1,staff_id:1,amount_minor:100000,receipt_mode:'company_collected',support_channel:'onsite',acknowledged:true})).transaction;
 let t2=(await api('/tips',{branch_id:1,staff_id:1,amount_minor:50000,receipt_mode:'employee_direct',support_channel:'remote',acknowledged:true})).transaction;
 let tip=(await api('/tips')).find(t=>t.gateway_tx_id===t1.gateway_tx_id),cas=(await api('/support-cases',{tip_id:tip.tip_id,category:'金額或分帳疑義',reason:'示範分帳核對'})).id;
 await assert.rejects(api('/support-cases',{tip_id:tip.tip_id,category:'其他',reason:'重複案件'}),/進行中/);
 await login('member2');assert.ok(!(await api('/support-cases')).cases.some(q=>q.id===cas));await assert.rejects(api('/support-cases',{tip_id:tip.tip_id,category:'其他',reason:'越權案件'}),/未授權/);
 await login('worker',1);let c=(await api('/payroll?period='+month)).calendar;assert.equal(c.totals.custody-base.totals.custody,80000);assert.equal(c.totals.direct-base.totals.direct,50000);assert.equal(c.estimatedDue-base.estimatedDue,800);assert.equal(c.channels.find(q=>q.channel==='onsite').gross-base.channels.find(q=>q.channel==='onsite').gross,100000);
 assert.equal((await api('/support-cases')).cases.find(q=>q.id===cas).reason,'已交由管理端處理');
 await login('admin');await api('/support-cases/'+cas+'/propose',{reason:'已核對交易，建議另申請退款'});await assert.rejects(api('/support-cases/'+cas+'/close',{reason:'管理自審'}),/獨立覆核/);
 await login('reviewer');await api('/support-cases/'+cas+'/close',{reason:'獨立覆核結案'});
 await login('member');assert.equal((await api('/support-cases')).cases.find(q=>q.id===cas).status,'closed');
 let mc=(await api('/payroll?period='+month)).calendar;assert.equal(mc.rows.length,0);assert.equal(mc.fixed,0);assert.ok(mc.days.every(q=>q.fixed===0));
 await api('/refunds',{payment_id:t1.payment_id,reason:'示範退款'});await login('reviewer');let refund=(await api('/refunds')).find(q=>q.payment_id===t1.payment_id);await api('/refunds/'+refund.id+'/approve',{});
 await login('worker',1);c=(await api('/payroll?period='+month)).calendar;assert.equal(c.totals.custody,base.totals.custody);assert.equal(c.totals.direct-base.totals.direct,50000);assert.ok(c.events.some(q=>q.parent===t1.gateway_tx_id&&q.kind==='退款'&&q.gross===-100000));
 assert.equal(c.days.reduce((v,q)=>v+q.gross,0),c.months.reduce((v,q)=>v+q.gross,0));
 console.log('V3.4 365 days, onsite/remote split, direct exclusion, three-party dispute scope, independent review and reverse refund HTTP + SQLite PASS');
 // A refund from a previous period becomes a human-reviewed adjustment, never a fixed-pay deduction.
 await login('member');let past=(await api('/tips',{branch_id:1,staff_id:1,amount_minor:100000,receipt_mode:'company_collected',support_channel:'remote',acknowledged:true})).transaction;
 let st=JSON.parse(sqlite.prepare('SELECT payload FROM venue_state').get().payload),[yr,mo]=month.split('-').map(Number),prior=new Date(Date.UTC(yr,mo-2,15)).toISOString();
 st.branches[1].tips.find(t=>t.payment_id===past.payment_id).created_at=prior;st.branches[1].payments.find(t=>t.payment_id===past.payment_id).created_at=prior;
 sqlite.prepare('UPDATE venue_state SET payload=? WHERE id=1').run(JSON.stringify(st));
 await login('worker',1);let beforeRefund=(await api('/payroll?period='+month)).calendar;
 await login('member');await api('/refunds',{payment_id:past.payment_id,reason:'跨期退款示範'});await login('reviewer');let pr=(await api('/refunds')).find(q=>q.payment_id===past.payment_id);await api('/refunds/'+pr.id+'/approve',{});
 await login('worker',1);let afterRefund=(await api('/payroll?period='+month)).calendar;assert.equal(afterRefund.estimatedDue,beforeRefund.estimatedDue);assert.equal(afterRefund.custodyAdjustment-beforeRefund.custodyAdjustment,-80000);
 await login('admin');let payBatch=(await api('/payroll',{period:month})).id;await api('/payroll/'+payBatch+'/submit',{reason:'確認快照'});
 await login('member');const rawBody=JSON.stringify({branch_id:1,staff_id:1,amount_minor:10000,receipt_mode:'company_collected',support_channel:'onsite',acknowledged:true}),h={'Authorization':'Bearer '+token,'Content-Type':'application/json','Idempotency-Key':'test-v34-retry'};
 const requestTip=body=>fetch(origin+'/api/v1/tips',{method:'POST',headers:h,body});
 let first=await requestTip(rawBody);assert.equal(first.status,200);let ftx=await first.json();let retry=await requestTip(rawBody);assert.equal(retry.status,200);assert.equal((await retry.json()).transaction.gateway_tx_id,ftx.transaction.gateway_tx_id);assert.ok(!(await requestTip(rawBody.replace('10000','20000'))).ok);
 await login('reviewer');await assert.rejects(api('/payroll/'+payBatch+'/approve',{reason:'快照已變動'}),/快照已異動/);await api('/payroll/'+payBatch+'/reject',{reason:'退回重建試算'});
 console.log('V3.4 cross-period refund isolation, request-key retry, changed snapshot guard PASS');
 // V3.4.1 complete interaction cycle: preference, clarification, renewed consent, completion, independent feedback, improvement and transaction linkage.
 await login('member');await api('/services',{service_id:2,staff_id:1,preferences:{goal:'清楚引導與說明',pace:'較慢並清楚說明'}});let io=(await api('/services')).orders.find(q=>q.service_id===2),iid=io.id;
 await assert.rejects(api('/services/'+iid+'/feedback',{scores:[5,5,5],issue:'none'}),/結束後/);
 await login('member2');await assert.rejects(api('/services/'+iid+'/revise',{preferences:{goal:'一般服務',pace:'一般節奏'}}),/非本人/);
 await login('reviewer');await assert.rejects(api('/services/'+iid+'/cancel',{reason:'越權取消'}),/無權/);
 await login('worker',1);await assert.rejects(api('/services/'+iid+'/accept',{branch_id:2}),/非本館/);
 await api('/services/'+iid+'/clarify',{reason:'服務節奏需確認'});await assert.rejects(api('/services/'+iid+'/accept',{}),/釐清/);
 await login('member');assert.equal((await api('/services')).orders.find(q=>q.id===iid).interaction.clarification.reason,'服務節奏需確認');
 await api('/services/'+iid+'/revise',{preferences:{goal:'活動參與與技巧',pace:'一般節奏'}});
 await login('worker',1);await api('/services/'+iid+'/accept',{});await login('member');await api('/services/'+iid+'/revise',{preferences:{goal:'節奏協調',pace:'保留自主空間'}});
 await login('admin');await assert.rejects(api('/services/'+iid+'/approve',{reason:'測試'}),/未經員工同意/);
 await login('worker',1);await api('/services/'+iid+'/accept',{});await login('admin');await api('/services/'+iid+'/approve',{reason:'同意新版需求'});await login('worker',1);await api('/services/'+iid+'/start',{});await api('/services/'+iid+'/sos',{});await login('admin');await assert.rejects(api('/services/'+iid+'/resolve',{reason:'未得安全回報'}),/安全回報/);await login('worker',1);await api('/services/'+iid+'/safety_acknowledge',{});await login('admin');await api('/services/'+iid+'/resolve',{reason:'員工已確認安全'});await login('worker',1);await api('/services/'+iid+'/complete',{});
 await login('member');await assert.rejects(api('/services/'+iid+'/feedback',{scores:[6,5,5],issue:'none'}),/1至5/);
 await api('/services/'+iid+'/feedback',{scores:[2,4,5],issue:'expectation',note:'會員私有示範說明'});await assert.rejects(api('/services/'+iid+'/feedback',{scores:[5,5,5],issue:'none'}),/已提交/);
 let itr=(await api('/tips',{staff_id:1,service_ref:iid,amount_minor:100000,receipt_mode:'company_collected',support_channel:'onsite',acknowledged:true})).transaction;
 await login('worker',1);let iq=(await api('/services')).orders.find(q=>q.id===iid).interaction;assert.ok(iq.submitted.member&&!iq.feedback.member);assert.equal(iq.transactions[0].tx,itr.gateway_tx_id);assert.equal(iq.preferenceVersion,3);assert.ok(iq.timeline.some(e=>e.stage==='clarification_requested'));assert.equal(iq.timeline.filter(e=>e.stage==='accepted').length,2);
 await login('admin');await api('/services/'+iid+'/improve',{action:'澄清服務範圍',note:'確認需求範圍與節奏'});await assert.rejects(api('/services/'+iid+'/review_improvement',{note:'自我覆核'}),/無權/);
 await login('reviewer');await api('/services/'+iid+'/return_improvement',{note:'補充如何確認服務範圍'});await login('admin');await api('/services/'+iid+'/improve',{action:'教育訓練與溝通',note:'採用標準需求確認清單'});await login('reviewer');await api('/services/'+iid+'/review_improvement',{note:'已核對改善事項'});
 await login('worker',1);await api('/services/'+iid+'/feedback',{scores:[3,5,5],issue:'communication',note:'員工私有示範說明'});
 await login('member');iq=(await api('/services')).orders.find(q=>q.id===iid).interaction;assert.ok(iq.submitted.staff&&!iq.feedback.staff);assert.equal(iq.improvement.status,'open');assert.equal(iq.improvement.proposal,undefined);
 await login('admin');let inter=await api('/services');iq=inter.orders.find(q=>q.id===iid).interaction;assert.ok(iq.feedback.member.note&&iq.feedback.staff.note&&iq.improvement.history.length>=2);assert.equal(inter.summaries.onsite.issues.find(q=>q.code==='expectation').count,1);assert.equal(inter.summaries.onsite.dualFeedback,1);assert.equal(inter.summaries.onsite.quality.member.count,1);assert.equal(inter.summaries.onsite.quality.member.averages[0],2);assert.equal(inter.summaries.onsite.completed,1);assert.ok(inter.summaries.onsite.responseMeasured>=1);
 await api('/services/'+iid+'/improve',{action:'教育訓練與溝通',note:'雙方補充確認服務清單'});await login('reviewer');await api('/services/'+iid+'/review_improvement',{note:'獨立覆核雙方回饋'});
 let si=JSON.parse(sqlite.prepare('SELECT payload FROM venue_state').get().payload).next.services.find(q=>q.id===iid);assert.equal(si.improvement.status,'closed');assert.ok(si.feedback.member&&si.feedback.staff);
 await login('member2');assert.ok(!(await api('/services')).orders.some(q=>q.id===iid));await login('admin');assert.ok(!(await api('/services?branch_id=2')).orders.some(q=>q.id===iid));
 console.log('V3.4.1 HTTP + SQLite: preference revision, renewed consent, independent dual feedback, privacy, improvement return/reopen, metrics and linked transaction PASS');
 // V3.4.2: booking consent, cross-context reconciliation and refund.
 await login('member');let br=(await api('/rooms')).filter(q=>q.status==='available');assert.ok(br.length>=2);let start=new Date(Date.now()+7200000).toISOString(),end=new Date(Date.now()+10800000).toISOString();
 let booking={branch_id:1,room_id:br[0].room_id,staff_ids:[1,2],start_at:start,end_at:end,method:'sandbox_card'};
 await api('/bookings',booking);let bk=(await api('/bookings')).find(q=>q.room_id===br[0].room_id&&q.start_at===start).booking_id;
 await assert.rejects(api('/bookings',{...booking,room_id:br[1].room_id,staff_ids:[1]}),/重疊預約/);
 let bt={branch_id:1,staff_id:1,booking_ref:bk,amount_minor:30000,receipt_mode:'company_collected',support_channel:'onsite',acknowledged:true};
 await assert.rejects(api('/tips',bt),/已完成/);await login('worker',1);await assert.rejects(api('/bookings/'+bk+'/respond',{branch_id:2,decision:'accept'}),/館別/);await api('/bookings/'+bk+'/respond',{decision:'accept'});await login('member');await api('/bookings/'+bk+'/move',{start_at:new Date(Date.now()+14400000).toISOString(),end_at:new Date(Date.now()+18000000).toISOString()});assert.ok((await api('/bookings')).filter(q=>q.booking_id===bk).every(q=>q.assignment_status==='requested'));await login('worker',1);await api('/bookings/'+bk+'/respond',{decision:'accept'});
 await login('admin');await assert.rejects(api('/bookings/'+bk+'/service',{action:'start'}),/狀態/);await login('worker',2);await api('/bookings/'+bk+'/respond',{decision:'accept'});await login('admin');await api('/bookings/'+bk+'/service',{action:'start'});await api('/bookings/'+bk+'/service',{action:'finish'});
 await login('member2');await assert.rejects(api('/tips',bt),/本人/);await login('member');await assert.rejects(api('/tips',{...bt,staff_id:3}),/本人/);await assert.rejects(api('/tips',{...bt,service_ref:iid}),/同時關聯/);
 let btx=(await api('/tips',bt)).transaction;let booked=(await api('/bookings')).filter(q=>q.booking_id===bk);assert.equal(booked.length,2);assert.equal(booked.find(q=>q.staff_id===1).linked_support[0].tx,btx.gateway_tx_id);assert.equal(booked.find(q=>q.staff_id===2).linked_support.length,0);
 let standalone=(await api('/tips',{...bt,booking_ref:null})).transaction;assert.equal((await api('/tips')).find(t=>t.gateway_tx_id===standalone.gateway_tx_id).context_kind,'standalone');
 await login('worker',1);assert.equal((await api('/bookings')).find(q=>q.booking_id===bk).linked_support[0].net,30000);assert.equal((await api('/interaction-ledger')).groups.find(g=>g.kind==='booking').net,30000);
 await login('worker',2);assert.equal((await api('/interaction-ledger')).groups.find(g=>g.kind==='booking').count,0);
 await login('member');await api('/refunds',{payment_id:btx.payment_id,reason:'預約支持退款測試'});await login('reviewer');let bookRefund=(await api('/refunds')).find(q=>q.payment_id===btx.payment_id);await api('/refunds/'+bookRefund.id+'/approve',{});
 let context=await api('/interaction-ledger');let group=context.groups.find(g=>g.kind==='booking');assert.equal(group.count,1);assert.equal(group.refunded,1);assert.equal(group.gross,30000);assert.equal(group.net,0);assert.equal(context.groups.reduce((n,g)=>n+g.count,0),context.total);
 await login('member2');assert.equal((await api('/interaction-ledger')).groups.find(g=>g.kind==='booking').count,0);await login('admin');assert.equal((await api('/interaction-ledger?branch_id=2')).groups.find(g=>g.kind==='booking').count,0);
 // Create a live session, then confirm its remote support is accurately attributed.
 await login('host1');let liveData=await api('/live/sessions'),studio=liveData.studios.find(s=>s.branch_id===1);await api('/live/sessions',{title:'情境勾稽測試',room_id:studio.room_id});let ls=(await api('/live/sessions')).sessions.find(s=>s.title==='情境勾稽測試');
 await login('admin');await api('/live/sessions/'+ls.id+'/approve',{});await login('host1');await api('/live/sessions/'+ls.id+'/start',{});await login('member');let lt={branch_id:1,staff_id:ls.host_id,session_id:ls.id,amount_minor:10000,acknowledged:true,receipt_mode:'company_collected',support_channel:'onsite'};await assert.rejects(api('/tips',lt),/館外網站/);let ltx=(await api('/tips',{...lt,support_channel:'remote'})).transaction;assert.equal((await api('/tips')).find(t=>t.gateway_tx_id===ltx.gateway_tx_id).context_kind,'live');assert.ok((await api('/interaction-ledger')).groups.find(g=>g.kind==='live').net>=10000);
 console.log('V3.4.2 HTTP + SQLite: booking overlap, renewed consent, per-assignee attribution, privacy, refunds, source reconciliation, live remote support PASS');
 // V3.5.0: same quality and improvement engine for the actual booking assignment + opt-in live interaction.
 await login('member');let bq=(await api('/context-interactions?kind=booking')).rows.filter(q=>q.source_id===bk);assert.equal(bq.length,2);let q1=bq.find(q=>q.staff_id===1),q2=bq.find(q=>q.staff_id===2);assert.equal(q1.interaction.transactions[0].tx,btx.gateway_tx_id);assert.equal(q1.interaction.transactions[0].net,0);assert.equal(q2.interaction.transactions.length,0);
 await api('/context-interactions/'+q1.id+'/feedback',{scores:[2,4,5],issue:'wait',note:'預約會員私密回饋'});await assert.rejects(api('/context-interactions/'+q1.id+'/feedback',{scores:[5,5,5],issue:'none'}),/已提交/);
 await login('worker',2);assert.ok(!(await api('/context-interactions?kind=booking')).rows.some(q=>q.id===q1.id));await assert.rejects(api('/context-interactions/'+q1.id+'/feedback',{scores:[5,5,5],issue:'none'}),/無權/);
 await login('worker',1);let bc=(await api('/context-interactions?kind=booking')).rows.find(q=>q.id===q1.id);assert.equal(bc.interaction.submitted.member,true);assert.equal(bc.interaction.feedback.member,undefined);
 await login('admin');await api('/context-interactions/'+q1.id+'/improve',{action:'改善等待與排程',note:'重新確認預約排程'});await assert.rejects(api('/context-interactions/'+q1.id+'/review_improvement',{note:'自我覆核'}),/無權/);
 await login('reviewer');await api('/context-interactions/'+q1.id+'/review_improvement',{note:'獨立核對調整'});await login('worker',1);await api('/context-interactions/'+q1.id+'/feedback',{scores:[3,4,4],issue:'communication',note:'預約員工私密回饋'});
 await login('member');bc=(await api('/context-interactions?kind=booking')).rows.find(q=>q.id===q1.id);assert.equal(bc.interaction.feedback.staff,undefined);assert.equal(bc.interaction.improvement.status,'open');
 await login('admin');let bsum=(await api('/context-interactions?kind=booking')).summary;assert.equal(bsum.dual,1);assert.equal(bsum.quality.member.count,1);assert.equal(bsum.quality.member.averages[0],2);assert.ok(bsum.issues.find(q=>q.label==='等待時間過長').count===1);assert.equal((await api('/context-interactions?kind=booking&branch_id=2')).rows.length,0);
 await login('member2');await assert.rejects(api('/context-interactions',{kind:'booking',source_id:bk,staff_id:1}),/本人/);assert.equal((await api('/context-interactions?kind=booking')).rows.length,0);
 // The livestream request is independent from support payment. A host must explicitly accept; no rating before close.
 await api('/context-interactions',{kind:'live',source_id:ls.id,ack:true});let lq=(await api('/context-interactions?kind=live')).rows[0];assert.equal(lq.interaction.transactions.length,0);
 await assert.rejects(api('/context-interactions',{kind:'live',source_id:ls.id,ack:true}),/已申請/);await assert.rejects(api('/context-interactions/'+lq.id+'/feedback',{scores:[5,5,5],issue:'none'}),/結束後/);
 await login('host2');await assert.rejects(api('/context-interactions/'+lq.id+'/accept',{}),/無權/);
 await login('host1');let lh=(await api('/context-interactions?kind=live')).rows.find(q=>q.id===lq.id);assert.equal(lh.member_id,undefined);assert.ok(lh.member_name.startsWith('會員互動 #'));await api('/context-interactions/'+lq.id+'/accept',{});
 await login('member3');await api('/context-interactions',{kind:'live',source_id:ls.id,ack:true});let withdrawn=(await api('/context-interactions?kind=live')).rows[0];await api('/context-interactions/'+withdrawn.id+'/withdraw',{});
 await login('member4');await api('/context-interactions',{kind:'live',source_id:ls.id,ack:true});let pending=(await api('/context-interactions?kind=live')).rows[0];
 await login('host1');await api('/live/sessions/'+ls.id+'/end',{});let lc=(await api('/context-interactions?kind=live')).rows;assert.equal(lc.find(q=>q.id===lq.id).status,'completed');assert.equal(lc.find(q=>q.id===pending.id).status,'cancelled');assert.equal(lc.find(q=>q.id===withdrawn.id).status,'cancelled');
 await login('member5');await assert.rejects(api('/context-interactions',{kind:'live',source_id:ls.id,ack:true}),/開播中/);
 await login('member2');await api('/context-interactions/'+lq.id+'/feedback',{scores:[5,4,5],issue:'none'});await login('host1');await api('/context-interactions/'+lq.id+'/feedback',{scores:[5,5,5],issue:'none'});
 await login('member4');await api('/context-interactions/'+pending.id+'/feedback',{scores:[1,1,1],issue:'communication'});let cancelled=(await api('/context-interactions?kind=live')).rows[0];assert.equal(cancelled.interaction.feedback.member.scores,null);
 await login('admin');let lsum=(await api('/context-interactions?kind=live')).summary;assert.equal(lsum.completed,1);assert.equal(lsum.dual,1);assert.equal(lsum.quality.member.count,1);assert.equal(lsum.closed,3);
 let cstored=JSON.parse(sqlite.prepare('SELECT payload FROM venue_state').get().payload).next.contextInteractions;assert.ok(cstored.some(q=>q.id===lq.id&&q.feedback.staff));assert.ok(sqlite.prepare("SELECT COUNT(*) n FROM venue_state_events WHERE event_type='context_interaction'").get().n>=12);
 console.log('V3.5.0 booking and live interaction: per-assignee scope, optional no-payment opt-in, consent, withdrawal, private feedback, independent review, reopened improvement and measured samples PASS');
 // V3.5.1 engagement: deduplicate bookings, require completion timestamps, restrict preference and workload views.
 await login('member');let crm=await api('/engagement');assert.equal(crm.windowDays,90);assert.equal(crm.summary.categories.find(q=>q.kind==='booking').count,1);assert.ok(crm.summary.categories.find(q=>q.kind==='onsite').count>=1);assert.ok(crm.summary.repeatMembers===1);assert.ok(crm.latest);let beforeCount=crm.summary.completed;
 await api('/tips',{staff_id:1,amount_minor:10000,acknowledged:true,receipt_mode:'company_collected',support_channel:'onsite'});assert.equal((await api('/engagement')).summary.completed,beforeCount);
 await assert.rejects(api('/member-preferences',{goal:'一般服務',pace:'一般節奏'}),/自願/);await assert.rejects(api('/member-preferences',{goal:'自由文字',pace:'一般節奏',ack:true}),/有效/);
 await api('/member-preferences',{goal:'清楚引導與說明',pace:'保留自主空間',ack:true});assert.equal((await api('/engagement')).preferences.goal,'清楚引導與說明');assert.equal((await api('/engagement?branch_id=2')).preferences,null);
 await login('member2');let cm2=await api('/engagement');assert.equal(cm2.preferences,null);assert.equal(cm2.summary.categories.find(q=>q.kind==='live').count,1);assert.equal(cm2.summary.categories.find(q=>q.kind==='booking').count,0);
 await login('admin');let mg=await api('/engagement');assert.equal(mg.preferenceCounts.optedIn,1);assert.equal(mg.preferences,undefined);assert.ok(mg.summary.activeMembers>=2);assert.ok(mg.summary.repeatMembers>=1);assert.equal(mg.roles.reduce((n,q)=>n+q.headcount,0),mg.load.headcount);await assert.rejects(api('/member-preferences',{clear:true}),/無權/);
 await login('worker',1);let wl=await api('/engagement');assert.equal(wl.summary,undefined);assert.equal(wl.roles,undefined);assert.equal(wl.load.headcount,1);assert.equal(wl.preferences,undefined);assert.equal((await api('/engagement?branch_id=2')).load.headcount,0);
 await login('member');await api('/member-preferences',{clear:true});assert.equal((await api('/engagement')).preferences,null);await login('admin');assert.equal((await api('/engagement')).preferenceCounts.optedIn,0);
 await login('member');let av=(await api('/rooms')).find(q=>q.status==='available');let ns=new Date(Date.now()+14400000).toISOString(),ne=new Date(Date.now()+18000000).toISOString();await api('/bookings',{room_id:av.room_id,staff_ids:[1],start_at:ns,end_at:ne});let nb=(await api('/bookings')).find(q=>q.start_at===ns&&q.staff_id===1).booking_id;
 await login('worker',1);assert.ok((await api('/engagement')).load.bookingPending>=1);await api('/bookings/'+nb+'/respond',{decision:'accept'});assert.ok((await api('/engagement')).load.booking7>=1);await login('worker',2);assert.equal((await api('/engagement')).load.booking7,0);
 // Controlled legacy fixture: a missing timestamp must never be replaced by today's date.
 let fixture=JSON.parse(sqlite.prepare('SELECT payload FROM venue_state').get().payload);let original=fixture.branches[1].bookings.find(q=>q.booking_id===bk);fixture.branches[1].bookings.push({...original,booking_id:987654,completed_at:null,staff_id:null});fixture.branches[1].bookings.push({...original,booking_id:987655,completed_at:new Date(Date.now()-100*86400000).toISOString(),staff_id:null});
 sqlite.prepare('UPDATE venue_state SET payload=? WHERE id=1').run(JSON.stringify(fixture));await login('member');let legacyCrm=await api('/engagement');assert.equal(legacyCrm.summary.completed,beforeCount);assert.ok(legacyCrm.summary.unknownDates>=1);
 console.log('V3.5.1 engagement: 90-day completion evidence, distinct booking, standalone tip exclusion, legacy date handling, member opt-in/revoke, privacy and per-worker load PASS');
 // V3.5.2 quota reconciliation & training evidence, no automatic HR consequences.
 await login('member');let bu=(await api('/benefits')).usage;assert.equal(bu.scope,'all_venues');let bSeason=bu.rows.find(q=>q.key===active);assert.equal(bSeason.completed,1);assert.equal(bSeason.remaining,0);assert.equal(bSeason.quota,1);assert.equal((await api('/benefits?branch_id=2')).usage.rows.find(q=>q.key===active).completed,1);
 await login('member4');let out=(await api('/benefits')).usage.rows.find(q=>q.key==='outings');assert.equal(out.completed,1);assert.equal(out.remaining,0);
 await login('member5');out=(await api('/benefits')).usage.rows.find(q=>q.key==='outings');assert.ok(out.released>=1);assert.equal(out.held,0);assert.equal(out.remaining,out.quota-out.completed);
 await login('admin');let ub=(await api('/benefits')).usage;assert.equal(ub.scope,'selected_venue');assert.equal(ub.rows.find(q=>q.key===active).completed,1);assert.equal(ub.rows.find(q=>q.key===active).quota,undefined);assert.equal((await api('/benefits?branch_id=2')).usage.rows.find(q=>q.key===active).completed,0);
 let trainData=await api('/enterprise'),report=trainData.trainingEvidence.find(q=>q.type==='report'&&q.staff===ts.id),caseRef=trainData.trainingEvidence.find(q=>q.type==='context'&&q.id===q1.id);assert.ok(report&&caseRef);assert.equal(caseRef.staff,1);assert.equal(caseRef.note,undefined);
 let tp={staff:ts.id,topic:'職務技能與品質檢核',source:'report:'+report.id,reason:'對照工作日報進行練習'};
 await assert.rejects(api('/enterprise/training',{...tp,staff:ts.id===1?2:1}),/同館員工/);await assert.rejects(api('/enterprise/training',{...tp,branch_id:2}),/員工/);
 await api('/enterprise/training',tp);let train=(await api('/enterprise')).training[0];assert.equal(train.source.id,report.id);assert.equal(train.status,'待員工確認');await assert.rejects(api('/enterprise/training',tp),/未結案/);
 await login('member');assert.equal((await api('/enterprise')).training.length,0);assert.equal((await api('/enterprise')).trainingEvidence.length,0);
 await login('worker',ts.id===1?2:1);await assert.rejects(api('/enterprise/training/'+train.id+'/accept',{reason:'非本人'}),/本人/);
 await login('worker',ts.id);assert.equal((await api('/enterprise')).training[0].id,train.id);await api('/enterprise/training/'+train.id+'/accept',{reason:'同意練習'});await api('/enterprise/training/'+train.id+'/submit',{reason:'完成示範練習'});
 await login('admin');await assert.rejects(api('/enterprise/training/'+train.id+'/verify',{reason:'自我覆核'}),/獨立/);
 await login('reviewer');await api('/enterprise/training/'+train.id+'/return',{reason:'請補交接練習'});await login('worker',ts.id);await api('/enterprise/training/'+train.id+'/submit',{reason:'補充交接練習'});await login('reviewer');await api('/enterprise/training/'+train.id+'/verify',{reason:'已核對學習成果'});let doneTrain=(await api('/enterprise')).training.find(q=>q.id===train.id);assert.equal(doneTrain.status,'已完成');assert.equal(doneTrain.history.length,6);
 await login('admin');await api('/enterprise/training',{staff:1,topic:'服務溝通與需求確認',source:'context:'+q1.id,reason:'提供服務溝通練習'});let ct=(await api('/enterprise')).training[0];await login('worker',1);await api('/enterprise/training/'+ct.id+'/decline',{reason:'本期暫不參加'});assert.equal((await api('/enterprise')).training.find(q=>q.id===ct.id).status,'已婉拒');
 let persistedTraining=JSON.parse(sqlite.prepare('SELECT payload FROM venue_state').get().payload).enterprise.training;assert.ok(persistedTraining.some(q=>q.id===train.id&&q.status==='已完成'));console.log('V3.5.2 benefits global quota/branch scope, released quota, source validation, employee consent, independent review and persisted training PASS');
 { // V3.6: actual operational twin vs scenario and stale transfer consent.
 await login('admin');let raw=()=>JSON.parse(sqlite.prepare('SELECT payload FROM venue_state').get().payload),snapBefore=sqlite.prepare('SELECT version FROM venue_state').get().version,snapshot=(await api('/planning')).operational;
 assert.equal(snapshot.rows.length,3);assert.equal(snapshot.rows.reduce((n,q)=>n+q.headcount,0),300);assert.equal(snapshot.rows.reduce((n,q)=>n+q.assets,0),240);
 assert.equal(sqlite.prepare('SELECT version FROM venue_state').get().version,snapBefore);
 for(let q of snapshot.rows){let en=await api('/engagement?branch_id='+q.b),r=raw().branches[q.b];assert.equal(q.completed90,en.summary.completed);assert.equal(q.bookings,new Set(r.bookings.filter(v=>!['cancelled','completed'].includes(v.status)).map(v=>v.booking_id)).size);assert.equal(q.money.gross,q.money.employee+q.money.company);assert.equal(q.money.employee,q.money.direct+q.money.custody);assert.equal(q.assetsBlocked,r.assets.filter(v=>['fault','repairing','inspection'].includes(v.status)).length);}
 assert.ok(snapshot.rows[0].money.refunds>0);await login('member');await assert.rejects(api('/planning'),/無權/);await login('reviewer');assert.equal((await api('/planning')).operational.rows.length,3);
 await login('admin');let r1=raw().branches[1],n1=raw().next,allSupport=Object.values(raw().branches).flatMap(q=>q.support);
 let unused=r1.staff.find(s=>s.staff_id>15&&!r1.bookings.some(q=>q.staff_id===s.staff_id&&!['completed','cancelled'].includes(q.status))&&!r1.maintenance.some(q=>q.assignee_id===s.staff_id&&q.status!=='closed')&&!n1.services.some(q=>q.staff_id===s.staff_id&&!['completed','cancelled','declined'].includes(q.status))&&!allSupport.some(q=>q.staff_id===s.staff_id&&['requested','accepted','active'].includes(q.status)));assert.ok(unused);
 let transfer={staff_id:unused.staff_id,to_branch:2,branch_id:1,reason:'跨館支援驗收'};
 await api('/support',transfer);let req=(await api('/support')).find(q=>q.staff_id===unused.staff_id&&q.status==='requested');assert.ok(req);
 await login('worker',unused.staff_id);await api('/support/'+req.id,{action:'accept'});
 await login('member');let room1=(await api('/rooms')).find(q=>q.status==='available'),start=new Date(Date.now()+8*3600000).toISOString(),end=new Date(Date.now()+9*3600000).toISOString();await api('/bookings',{room_id:room1.room_id,staff_ids:[unused.staff_id],start_at:start,end_at:end});let booking=(await api('/bookings')).find(q=>q.staff_id===unused.staff_id&&q.start_at===start).booking_id;
 await login('admin');await assert.rejects(api('/support/'+req.id,{action:'activate'}),/未結預約/);assert.equal((await api('/support')).find(q=>q.id===req.id).status,'accepted');assert.equal(raw().branches[1].staff.some(q=>q.staff_id===unused.staff_id),true);
 await login('member');await api('/bookings/'+booking+'/cancel',{});await login('admin');await api('/support/'+req.id,{action:'activate'});assert.ok(raw().branches[2].staff.some(q=>q.staff_id===unused.staff_id));assert.equal((await api('/planning')).operational.rows[0].headcount,snapshot.rows[0].headcount-1);
 await api('/support/'+req.id,{action:'return',branch_id:2});assert.ok(raw().branches[1].staff.some(q=>q.staff_id===unused.staff_id));assert.equal((await api('/planning')).operational.rows[0].headcount,snapshot.rows[0].headcount);console.log('V3.6.0 three-venue read-only twin, distinct bookings, signed ledger, role scope, stale transfer consent, activate/return and new roster PASS');
 }
 { // V3.7 source cohort, role separation, training observation read-only
 await login('member');let m=(await api('/engagement')).lifecycle,book=m.history.find(q=>q.kind==='booking'&&q.ref===bk);assert.ok(book);assert.equal(m.history.filter(q=>q.kind==='booking'&&q.ref===bk).length,1);assert.equal(book.feedbackUnits,2);assert.equal(book.member_id,undefined);assert.equal(book.memberFeedback,1);
 assert.ok(m.summary.every(q=>q.requests===q.completed+q.ended+q.pending));assert.ok(m.unknownDates>=1);
 const before=JSON.stringify(m.summary);await api('/tips',{staff_id:1,amount_minor:10000,acknowledged:true,receipt_mode:'employee_direct',support_channel:'remote'});assert.equal(JSON.stringify((await api('/engagement')).lifecycle.summary),before);
 await login('member2');assert.ok(!(await api('/engagement')).lifecycle.history.some(q=>q.kind==='booking'&&q.ref===bk));await login('worker',1);assert.equal((await api('/engagement')).lifecycle,undefined);
 await login('admin');let a=(await api('/engagement')).lifecycle;assert.equal(a.history,undefined);assert.ok(a.improvement);assert.ok(a.summary.every(q=>q.requests===q.completed+q.ended+q.pending));
 let version=sqlite.prepare('SELECT version FROM venue_state').get().version;let ent=(await api('/enterprise')).training.find(q=>q.id===train.id);assert.ok(ent.outcome);assert.equal(ent.outcome.mature,false);assert.ok(ent.outcome.rows.every(q=>q.before===null&&q.after===null&&q.delta===null));assert.equal(sqlite.prepare('SELECT version FROM venue_state').get().version,version);
 await login('worker',ts.id);assert.ok((await api('/enterprise')).training.find(q=>q.id===train.id).outcome);await login('worker',ts.id===1?2:1);assert.ok(!(await api('/enterprise')).training.some(q=>q.id===train.id));await login('member');assert.equal((await api('/enterprise')).training.length,0);
 console.log('V3.7.0 intake cohort, distinct booking, member privacy, no support inflation, training sample gate and read-only API PASS');
 }
 { // V3.8 reservation and published shift consistency
 await login('admin');let raw=JSON.parse(sqlite.prepare('SELECT payload FROM venue_state').get().payload),sid=raw.branches[1].staff.find(s=>s.staff_id>30&&!raw.branches[1].bookings.some(q=>q.staff_id===s.staff_id&&!['cancelled','completed'].includes(q.status))&&!raw.branches[1].shifts.some(q=>q.staff_id===s.staff_id)&&!raw.branches[1].support.some(q=>q.staff_id===s.staff_id&&['requested','accepted','active'].includes(q.status))).staff_id;
 let day=new Date(Date.now()+2*86400000).toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}),at=h=>day+'T'+h+':00:00+08:00',a=at('14'),z=at('15');
 await login('member');let rooms=(await api('/rooms')).filter(q=>q.status==='available'),room=rooms[0];assert.ok(room);
 let preview=(start,end,roomId=room.room_id)=>api('/booking-availability?'+new URLSearchParams({room_id:String(roomId),start_at:start,end_at:end}));
 let rev=sqlite.prepare('SELECT version FROM venue_state').get().version,p=await preview(a,z);assert.equal(p.roomAvailable,true);assert.equal(p.staff.find(q=>q.staff_id===sid).status,'unknown');assert.deepEqual(Object.keys(p.staff[0]).sort(),['staff_id','status']);assert.equal(sqlite.prepare('SELECT version FROM venue_state').get().version,rev);
 await assert.rejects(api('/shift-coverage'),/無權/);
 await api('/bookings',{room_id:room.room_id,staff_ids:[sid],start_at:a,end_at:z});let bid=(await api('/bookings')).find(q=>q.staff_id===sid&&q.start_at===a).booking_id;
 assert.equal((await preview(a,z)).roomAvailable,false);assert.equal((await preview(a,z)).staff.find(q=>q.staff_id===sid).status,'conflict');
 await login('admin');await assert.rejects(api('/shifts',{staff_id:sid,start_at:at('16'),end_at:at('17')}),/未結會員預約/);
 await api('/shifts',{staff_id:sid,start_at:at('13'),end_at:at('16')});let shift=(await api('/shifts')).find(q=>q.staff_id===sid);assert.ok(shift);let coverage=await api('/shift-coverage');assert.equal(coverage.rows.find(q=>q.booking_id===bid).status,'covered');assert.equal(coverage.rows.find(q=>q.booking_id===bid).member_id,undefined);
 await assert.rejects(api('/shifts/'+shift.shift_id+'/cancel',{}),/失去班表覆蓋/);
 await assert.rejects(api('/shifts/'+shift.shift_id+'/cancel',{branch_id:2}),/館別/);
 await login('worker',sid);assert.equal((await api('/shift-coverage')).rows.find(q=>q.booking_id===bid).status,'covered');await api('/bookings/'+bid+'/respond',{decision:'accept'});await login('worker',1);assert.ok(!(await api('/shift-coverage')).rows.some(q=>q.booking_id===bid));
 await login('member');await assert.rejects(api('/bookings/'+bid+'/move',{start_at:at('17'),end_at:at('18')}),/班表/);assert.equal((await preview(at('17'),at('18'))).staff.find(q=>q.staff_id===sid).status,'conflict');assert.equal((await preview(at('15'),at('16'))).staff.find(q=>q.staff_id===sid).status,'covered');
 await api('/bookings/'+bid+'/cancel',{});await login('admin');await assert.rejects(api('/support',{staff_id:sid,to_branch:2,reason:'示範調度'}),/未結班別/);await api('/shifts/'+shift.shift_id+'/cancel',{});assert.equal((await api('/shifts')).find(q=>q.shift_id===shift.shift_id).status,'cancelled');
 await login('member');assert.equal((await preview(a,z)).staff.find(q=>q.staff_id===sid).status,'unknown');console.log('V3.8.0 preview privacy/read-only, unknown vs covered, booking/shift overlap, cancel/rebook/transfer guards and staff scope PASS');
 }
 // query actual stored SQLite state, not browser objects
 let row=sqlite.prepare('SELECT version,payload FROM venue_state').get();let state=JSON.parse(row.payload);assert.equal(state.next.services.find(q=>q.id===id).status,'completed');assert.equal(state.next.services.find(q=>q.id===cid).status,'completed');assert.equal(state.next.services.find(q=>q.id===oid).status,'cancelled');assert.equal(state.next.access[0].status,'closed');assert.equal(sqlite.prepare("SELECT COUNT(*) n FROM venue_state_events WHERE target_id=? AND event_type='access'").get(pid).n,5);assert.ok(sqlite.prepare("SELECT COUNT(*) n FROM venue_state_events WHERE target_id=? AND event_type='service_orders'").get(id).n>=5);
 assert.equal(sqlite.prepare("SELECT COUNT(*) n FROM venue_branch_records WHERE collection='assets'").get().n,240);
 console.log('Actual HTTP + SQLite persisted three-party workflow, 3 alerts, biometric lock/unlock, three reports, service-linked tips, 240 assets + state audit passed',row.version);
}finally{server.close();sqlite.close()}
