/* VenueOS 3.3: enterprise demo, additive to V3.2. No real payment or biometric data. */
window.VenueEnterprise=(()=>{
const centers=['營運總覽','會員互動與服務','餐飲與吧台','場館設備與安全','人事與人才發展','財務與行政','營運管理','系統控制中心'];
const raw=[
['活動主持','舞池／活動區','節目排程','準時主持率',98,'services',1],
['舞池互動服務員','舞池','互動活動與安全巡視','活動完成率',95,'services',1],
['舞池表演／活動督導','舞池／展演區','表演排程及交接','準時演出率',98,'services',1],
['陪聊師／社交接待','公開聊天區','會員指定與服務接受','服務完成率',95,'services',1],
['會員關係管理師','貴賓區','需求回覆與客訴轉介','回覆達標率',95,'services',1],
['KTV包廂管家','KTV包廂','訂金核銷與交接','交接完整率',100,'booking',1],
['音響與燈光技師','舞池／音控室','設備測試與音控','檢測完成率',98,'maintenance',3],
['直播主','直播室','排播、互動、競賽','排程履約率',95,'live',1],
['修繕工程人員','設備／機房','維修工單與驗收','紀錄完整率',100,'maintenance',3],
['外場／迎賓服務員','大廳','迎賓及桌邊支援','任務完成率',95,'services',1],
['身分核驗員','大廳／管制入口','入館核驗與異常回報','核驗覆核率',100,'identity',7],
['安管人員','門禁／全館','巡邏及安全事件','巡檢完成率',98,'access',3],
['安全護送員','公開陪同區','員工同意與三次安全回報','安全回報完整率',100,'outing',3],
['稽核風控／調解專員','行政區','異常案件與爭議覆核','案件覆核率',100,'risk',5],
['調酒師／吧台服務員','吧台','調飲、訂單、庫存交接','製作正確率',98,'booking',2],
['採購與庫存管理員','倉儲室','憑證核銷與庫存','帳物相符率',99,'expense',5],
['清潔人員','全館','清消及場地復原','巡檢完成率',98,'twin',3],
['值班管理師','管理室','排班、派工與跨館協調','派工達標率',95,'shifts',6],
['館長／總部營運主管','管理室','損益與營運核決','月度檢討完成率',100,'planning',6],
['人資管理師／招募訓練','人事室','招募、考核、人才培訓','人事資料完整率',100,'hcm',4],
['財務會計人員','財務室','交易對帳、支出、薪酬','對帳正確率',99.9,'finance',5],
['資訊管理師','機房','系統維運及權限巡檢','系統可用率',99.9,'access',7],
['停車管理員','停車場','車位狀態及安全巡檢','交接完整率',100,'twin',3],
['廚務人員','廚房','衛生查核及備餐交接','衛生查核率',100,'twin',2],
['行政專員','行政室','文件、契約與行政交接','文件完整率',100,'workflow',5],
['衛安保全督導','全館管制區','風險覆核與巡檢調度','高風險覆核率',100,'risk',3]
];
const roles=raw.map((r,i)=>({code:'R'+String(i+1).padStart(2,'0'),name:r[0],zone:r[1],task:r[2],metric:r[3],target:r[4],route:r[5],center:r[6]}));
const weights=[25,20,15,15,15,10], criteria=['服務品質','任務完成','會員回饋','團隊合作','紀律與安全','學習發展'];
const grades=[32000,36000,42000,50000,60000,75000,95000,130000];
const score=s=>Math.round(s.reduce((v,n,i)=>v+n*weights[i]/100,0)*100)/100;
function salary(base,years,rate){return Math.round(base*(1+rate/100)**years)}
function init(d){if(!d.enterprise)d.enterprise={tasks:[],candidates:[],reviews:[],career:[]};return d.enterprise}
const people=d=>Object.values(d.branches).flatMap(v=>v.staff);
function get(d,me,b){let n=init(d),staff=people(d),mine=staff.find(s=>s.staff_id===me.staff_id),isManager=['admin','reviewer'].includes(me.role);
return {centers,roles,weights,criteria,grades,staff:me.role==='member'?[]:staff.filter(s=>isManager?s.current_branch_id===b:s.staff_id===me.staff_id).map(s=>({id:s.staff_id,name:s.display_name,code:s.code,years:1+s.staff_id%7,base:(window.VenueOps.policies.find(p=>p.code===s.code)?.base||32000)+(s.staff_id%3)*1500})),own:mine?.code,tasks:n.tasks.filter(t=>t.branch===b&&(isManager||t.staff===me.staff_id)),candidates:isManager?n.candidates.filter(t=>t.branch===b):[],reviews:n.reviews.filter(t=>t.branch===b&&(isManager||t.staff===me.staff_id)),career:n.career.filter(t=>t.branch===b&&(isManager||t.staff===me.staff_id)),simulation:true}}
function post(d,me,b,parts,x,log,newId){let n=init(d),action=parts[1],id=+parts[2],act=parts[3],staff=people(d),now=new Date().toISOString(),ck=(v,m)=>{if(!v)throw Error(m)},mgr=()=>ck(me.role==='admin','限管理端'),reviewer=()=>ck(me.role==='reviewer','限獨立覆核端'),person=id=>staff.find(s=>s.staff_id===id&&s.current_branch_id===b),entry={id:newId(),branch:b,at:now},note=()=>{let reason=String(x.reason||'').trim();ck(reason.length>=2&&reason.length<=150,'請輸入2–150字示範理由');return reason};
if(action==='task'){ck(me.role==='staff','限員工本人');let s=person(me.staff_id),r=roles.find(r=>r.code===s?.code);ck(r&&x.code===r.code,'本人職務／館別不符');ck(!n.tasks.some(t=>t.staff===me.staff_id&&t.at.slice(0,10)===now.slice(0,10)),'每日工作清單已回報');let bio=window.VenueNext.get(d,me,b,'/identity');ck(bio.bio.status==='verified'&&bio.attendance.status==='on_duty','請先模擬驗證及上工');n.tasks.unshift({...entry,staff:me.staff_id,code:r.code,task:r.task,reason:note()})}
else if(action==='candidate'&&!id){mgr();ck(roles.some(r=>r.code===x.code),'職務無效');n.candidates.unshift({...entry,code:x.code,name:'示範候選人 '+entry.id,status:'待面試',score:null})}
else if(action==='candidate'){let q=n.candidates.find(t=>t.id===id&&t.branch===b);ck(q,'找不到候選人');if(act==='interview'){mgr();ck(q.status==='待面試'&&Number.isInteger(x.score)&&x.score>=0&&x.score<=100,'分數或狀態錯誤');q.score=x.score;q.status='待覆核'}else{reviewer();ck(q.status==='待覆核'&&['approve','reject'].includes(act),'不允許此轉換');ck(act!=='approve'||q.score>=75,'未達示範門檻');q.status=act==='approve'?'建議任用（待人工）':'不予推薦';q.reason=note()}}
else if(action==='review'&&!id){mgr();ck(person(+x.staff)&&Array.isArray(x.scores)&&x.scores.length===6&&x.scores.every(v=>Number.isInteger(v)&&v>=0&&v<=100),'評分或員工無效');let s=score(x.scores);n.reviews.unshift({...entry,staff:+x.staff,scores:x.scores,score:s,status:'待覆核',recommendation:s>=85?'人才發展候選':s>=75?'正常發展':'改善輔導建議'})}
else if(action==='review'){let q=n.reviews.find(t=>t.id===id&&t.branch===b);ck(q,'找不到考核');if(act==='approve'){reviewer();ck(q.status==='待覆核','尚未待覆核');q.status='已覆核';q.reason=note()}else if(act==='coach'){mgr();ck(q.status==='已覆核'&&q.score<75,'僅核准低績效可開輔導');q.status='輔導中';q.plan=note();q.days=30}else if(act==='close'){mgr();ck(q.status==='輔導中','沒有進行中輔導');q.status='輔導複評';q.closeReason=note()}else throw Error('無效考核操作')}
else if(action==='career'&&!id){ck(me.role==='staff'&&['專業軌','管理軌'].includes(x.track),'只有員工本人可申請職涯');ck(!n.career.some(t=>t.staff===me.staff_id&&t.status==='待覆核'),'已有待覆核申請');n.career.unshift({...entry,staff:me.staff_id,track:x.track,status:'待覆核',reason:note()})}
else if(action==='career'){reviewer();let q=n.career.find(t=>t.id===id&&t.branch===b);ck(q?.status==='待覆核'&&['approve','reject'].includes(act),'無待覆核申請');q.status=act==='approve'?'發展候選（非正式升遷）':'待改善';q.decision=note()}
else throw Error('未知企業操作');log(b,'enterprise.'+action,'enterprise',id||entry.id);return {ok:true}}
return {centers,roles,weights,criteria,grades,score,salary,get,post};
})();
