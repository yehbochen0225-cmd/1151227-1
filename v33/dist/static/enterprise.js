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
['資訊管理師','機房','系統維運及權限巡檢','維運檢查通過率',99.9,'access',7],
['停車管理員','停車場','車位狀態及安全巡檢','交接完整率',100,'twin',3],
['廚務人員','廚房','衛生查核及備餐交接','衛生查核率',100,'twin',2],
['行政專員','行政室','文件、契約與行政交接','文件完整率',100,'workflow',5],
['衛安保全督導','全館管制區','風險覆核與巡檢調度','高風險覆核率',100,'risk',3]
];
const roleOps=[
['節目場次','計畫主持場次','準時完成場次',['確認活動時程與場地','核對流程、參與者及安全引導','完成主持紀錄與交接'],['services','booking','workflow']],
['舞池互動任務','計畫互動任務','完成互動任務',['確認分區容量與安全','執行會員互動及秩序維護','回報區域異常與交接'],['services','twin','risk']],
['舞池表演場次','計畫演出場次','準時完成演出',['確認演出時段及舞台','完成彩排與音控協調','完成演出及現場交接'],['services','shifts','workflow']],
['陪聊服務','已同意服務單','完成服務單',['確認會員需求與雙方同意','確認服務界線與安全','完成服務、交接及回饋'],['services','booking','history']],
['會員需求單','應回覆需求','時限內已回覆',['確認會員權益與需求','核對可用服務及承諾','完成回覆並轉介客訴'],['services','tiers','workflow']],
['包廂交接','應交接包廂','完整交接包廂',['核對預約及訂金紀錄','檢查設備、場地及需求','核銷紀錄與清場交接'],['booking','twin','history']],
['音光設備測試','應測試設備','通過測試設備',['確認器材與用電安全','執行音量及燈光測試','回報故障與復測結果'],['maintenance','twin','workflow']],
['直播場次','已排播場次','依約完成場次',['確認節目與排播時間','完成模擬直播互動流程','結束場次、回饋及紀錄'],['live','history','ranking']],
['修繕工單','應處理工單','完整回報工單',['確認工單、區域許可及停用','回報修繕作業與材料','提交完工紀錄等待管理驗收'],['maintenance','access','twin']],
['迎賓任務','應接待任務','完成接待任務',['確認桌位、迎賓區與需求','執行接待或送餐支援','交接未完成需求'],['services','booking','workflow']],
['身分核驗','應覆核紀錄','完成覆核紀錄',['確認模擬核驗權限','核對出勤及異常紀錄','提交人工覆核與交接'],['identity','access','workflow']],
['安全巡檢','應巡檢區域','完成巡檢區域',['核對巡邏區域及班表','巡檢並回報安全事件','完成安全交接及升級通報'],['access','twin','workflow']],
['安全護送回報','應回報安全節點','完成安全回報',['確認公開活動、同意及安全方案','依原外出流程完成節點回報','確認安全離場及交接'],['outing','access','workflow']],
['風控案件','應覆核案件','完成覆核案件',['確認異常來源與審核權限','核對原始資料與雙方說明','紀錄處置建議，不自動裁決'],['risk','workflow','history']],
['吧台調飲','應製作示範單','正確完成示範單',['核對無酒精示範配方與需求','核對原料、製作及品質','紀錄耗損、核銷及交接'],['booking','twin','history']],
['庫存憑證','應盤點項目','相符盤點項目',['核對庫存清冊','抽查批次及憑證','回報差異並交管理覆核'],['expense','twin','workflow']],
['清消巡檢','應清消區域','完成清消區域',['確認清潔區域與安全','依清消清單執行','提報復原與交接'],['twin','maintenance','workflow']],
['派工調度','應處理派工','時限內完成派工',['核對人力、技能與班表','確認員工同意及跨館限制','完成調度交接與異常追蹤'],['shifts','support','workflow']],
['營運檢討','應檢討事項','完成檢討事項',['核對三館營運數據','檢討資源、風險及預算','提交決議及追蹤責任'],['planning','workflow','ledger']],
['人事案件','應處理人事案件','完整紀錄案件',['核對權限及職務資料','依招募、訓練、考核流程辦理','紀錄人工覆核及申訴通道'],['hcm','shifts','payroll']],
['帳務對帳','應核對交易','相符核對交易',['確認共同交易編號及原額','核對員工、公司分配及退款','提交差異及獨立覆核'],['ledger','history','finance']],
['系統維運','應檢查項目','通過檢查項目',['確認維運工作單與機房授權','執行備份、權限及服務復測','紀錄異常與交接'],['access','twin','workflow']],
['停車交接','應巡檢車位','完整巡檢車位',['確認車位與通行狀態','巡檢安全及異常','完成區域交接'],['twin','access','workflow']],
['廚房衛生查核','應查核項目','完成查核項目',['確認備餐及食材檢查','完成衛生與設備安全檢查','紀錄清潔及交接'],['twin','maintenance','workflow']],
['行政文件','應處理文件','完整歸檔文件',['確認文件權限及版本','核對契約或行政清單','完成歸檔及交接'],['workflow','hcm','expense']],
['高風險安全案件','應覆核案件','完成覆核案件',['確認重大安全事件與分工','核對處置、回報及安全狀態','提交覆核及改善追蹤'],['risk','access','workflow']]
];
const roles=raw.map((r,i)=>({code:'R'+String(i+1).padStart(2,'0'),name:r[0],zone:r[1],task:r[2],metric:r[3],target:r[4],route:r[5],center:r[6],ops:{unit:roleOps[i][0],planned:roleOps[i][1],done:roleOps[i][2],checks:roleOps[i][3],routes:roleOps[i][4]}}));
const weights=[25,20,15,15,15,10], criteria=['服務品質','任務完成','會員回饋','團隊合作','紀律與安全','學習發展'];
const grades=[32000,36000,42000,50000,60000,75000,95000,130000];
const score=s=>Math.round(s.reduce((v,n,i)=>v+n*weights[i]/100,0)*100)/100;
function salary(base,years,rate){return Math.round(base*(1+rate/100)**years)}
function init(d){if(!d.enterprise)d.enterprise={tasks:[],candidates:[],reviews:[],career:[]};if(!d.enterprise.roleReports)d.enterprise.roleReports=[];d.enterprise.training??=[];d.enterprise.compensation??=[];return d.enterprise}
const people=d=>Object.values(d.branches).flatMap(v=>v.staff);
const trainingTopics=['服務溝通與需求確認','安全界線與事件處理','預約排程及交接','職務技能與品質檢核','管理協作與領導'];
function trainingEvidence(d,b){let n=init(d),out=n.roleReports.filter(q=>q.branch===b).map(q=>({type:'report',id:q.id,staff:q.staff,label:'工作日報 #'+q.id+' · '+q.date}));for(let q of [...d.next.services,...(d.next.contextInteractions||[])].filter(q=>q.branch_id===b&&q.improvement)){out.push({type:q.kind?'context':'service',id:q.id,staff:q.staff_id,label:(q.kind==='booking'?'預約':q.kind==='live'?'直播':'服務')+'改善 #'+q.id+' · '+q.improvement.status})}return out}
const nextMonth=()=>{let [y,m]=window.VenueOps.period().split('-').map(Number);return new Date(Date.UTC(y,m,1)).toISOString().slice(0,7)};
function compensationView(d,me,b,n,staff){
 if(me.role==='member')return null;
 const O=window.VenueOps,scope=s=>me.role==='staff'?s.staff_id===me.staff_id:O.home(s.staff_id)===b;
 const rows=staff.filter(scope).map(s=>{let r=O.salary(s,undefined,d,nextMonth());return {id:s.staff_id,name:s.display_name,code:s.code,home:O.home(s.staff_id),years:1+s.staff_id%7,grade:r.grade,base:r.base,tenureIncrease:r.tenureIncrease,career:n.career.filter(q=>q.staff===s.staff_id&&q.status==='發展候選（非正式升遷）'&&!n.compensation.some(c=>c.career===q.id&&c.status!=='rejected')).map(q=>({id:q.id,track:q.track}))}});
 const ids=new Set(rows.map(r=>r.id));
 return {effective:nextMonth(),rows,changes:n.compensation.filter(q=>ids.has(q.staff)),rate:3};
}
function get(d,me,b){let n=init(d),staff=people(d),mine=staff.find(s=>s.staff_id===me.staff_id),isManager=['admin','reviewer'].includes(me.role);
return {centers,roles,weights,criteria,grades,compensation:compensationView(d,me,b,n,staff),trainingTopics,trainingEvidence:isManager?trainingEvidence(d,b):[],training:me.role==='member'?[]:n.training.filter(t=>t.branch===b&&(isManager||t.staff===me.staff_id)).map(t=>({...t,outcome:window.VenueNext.trainingOutcome(d,t)})),staff:me.role==='member'?[]:staff.filter(s=>isManager?s.current_branch_id===b:s.staff_id===me.staff_id).map(s=>({id:s.staff_id,name:s.display_name,code:s.code,years:1+s.staff_id%7,base:(window.VenueOps.policies.find(p=>p.code===s.code)?.base||32000)+(s.staff_id%3)*1500})),own:mine?.code,roleReports:me.role==='member'?[]:n.roleReports.filter(t=>t.branch===b&&(isManager||t.staff===me.staff_id)),tasks:n.tasks.filter(t=>t.branch===b&&(isManager||t.staff===me.staff_id)),candidates:isManager?n.candidates.filter(t=>t.branch===b):[],reviews:n.reviews.filter(t=>t.branch===b&&(isManager||t.staff===me.staff_id)),career:n.career.filter(t=>t.branch===b&&(isManager||t.staff===me.staff_id)),simulation:true}}
function post(d,me,b,parts,x,log,newId){let n=init(d),action=parts[1],id=+parts[2],act=parts[3],staff=people(d),now=new Date().toISOString(),ck=(v,m)=>{if(!v)throw Error(m)},mgr=()=>ck(me.role==='admin','限管理端'),reviewer=()=>ck(me.role==='reviewer','限獨立覆核端'),person=id=>staff.find(s=>s.staff_id===id&&s.current_branch_id===b),entry={id:newId(),branch:b,at:now},note=()=>{let reason=String(x.reason||'').trim();ck(reason.length>=2&&reason.length<=150,'請輸入2–150字示範理由');return reason};
if(action==='role-report'){ck(me.role==='staff','限員工本人');let s=person(me.staff_id),r=roles.find(r=>r.code===s?.code);ck(r&&x.code===r.code,'本人職務／館別不符');let day=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'});ck(!n.roleReports.some(t=>t.staff===me.staff_id&&t.date===day&&t.code===r.code),'本日職務報告已提交');let bio=window.VenueNext.get(d,me,b,'/identity');ck(bio.bio.status==='verified'&&bio.attendance.status==='on_duty','請先模擬驗證及上工');ck(Number.isInteger(x.planned)&&x.planned>=1&&x.planned<=10000&&Number.isInteger(x.done)&&x.done>=0&&x.done<=x.planned,'計畫與完成數不合法');ck(Array.isArray(x.checks)&&x.checks.length===3&&x.checks.every(v=>typeof v==='boolean'),'工作檢查項目不完整');n.roleReports.unshift({...entry,staff:me.staff_id,code:r.code,date:day,planned:x.planned,done:x.done,checks:x.checks,reason:note(),metric:r.metric,target:r.target})}
else if(action==='task'){ck(me.role==='staff','限員工本人');let s=person(me.staff_id),r=roles.find(r=>r.code===s?.code);ck(r&&x.code===r.code,'本人職務／館別不符');ck(!n.tasks.some(t=>t.staff===me.staff_id&&t.at.slice(0,10)===now.slice(0,10)),'每日工作清單已回報');let bio=window.VenueNext.get(d,me,b,'/identity');ck(bio.bio.status==='verified'&&bio.attendance.status==='on_duty','請先模擬驗證及上工');n.tasks.unshift({...entry,staff:me.staff_id,code:r.code,task:r.task,reason:note()})}
else if(action==='candidate'&&!id){mgr();ck(roles.some(r=>r.code===x.code),'職務無效');n.candidates.unshift({...entry,code:x.code,name:'示範候選人 '+entry.id,status:'待面試',score:null})}
else if(action==='candidate'){let q=n.candidates.find(t=>t.id===id&&t.branch===b);ck(q,'找不到候選人');if(act==='interview'){mgr();ck(q.status==='待面試'&&Number.isInteger(x.score)&&x.score>=0&&x.score<=100,'分數或狀態錯誤');q.score=x.score;q.status='待覆核'}else{reviewer();ck(q.status==='待覆核'&&['approve','reject'].includes(act),'不允許此轉換');ck(act!=='approve'||q.score>=75,'未達示範門檻');q.status=act==='approve'?'建議任用（待人工）':'不予推薦';q.reason=note()}}
else if(action==='review'&&!id){mgr();ck(person(+x.staff)&&Array.isArray(x.scores)&&x.scores.length===6&&x.scores.every(v=>Number.isInteger(v)&&v>=0&&v<=100),'評分或員工無效');let s=score(x.scores);n.reviews.unshift({...entry,staff:+x.staff,scores:x.scores,score:s,status:'待覆核',recommendation:s>=85?'人才發展候選':s>=75?'正常發展':'改善輔導建議'})}
else if(action==='review'){let q=n.reviews.find(t=>t.id===id&&t.branch===b);ck(q,'找不到考核');if(act==='approve'){reviewer();ck(q.status==='待覆核','尚未待覆核');q.status='已覆核';q.reason=note()}else if(act==='coach'){mgr();ck(q.status==='已覆核'&&q.score<75,'僅核准低績效可開輔導');q.status='輔導中';q.plan=note();q.days=30}else if(act==='close'){mgr();ck(q.status==='輔導中','沒有進行中輔導');q.status='輔導複評';q.closeReason=note()}else throw Error('無效考核操作')}
else if(action==='training'&&!id){mgr();let sid=+x.staff;ck(person(sid)&&trainingTopics.includes(x.topic),'員工或培訓項目無效');let ref=null;if(x.source){ck(typeof x.source==='string','來源格式錯誤');ref=trainingEvidence(d,b).find(q=>q.type+':'+q.id===x.source&&q.staff===sid);ck(ref,'證據必須屬於同館員工')}ck(!n.training.some(t=>t.staff===sid&&t.topic===x.topic&&['待員工確認','進行中','待覆核'].includes(t.status)),'已有相同培訓未結案');n.training.unshift({...entry,staff:sid,topic:x.topic,source:ref,plan:note(),status:'待員工確認',proposer:me.user_id,history:[{status:'待員工確認',at:now,actor:me.user_id}]})}
else if(action==='training'){let q=n.training.find(t=>t.id===id&&t.branch===b);ck(q,'找不到培訓紀錄');let reason=note();if(['accept','decline'].includes(act)){ck(me.role==='staff'&&me.staff_id===q.staff&&q.status==='待員工確認','限員工本人確認');q.status=act==='accept'?'進行中':'已婉拒';q.response=reason}else if(act==='submit'){ck(me.role==='staff'&&me.staff_id===q.staff&&q.status==='進行中','限員工本人提交');q.status='待覆核';q.result=reason}else if(['verify','return'].includes(act)){reviewer();ck(q.status==='待覆核'&&q.proposer!==me.user_id,'需獨立覆核待確認成果');q.status=act==='verify'?'已完成':'進行中';q.review=reason}else throw Error('未知培訓操作');q.history.push({status:q.status,at:now,actor:me.user_id,note:reason})}
else if(action==='compensation'&&!id){
 mgr();const O=window.VenueOps,s=staff.find(v=>v.staff_id===+x.staff),effective=nextMonth(),kind=x.kind;
 ck(s&&O.home(s.staff_id)===b,'限薪資歸屬館管理端');ck(['tenure','promotion'].includes(kind),'調整類型無效');
 ck(!n.compensation.some(q=>q.staff===s.staff_id&&q.effective===effective&&q.status!=='rejected'),'該員工生效月已有調整');
 const base=O.salary(s,undefined,d,effective);let increase,career=null;
 if(kind==='tenure'){ck(!n.compensation.some(q=>q.staff===s.staff_id&&q.kind==='tenure'&&q.effective.slice(0,4)===effective.slice(0,4)&&q.status!=='rejected'),'每年度最多一次年資調整');increase=Math.round(base.base*.03)}
 else{career=n.career.find(q=>q.id===+x.career&&q.staff===s.staff_id&&q.status==='發展候選（非正式升遷）');ck(career&&!n.compensation.some(q=>q.career===career.id&&q.status!=='rejected'),'需本人已覆核且未使用的職涯候選');ck(base.grade<8,'已達示範職級上限');increase=1500}
 n.compensation.unshift({...entry,staff:s.staff_id,kind,effective,increase,career:career?.id||null,track:career?.track||null,baseBefore:base.base,gradeBefore:base.grade,reason:note(),proposer:me.user_id,status:'pending'});
}
else if(action==='compensation'){
 reviewer();let q=n.compensation.find(v=>v.id===id&&v.branch===b);ck(q?.status==='pending'&&['approve','reject'].includes(act)&&q.proposer!==me.user_id,'需獨立覆核待確認調整');
 if(act==='approve')ck(q.effective===nextMonth(),'生效月份已變動，請退回重新提案');
 q.status=act==='approve'?'approved':'rejected';q.review=note();q.reviewer=me.user_id;q.reviewed_at=now;
}
else if(action==='career'&&!id){ck(person(me.staff_id),'本人職務／館別不符');ck(me.role==='staff'&&['專業軌','管理軌'].includes(x.track),'只有員工本人可申請職涯');ck(!n.career.some(t=>t.staff===me.staff_id&&t.status==='待覆核'),'已有待覆核申請');n.career.unshift({...entry,staff:me.staff_id,track:x.track,status:'待覆核',reason:note()})}
else if(action==='career'){reviewer();let q=n.career.find(t=>t.id===id&&t.branch===b);ck(q?.status==='待覆核'&&['approve','reject'].includes(act),'無待覆核申請');q.status=act==='approve'?'發展候選（非正式升遷）':'待改善';q.decision=note()}
else throw Error('未知企業操作');log(b,'enterprise.'+action,'enterprise',id||entry.id);return {ok:true}}
return {centers,roles,weights,criteria,grades,score,salary,get,post};
})();
