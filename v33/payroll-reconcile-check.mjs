// V4.1 functional regression: synthetic demo data only.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import worker from './dist/server/index.js';
const db=new DatabaseSync(':memory:');
db.exec(fs.readFileSync('drizzle/0000_venue_state.sql','utf8'));
const DB={prepare(sql){let params=[];return {bind(...args){params=args;return this},async first(){return db.prepare(sql).get(...params)||null},async run(){return {meta:{changes:db.prepare(sql).run(...params).changes}}}}}};
let token='';
async function api(path,data){const r=await worker.fetch(new Request('http://localhost/api/v1'+path,{headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(data===undefined?{}:{method:'POST',body:JSON.stringify(data)})}),{DB});const v=await r.json();if(!r.ok)throw Error(v.detail);return v}
async function login(account,staff_id){token=(await api('/auth/demo',{account,staff_id})).token}
const raw=()=>db.prepare('SELECT version,payload FROM venue_state').get();
try{
 const month=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}).slice(0,7);
 await login('worker',1);let a=await api('/payroll?period='+month);assert.equal(a.reconciliation.run,null);assert.equal(a.reconciliation.rows.length,1);assert.equal(a.reconciliation.counts.unpublished,1);
 await login('member');let p=await api('/payroll?period='+month);assert.equal(p.reconciliation,undefined);
 await login('admin');let q=(await api('/payroll',{period:month,branch_id:1})).id;
 await api('/payroll/'+q+'/submit',{reason:'synthetic snapshot',branch_id:1});await login('reviewer');await api('/payroll/'+q+'/approve',{reason:'synthetic independent approval',branch_id:1});await login('admin');await api('/payroll/'+q+'/publish',{reason:'synthetic publish',branch_id:1});
 const published=JSON.parse(raw().payload).payroll.find(r=>r.id===q);await login('worker',1);let same=await api('/payroll?period='+month+'&branch_id=3');assert.equal(same.reconciliation.scope,1);assert.equal(same.reconciliation.counts.matched,1);assert.equal(same.reconciliation.run.id,q);assert.equal(same.reconciliation.rows.length,1);
 await login('member');let t=(await api('/tips',{branch_id:1,staff_id:1,amount_minor:100000,receipt_mode:'company_collected',support_channel:'onsite',acknowledged:true})).transaction;
 let d=(await api('/tips',{branch_id:1,staff_id:1,amount_minor:50000,receipt_mode:'employee_direct',support_channel:'remote',acknowledged:true})).transaction;
 let before=raw();await assert.rejects(api('/refunds',{branch_id:2,payment_id:t.payment_id,reason:'wrong branch'}),/館別不符/);assert.equal(raw().version,before.version);
 await login('worker',1);let r=(await api('/payroll?period='+month)).reconciliation;assert.equal(r.counts.difference,1);assert.equal(r.rows[0].delta.custody,80000);assert.equal(r.rows[0].delta.due,80000);assert.equal(r.rows[0].delta.direct,50000);assert.equal(r.rows[0].delta.fixed,0);
 await login('worker',2);assert.equal((await api('/payroll')).reconciliation.rows[0].staff_id,2);
 await login('admin');let m=(await api('/payroll')).reconciliation;assert.equal(m.counts.difference,1);assert.ok(m.rows.length>1);assert.equal((await api('/payroll?branch_id=2')).reconciliation.run,null);
 await login('member');await api('/refunds',{branch_id:1,payment_id:t.payment_id,reason:'synthetic reversal'});await login('reviewer');let rr=(await api('/refunds')).find(r=>r.payment_id===t.payment_id);before=raw();await assert.rejects(api('/refunds/'+rr.id+'/approve',{branch_id:2}),/館別不符/);await assert.rejects(api('/refunds/'+rr.id+'/unknown',{branch_id:1}),/未知退款/);assert.equal(raw().version,before.version);await api('/refunds/'+rr.id+'/approve',{branch_id:1});
 await login('worker',1);r=(await api('/payroll')).reconciliation;assert.equal(r.rows[0].delta.custody,0);assert.equal(r.rows[0].delta.due,0);assert.equal(r.rows[0].delta.direct,50000);assert.deepEqual(JSON.parse(raw().payload).payroll.find(r=>r.id===q),published);
 await login('member');assert.equal((await api('/payroll')).reconciliation,undefined);
 await login('admin');const asset=(await api('/assets?branch_id=2')).find(a=>a.status==='standby');assert.ok(asset);before=raw();await assert.rejects(api('/assets/'+asset.id,{branch_id:1,issue:'wrong branch'}),/館別不符/);await login('worker',1);await assert.rejects(api('/assets/'+asset.id,{branch_id:2,issue:'wrong staff branch'}),/員工不在此館/);assert.equal(raw().version,before.version);await login('admin');await api('/assets/'+asset.id,{branch_id:2,issue:'synthetic fault'});let job=(await api('/maintenance?branch_id=2')).find(r=>r.asset_id===asset.id&&r.status==='open');let tech=(await api('/staff?branch_id=2')).find(s=>['R07','R09'].includes(s.code));before=raw();await assert.rejects(api('/maintenance/'+job.id,{branch_id:1,action:'assign',staff_id:tech.staff_id}),/館別不符/);assert.equal(raw().version,before.version);await api('/maintenance/'+job.id,{branch_id:2,action:'assign',staff_id:tech.staff_id});
 console.log('V4.1 PASS: published baseline immutable, live/snapshot delta, direct excluded, reversal, employee privacy, member exclusion, cross-branch refund/asset/maintenance guards, no rejected-write revision');
}finally{db.close()}
