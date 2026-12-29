// V4.3 synthetic regression: no real personal records or payments.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import worker from './dist/server/index.js';
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('drizzle/0000_venue_state.sql','utf8'));
const DB={prepare(sql){let params=[];return {bind(...args){params=args;return this},async first(){return db.prepare(sql).get(...params)||null},async run(){return {meta:{changes:db.prepare(sql).run(...params).changes}}}}}};
let token='';
async function api(path,data){const r=await worker.fetch(new Request('http://localhost/api/v1'+path,{headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(data===undefined?{}:{method:'POST',body:JSON.stringify(data)})}),{DB});const v=await r.json();if(!r.ok)throw Error(v.detail);return v}
async function login(account,staff_id){token=(await api('/auth/demo',{account,staff_id})).token}
const raw=()=>db.prepare('SELECT version,payload FROM venue_state').get();
try{
 const month=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}).slice(0,7),req={branch_id:1,period:month,category:'斗內分帳',reason:'synthetic concern'};
 await login('worker',1);await assert.rejects(api('/payroll-cases',req),/已發布/);
 await login('admin');let batch=(await api('/payroll',{period:month})).id;await api('/payroll/'+batch+'/submit',{reason:'synthetic payroll'});
 await login('reviewer');await api('/payroll/'+batch+'/approve',{reason:'synthetic independent approval'});await login('admin');await api('/payroll/'+batch+'/publish',{reason:'synthetic publish'});
 let initial=JSON.parse(raw().payload).payroll.find(v=>v.id===batch);
 await login('worker',1);await assert.rejects(api('/payroll-cases',{...req,branch_id:2}),/歸屬館/);let id=(await api('/payroll-cases',req)).id;assert.equal((await api('/payroll')).cases[0].evidence.run,batch);await assert.rejects(api('/payroll-cases',req),/處理中/);
 await login('worker',2);assert.equal((await api('/payroll')).cases.length,0);await assert.rejects(api('/payroll-cases/'+id+'/withdraw',{reason:'other employee'}),/未授權/);
 await login('member');assert.equal((await api('/payroll')).cases,undefined);await assert.rejects(api('/payroll-cases',req),/無權/);
 await login('admin');assert.equal((await api('/payroll?branch_id=2')).cases.length,0);await assert.rejects(api('/payroll-cases/'+id+'/propose',{branch_id:2,reason:'wrong branch'}),/未授權/);await api('/payroll-cases/'+id+'/propose',{reason:'initial proposal'});await assert.rejects(api('/payroll-cases/'+id+'/close',{reason:'self review'}),/獨立/);
 await login('member');await api('/tips',{branch_id:1,staff_id:1,amount_minor:100000,receipt_mode:'company_collected',support_channel:'onsite',acknowledged:true});
 await login('reviewer');let version=raw().version;await assert.rejects(api('/payroll-cases/'+id+'/close',{reason:'stale proposal'}),/證據已變動/);assert.equal(raw().version,version);await api('/payroll-cases/'+id+'/return',{reason:'refresh evidence'});
 await login('admin');await api('/payroll-cases/'+id+'/propose',{reason:'updated evidence'});
 await login('reviewer');await api('/payroll-cases/'+id+'/close',{reason:'independent review'});
 await login('worker',1);let c=(await api('/payroll')).cases[0];assert.equal(c.status,'closed');assert.equal(c.proposedEvidence.delta.due,80000);assert.deepEqual(c.history.map(v=>v.act),['submit','propose','return','propose','close']);
 await api('/payroll-cases/'+id+'/reopen',{reason:'further question'});await api('/payroll-cases/'+id+'/withdraw',{reason:'synthetic withdrawal'});assert.equal((await api('/payroll')).cases[0].status,'withdrawn');
 assert.deepEqual(JSON.parse(raw().payload).payroll.find(v=>v.id===batch),initial);
 console.log('V4.3 PASS: published baseline required, employee scope, member exclusion, branch and duplicate guards, independent review, stale evidence rejection, reopen/withdraw history, published payroll immutable');
}finally{db.close()}
