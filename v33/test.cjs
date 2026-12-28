// Rendering smoke test against an actual HTTP server using a minimal DOM substitute.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert');
let elements={}
const document={getElementById:id=>elements[id]??={innerHTML:'',value:'',textContent:''},addEventListener(){},querySelectorAll(){return []}}
const ctx=vm.createContext({document,crypto:require('node:crypto').webcrypto,console,setInterval(){},URL,Response,localStorage:{getItem:k=>data[k],setItem:(k,v)=>data[k]=v},addEventListener(){}});let data={};ctx.window=ctx;
const run=src=>vm.runInContext(src,ctx)
run(fs.readFileSync('dist/static/seed.js','utf8')); let legacy=JSON.parse(run('JSON.stringify(VENUE_SEED)')); legacy.revision=8; legacy.seq=1200; legacy.keys={};legacy.votes={};legacy.branches[1].support.push({id:1200,staff_id:8,staff:'北館員工 008',from_branch:1,to_branch:2,status:'requested'});data['venueos-v32-demo-1']=JSON.stringify(legacy);run(fs.readFileSync('dist/static/roster.js','utf8'));run(fs.readFileSync('dist/static/operations.js','utf8'));run(fs.readFileSync('dist/static/next.js','utf8'));run(fs.readFileSync('dist/static/facilities.js','utf8'));run(fs.readFileSync('dist/static/twinflow.js','utf8'));run(fs.readFileSync('dist/static/enterprise.js','utf8'));run(fs.readFileSync('dist/static/enterprise-ui.js','utf8'));run(fs.readFileSync('dist/static/demo.js','utf8'));run(fs.readFileSync('dist/static/extra.js','utf8'))
run(fs.readFileSync('dist/static/control.js','utf8'));run(fs.readFileSync('dist/static/experience.js','utf8'));run(fs.readFileSync('dist/static/floor-ui.js','utf8'));run(fs.readFileSync('dist/static/design-audit.js','utf8'));run(fs.readFileSync('dist/static/app.js','utf8').replace(/login\('member'\)\s*$/,''))
;(async()=>{
 let n=0
 for(let role of ['member','member2','member3','member4','member5','member6','admin','reviewer','staff','repair','host1','host2','host3','escort','worker']){
  await run("login('"+role+"',17)")
  assert.equal(run('account'),role)
  for(let [page] of run('menus[me.role]')){
   await run("go('"+page+"')")
   assert.ok(elements.content.innerHTML.length>30,role+' '+page+' '+elements.status.innerHTML)
   assert.ok(!elements.status.innerHTML.includes('class="error"'),elements.status.innerHTML)
   for(let [,js] of elements.content.innerHTML.matchAll(/on(?:click|change|submit|input)="([^"]*)"/g)) new Function(js.replaceAll('&quot;',String.fromCharCode(34)).replaceAll('&#39;',String.fromCharCode(39)))
   n++
  }
 }
 console.log(n,'role-page renders passed'); await run("login('member')"); assert.ok(elements.accounts.innerHTML.includes('職務帳號（26 類）'));assert.equal((elements.accounts.innerHTML.match(/<option value="R[0-9]{2}"/g)||[]).length,26);assert.ok(!elements.nav.innerHTML.includes('三方孿生'));assert.ok(!elements.nav.innerHTML.includes('企業營運總覽')); for(let b of [1,2,3])for(let code of run('VenueEnterprise.roles.map(r=>r.code)')){await run('branch='+b);await run("loginRole('"+code+"')");assert.equal(run('branch'),b);assert.equal(run('me.role'),'staff');assert.equal(run('page'),'job'+code);assert.equal(run('roleAccountCode'),code);assert.equal((elements.nav.innerHTML.match(/go\('jobR/g)||[]).length,1);assert.ok(elements.content.innerHTML.includes('提交工作日報'));assert.ok(elements.content.innerHTML.length>30);assert.ok(!elements.status.innerHTML.includes('class="error"'));}await run("login('member')");assert.equal(run('roleAccountCode'),'');console.log('78 direct employee role account switches across three branches and correct workbench routing passed'); let migrated=JSON.parse(data['venueos-v32-demo-1']); assert.equal(migrated.seq,1200); assert.equal(migrated.branches[1].support[0].staff,'米栗 Mili'); assert.equal(migrated.branches[1].staff[0].display_name,'阿澤'); assert.equal(new Set(Object.values(run('VENUE_ROSTER')).map(s=>s.name)).size,300); assert.equal(migrated.branches[1].tips[0].gateway_tx_id,legacy.branches[1].tips[0].gateway_tx_id); await run("login('host1')");assert.ok(elements.content.innerHTML.includes('米栗 Mili')&&elements.content.innerHTML.includes('小鹿 LuLu'));console.log('300 unique names, legacy data preserved, host names visible'); await run("login('member')"); let r=await run("api('/tips',{method:'POST',body:JSON.stringify({branch_id:1,staff_id:1,amount_minor:200000,acknowledged:true,receipt_mode:'company_collected'})})"); assert.equal(r.transaction.amount,200000); await run("login('staff')"); let tips=await run("get('/tips')"); assert.ok(tips.find(t=>t.gateway_tx_id===r.transaction.gateway_tx_id&&t.employee_minor===160000)); await run("login('admin')"); assert.ok((await run("get('/tips')")).find(t=>t.gateway_tx_id===r.transaction.gateway_tx_id)); console.log('three role transaction sync passed');
 await run("login('admin')"); for(let actor of ['member','staff','admin','reviewer']){await run("login('"+actor+"')");await run("go('payroll')");for(let t of actor==='member'?['summary','ledger']:['summary','ledger','policy','runs']){await run("choosePayTab('"+t+"')");assert.ok(!elements.status.innerHTML.includes('class="error"'));assert.ok(elements.content.innerHTML.includes('365 日透明流水'));if(t==='ledger')assert.ok(elements.content.innerHTML.includes('最近 365 日流水'));}let entries=run('visibleNav().flatMap(([,r])=>r.map(x=>x[0]))');assert.equal(entries.length,new Set(entries).size);assert.ok(!entries.includes('ledger')&&!entries.includes('enterprise'));}await run("login('admin')");console.log('14 payroll tab renders and unique role-specific navigation PASS'); let runId=(await run("api('/payroll',{method:'POST',body:JSON.stringify({branch_id:1,period:'2026-12'})})")).id;
 assert.ok(runId); let post=(path,body={reason:'測試覆核'})=>run("api("+JSON.stringify(path)+",{method:'POST',body:"+JSON.stringify(JSON.stringify(body))+"})");
 await assert.rejects(post('/payroll/'+runId+'/publish'),/禁止跳躍/); await post('/payroll/'+runId+'/submit');
 await assert.rejects(post('/payroll/'+runId+'/approve'),/無權操作/);
 await run("login('reviewer')");await post('/payroll/'+runId+'/approve');await assert.rejects(post('/payroll/'+runId+'/approve'),/禁止跳躍/);
 await run("login('admin')");await post('/payroll/'+runId+'/publish');let w=await run("get('/workflow')");assert.equal(w.logs.filter(l=>l.type==='payroll'&&l.id===runId).length,4);
 await run("login('staff')");let p=await run("get('/payroll')");assert.equal(p.published.length,1);assert.equal(p.own.staff_id,1);assert.equal(p.published[0].name,'阿澤');
 await run("login('member')");p=await run("get('/payroll')");assert.ok(p.public&&!p.rows&&!p.published);console.log('payroll approval, duplicate and unauthorized transition guards, employee-only view and audit passed');
 await run("login('member')");await assert.rejects(post('/services',{branch_id:1,service_id:17,staff_id:13,public_place:true,venue:'公開美術館',day:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}),slot:'10:00',duration:120,safety_ack:true}),/級距/);
 await post('/benefits/participate',{ack:true});await assert.rejects(post('/benefits/participate',{ack:true}),/今日已/);
 await run("login('member4')");assert.equal((await run("get('/benefits')")).member.tier_name,'鑽石');
 await post('/services',{branch_id:1,service_id:17,staff_id:13,public_place:true,venue:'公開美術館',day:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}),slot:'10:00',duration:120,safety_ack:true});
 let order=(await run("get('/services')")).orders[0],sid=order.id;
 await run("login('admin')");await assert.rejects(post('/services/'+sid+'/approve'),/未經員工同意/);
 await run("login('worker',13)");await post('/services/'+sid+'/accept',{});
 for(let i=0;i<3;i++)await post('/identity/verify',{method:'face',success:false});
 assert.equal((await run("get('/identity')")).bio.status,'locked');
 await assert.rejects(post('/identity/verify',{method:'face',success:true}),/已鎖定/);
 await run("login('admin')");await post('/services/'+sid+'/approve',{reason:'公開展演安全審查'});
 await run("login('worker',13)");await assert.rejects(post('/services/'+sid+'/start',{}),/驗證/);
 await run("login('admin')");await post('/identity/unlock',{staff_id:13,reason:'示範人工覆核'});
 await run("login('worker',13)");await post('/identity/verify',{method:'device',success:true});await post('/identity/clock',{action:'in'});await post('/services/'+sid+'/start',{});
 await run("login('admin')");for(let i=0;i<5;i++)await post('/services/'+sid+'/tick',{});
 let q=(await run("get('/services')")).orders.find(v=>v.id===sid);assert.equal(q.alertLevel,3);assert.equal(q.alerts.length,3);
 await assert.rejects(post('/services/'+sid+'/resolve',{reason:'已處理'}),/安全回報/);
 await run("login('worker',13)");await post('/services/'+sid+'/arrive',{});await post('/services/'+sid+'/return',{});
 await assert.rejects(post('/services/'+sid+'/complete',{}),/警報/);
 await run("login('admin')");await post('/services/'+sid+'/resolve',{reason:'兩次安全回報，解除警報'});
 await run("login('worker',13)");await post('/services/'+sid+'/complete',{});await post('/identity/clock',{action:'out'});
 await run("login('member4')");q=(await run("get('/services')")).orders.find(v=>v.id===sid);assert.equal(q.status,'completed');assert.equal(q.reports.length,3);await run("go('outing')");assert.ok(elements.content.innerHTML.includes('填寫本次服務回饋'));assert.ok(elements.content.innerHTML.includes('尊重服務界線'));await post('/services/'+sid+'/feedback',{scores:[4,4,5],issue:'none'});await run("login('worker',13)");await run("go('outing')");assert.ok(elements.content.innerHTML.includes('安全合作'));assert.ok(elements.content.innerHTML.includes('會員 已回饋'));await post('/services/'+sid+'/feedback',{scores:[5,5,5],issue:'none'});await run("login('member4')");
 await post('/tips',{branch_id:1,staff_id:13,service_ref:sid,amount_minor:100000,acknowledged:true,receipt_mode:'company_collected'});
 assert.ok((await run("get('/tips')")).some(t=>t.service_ref===sid&&t.employee_minor===80000));
 await run("login('admin')");let plan=await run("get('/planning')");assert.equal(plan.rows.length,3);assert.ok(plan.suggestions.length);assert.ok(plan.rows.every(r=>r.employee+r.companyGross===r.gross&&r.income+r.reserve===r.companyGross));
 let flow=await run("get('/workflow')");assert.ok(flow.logs.some(l=>l.type==='service_orders'&&l.id===sid&&l.to_status==='completed'));console.log('six tiers, free points, offsite approval, 3 alerts, biometric lock and unlock, attendance, service-linked tip and planning passed');

 await run("login('member')");let room=(await run("get('/rooms')")).find(r=>r.status==='available');let begin=new Date(Date.now()+7200000).toISOString(),end=new Date(Date.now()+10800000).toISOString();await post('/bookings',{branch_id:1,room_id:room.room_id,staff_ids:[1],start_at:begin,end_at:end});let bk=(await run("get('/bookings')")).find(q=>q.start_at===begin).booking_id;
 await run("login('worker',1)");await post('/bookings/'+bk+'/respond',{decision:'accept'});await run("login('admin')");await post('/bookings/'+bk+'/service',{action:'start'});await post('/bookings/'+bk+'/service',{action:'finish'});await run("login('member')");await run("go('booking')");assert.ok(elements.content.innerHTML.includes('自願支持指定員工'));assert.ok(elements.content.innerHTML.includes('關聯支持'));await run('bookingTip('+bk+',1)');while(run('loading'))await new Promise(r=>setTimeout(r,5));assert.ok(elements.content.innerHTML.includes('已關聯 預約 #'+bk));assert.ok(elements.recipient.disabled);await run("go('history')");assert.ok(elements.content.innerHTML.includes('互動來源與交易勾稽'));assert.equal(run('bookingTipId'),null);console.log('V3.4.2 booking support navigation, context lock and ledger rendering PASS');

})().catch(e=>{console.error(e);process.exitCode=1})
