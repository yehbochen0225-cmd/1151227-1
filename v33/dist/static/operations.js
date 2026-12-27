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
function init(d){if(!d.payroll)d.payroll=[];if(!d.flow_logs)d.flow_logs=[];return d}
function staffRows(d){return Object.values(d.branches).flatMap(b=>b.staff)}
function salary(s,p=policies.find(p=>p.code===s.code)){
 const grade=(s.staff_id%3)+1,gradeStep=(grade-1)*1500,base=p.base+gradeStep,fixed=base+p.shift+p.skill+p.meal, festivals=p.dragon+p.moon+p.newyear;
 return {staff_id:s.staff_id,name:s.display_name,job:s.job,code:s.code,branch:s.current_branch_id,...p,grade,gradeStep,base,fixed,festivals,reserve:Math.round(festivals/12),annual:fixed*12+festivals};
}
const planned=(d,b)=>staffRows(d).filter(s=>s.current_branch_id===b).map(s=>salary(s));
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
function payrollGet(d,me,b){const rows=planned(d,b),s=summary(rows),runs=d.payroll.filter(q=>q.branch_id===b).map(q=>({...q,rows:undefined}));if(me.role==='member')return {summary:s,public:true};if(me.role==='staff'){let person=staffRows(d).find(s=>s.staff_id===me.staff_id);let own=salary(person);let published=d.payroll.filter(q=>q.status==='published').flatMap(q=>q.rows.filter(r=>r.staff_id===me.staff_id).map(r=>({...r,period:q.period,run_id:q.id})));return {own,published}}return {summary:s,policies,rows,runs,period:period()}}
function payrollPost(d,me,b,x,parts,check,log,newId,now){
 if(parts.length===1){check(me.role==='admin','只有管理端可以建立試算');check(/^20\d{2}-(0[1-9]|1[0-2])$/.test(x.period),'請選擇月份');check(!d.payroll.some(q=>q.branch_id===b&&q.period===x.period&&!['rejected'].includes(q.status)),'該館月份已有有效試算');let rows=planned(d,b);let q={id:newId(),branch_id:b,period:x.period,status:'draft',owner_id:me.user_id,reviewer_id:null,created_at:now(),updated_at:now(),rows,summary:summary(rows)};d.payroll.unshift(q);log(b,'payroll.draft','payroll',q.id);return {id:q.id}}
 const q=d.payroll.find(q=>q.id===+parts[1]);check(q,'找不到薪資批次');const action=parts[2],t={submit:['draft','pending','admin'],approve:['pending','approved','reviewer'],reject:['pending','rejected','reviewer'],publish:['approved','published','admin']}[action];check(t&&q.status===t[0],'薪資批次狀態不符，禁止跳躍或重複操作');check(me.role===t[2],'此角色無權操作');check(me.role!=='reviewer'||me.user_id!==q.owner_id,'不可自行覆核');check(String(x.reason||'').trim(),'請填寫處理理由');q.status=t[1];q.updated_at=now();q.reason=x.reason;if(me.role==='reviewer')q.reviewer_id=me.user_id;log(q.branch_id,'payroll.'+action,'payroll',q.id);return {id:q.id}
}
function workflow(d,me,b){const branch=d.branches[b],ss=Object.values(snapshot(d)).filter(v=>v.branch===b);let scoped=ss;
 if(me.role==='member'){let own=branch.bookings.filter(q=>q.member_id===me.member_id);scoped=ss.filter(v=>v.type==='bookings'&&own.some(q=>q.booking_id===v.id)||v.type==='tips'&&branch.tips.some(q=>q.tip_id===v.id&&q.member_id===me.member_id));}
 else if(me.role==='staff'){let id=me.staff_id;scoped=ss.filter(v=>v.type==='bookings'&&branch.bookings.some(q=>q.booking_id===v.id&&q.staff_id===id)||v.type==='maintenance'&&branch.maintenance.some(q=>q.id===v.id&&(q.assignee_id===id||q.reporter_user_id===me.user_id))||v.type==='support'&&v.owner_id===id||v.type==='shifts'&&v.owner_id===id||v.type==='sessions'&&v.owner_id===id||v.type==='contests'&&d.live.contests.some(q=>q.id===v.id&&q.entries.some(e=>e.host_id===id)));}
 let counts={};for(const v of scoped){let k=v.type;counts[k]??={};counts[k][v.status]=(counts[k][v.status]||0)+1}const cases=scoped.filter(v=>!['assets','rooms','tips'].includes(v.type)).map(v=>{const latest=d.flow_logs.find(l=>l.type===v.type&&l.id===v.id);return {...v,updated_at:latest?.changed_at||v.updated_at}});return {rules,counts,cases,logs:visibleLogs(d,me,b),kinds}}

return {init,period,policies,rules,labels,kinds,snapshot,history,payrollGet,payrollPost,workflow,summary};
})();
