/* V3.2 營運與薪酬示範：所有金額為提案參數，不代表核定薪資或法規標準。 */
window.VenueOps=(()=>{
const raw=[
['活動主持',36000,3500,1500,3000,3000,6000],['活動助理',33000,2000,1000,2500,2500,5000],['活動督導',45000,3000,4000,4000,4000,8000],
['接待／業務',36000,2500,2000,3000,3000,6000],['貴賓服務',38000,4000,1500,3000,3000,6000],['包廂／KTV服務',40000,4000,2000,3500,3500,7000],
['音響技術',43000,2000,4000,4000,4000,8000],['直播演藝',42000,3000,3000,3500,3500,7000],['設備修繕',45000,2000,5000,4000,4000,8000],
['迎賓禮賓',35000,2500,1000,3000,3000,6000],['核驗行政',36000,1500,1500,3000,3000,6000],['安管',40000,4000,2000,3500,3500,7000],
['安全護送',39000,3500,2000,3500,3500,7000],['爭議調解',46000,1000,4000,4000,4000,8000],['餐飲酒吧',37000,3500,2000,3000,3000,6000],
['倉儲／財務行政協作',39000,1000,3000,3500,3500,7000],['清潔場復',33000,2000,1000,2500,2500,5000],['輪班調度／人資協作',50000,2000,5000,4500,4500,9000],['營運管理／資訊協調',60000,1500,6500,5000,5000,10000]];
raw.push(['人資管理師',45000,1000,3500,4000,4000,8000],['財務會計',48000,1000,4000,4000,4000,8000],['資訊管理師',52000,1500,5000,4500,4500,9000],['停車／泊車服務',35000,3500,1000,3000,3000,6000],['廚房餐務',39000,3000,2500,3500,3500,7000],['行政專員',38000,1000,2000,3000,3000,6000],['衛安保全督導',48000,4000,3500,4000,4000,8000]);
const policies=raw.map((r,i)=>({code:'R'+String(i+1).padStart(2,'0'),unit:r[0],base:r[1],shift:r[2],skill:r[3],dragon:r[4],moon:r[5],newyear:r[6],meal:1800}));
const rules=[
['預約派工','booking','bookings','pending','confirmed','指定員工接受','員工本人','全部指定人員同意；無指定時直接確認'],
['預約派工','booking','bookings','pending/confirmed','cancelled','取消預約','會員本人／管理端','退款另記反向交易'],
['預約派工','booking','bookings','confirmed','in_progress','入場','管理端','確認預約及場地可用'],
['預約派工','booking','bookings','in_progress','completed','結束服務','管理端','訂金核銷、場地清消'],
['設備維修','maintenance','maintenance','open','assigned','指派修繕','管理端','合格技術人員'],
['設備維修','maintenance','maintenance','assigned','repairing','開始修繕','受派修繕員','工單歸屬本人'],
['設備維修','maintenance','maintenance','repairing','inspection','提交完成','受派修繕員','填修繕結果'],
['設備維修','maintenance','maintenance','inspection','closed/assigned','驗收／退回','管理端','獨立驗收，未通過重新修繕'],
['跨館支援','support','support','requested','accepted/declined','接受／拒絕','受邀員工','不得強迫'],
['跨館支援','support','support','accepted','active','啟動支援','管理端','員工已同意'],
['跨館支援','support','support','active','returned','返原館','管理端','更新人員所在館'],
['退款覆核','refund','refunds','pending','approved','核准退款','財務覆核','反向帳務，不刪原交易'],
['直播競賽','live','contests','invited','accepted/cancelled','接受／婉拒','雙方主播','雙方同意才可開播'],
['直播競賽','live','contests','accepted','active','雙方開播','主播','每會員一票、斗內不計分'],
['直播競賽','live','contests','active','review','結束／到期','主播／系統','停止投票、開始評分'],
['直播競賽','live','contests','review','published','覆核公布','管理端','財務覆核端評分均完成'],
['支出覆核','expense','expenses','pending','approved/rejected','核准／退回','財務覆核','保留憑證及原因'],
['薪資試算','payroll','payroll','draft','pending','提交試算','管理端','26 類薪酬政策與試算快照'],
['薪資試算','payroll','payroll','pending','approved/rejected','覆核／退回','財務覆核','申請者不得自審'],
['薪資試算','payroll','payroll','approved','published','發布示範薪資','管理端','員工本人可查；不執行付款'],
['風險控管','risk','risk','open','closed','調查結案','管理端','填寫結案理由，上線閘門不可解除'],
['場地清消','twin','rooms','cleaning','available','清消完成','管理端','清消確認後才可再次預約'],
['員工班表','shifts','shifts','scheduled','cancelled','取消班別','管理端','保留排班異動紀錄']];
const labels={draft:'試算草稿',pending:'待覆核',approved:'已核准',rejected:'已退回',published:'已發布',created:'初始建立',settled:'已入帳',refunded:'已退款',confirmed:'已確認',in_progress:'服務中',completed:'已完成',cancelled:'已取消',assigned:'已指派',repairing:'修繕中',inspection:'待驗收',closed:'已結案',open:'待處理',requested:'待回覆',accepted:'已同意',declined:'已拒絕',active:'進行中',returned:'已返館',invited:'邀請中',review:'評分中',scheduled:'已排定',available:'可用',cleaning:'清消中',fault:'故障',standby:'待機',in_use:'使用中',live:'直播中',ended:'已結束',suspended:'已停播'};
const kinds={assignments:'預約派工',bookings:'預約',maintenance:'維修',support:'跨館支援',refunds:'退款',contests:'直播競賽',sessions:'直播場次',expenses:'支出',payroll:'薪資',risk:'風險',rooms:'場地',assets:'設備',shifts:'班表',tips:'斗內'};
const period=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}).slice(0,7);
function init(d){if(!d.payroll)d.payroll=[];if(!d.flow_logs)d.flow_logs=[];d.payrollCases??=[];return d}
function staffRows(d){return Object.values(d.branches).flatMap(b=>b.staff)}
function salary(s,p=policies.find(p=>p.code===s.code),d=null,month=period()){
 const changes=(d?.enterprise?.compensation||[]).filter(q=>q.staff===s.staff_id&&q.status==='approved'&&q.effective<=month).sort((a,b)=>a.effective.localeCompare(b.effective)||a.id-b.id);
 const tenureIncrease=changes.filter(q=>q.kind==='tenure').reduce((n,q)=>n+q.increase,0),promotionSteps=changes.filter(q=>q.kind==='promotion').length;
 const grade=(s.staff_id%3)+1+promotionSteps,gradeStep=(grade-1)*1500,base=p.base+gradeStep+tenureIncrease,fixed=base+p.shift+p.skill+p.meal, festivals=p.dragon+p.moon+p.newyear;
 return {staff_id:s.staff_id,name:s.display_name,job:s.job,code:s.code,branch:s.current_branch_id,...p,grade,gradeStep,tenureIncrease,compensationIds:changes.map(q=>q.id),base,fixed,festivals,reserve:Math.round(festivals/12),annual:fixed*12+festivals};
}
const home=id=>Number(Object.entries(window.VENUE_SEED.branches).find(([b,v])=>v.staff.some(s=>s.staff_id===id))?.[0]||1);
const planned=(d,b,month=period())=>staffRows(d).filter(s=>home(s.staff_id)===b).map(s=>({...salary(s,undefined,d,month),payroll_branch:b}));
function summary(rows){return {headcount:rows.length,fixed:rows.reduce((v,r)=>v+r.fixed,0),festivals:rows.reduce((v,r)=>v+r.festivals,0),reserve:rows.reduce((v,r)=>v+r.reserve,0),annual:rows.reduce((v,r)=>v+r.annual,0)}}
function snapshot(d){let map={};
 const record=(type,b,r,id,owner=null,reviewer=null)=>{if(id==null||!r.status)return;const owner_kind=['bookings','tips','refunds'].includes(type)?'member':['maintenance','support','shifts','sessions','assignments'].includes(type)?'staff':'user';map[type+':'+id]={type,id,branch:b,status:r.status,owner_id:owner,owner_kind,reviewer_id:reviewer,updated_at:r.updated_at||r.created_at||null}};
 for(const [b,o] of Object.entries(d.branches)){
 for(const k of ['bookings','maintenance','support','refunds','expenses','risk','rooms','assets','shifts','tips'])for(const r of o[k]||[])record(k,+b,r,k==='bookings'?r.booking_id:k==='shifts'?r.shift_id:k==='rooms'?r.room_id:k==='tips'?r.tip_id:r.id,r.member_id??r.staff_id??r.assignee_id??r.reporter_user_id??r.maker??null,r.reviewer_id??r.reviewer??null);
 for(const r of o.bookings||[])if(r.staff_id&&r.assignment_status)record('assignments',+b,{status:r.assignment_status},r.booking_id+':'+r.staff_id,r.staff_id,null);
 }
 for(const r of d.live.sessions)record('sessions',r.branch_id,r,r.id,r.host_id,null);
 for(const r of d.live.contests)record('contests',r.entries[0]?.branch_id||1,r,r.id,r.created_by,null);
 for(const r of d.payroll)record('payroll',r.branch_id,r,r.id,r.owner_id,r.reviewer_id);
 return map;
}
function history(d,before,me,path,x,now){const after=snapshot(d);for(const [key,v] of Object.entries(after)){let old=before[key];if(old?.status!==v.status){d.flow_logs.unshift({...v,log_id:++d.seq,from_status:old?.status||'created',to_status:v.status,actor_id:me.user_id,actor_role:me.role,reason:String(x.reason||x.resolution||x.issue||x.decision||x.action||path).slice(0,300),changed_at:now()});}}}
function visibleLogs(d,me,b){return d.flow_logs.filter(l=>l.branch===b&&(['admin','reviewer'].includes(me.role)||l.actor_id===me.user_id)).slice(0,200)}
const day=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'});
const dayKey=t=>t.toISOString().slice(0,10);
function payDate(month){let [y,m]=month.split('-').map(Number);return dayKey(new Date(Date.UTC(y,m,5)))}
function festival(row,month){return ({'02':row.newyear,'06':row.dragon,'09':row.moon})[month.slice(5)]||0}
function tipEvents(d){
 let events=[];
 for(let [b,br] of Object.entries(d.branches))for(let t of br.tips){
   const mode=t.receipt_mode||(t.staff_id&&t.employee_minor===t.gross_tip?'employee_direct':'company_collected');
   const base={branch:+b,staff:t.staff_id,member:t.member_id,tx:t.gateway_tx_id,channel:t.support_channel||'legacy',mode,gross:t.gross_tip,employee:t.employee_minor,company:t.company_minor,custody:mode==='company_collected'?t.employee_minor:0,direct:mode==='employee_direct'?t.employee_minor:0};
   events.push({...base,date:day(t.created_at),kind:'支持'});
   for(let r of br.payments.filter(p=>p.parent_payment_id===t.payment_id&&p.amount<0&&p.status==='succeeded'))events.push({...base,tx:r.gateway_tx_id,parent:t.gateway_tx_id,date:day(r.created_at),kind:'退款',parentDate:day(t.created_at),gross:-base.gross,employee:-base.employee,company:-base.company,custody:-base.custody,direct:-base.direct});
 }
 return events;
}
const sums=ev=>ev.reduce((n,t)=>{for(const k of ['gross','employee','company','custody','direct'])n[k]+=t[k];n.count++;if(t.kind==='退款'&&t.parentDate?.slice(0,7)!==t.date.slice(0,7))n.carryCustody+=t.custody;return n},{gross:0,employee:0,company:0,custody:0,direct:0,carryCustody:0,count:0});
function monthly(row,month,events){
 const tx=sums(events.filter(t=>t.staff===row.staff_id&&t.date.slice(0,7)===month)),festivalBonus=festival(row,month);
 return {...row,period:month,pay_date:payDate(month),festivalBonus,tip:tx,estimatedDue:row.fixed+festivalBonus+Math.max(0,(tx.custody-tx.carryCustody)/100),custodyAdjustment:tx.carryCustody+Math.min(0,tx.custody-tx.carryCustody),provisional:month>=period()};
}
function payrollCalendar(d,me,b,month){
 let ev=tipEvents(d),rows=me.role==='staff'?staffRows(d).filter(s=>s.staff_id===me.staff_id).map(s=>({...salary(s,undefined,d,month),payroll_branch:home(s.staff_id)})):planned(d,b,month);
 let ids=new Set(rows.map(r=>r.staff_id));
 if(me.role==='member'){ev=ev.filter(t=>t.member===me.member_id&&t.branch===b);rows=[]}
 else ev=ev.filter(t=>ids.has(t.staff));
 const today=day(new Date()),base=new Date(today+'T00:00:00Z'),calendar=[],monthRows=new Map();
 const basis=m=>{if(!monthRows.has(m))monthRows.set(m,me.role==='member'?[]:me.role==='staff'?staffRows(d).filter(s=>s.staff_id===me.staff_id).map(s=>salary(s,undefined,d,m)):planned(d,b,m));return monthRows.get(m)};
 for(let i=364;i>=0;i--){let k=dayKey(new Date(+base-i*86400000)),m=k.slice(0,7),dd=+k.slice(8),[y,mo]=m.split('-').map(Number),days=new Date(Date.UTC(y,mo,0)).getUTCDate(),v=sums(ev.filter(t=>t.date===k)),fixed=basis(m).reduce((a,r)=>a+Math.floor(r.fixed*dd/days)-Math.floor(r.fixed*(dd-1)/days),0),reserve=basis(m).reduce((a,r)=>a+Math.floor(r.festivals*dd/(12*days))-Math.floor(r.festivals*(dd-1)/(12*days)),0);calendar.push({date:k,fixed,reserve,...v})}
 const monthlyRows=rows.map(r=>monthly(r,month,ev));
 let months=[...new Set(calendar.map(t=>t.date.slice(0,7)))].map(m=>({period:m,pay_date:payDate(m),...sums(ev.filter(t=>t.date.slice(0,7)===m&&t.date>=calendar[0].date&&t.date<=today)),provisional:m>=period()}));
 const channels=['onsite','remote','legacy'].map(channel=>({channel,...sums(ev.filter(t=>t.date.slice(0,7)===month&&t.channel===channel))}));
 const scoped=ev.filter(t=>t.date.slice(0,7)===month);
 return {date:today,period:month,pay_date:payDate(month),provisional:month>=period(),days:calendar,months,rows:monthlyRows,totals:sums(scoped),channels,events:me.role==='member'||me.role==='staff'?scoped.map(({member,staff,...t})=>t):[],fixed:monthlyRows.reduce((a,r)=>a+r.fixed,0),festivalBonus:monthlyRows.reduce((a,r)=>a+r.festivalBonus,0),estimatedDue:monthlyRows.reduce((a,r)=>a+r.estimatedDue,0),custodyAdjustment:monthlyRows.reduce((a,r)=>a+r.custodyAdjustment,0)};
}
// Compare current calculations with the most authoritative published snapshot; never mutate a published row.
function payrollReconcile(d,me,b,month,calendar){
 if(me.role==='member')return null;
 const staff=me.role==='staff',scope=staff?home(me.staff_id):b;
 const runs=d.payroll.filter(q=>q.branch_id===scope&&q.period===month&&q.status==='published'&&Array.isArray(q.rows)).sort((a,z)=>Number(!!a.summary?.provisional)-Number(!!z.summary?.provisional)||z.id-a.id);
 const run=runs[0],published=run?(staff?run.rows.filter(r=>r.staff_id===me.staff_id):run.rows):[];
 const live=calendar.rows,by=new Map(live.map(r=>[r.staff_id,r])),snap=new Map(published.map(r=>[r.staff_id,r]));
 const fields={fixed:r=>Math.round(r.fixed*100),bonus:r=>Math.round(r.festivalBonus*100),custody:r=>r.tip?.custody,direct:r=>r.tip?.direct,due:r=>Math.round(r.estimatedDue*100),adjustment:r=>r.custodyAdjustment};
 const values=r=>r?Object.fromEntries(Object.entries(fields).map(([k,f])=>{let n=f(r);return [k,Number.isSafeInteger(n)?n:null]})):null;
 const rows=[...new Set([...by.keys(),...snap.keys()])].map(id=>{
  let a=by.get(id),z=snap.get(id),current=values(a),baseline=values(z),delta=current&&baseline?Object.fromEntries(Object.keys(fields).map(k=>[k,current[k]===null||baseline[k]===null?null:current[k]-baseline[k]])):null;
  let status=!run?'unpublished':!a?'missing_current':!z?'missing_snapshot':Object.values(delta).some(v=>v===null)?'legacy':Object.values(delta).some(v=>v!==0)?'difference':'matched';
  return {staff_id:id,name:(a||z).name,code:(a||z).code,status,current,baseline,delta};
 });
 const counts=Object.fromEntries(['unpublished','missing_current','missing_snapshot','legacy','difference','matched'].map(k=>[k,rows.filter(r=>r.status===k).length]));
 return {period:month,scope,run:run?{id:run.id,kind:run.summary?.provisional?'provisional':'final',published_at:run.updated_at,pay_date:run.summary?.pay_date||payDate(month)}:null,counts,rows};
}
// Published payroll concern: evidence and adjudication only, never a payment or payroll mutation.
function payrollCaseView(d,me,b,month){
 if(me.role==='member')return [];
 const scope=me.role==='staff'?home(me.staff_id):b;
 return d.payrollCases.filter(q=>q.branch===scope&&q.period===month&&(me.role!=='staff'||q.staff===me.staff_id));
}
function payrollCaseEvidence(d,me,b,month,sid){
 const c=payrollReconcile(d,me,b,month,payrollCalendar(d,me,b,month)),r=c.rows.find(v=>v.staff_id===sid);
 if(!c.run||!r?.baseline)throw Error('需本人已發布薪資快照');
 return {run:c.run.id,kind:c.run.kind,status:r.status,baseline:r.baseline,current:r.current,delta:r.delta};
}
function payrollCasePost(d,me,b,x,parts,check,log,newId,now){
 let id=+parts[1],act=parts[2],reason=String(x.reason||'').trim();
 check(reason.length>=2&&reason.length<=150,'請填寫2–150字示範說明');
 check(['staff','admin','reviewer'].includes(me.role),'此角色無權操作');
 if(parts.length===1){
  check(me.role==='staff'&&home(me.staff_id)===b,'限員工本人薪資歸屬館');
  const m=x.period;check(/^20\d{2}-(0[1-9]|1[0-2])$/.test(m)&&m<=period(),'月份無效');
  check(!d.payrollCases.some(q=>q.staff===me.staff_id&&q.period===m&&['open','review'].includes(q.status)),'該月已有處理中申報');
  const category=x.category;check(['底薪及津貼','三節獎金','斗內分帳','退款或跨期','其他薪資疑義'].includes(category),'申報類型無效');
  let q={id:newId(),staff:me.staff_id,branch:b,period:m,category,status:'open',reason,evidence:payrollCaseEvidence(d,me,b,m,me.staff_id),history:[{act:'submit',at:now(),role:me.role,actor:me.user_id,reason}]};
  d.payrollCases.unshift(q);log(b,'payroll-case.submit','payroll-cases',q.id);return {id:q.id};
 }
 let q=d.payrollCases.find(v=>v.id===id&&v.branch===b);check(q&&(me.role!=='staff'||q.staff===me.staff_id),'未授權申報');
 if(act==='propose'){check(me.role==='admin'&&q.status==='open','限管理端提出處理');q.proposal=reason;q.proposer=me.user_id;q.proposedEvidence=payrollCaseEvidence(d,me,b,q.period,q.staff);q.status='review'}
 else if(act==='close'||act==='return'){check(me.role==='reviewer'&&q.status==='review'&&q.proposer!==me.user_id,'需獨立覆核');if(act==='close'){let e=payrollCaseEvidence(d,me,b,q.period,q.staff);check(JSON.stringify(e)===JSON.stringify(q.proposedEvidence),'薪資勾稽證據已變動，請退回重新處理')}q.review=reason;q.status=act==='close'?'closed':'open'}
 else if(act==='reopen'){check(me.role==='staff'&&q.status==='closed','限本人重新提出異議');check(!d.payrollCases.some(v=>v.id!==q.id&&v.staff===q.staff&&v.period===q.period&&['open','review'].includes(v.status)),'該月已有處理中申報');q.status='open'}
 else if(act==='withdraw'){check(me.role==='staff'&&['open','review'].includes(q.status),'限本人撤回未結案申報');q.status='withdrawn'}
 else throw Error('未知申報操作');
 q.history.push({act,at:now(),role:me.role,actor:me.user_id,reason,...(act==='propose'?{evidence:q.proposedEvidence}:{})});log(b,'payroll-case.'+act,'payroll-cases',q.id);return {id:q.id};
}
function payrollGet(d,me,b,month=period()){if(!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)||month>period())throw Error('月份格式錯誤');const rows=planned(d,b,month),s=summary(rows),runs=d.payroll.filter(q=>q.branch_id===b).map(q=>({...q,rows:undefined})),calendar=payrollCalendar(d,me,b,month);if(me.role==='member')return {summary:s,public:true,calendar};if(me.role==='staff'){let person=staffRows(d).find(s=>s.staff_id===me.staff_id);let own=salary(person,undefined,d,month);let published=d.payroll.filter(q=>q.status==='published').flatMap(q=>q.rows.filter(r=>r.staff_id===me.staff_id).map(r=>({...r,period:q.period,run_id:q.id})));return {own,published,calendar,reconciliation:payrollReconcile(d,me,b,month,calendar),cases:payrollCaseView(d,me,b,month)}}return {summary:s,policies,rows,runs,period:period(),calendar,reconciliation:payrollReconcile(d,me,b,month,calendar),cases:payrollCaseView(d,me,b,month)}}
function payrollPost(d,me,b,x,parts,check,log,newId,now){
 if(parts.length===1){check(me.role==='admin','只有管理端可以建立試算');check(/^20\d{2}-(0[1-9]|1[0-2])$/.test(x.period)&&x.period<=period(),'請選擇已開始月份');check(!d.payroll.some(q=>q.branch_id===b&&q.period===x.period&&q.status!=='rejected'&&!(q.status==='published'&&q.summary.provisional&&x.period<period())),'該館月份已有有效試算');let rows=planned(d,b,x.period).map(r=>monthly(r,x.period,tipEvents(d)));let q={id:newId(),branch_id:b,period:x.period,status:'draft',owner_id:me.user_id,reviewer_id:null,created_at:now(),updated_at:now(),rows,summary:{...summary(rows),estimatedDue:rows.reduce((a,r)=>a+r.estimatedDue,0),festivalBonus:rows.reduce((a,r)=>a+r.festivalBonus,0),custody:rows.reduce((a,r)=>a+r.tip.custody,0),direct:rows.reduce((a,r)=>a+r.tip.direct,0),pay_date:payDate(x.period),provisional:x.period>=period()}};d.payroll.unshift(q);log(b,'payroll.draft','payroll',q.id);return {id:q.id}}
 const q=d.payroll.find(q=>q.id===+parts[1]);check(q,'找不到薪資批次');check(q.branch_id===b,'薪資批次不屬於本館');const action=parts[2],t={submit:['draft','pending','admin'],approve:['pending','approved','reviewer'],reject:[q.status==='approved'?'approved':'pending','rejected','reviewer'],publish:['approved','published','admin']}[action];check(t&&q.status===t[0],'薪資批次狀態不符，禁止跳躍或重複操作');check(me.role===t[2],'此角色無權操作');check(me.role!=='reviewer'||me.user_id!==q.owner_id,'不可自行覆核');check(String(x.reason||'').trim(),'請填寫處理理由');if(action==='submit'){q.rows=planned(d,b,q.period).map(r=>monthly(r,q.period,tipEvents(d)));q.summary={...summary(q.rows),estimatedDue:q.rows.reduce((a,r)=>a+r.estimatedDue,0),festivalBonus:q.rows.reduce((a,r)=>a+r.festivalBonus,0),custody:q.rows.reduce((a,r)=>a+r.tip.custody,0),direct:q.rows.reduce((a,r)=>a+r.tip.direct,0),pay_date:payDate(q.period),provisional:q.period>=period()};q.snapshot_at=now()}
 if(['approve','publish'].includes(action)&&q.snapshot_at){const fresh=planned(d,b,q.period).map(r=>monthly(r,q.period,tipEvents(d)));check(JSON.stringify(fresh)===JSON.stringify(q.rows),'薪資快照已異動，請先退回或重建試算')}
 q.status=t[1];q.updated_at=now();q.reason=x.reason;if(me.role==='reviewer')q.reviewer_id=me.user_id;log(q.branch_id,'payroll.'+action,'payroll',q.id);return {id:q.id}
}
// Read-only monthly reconciliation. Minor units everywhere; payroll is home-branch, tips transaction-branch.
function financeReconcile(d,me,month=period()){
 if(!['admin','reviewer'].includes(me.role))throw Error('此角色無權操作');
 if(!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)||month>period())throw Error('月份格式錯誤');
 const today=day(new Date()),inMonth=v=>typeof v==='string'&&v.slice(0,7)===month&&v<=today,validDate=v=>Number.isFinite(Date.parse(v)),dateOf=v=>validDate(v)?day(v):null,ev=tipEvents(d),out=[];
 for(const [bb,r] of Object.entries(d.branches)){
  const b=+bb,tx=sums(ev.filter(q=>q.branch===b&&inMonth(q.date))),reserve=Math.floor(Math.max(0,tx.company)*.05),available=tx.company-reserve;
  const batches=d.payroll.filter(q=>q.branch_id===b&&q.period===month&&q.status==='published'&&Number.isSafeInteger(q.summary?.fixed)&&q.summary.fixed>=0&&Number.isSafeInteger(q.summary?.festivalBonus)&&q.summary.festivalBonus>=0).sort((a,z)=>Number(!!a.summary.provisional)-Number(!!z.summary.provisional)||Date.parse(z.updated_at)-Date.parse(a.updated_at)||z.id-a.id);
  const run=batches[0],baseline=planned(d,b,month),fixed=(run?run.summary.fixed:baseline.reduce((a,q)=>a+q.fixed,0))*100,bonus=(run?run.summary.festivalBonus:baseline.reduce((a,q)=>a+festival(q,month),0))*100;
  const payroll={kind:run?(run.summary.provisional?'published_provisional':'published_final'):'current_policy_estimate',id:run?.id||null,fixed,bonus,total:fixed+bonus};
  const expenses={approvedOther:0,approvedPersonnel:0,approvedCount:0,pending:0,pendingCount:0,undated:0,undatedAmount:0,invalid:0,rows:[]};
  for(let q of r.expenses){
   if(!['approved','pending'].includes(q.status))continue;
   if(!Number.isSafeInteger(q.amount_minor)||q.amount_minor<=0){expenses.invalid++;continue}
   let time=q.status==='approved'?(q.reviewed_at||d.flow_logs.find(l=>l.type==='expenses'&&l.id===q.id&&l.branch===b&&l.to_status==='approved')?.changed_at):(q.created_at||d.flow_logs.find(l=>l.type==='expenses'&&l.id===q.id&&l.branch===b&&l.from_status==='created')?.changed_at);
   let date=dateOf(time);
   if(!date){expenses.undated++;expenses.undatedAmount+=q.amount_minor;continue}if(!inMonth(date))continue;
   if(q.status==='pending'){expenses.pending+=q.amount_minor;expenses.pendingCount++}else{expenses.approvedCount++;expenses[q.category==='payroll'?'approvedPersonnel':'approvedOther']+=q.amount_minor}
   expenses.rows.push({id:q.id,category:q.category,status:q.status,amount:q.amount_minor,date});
  }
  // Payroll-category vouchers may overlap payroll baseline; never add them twice.
  const comparison=available-payroll.total-expenses.approvedOther;
  out.push({b,tx,reserve,available,payroll,expenses,comparison});
 }
 return {period:month,today,currentPeriod:period(),rows:out};
}
const caseTypes=['重複交易','對象錯誤','金額或分帳疑義','未完成服務','強迫或不當索取','互動或安全疑慮','退款進度','其他'];
function supportCases(d,me,b){let all=d.tipCases||[],manager=['admin','reviewer'].includes(me.role);return {types:caseTypes,cases:all.filter(q=>q.branch===b&&(manager||(me.role==='member'?q.member===me.member_id:me.role==='staff'&&q.staff===me.staff_id))).map(q=>{let own=q.actor===me.user_id;return {...q,category:manager||own?q.category:'交易疑義（已受理）',reason:manager||own?q.reason:'已交由管理端處理',resolution:manager||own?q.resolution:(q.status==='closed'?'已完成獨立覆核':undefined),reviewNote:manager||own?q.reviewNote:undefined,member:undefined,staff:undefined,actor:undefined}})}}
function casePost(d,me,b,parts,x,check,log,newId,now){
 d.tipCases??=[];let note=String(x.reason||'').trim();check(note.length>=2&&note.length<=150,'請填寫2–150字的示範說明');
 if(parts.length===1){check(['member','staff'].includes(me.role),'限會員或相關員工');let t=d.branches[b].tips.find(q=>q.tip_id===Number(x.tip_id));check(t&&(me.role==='member'?t.member_id===me.member_id:t.staff_id===me.staff_id),'未授權或非本館交易');check(caseTypes.includes(x.category),'請選擇爭議類型');check(!d.tipCases.some(q=>q.tip_id===t.tip_id&&q.actor===me.user_id&&q.status!=='closed'),'已有進行中案件');let q={id:newId(),branch:b,tip_id:t.tip_id,tx:t.gateway_tx_id,member:t.member_id,staff:t.staff_id,actor:me.user_id,actorRole:me.role,category:x.category,reason:note,status:'open',created_at:now(),updated_at:now()};d.tipCases.unshift(q);log(b,'tipcase.open','tip_case',q.id);return {id:q.id}}
 let q=d.tipCases.find(q=>q.id===Number(parts[1])&&q.branch===b);check(q,'未找到本館案件');let act=parts[2];
 if(act==='propose'){check(me.role==='admin'&&q.status==='open','限管理端提出處置');q.resolution=note;q.handler=me.user_id;q.status='review'}
 else if(act==='close'){check(me.role==='reviewer'&&q.status==='review'&&q.handler!==me.user_id,'限獨立覆核');q.reviewNote=note;q.status='closed'}
 else if(act==='return'){check(me.role==='reviewer'&&q.status==='review','限獨立覆核退回');q.reviewNote=note;q.status='open'}
 else throw Error('未知案件操作');q.updated_at=now();log(b,'tipcase.'+act,'tip_case',q.id);return {id:q.id};
}
function workflow(d,me,b){const branch=d.branches[b],ss=Object.values(snapshot(d)).filter(v=>v.branch===b);let scoped=ss;
 if(me.role==='member'){let own=branch.bookings.filter(q=>q.member_id===me.member_id);scoped=ss.filter(v=>v.type==='bookings'&&own.some(q=>q.booking_id===v.id)||v.type==='tips'&&branch.tips.some(q=>q.tip_id===v.id&&q.member_id===me.member_id));}
 else if(me.role==='staff'){let id=me.staff_id;scoped=ss.filter(v=>v.type==='bookings'&&branch.bookings.some(q=>q.booking_id===v.id&&q.staff_id===id)||v.type==='maintenance'&&branch.maintenance.some(q=>q.id===v.id&&(q.assignee_id===id||q.reporter_user_id===me.user_id))||v.type==='support'&&v.owner_id===id||v.type==='shifts'&&v.owner_id===id||v.type==='sessions'&&v.owner_id===id||v.type==='contests'&&d.live.contests.some(q=>q.id===v.id&&q.entries.some(e=>e.host_id===id)));}
 let counts={};for(const v of scoped){let k=v.type;counts[k]??={};counts[k][v.status]=(counts[k][v.status]||0)+1}const cases=scoped.filter(v=>!['assets','rooms','tips'].includes(v.type)).map(v=>{const latest=d.flow_logs.find(l=>l.type===v.type&&l.id===v.id);return {...v,updated_at:latest?.changed_at||v.updated_at}});return {rules,counts,cases,logs:visibleLogs(d,me,b),kinds}}

return {init,period,salary,home,financeReconcile,policies,rules,labels,kinds,snapshot,history,payrollGet,payrollPost,payrollCasePost,workflow,summary,tipEvents,payDate,supportCases,casePost};
})();
