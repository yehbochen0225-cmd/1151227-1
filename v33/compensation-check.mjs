// V4.2 synthetic regression: no real personal records or payments.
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
 let month=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}).slice(0,7),[y,m]=month.split('-').map(Number),prior=new Date(Date.UTC(y,m-2,1)).toISOString().slice(0,7),next=new Date(Date.UTC(y,m,1)).toISOString().slice(0,7);
 await login('worker',1);let old=(await api('/payroll')).own;let c=(await api('/enterprise')).compensation;assert.equal(c.rows.length,1);assert.equal(c.effective,next);
 await assert.rejects(api('/enterprise/compensation',{staff:1,kind:'tenure',reason:'not manager'}),/限管理/);
 await api('/enterprise/career',{track:'專業軌',reason:'synthetic career'});let career=(await api('/enterprise')).career[0].id;
 await login('admin');await assert.rejects(api('/enterprise/compensation',{staff:1,kind:'promotion',career,reason:'not reviewed'}),/已覆核/);await assert.rejects(api('/enterprise/compensation',{branch_id:2,staff:1,kind:'tenure',reason:'wrong branch'}),/歸屬館/);
 await api('/enterprise/compensation',{staff:1,kind:'tenure',reason:'synthetic tenure'});let q=(await api('/enterprise')).compensation.changes[0];assert.equal(q.increase,Math.round(old.base*.03));assert.equal(q.effective,next);
 await assert.rejects(api('/enterprise/compensation/'+q.id+'/approve',{reason:'self approval'}),/獨立/);await assert.rejects(api('/enterprise/compensation',{staff:1,kind:'tenure',reason:'duplicate'}),/已有調整/);
 await login('reviewer');await assert.rejects(api('/enterprise/compensation/'+q.id+'/approve',{branch_id:2,reason:'wrong branch'}),/獨立/);await api('/enterprise/compensation/'+q.id+'/approve',{reason:'synthetic approved'});await api('/enterprise/career/'+career+'/approve',{reason:'synthetic candidate'});
 await login('worker',1);assert.equal((await api('/payroll')).own.base,old.base);assert.equal((await api('/enterprise')).compensation.rows[0].base,old.base+q.increase);
 await login('worker',2);assert.equal((await api('/enterprise')).compensation.changes.length,0);await login('member');assert.equal((await api('/enterprise')).compensation,null);
 // Fixture only: move approved adjustment to current month, reproducing a month-boundary state without altering wall clock.
 let state=JSON.parse(raw().payload);state.enterprise.compensation.find(v=>v.id===q.id).effective=month;db.prepare('UPDATE venue_state SET payload=? WHERE id=1').run(JSON.stringify(state));
 await login('worker',1);let now=(await api('/payroll')).own;assert.equal(now.base,old.base+q.increase);assert.equal(now.fixed,old.fixed+q.increase);assert.equal((await api('/payroll?period='+prior)).own.base,old.base);assert.deepEqual(now.compensationIds,[q.id]);
 await login('admin');await api('/enterprise/compensation',{staff:1,kind:'promotion',career,reason:'synthetic promotion'});let pro=(await api('/enterprise')).compensation.changes[0];assert.equal(pro.increase,1500);
 await login('reviewer');await api('/enterprise/compensation/'+pro.id+'/approve',{reason:'synthetic independent approval'});
 await login('worker',1);assert.equal((await api('/enterprise')).compensation.rows[0].grade,old.grade+1);assert.equal((await api('/payroll')).own.grade,old.grade);
 await login('admin');let batch=(await api('/payroll',{period:month})).id;await api('/payroll/'+batch+'/submit',{reason:'synthetic salary'});let r=JSON.parse(raw().payload).payroll.find(v=>v.id===batch).rows.find(v=>v.staff_id===1);assert.equal(r.base,now.base);assert.ok(r.compensationIds.includes(q.id));
 console.log('V4.2 PASS: candidate prerequisite, independent approvals, duplicate/branch guard, member and employee privacy, next-month effective, prior month unchanged, grade and tenure linked to payroll snapshot');
}finally{db.close()}
