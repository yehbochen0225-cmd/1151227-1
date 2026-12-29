// V4.4 synthetic regression: no real personal records or payments.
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
 await login('admin');await api('/engagement');
 const state=JSON.parse(raw().payload),n=state.next,now=Date.now(),stamp=days=>new Date(now-days*86400000).toISOString();
 n.services=[];n.contextInteractions=[];n.events=[];state.branches[1].bookings=[];
 const add=(id,member,staff,days,score=5,fbDays=days-1,branch=1)=>{
  n.services.push({id,branch_id:branch,member_id:member,staff_id:staff,status:'completed',created_at:stamp(days+1),feedback:{member:{scores:[score,score,score],at:stamp(fbDays)},staff:{scores:[4,4,4],at:stamp(days-1)}}});
  n.events.push({branch_id:branch,type:'service_orders',target_id:id,from:'active',to:'completed',at:stamp(days)});
 };
 add(20001,1,1,60);add(20002,1,1,40);
 add(20003,2,1,65,3);add(20004,2,1,10,3); // repeat outside 30-day window
 add(20005,3,1,50,4);add(20006,4,1,10,5,12); // late entrant, feedback precedes completion
 add(20007,5,2,45,5); // one member, suppressed score
 add(20008,6,1,40,1,39,2); // other venue
 add(20009,1,1,110); // out of rolling window
 n.services.push({id:20010,branch_id:1,member_id:1,staff_id:1,status:'completed',created_at:stamp(35)}); // no completion evidence
 // Same completed booking with two assignees: one visit, two quality units.
 state.branches[1].bookings=[1,2].map(staff_id=>({booking_id:30001,member_id:1,staff_id,status:'completed',assignment_status:'accepted',created_at:stamp(35),completed_at:stamp(32)}));
 n.contextInteractions=[1,2].map(staff_id=>({id:30001+staff_id,source_id:30001,kind:'booking',branch_id:1,member_id:1,staff_id,status:'completed',created_at:stamp(35),feedback:{member:{scores:[4,4,4],at:stamp(31)}}}));
 db.prepare('UPDATE venue_state SET payload=? WHERE id=1').run(JSON.stringify(state));
 let a=await api('/engagement'),c=a.repeatCohort;assert.deepEqual(c.overall,{eligible:4,repeat:1,immature:1});assert.equal(c.categories.find(q=>q.kind==='booking').eligible,1);assert.equal(a.summary.categories.find(q=>q.kind==='booking').count,1);
 let ownCode=state.branches[1].staff.find(q=>q.staff_id===1).code,otherCode=state.branches[1].staff.find(q=>q.staff_id===2).code;
 let v=a.roleQuality.find(q=>q.code===ownCode);assert.equal(v.completed,7);assert.equal(v.memberSamples,6);assert.equal(v.staffSamples,6);assert.equal(v.dual,5);assert.equal(v.memberAverage,4);
 let w=a.roleQuality.find(q=>q.code===otherCode);assert.equal(w.completed,2);assert.equal(w.memberAverage,null);
 assert.equal(JSON.stringify(a.roleQuality).includes('member_id'),false);assert.equal((await api('/engagement?branch_id=2')).repeatCohort.overall.eligible,1);
 await login('worker',1);let s=(await api('/engagement'));assert.equal(s.repeatCohort,undefined);assert.equal(s.roleQuality.length,1);assert.equal(s.roleQuality[0].completed,7);assert.equal((await api('/engagement?branch_id=3')).roleQuality.length,0);
 await login('member');let m=await api('/engagement');assert.equal(m.roleQuality,undefined);assert.deepEqual(m.repeatCohort.overall,{eligible:1,repeat:1,immature:0});
 await api('/tips',{staff_id:1,amount_minor:10000,receipt_mode:'company_collected',support_channel:'onsite',acknowledged:true});assert.deepEqual((await api('/engagement')).repeatCohort,m.repeatCohort);
 console.log('V4.4 PASS: mature 30-day cohort, repeat window, booking dedup vs assignment units, score/time validity, three-member suppression, own/venue privacy, standalone tip exclusion');
}finally{db.close()}
