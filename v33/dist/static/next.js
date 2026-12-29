/* V3.2 整合增強：僅限本機示範。會員權益不以斗內、賭博或付費換取安全保障。 */
window.VenueNext=(()=>{
const tiers=[
 ['黃銅','BRONZE',0,7,1,'初次體驗','每季主題活動優先資訊'],
 ['白銀','SILVER',3,14,2,'熟悉場館','每季一次指定時段升級'],
 ['黃金','GOLD',7,21,3,'深度體驗','每季兩次主題活動保留名額'],
 ['鑽石','DIAMOND',12,30,4,'專屬支援','限定展演及經審核公開場地陪同'],
 ['VIP','VIP',20,45,5,'尊榮禮遇','優先協調專屬管家及限定活動'],
 ['VVIP','VVIP',30,60,6,'旗艦禮遇','跨館專案協調與策展禮遇']
].map((r,i)=>({tier_id:i+1,tier_name:r[0],tier_code:r[1],points:r[2],advance_days:r[3],reschedule_limit:r[4],tag:r[5],season:r[6]}));
const catalog=[
['入館迎賓導覽',1,'R10','場館'],['桌遊教學',1,'R01','活動'],['桌遊活動助理',1,'R02','活動'],['包廂影音協助',1,'R06','KTV'],['無酒精特調介紹',1,'R15','酒吧'],['公開直播觀賞',1,'R08','展演'],['設備使用指引',1,'R07','技術'],['無障礙動線協助',1,'R10','場館'],
['季節主題桌遊',2,'R01','活動'],['指定時段包廂升級',2,'R06','KTV'],['迎賓與家賓接待',2,'R04','接待'],['主題特調體驗',2,'R15','酒吧'],
['小型展演策劃',3,'R08','展演'],['貴賓桌邊服務',3,'R05','接待'],['音響與燈光預設',3,'R07','技術'],['跨館一般預約協調',3,'R18','場館'],
['公開展演陪同',4,'R13','外出安全'],['公開展覽導覽支援',4,'R13','外出安全'],['專屬包廂管家',4,'R06','KTV'],['限定主播節目互動',4,'R08','展演'],['季節活動禮賓',4,'R10','接待'],
['專案活動督導',5,'R03','活動'],['大型聚會流程協調',5,'R18','場館'],['專屬公關接待協調',5,'R04','接待'],['公開活動安全護送',5,'R13','外出安全'],['客製音響支援',5,'R07','技術'],
['跨館旗艦活動策劃',6,'R19','場館'],['三館展演協作',6,'R08','展演'],['專案事件風險協調',6,'R14','安全'],['大型公開活動安全協調',6,'R13','外出安全'],['專屬非營利主題活動協作',6,'R03','活動'],['全館場地與技術整合',6,'R19','場館'],['停車接待與泊車協助',1,'R23','停車'],['廚房備餐／過敏原詢問',1,'R24','餐務'],['公開活動安全協調',4,'R26','安全']
].map((r,i)=>({id:i+1,name:r[0],tier:r[1],role:r[2],category:r[3],offsite:r[3]==='外出安全',offer:i%3===0?'季節禮遇':i%3===1?'限定名額':'預約服務'}));

// Versioned demonstration entitlements and seasonal campaigns; no purchase requirement.
const privileges=[
 ['迎賓探索',1,1,0,0,'一般服務、導覽與無酒精飲品介紹'],
 ['生活玩家',2,2,0,0,'指定時段優先、主題桌遊及影音體驗'],
 ['金卡雅聚',3,3,0,0,'小型展演、桌邊服務及跨館預約協調'],
 ['鑽石優享',4,4,1,120,'場館管家、限定主播互動及公開陪同'],
 ['尊榮專案',5,5,2,180,'專人活動協調、優先公關接待及公開護送'],
 ['旗艦策展',6,6,3,240,'跨館專案、旗艦展演策劃及大型公開活動']
].map((r,i)=>({tier:i+1,title:r[0],seasonQuota:r[1],guestSlots:r[2],outings:r[3],maxMinutes:r[4],description:r[5]}));
const seasons=[
 {id:'spring',name:'春日花宴',period:'03/01–05/31',subtitle:'春花、茶席與藝文探索',palette:'#765447'},
 {id:'summer',name:'盛夏海風',period:'06/01–08/31',subtitle:'清涼特調、音樂與互動遊戲',palette:'#176c87'},
 {id:'autumn',name:'秋收藝術季',period:'09/01–11/30',subtitle:'秋色手作、展演與雅聚',palette:'#a05a30'},
 {id:'winter',name:'冬日暖聚',period:'12/01–02/末',subtitle:'暖飲、影音與冬季聚會',palette:'#365b7d'},
 {id:'christmas',name:'聖誕星光祭',period:'12/15–12/31',subtitle:'松綠、金色燈火與節慶相聚',palette:'#a02d3d'}
];
const campaignNames=[
 ['春日迎賓花茶','春季桌遊體驗','春花包廂影音升級','花藝展演禮賓','春日聚會策劃','三館春季藝文策展'],
 ['夏日無酒精特調','清涼桌遊交流','夏夜影音體驗','夏季展演專席','夏夜主題聚會策劃','三館夏日展演協作'],
 ['秋日迎賓暖茶','秋收桌遊主題','秋季包廂燈光體驗','秋日藝術展演禮賓','秋季雅聚活動策劃','三館秋季藝術專案'],
 ['冬日迎賓暖飲','冬季桌遊同樂','暖冬包廂影音體驗','冬季展演禮賓','冬日團聚專案','三館冬季旗艦策展'],
 ['聖誕迎賓暖飲','聖誕桌遊交換祝福','聖誕包廂燈光升級','聖誕星光展演禮賓','聖誕限定聚會策劃','三館聖誕旗艦專案']
];
const campaignRoles=['R15','R01','R06','R08','R03','R19'];
for(let [j,season] of seasons.entries())for(let [i,name] of campaignNames[j].entries())catalog.push({id:100+j*10+i+1,name,tier:i+1,role:campaignRoles[i],category:season.name,season:season.id,offsite:false,offer:'季節免費體驗'});
for(let [i,r] of [
 ['公共公園文化散策',4],['公開市集導覽',4],['公開美術館活動',4],['公共節慶場地導覽',5],['公開音樂展演支援',5],['大型公共文化節協調',6]
].entries())catalog.push({id:200+i,name:r[0],tier:r[1],role:'R13',category:'外出安全',offsite:true,offer:'限定公開陪同'});
function seasonInfo(day=date()){let m=+day.slice(5,7),n=+day.slice(8,10),active=m>=3&&m<=5?'spring':m>=6&&m<=8?'summer':m>=9&&m<=11?'autumn':'winter';return m===12&&n>=15?[active,'christmas']:[active]}
const seasonYear=(id,day=date())=>id==='winter'&&+day.slice(5,7)<3?+day.slice(0,4)-1:+day.slice(0,4);
const quarterKey=(day=date())=>day.slice(0,4)+'-Q'+Math.ceil(+day.slice(5,7)/3);
const liveOrder=q=>!['cancelled','declined','completed'].includes(q.status);
function memberQuota(d,me){if(me.role!=='member')return null;let t=privileges[me.member.tier_id-1],orders=d.next.services.filter(q=>q.member_id===me.member_id&&!['cancelled','declined'].includes(q.status));return {season:Object.fromEntries(seasons.map(s=>[s.id,Math.max(0,t.seasonQuota-orders.filter(q=>q.season===s.id&&q.campaign_year===seasonYear(s.id)).length)])),outings:Math.max(0,t.outings-orders.filter(q=>q.offsite&&quarterKey(new Date(q.created_at).toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}))===quarterKey()).length)}}

const seedMembers=[['member',1],['member2',2],['member3',3],['member4',4],['member5',5],['member6',6]];
const members=()=>seedMembers.map(([account,id])=>({account,id,tier:id}));
const status={requested:'待員工同意',accepted:'待管理審核',approved:'已核准',active:'服務進行',completed:'已完成',cancelled:'已取消',declined:'員工婉拒',alert:'安全警報',resolved:'已處理',locked:'已鎖定',verified:'已驗證',unverified:'待驗證',on_duty:'上工',off_duty:'下工',resting:'休息中',entered:'已進入機房',exited:'待查核',closed:'已查核結案',denied:'已拒絕',stop_requested:'安全停止待回報',stopped:'安全離場待查核'};
const rules=[
['會員禮遇','tiers','benefits','requested','approved/declined','資格覆核','管理端','參與點數達標；斗內不計入'],
['服務與外出','services','service_orders','requested','accepted/declined','同意／婉拒','員工本人','自願承接，不影響薪酬'],
['服務與外出','services','service_orders','accepted','approved/cancelled','管理核准／取消','管理端','公開場所、工作時段與安全確認'],
['服務與外出','services','service_orders','approved','active','開始服務','員工本人','外出須模擬驗證及出發回報'],
['服務與外出','services','service_orders','active','completed','返館完成','員工本人','外出須出發、抵達、返館三次回報'],
['服務與外出','services','service_orders','active','alert','3/9/15 分鐘警報','系統／員工','失聯分級；可主動求助'],
['服務與外出','services','service_orders','alert','active','確認恢復','管理端','員工已回報安全後管理覆核'],
['服務與外出','services','service_orders','active/alert','stop_requested','緊急停止','員工／管理端','安全優先，無需驗證'],['外出安全','outing','service_orders','stop_requested','stopped','安全離場回報','員工本人','不得在未確認安全前自動結案'],['外出安全','outing','service_orders','stopped','cancelled','查核結案','管理端','保留安全停止記錄'],
['身分驗證','identity','biometrics','unverified','verified/locked','模擬驗證','員工本人','連續三次失敗鎖定'],
['身分驗證','identity','biometrics','locked','unverified','人工覆核解鎖','管理端','紀錄理由；不自動驗證'],
['出勤','identity','attendance','off_duty','on_duty','上工打卡','員工本人','已驗證狀態'],
['出勤','identity','attendance','on_duty','off_duty','下工打卡','員工本人','安全下工，不以鎖定阻擋'],['出勤休息','identity','attendance','on_duty','resting','開始休息','員工本人','模擬工作 240 分鐘警報'],['出勤休息','identity','attendance','resting','on_duty','休息完成','員工本人','模擬 30 分鐘休息']];
let now=()=>new Date().toISOString(),date=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'});
function init(d){
 if(!d.next){d.next={services:[],upgrades:[],bio:{},attendance:{},participation:{},plan:{},events:[]};for(let [a,id] of seedMembers){let p=d.profiles[a]||{user_id:302+id,username:'member-'+String(id).padStart(4,'0'),role:'member',member_id:id,home_branch_id:1,staff_id:null,current_branch_id:null,member:{member_id:id,user_id:302+id,home_branch_id:1,display_name:'會員 M'+String(id).padStart(4,'0'),leaderboard_opt_in:0,status:'active'}};p.member.tier_id=id;p.member.tier_name=tiers[id-1].tier_name;p.member.advance_days=tiers[id-1].advance_days;p.member.points=tiers[id-1].points;d.profiles[a]=p}
 }
 d.next.rightsCases??=[];d.next.access??=[];d.next.contextInteractions??=[];d.next.memberPreferences??={};for(let br of Object.values(d.branches))for(let person of br.staff)bio(d,person.staff_id);if(!d.profiles.escort){d.profiles.escort={...d.profiles.staff,user_id:15,username:'staff-013',staff_id:13,current_branch_id:1}}d.tiers=tiers;for(let p of Object.values(d.profiles))if(p.role==='member'){let t=tiers[p.member.tier_id-1]||tiers[0];Object.assign(p.member,{tier_name:t.tier_name,advance_days:t.advance_days})}
 return d;
}
const restrictedRoles={server_room:['R19','R22','R09','R07'],security:['R19','R14','R26'],admin:['R19','R20','R21','R22','R25'],kitchen:['R19','R24']};
const isStaff=(d,id)=>Object.values(d.branches).flatMap(b=>b.staff).find(s=>s.staff_id===id);
const bio=(d,id)=>{let q=d.next.bio[id]||(d.next.bio[id]={id,staff_id:id,status:'unverified',failures:0,method:null,updated_at:null});if(!q.methods){q.methods={face:{enrolled:true,verified_at:null},fingerprint:{enrolled:true,verified_at:null}};if(q.status==='verified'&&q.updated_at){let method=q.method==='face'?'face':'fingerprint';q.methods[method].verified_at=q.updated_at}}return q};
const fresh=(q,method)=>q.status==='verified'&&q.methods[method]?.verified_at&&Date.now()-Date.parse(q.methods[method].verified_at)<300000;
const anyFresh=q=>fresh(q,'face')||fresh(q,'fingerprint');

const attendance=(d,id)=>d.next.attendance[id]||(d.next.attendance[id]={id,staff_id:id,status:'off_duty',updated_at:null});
const event=(d,me,b,type,id,from,to,reason)=>{d.next.events.unshift({id:++d.seq,branch_id:b,type,target_id:id,from,to,actor_id:me.user_id,reason,at:now()});d.revision++};
const memberProfile=(d,id)=>Object.values(d.profiles).find(p=>p.member_id===id);
function check(x,msg){if(!x)throw Error(msg)}
function role(me,...rs){check(rs.includes(me.role),'此角色無權操作')}
const memberOwned=(me,q)=>me.role==='member'?q.member_id===me.member_id:me.role==='staff'?q.staff_id===me.staff_id:true;
// Service interaction data uses the existing service order ID. No separate duplicate order or score ledger.
const interactionPolicy={
 goals:['一般服務','清楚引導與說明','活動參與與技巧','節奏協調','動線與座位協助'],
 pace:['一般節奏','較慢並清楚說明','保留自主空間'],
 dimensions:{member:['需求符合','說明清楚','尊重服務界線'],staff:['需求表達清楚','互動尊重','安全合作']},
 issues:{none:'無明顯問題',expectation:'需求或期待落差',wait:'等待時間過長',communication:'溝通與說明不足',handover:'服務／交接未完成',boundary:'不當要求或界線疑慮',safety:'安全疑慮',accessibility:'動線或可及性問題',other:'其他需協調事項'},
 actions:['澄清服務範圍','改善等待與排程','改善交接與服務流程','教育訓練與溝通','安全與界線處置','動線或可及性改善','轉介既有交易爭議流程'],
 clarifications:['服務範圍需確認','服務節奏需確認','場地與動線需確認'],responseTargetMinutes:30, scoreScale:5
};
const closedService=q=>['completed','cancelled','declined'].includes(q.status);
const interactionStaff=q=>q.feedback?.staff,interactionMember=q=>q.feedback?.member;
function serviceTimeline(d,q){
 const ev=d.next.events.filter(e=>e.type==='service_orders'&&e.target_id===q.id&&e.to!==e.from).slice().reverse();
 let events=[{stage:'requested',at:q.created_at}];
 for(let e of ev)if(e.from!=='created')events.push({stage:e.to,at:e.at,seq:e.id});
 for(let e of d.next.events.filter(e=>e.type==='service_interaction'&&e.target_id===q.id&&['clarification_requested','preference_revised'].includes(e.to)))events.push({stage:e.to,at:e.at,seq:e.id});
 return events.sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||(a.seq||0)-(b.seq||0));
}
function serviceInteraction(d,q,me){
 const manager=['admin','reviewer'].includes(me.role),timeline=serviceTimeline(d,q),response=timeline.find(e=>['accepted','declined'].includes(e.stage)),started=timeline.find(e=>e.stage==='active'),ended=timeline.find(e=>e.stage==='completed'),at=t=>t?Date.parse(t.at):NaN,minutes=(a,b)=>Number.isFinite(at(a)+at(b))?Math.max(0,Math.round((at(b)-at(a))/60000)):null;
 const member=interactionMember(q),staff=interactionStaff(q),im=q.improvement;
 const tips=d.branches[q.branch_id].tips.filter(t=>t.service_ref===q.id&&t.member_id===q.member_id&&t.staff_id===q.staff_id).map(t=>({tx:t.gateway_tx_id,gross:t.gross_tip,employee:t.employee_minor,company:t.company_minor,status:t.status,net:t.status==='refunded'?0:t.gross_tip}));
 return {preferences:q.preferences||null,preferenceVersion:q.preferenceVersion||1,clarification:q.clarification||null,timeline,responseMinutes:minutes(timeline[0],response),serviceMinutes:minutes(started,ended),submitted:{member:!!member,staff:!!staff},feedback:manager?{member:member||null,staff:staff||null}:{[me.role]:q.feedback?.[me.role]||null},improvement:im?manager?im:{status:im.status,updated_at:im.updated_at}:null,transactions:tips};
}
function interactionSummary(orders,manager){
 const closed=orders.filter(q=>closedService(q)),responded=orders.filter(q=>q.interaction.timeline.some(e=>['accepted','declined'].includes(e.stage))),eligible=orders.filter(q=>q.status==='requested'||responded.includes(q)),completed=orders.filter(q=>q.status==='completed'),accepted=orders.filter(q=>{let a=q.interaction.timeline,last=a.findLastIndex(e=>e.stage==='requested');return a.slice(last+1).some(e=>e.stage==='accepted')}),acceptedClosed=accepted.filter(q=>closedService(q)),mins=responded.map(q=>q.interaction.responseMinutes).filter(Number.isFinite).sort((a,b)=>a-b),med=mins.length?mins.length%2?mins[Math.floor(mins.length/2)]:(mins[mins.length/2-1]+mins[mins.length/2])/2:null;
 const result={requests:orders.length,waitingOverTarget:orders.filter(q=>q.status==='requested'&&Date.now()-Date.parse(q.interaction.timeline.findLast(e=>['requested','preference_revised'].includes(e.stage))?.at||q.created_at)>interactionPolicy.responseTargetMinutes*60000).length,clarificationPending:orders.filter(q=>q.status==='requested'&&q.interaction.clarification?.status==='pending').length,responded:responded.length,responseEligible:eligible.length,medianResponseMinutes:med,responseWithinTarget:mins.filter(n=>n<=interactionPolicy.responseTargetMinutes).length,responseMeasured:mins.length,completed:completed.length,completedEligible:completed.filter(q=>acceptedClosed.includes(q)).length,acceptedClosed:acceptedClosed.length,closed:closed.length,dualFeedback:closed.filter(q=>q.interaction.submitted.member&&q.interaction.submitted.staff).length,memberFeedback:closed.filter(q=>q.interaction.submitted.member).length,staffFeedback:closed.filter(q=>q.interaction.submitted.staff).length,openImprovements:orders.filter(q=>q.interaction.improvement&&q.interaction.improvement.status!=='closed').length};
 if(manager){
  result.issues=Object.entries(interactionPolicy.issues).filter(([k])=>k!=='none').map(([code,label])=>({code,label,count:orders.filter(q=>[q.interaction.feedback.member,q.interaction.feedback.staff].some(f=>f?.issue===code)).length}));
  result.quality=Object.fromEntries(['member','staff'].map(r=>{let f=completed.map(q=>q.interaction.feedback[r]).filter(x=>Array.isArray(x?.scores));return [r,{count:f.length,averages:interactionPolicy.dimensions[r].map((_,i)=>f.length?Math.round(f.reduce((n,x)=>n+x.scores[i],0)/f.length*100)/100:null)}]}));
 }
 return result;
}
function feedbackAction(d,me,q,act,x){
 const e=(from,to,why)=>event(d,me,q.branch_id,q.kind?'context_interaction':'service_interaction',q.id,from,to,why);
 const note=String(x.note||'').trim();check(note.length<=150,'回饋最多150字（勿輸入真實個資）');
 if(act==='feedback'){
  role(me,'member','staff');check(closedService(q),'服務結束後才可提交回饋');q.feedback??={};check(!q.feedback[me.role],'本方回饋已提交');
  check(Object.hasOwn(interactionPolicy.issues,x.issue),'請選擇問題類型');let scores=q.status==='completed'?x.scores:null;
  check(scores===null||Array.isArray(scores)&&scores.length===3&&scores.every(n=>Number.isInteger(n)&&n>=1&&n<=5),'三項評分須為1至5分');
  if(q.status==='completed')check(Array.isArray(scores),'完成服務須填寫三項評分');
  const need=x.followup===true||x.issue!=='none'||(scores||[]).some(n=>n<=2);
  q.feedback[me.role]={scores,issue:x.issue,note,followup:need,at:now()};e('not_submitted',me.role+'_submitted','本方已回饋');
  if(need){let old=q.improvement;let history=old?.history||[];if(old&&(old.status!=='open'||old.proposal))history.push({status:old.status,action:old.action,proposal:old.proposal,reviewNote:old.reviewNote,updated_at:old.updated_at});q.improvement={status:'open',updated_at:now(),history};e(old?.status||'none','open','回饋需人工協調')}
  return {};
 }
 let im=q.improvement;check(im,'尚無改善案件');
 if(act==='improve'){role(me,'admin');check(im.status==='open','非待提出改善狀態');check(interactionPolicy.actions.includes(x.action)&&note.length>=2,'請選擇改善措施及填寫說明');im.status='review';im.action=x.action;im.proposal=note;im.handler=me.user_id;im.reviewNote=null;im.updated_at=now();e('open','review','管理提出改善')}
 else if(act==='review_improvement'||act==='return_improvement'){role(me,'reviewer');check(im.status==='review'&&im.handler!==me.user_id,'須由獨立覆核端處理');check(note.length>=2,'請填寫覆核說明');im.reviewNote=note;im.reviewer=me.user_id;im.status=act==='review_improvement'?'closed':'open';if(im.status==='open'){im.history??=[];im.history.push({status:'returned',action:im.action,proposal:im.proposal,reviewNote:note,updated_at:now()});im.action=null;im.proposal=null}im.updated_at=now();e('review',im.status,'獨立覆核')}
 else throw Error('未知互動動作');
 return {};
}
// Only verified booking assignments or explicitly accepted demo live interactions qualify.
const contextPolicy=kind=>({...interactionPolicy,dimensions:kind==='booking'?{member:['預約需求符合','服務與交接清楚','互動尊重'],staff:['需求清楚','時間與流程配合','互動尊重']}:{member:['互動內容符合','互動說明清楚','尊重與安全'],staff:['互動需求清楚','互動尊重','安全合作']}});
const contextEvent=(d,me,q,from,to,reason)=>event(d,me,q.branch_id,'context_interaction',q.id,from,to,reason);
function newContext(d,me,kind,ref,b,mid,sid,status,title){
 let old=d.next.contextInteractions.find(q=>q.kind===kind&&q.source_id===ref&&q.member_id===mid&&q.staff_id===sid&&q.branch_id===b);if(old)return old;
 let q={id:++d.seq,kind,source_id:ref,branch_id:b,member_id:mid,staff_id:sid,status,title,created_at:now()};d.next.contextInteractions.unshift(q);contextEvent(d,me,q,'created',status,kind==='booking'?'完成指定員工預約':'會員自願申請模擬直播互動');return q;
}
function bookingContexts(d,me,b,rows){for(let q of rows)if(q.status==='completed'&&q.staff_id&&q.assignment_status==='accepted')newContext(d,me,'booking',q.booking_id,b,q.member_id,q.staff_id,'completed',q.room||q.booking_no)}
function liveCloseContexts(d,me,session){for(let q of d.next.contextInteractions.filter(q=>q.kind==='live'&&q.source_id===session.id&&['requested','accepted'].includes(q.status))){let from=q.status;q.status=from==='accepted'&&session.status==='ended'?'completed':'cancelled';contextEvent(d,me,q,from,q.status,'直播場次結束或停止')}}
function contextGet(d,me,b,kind){
 check(['booking','live'].includes(kind),'互動來源無效');const manager=['admin','reviewer'].includes(me.role),p=contextPolicy(kind),all=d.next.contextInteractions.filter(q=>q.kind===kind&&q.branch_id===b&&memberOwned(me,q));
 const rows=all.map(q=>{let {feedback,improvement,...base}=q;let tips=d.branches[b].tips.filter(t=>t.member_id===q.member_id&&t.staff_id===q.staff_id&&(kind==='booking'?t.booking_ref===q.source_id:t.session_id===q.source_id)).map(t=>({tx:t.gateway_tx_id,gross:t.gross_tip,employee:t.employee_minor,company:t.company_minor,status:t.status,net:t.status==='refunded'?0:t.gross_tip}));let timeline=d.next.events.filter(e=>e.type==='context_interaction'&&e.target_id===q.id&&!['member_submitted','staff_submitted','open','review','closed'].includes(e.to)).slice().reverse().map(e=>({stage:e.to,at:e.at}));if(kind==='live'&&me.role==='staff')delete base.member_id;return {...base,member_name:kind==='live'&&!manager?'會員互動 #'+q.id:memberProfile(d,q.member_id)?.member?.display_name||'示範會員',staff_name:isStaff(d,q.staff_id)?.display_name||'員工',interaction:{timeline,submitted:{member:!!feedback?.member,staff:!!feedback?.staff},feedback:manager?feedback||{}:{[me.role]:feedback?.[me.role]||null},improvement:improvement?manager?improvement:{status:improvement.status,updated_at:improvement.updated_at}:null,transactions:tips}}});
 let closed=rows.filter(closedService),completed=rows.filter(q=>q.status==='completed'),summary={total:rows.length,completed:completed.length,closed:closed.length,dual:closed.filter(q=>q.interaction.submitted.member&&q.interaction.submitted.staff).length,member:closed.filter(q=>q.interaction.submitted.member).length,staff:closed.filter(q=>q.interaction.submitted.staff).length,open:rows.filter(q=>q.interaction.improvement&&q.interaction.improvement.status!=='closed').length,pending:rows.filter(q=>q.status==='requested').length};
 if(manager){summary.quality=Object.fromEntries(['member','staff'].map(r=>{let f=completed.map(q=>q.interaction.feedback[r]).filter(x=>Array.isArray(x?.scores));return [r,{count:f.length,averages:p.dimensions[r].map((_,i)=>f.length?Math.round(f.reduce((n,x)=>n+x.scores[i],0)/f.length*100)/100:null)}]}));summary.issues=Object.entries(p.issues).filter(([k])=>k!=='none').map(([code,label])=>({label,count:rows.filter(q=>[q.interaction.feedback.member,q.interaction.feedback.staff].some(f=>f?.issue===code)).length}))}
 return {rows,p,summary};
}
function contextPost(d,me,b,parts,x){
 let id=+parts[1],act=parts[2];
 if(parts.length===1){
  if(x.kind==='booking'){role(me,'member','staff');let rows=d.branches[b].bookings.filter(q=>q.booking_id===x.source_id&&q.staff_id===x.staff_id&&q.status==='completed'&&q.assignment_status==='accepted'&&memberOwned(me,q));check(rows.length===1,'僅本人已完成且員工已同意的預約可回饋');bookingContexts(d,me,b,rows);return {}}
  role(me,'member');check(x.kind==='live'&&x.ack===true,'請確認自願模擬互動');let session=d.live.sessions.find(s=>s.id===x.source_id&&s.branch_id===b&&s.status==='live');check(session,'僅開播中且本館場次可申請');check(!d.next.contextInteractions.some(q=>q.kind==='live'&&q.source_id===session.id&&q.member_id===me.member_id),'已申請本場次互動');newContext(d,me,'live',session.id,b,me.member_id,session.host_id,'requested',session.title);return {};
 }
 let q=d.next.contextInteractions.find(q=>q.id===id&&q.branch_id===b);check(q&&memberOwned(me,q),'互動案件不存在或無權操作');
 if(act==='withdraw'){role(me,'member','staff');check(q.kind==='live'&&['requested','accepted'].includes(q.status),'此互動不可撤回');let from=q.status;q.status='cancelled';contextEvent(d,me,q,from,q.status,'本方自願撤回互動');return {}}
 if(['accept','decline'].includes(act)){role(me,'staff');check(q.kind==='live'&&q.status==='requested'&&d.live.sessions.some(s=>s.id===q.source_id&&s.status==='live'),'非待確認直播互動');let from=q.status;q.status=act==='accept'?'accepted':'declined';contextEvent(d,me,q,from,q.status,act==='accept'?'主播同意示範互動':'主播自願婉拒');return {}}
 return feedbackAction(d,me,q,act,x);
}
// Lifecycle is derived from real demo source records, not tips or inferred contact events.
const interactionKinds=['onsite','offsite','seasonal','booking','live'];
const kindOf=q=>q.kind||(q.season?'seasonal':q.offsite?'offsite':'onsite');
const stampValue=t=>t&&Number.isFinite(Date.parse(t))?Date.parse(t):NaN;
function completionEvidence(d,q){
 if(q.status!=='completed')return null;
 const n=d.next;
 if(q.kind==='booking'){let b=d.branches[q.branch_id].bookings.find(v=>v.booking_id===q.source_id&&v.staff_id===q.staff_id&&v.member_id===q.member_id&&v.status==='completed'&&v.assignment_status==='accepted');return b?(b.completed_at||d.flow_logs.find(e=>e.type==='bookings'&&e.branch===q.branch_id&&e.id===q.source_id&&e.to_status==='completed'&&e.from_status==='in_progress')?.changed_at||null):null;}
 return n.events.find(e=>e.branch_id===q.branch_id&&e.target_id===q.id&&e.type===(q.kind==='live'?'context_interaction':'service_orders')&&e.to==='completed'&&(q.kind!=='live'||e.from==='accepted'))?.at||null;
}
function lifecycle(d,me,b,clock=Date.now()){
 role(me,'member','admin','reviewer');const member=me.role==='member',r=d.branches[b],n=d.next,rows=[],cut=clock-90*86400000;
 const own=q=>!member||q.member_id===me.member_id,within=t=>{let v=stampValue(t);return v>=cut&&v<=clock};
 const add=(kind,ref,mid,at,status,feedback)=>rows.push({kind,ref,member_id:mid,at:at||null,status,feedbackUnits:feedback.length,memberFeedback:feedback.filter(q=>q.feedback?.member).length,staffFeedback:feedback.filter(q=>q.feedback?.staff).length,improvements:feedback.filter(q=>q.improvement).length,improvementsClosed:feedback.filter(q=>q.improvement?.status==='closed').length});
 for(let q of n.services.filter(q=>q.branch_id===b&&own(q)))add(kindOf(q),q.id,q.member_id,q.created_at,q.status,closedService(q)?[q]:[]);
 for(let q of n.contextInteractions.filter(q=>q.branch_id===b&&q.kind==='live'&&own(q)))add('live',q.source_id,q.member_id,q.created_at,q.status,closedService(q)?[q]:[]);
 const bookings=new Map();for(let q of r.bookings.filter(own)){let key=q.booking_id+':'+q.member_id;if(!bookings.has(key))bookings.set(key,[]);bookings.get(key).push(q)}
 for(let group of bookings.values()){
  let q=group[0],created=q.created_at||d.flow_logs.find(e=>e.branch===b&&e.type==='bookings'&&e.id===q.booking_id&&e.from_status==='created')?.changed_at||r['audit-logs'].find(e=>e.action_code==='booking.created'&&e.target_pk===q.booking_id)?.created_at||(q.payment_id&&!r.bookings.some(a=>a.payment_id===q.payment_id&&a.booking_id!==q.booking_id)?r.payments.find(p=>p.payment_id===q.payment_id&&p.member_id===q.member_id&&p.channel_type==='deposit')?.created_at:null);
  let feedback=n.contextInteractions.filter(v=>v.kind==='booking'&&v.branch_id===b&&v.source_id===q.booking_id&&v.member_id===q.member_id&&group.some(a=>a.staff_id===v.staff_id&&a.status==='completed'&&a.assignment_status==='accepted'));
  add('booking',q.booking_id,q.member_id,created,q.status,feedback);
 }
 let cohort=rows.filter(q=>within(q.at)),summary=interactionKinds.map(kind=>{let v=cohort.filter(q=>q.kind===kind),sum=k=>v.reduce((a,q)=>a+q[k],0),completed=v.filter(q=>q.status==='completed').length,ended=v.filter(q=>['cancelled','declined'].includes(q.status)).length;return {kind,requests:v.length,completed,ended,pending:v.length-completed-ended,feedbackUnits:sum('feedbackUnits'),memberFeedback:sum('memberFeedback'),staffFeedback:sum('staffFeedback'),improvements:sum('improvements'),improvementsClosed:sum('improvementsClosed')}});
 let result={windowDays:90,asOf:new Date(clock).toISOString(),summary,unknownDates:rows.filter(q=>!Number.isFinite(stampValue(q.at))).length};
 if(member){result.total=rows.length;result.history=rows.sort((a,b)=>(stampValue(b.at)||0)-(stampValue(a.at)||0)||b.ref-a.ref).slice(0,20).map(({member_id,...q})=>q);return result}
 // Closed case is independent review, not proven effectiveness. Only mature cases count.
 const cases=[...n.services,...n.contextInteractions].filter(q=>q.branch_id===b&&q.improvement),mature=cases.filter(q=>q.improvement.status==='closed'&&within(q.improvement.updated_at)&&clock-stampValue(q.improvement.updated_at)>=30*86400000);
 const followed=mature.filter(q=>rows.some(v=>v.member_id===q.member_id&&v.kind===kindOf(q)&&v.ref!==(q.source_id||q.id)&&v.status==='completed'&&stampValue(v.at)>stampValue(q.improvement.updated_at)&&stampValue(v.at)<=stampValue(q.improvement.updated_at)+30*86400000));
 result.improvement={open:cases.filter(q=>q.improvement.status!=='closed').length,closed90:cases.filter(q=>q.improvement.status==='closed'&&within(q.improvement.updated_at)).length,returnedOrReopened:cases.filter(q=>q.improvement.history?.length).length,mature:mature.length,followed:followed.length};return result;
}
// Compare the same employee, venue and service category. Never expose individual feedback.
function trainingOutcome(d,t,clock=Date.now()){
 const anchor=t.history?.findLast(q=>q.status==='已完成')?.at,at=stampValue(anchor),days=30*86400000;
 if(t.status!=='已完成'||!Number.isFinite(at)||at>clock)return null;
 const scoped=[...d.next.services,...d.next.contextInteractions].filter(q=>q.branch_id===t.branch&&q.staff_id===t.staff),own=scoped.filter(q=>q.status==='completed');
 const source=t.source&&['service','context'].includes(t.source.type)?scoped.find(q=>q.id===t.source.id):null;
 const kinds=source?[kindOf(source)]:interactionKinds;
 const mature=clock>=at+days,rows=kinds.map(kind=>{
  let samples=own.filter(q=>kindOf(q)===kind).map(q=>({completed:stampValue(completionEvidence(d,q)),feedback:q.feedback?.member,member:q.member_id})).filter(q=>Number.isFinite(q.completed)&&q.completed<=clock);
  const valid=(f,min,max)=>Array.isArray(f?.scores)&&f.scores.length===3&&f.scores.every(v=>Number.isInteger(v)&&v>=1&&v<=5)&&stampValue(f.at)>=min&&stampValue(f.at)<=max;
  let pre=samples.filter(q=>q.completed>=at-days&&q.completed<at),post=samples.filter(q=>q.completed>at&&q.completed<=Math.min(at+days,clock)),p=pre.filter(q=>valid(q.feedback,q.completed,at-1)),a=post.filter(q=>valid(q.feedback,q.completed,Math.min(at+days,clock)));
  // Require three distinct feedback records per interval and a fully observed post period.
  let comparable=mature&&p.length>=3&&a.length>=3&&new Set(p.map(q=>q.member).filter(Boolean)).size>=3&&new Set(a.map(q=>q.member).filter(Boolean)).size>=3,avg=v=>Math.round(v.reduce((s,q)=>s+q.feedback.scores.reduce((x,y)=>x+y,0)/3,0)/v.length*100)/100;
  return {kind,beforeCompleted:pre.length,afterCompleted:post.length,beforeSamples:p.length,afterSamples:a.length,comparable,before:comparable?avg(p):null,after:comparable?avg(a):null,delta:comparable?Math.round((avg(a)-avg(p))*100)/100:null};
 });return {anchor,windowDays:30,mature,rows};
}
// Non-financial rights cases: private reporter channel, no payment or automatic disciplinary action.
const rightsCommon=['互動界線與尊重','服務或安全疑慮','管理處置疑義','其他非金流問題'];
const rightsCategories=me=>me.role==='staff'?[...rightsCommon,'排班與工作安排','工作場所不當對待']:me.role==='member'?[...rightsCommon,'會員服務公平性']:rightsCommon.concat(['排班與工作安排','工作場所不當對待','會員服務公平性']);
const rightsPrivate=category=>['管理處置疑義','工作場所不當對待'].includes(category);
const rightsOwn=(me,q)=>me.role===q.reporterRole&&q.reporter===(me.role==='member'?me.member_id:me.staff_id);
const rightsVisible=(me,q)=>me.role==='reviewer'||me.role==='admin'&&!q.restricted||rightsOwn(me,q);
const rightsActive=q=>!['closed','withdrawn'].includes(q.status);
function rightsSources(d,me,b){
 if(!['member','staff'].includes(me.role))return [];
 const list=new Map(),add=(kind,id,label)=>list.set(kind+':'+id,{key:kind+':'+id,label:label+' #'+id});
 for(let q of d.branches[b].bookings.filter(q=>memberOwned(me,q)))add('booking',q.booking_id,'預約');
 for(let q of d.next.services.filter(q=>q.branch_id===b&&memberOwned(me,q)))add('service',q.id,q.offsite?'公開陪同':q.season?'限定活動':'館內服務');
 for(let q of d.next.contextInteractions.filter(q=>q.branch_id===b&&q.kind==='live'&&memberOwned(me,q)))add('live',q.id,'直播互動');
 return [...list.values()].sort((a,z)=>Number(z.key.split(':')[1])-Number(a.key.split(':')[1]));
}
function rightsCasesGet(d,me,b){
 role(me,'member','staff','admin','reviewer');let q=(d.next.rightsCases||[]).filter(q=>q.branch===b&&rightsVisible(me,q));
 // Case log is visible only in this protected projection, not generic audit feeds.
 return {categories:rightsCategories(me),sources:rightsSources(d,me,b),cases:q.map(({reporter,proposer,...v})=>v),counts:{open:q.filter(v=>v.status==='open').length,review:q.filter(v=>v.status==='review').length,closed:q.filter(v=>v.status==='closed').length,escalated:q.filter(v=>v.status==='escalated').length,withdrawn:q.filter(v=>v.status==='withdrawn').length}};
}
function rightsCasesPost(d,me,b,parts,x){
 const list=d.next.rightsCases,note=String(x.reason||'').trim();check(note.length>=2&&note.length<=150,'請填寫2–150字示範說明');
 const stamp=now(),owner=me.role==='member'?me.member_id:me.staff_id;
 if(parts.length===1){
  role(me,'member','staff');check(rightsCategories(me).includes(x.category),'請選擇本身適用的非金流問題類型');
  let source=String(x.source||''),ref=source?rightsSources(d,me,b).find(v=>v.key===source):null;
  check(!source||ref,'來源必須為本人本館互動');check(source||me.role==='member'||isStaff(d,me.staff_id)?.current_branch_id===b,'一般員工申訴請選擇目前館別');
  check(!list.some(q=>q.branch===b&&rightsOwn(me,q)&&q.category===x.category&&(q.source?.key||'')===source&&rightsActive(q)),'已有相同未結案，請查閱原案件');
  let q={id:++d.seq,branch:b,reporter:owner,reporterRole:me.role,category:x.category,restricted:rightsPrivate(x.category)||x.private===true,source:ref||null,reason:note,status:'open',created_at:stamp,updated_at:stamp,history:[{status:'open',role:me.role,at:stamp,note}]};list.unshift(q);d.revision++;return {id:q.id};
 }
 let q=list.find(v=>v.id===+parts[1]&&v.branch===b&&rightsVisible(me,v));check(q,'未找到本館授權案件');
 let act=parts[2],from=q.status;
 if(act==='propose'){role(me,'admin');check(!q.restricted&&from==='open','此案不可由管理端提出處置');q.proposal=note;q.proposer=me.user_id;q.status='review'}
 else if(act==='close'||act==='return'){role(me,'reviewer');check(!q.restricted&&from==='review'&&q.proposer!==me.user_id,'須由獨立覆核端處理');q.reviewNote=note;q.status=act==='close'?'closed':'open';if(act==='return'){q.proposal=null;q.proposer=null}}
 else if(act==='escalate'){role(me,'reviewer');check(q.restricted&&from==='open','限受保護案件記錄轉介');q.status='escalated';q.reviewNote=note}
 else if(act==='withdraw'){check(rightsOwn(me,q)&&rightsActive(q),'限提出者撤回未結案件');q.status='withdrawn'}
 else if(act==='reopen'){check(rightsOwn(me,q)&&from==='closed','限提出者重開已覆核案件');check(!list.some(v=>v.id!==q.id&&v.branch===b&&rightsOwn(me,v)&&v.category===q.category&&(v.source?.key||'')===(q.source?.key||'')&&rightsActive(v)),'已有相同未結案');q.status='open';q.proposal=null;q.proposer=null;q.reviewNote=null}
 else throw Error('未知案件操作');
 q.updated_at=stamp;q.history.push({from,status:q.status,role:me.role,at:stamp,note});d.revision++;return {id:q.id};
}
// 30-day repeat completion cohort. One anchor per member in each scope, fully observed.
function repeatCohort(records,clock){
 const span=30*86400000,calc=list=>{
  let by=new Map();for(let q of list){let t=stampValue(q.at);if(!Number.isFinite(t)||t>clock)continue;let a=by.get(q.member_id)||[];a.push(t);by.set(q.member_id,a)}
  let eligible=0,repeat=0,immature=0;
  for(let a of by.values()){a.sort((x,y)=>x-y);let anchor=a[0];if(anchor+span>clock){immature++;continue}eligible++;if(a.some(t=>t>anchor&&t<=anchor+span))repeat++}
  return {eligible,repeat,immature}
 };
 return {days:30,overall:calc(records),categories:interactionKinds.map(kind=>({kind,...calc(records.filter(q=>q.kind===kind))}))};
}
// Completed interaction units (per assigned employee for bookings); valid feedback time and scale required.
function roleQuality(d,me,b,clock){
 let manager=['admin','reviewer'].includes(me.role);if(!manager&&me.role!=='staff')return null;
 const cut=clock-90*86400000,rows=new Map(),seen=new Set(),scope=q=>q.branch_id===b&&(manager||q.staff_id===me.staff_id);
 for(let q of [...d.next.services,...d.next.contextInteractions].filter(scope)){
  let kind=kindOf(q),source=q.kind?q.source_id:q.id,k=kind+':'+source+':'+q.member_id+':'+q.staff_id,completed=stampValue(completionEvidence(d,q));
  if(!q.staff_id||!q.member_id||!Number.isFinite(completed)||completed<cut||completed>clock||seen.has(k))continue;
  seen.add(k);let code=isStaff(d,q.staff_id)?.code||'unknown',row=rows.get(code)||{code,completed:0,memberSamples:0,staffSamples:0,dual:0,memberPeople:new Set(),staffPeople:new Set(),memberSum:0,staffSum:0};row.completed++;
  let valid=r=>{let f=q.feedback?.[r];return Array.isArray(f?.scores)&&f.scores.length===3&&f.scores.every(v=>Number.isInteger(v)&&v>=1&&v<=5)&&stampValue(f.at)>=completed&&stampValue(f.at)<=clock};
  let m=valid('member'),a=valid('staff');if(m){row.memberSamples++;row.memberPeople.add(q.member_id);row.memberSum+=q.feedback.member.scores.reduce((x,y)=>x+y,0)/3}if(a){row.staffSamples++;row.staffPeople.add(q.member_id);row.staffSum+=q.feedback.staff.scores.reduce((x,y)=>x+y,0)/3}if(m&&a)row.dual++;rows.set(code,row);
 }
 return [...rows.values()].sort((a,b)=>a.code.localeCompare(b.code)).map(q=>({code:q.code,completed:q.completed,memberSamples:q.memberSamples,staffSamples:q.staffSamples,dual:q.dual,memberAverage:q.memberPeople.size>=3?Math.round(q.memberSum/q.memberSamples*100)/100:null,staffAverage:q.staffPeople.size>=3?Math.round(q.staffSum/q.staffSamples*100)/100:null}));
}
// Evidence-based engagement: count distinct source interactions, never tips as visits.
function engagement(d,me,b){
 const manager=['admin','reviewer'].includes(me.role),n=d.next,r=d.branches[b],nowMs=Date.now(),since=nowMs-90*86400000,until=nowMs+7*86400000,records=new Map(),unknown=new Set(),valid=t=>Number.isFinite(Date.parse(t)),inWindow=t=>valid(t)&&Date.parse(t)>=since&&Date.parse(t)<=nowMs;
 const add=(kind,ref,mid,at)=>{if(!mid||me.role==='member'&&mid!==me.member_id)return;let key=kind+':'+ref+':'+mid;if(!valid(at)){if(!records.has(key))unknown.add(key);return}unknown.delete(key);if(inWindow(at)&&!records.has(key))records.set(key,{kind,member_id:mid,at})};
 if(me.role!=='staff'){
  for(let q of n.services.filter(q=>q.branch_id===b&&q.status==='completed')){let at=completionEvidence(d,q);add(q.season?'seasonal':q.offsite?'offsite':'onsite',q.id,q.member_id,at)}
  for(let q of r.bookings.filter(q=>q.status==='completed')){let at=q.completed_at||d.flow_logs.find(e=>e.type==='bookings'&&e.branch===b&&e.id===q.booking_id&&e.to_status==='completed'&&e.from_status==='in_progress')?.changed_at;add('booking',q.booking_id,q.member_id,at)}
  for(let q of n.contextInteractions.filter(q=>q.branch_id===b&&q.kind==='live'&&q.status==='completed')){let at=completionEvidence(d,q);add('live',q.source_id,q.member_id,at)}
 }
 const arr=[...records.values()],byMember=new Map();for(let q of arr)byMember.set(q.member_id,(byMember.get(q.member_id)||0)+1);
 const categories=['onsite','offsite','seasonal','booking','live'].map(kind=>({kind,count:arr.filter(q=>q.kind===kind).length}));
 const result={windowDays:90,asOf:new Date(nowMs).toISOString(),summary:{completed:arr.length,activeMembers:byMember.size,repeatMembers:[...byMember.values()].filter(n=>n>=2).length,unknownDates:unknown.size,categories}};
 if(me.role!=='staff'){result.lifecycle=lifecycle(d,me,b,nowMs);result.repeatCohort=repeatCohort(arr,nowMs)}
 if(me.role!=='member')result.roleQuality=roleQuality(d,me,b,nowMs);
 if(me.role==='member'){let key=b+':'+me.member_id;result.preferences=n.memberPreferences[key]||null;result.preferenceOptions={goals:interactionPolicy.goals,pace:interactionPolicy.pace};result.latest=arr.map(q=>q.at).sort().at(-1)||null;return result}
 // Only current-venue work is shown. Counts represent outstanding work, not work hours or productivity.
 const roster=r.staff.filter(s=>s.current_branch_id===b&&(manager||s.staff_id===me.staff_id));
 const taskRows=roster.map(s=>{let sid=s.staff_id,services=n.services.filter(q=>q.branch_id===b&&q.staff_id===sid&&!closedService(q)),bookings=r.bookings.filter(q=>q.staff_id===sid&&!['cancelled','completed'].includes(q.status)),live=n.contextInteractions.filter(q=>q.branch_id===b&&q.staff_id===sid&&q.kind==='live'&&['requested','accepted'].includes(q.status));return {code:s.code,staff_id:sid,servicePending:services.filter(q=>q.status==='requested').length,serviceOngoing:services.filter(q=>q.status!=='requested').length,bookingPending:bookings.filter(q=>q.assignment_status==='requested').length,booking7:bookings.filter(q=>q.status==='confirmed'&&q.assignment_status==='accepted'&&Date.parse(q.start_at)>=nowMs&&Date.parse(q.start_at)<=until).length,bookingActive:bookings.filter(q=>q.status==='in_progress').length,bookingOverdue:bookings.filter(q=>q.status==='confirmed'&&Date.parse(q.start_at)<nowMs).length,livePending:live.filter(q=>q.status==='requested').length,liveAccepted:live.filter(q=>q.status==='accepted').length}});
 const keys=['servicePending','serviceOngoing','bookingPending','booking7','bookingActive','bookingOverdue','livePending','liveAccepted'],aggregate=rows=>Object.fromEntries(keys.map(k=>[k,rows.reduce((n,q)=>n+q[k],0)]));
 result.load={headcount:taskRows.length,...aggregate(taskRows)};
 if(manager){result.roles=[...new Set(roster.map(s=>s.code))].sort().map(code=>{let rows=taskRows.filter(q=>q.code===code);return {code,headcount:rows.length,...aggregate(rows)}});result.preferenceCounts={optedIn:Object.keys(n.memberPreferences).filter(k=>k.startsWith(b+':')).length};let rosterIds=new Set(roster.map(q=>q.staff_id));result.load.outsideRoster=new Set([...n.services.filter(q=>q.branch_id===b&&!closedService(q)),...r.bookings.filter(q=>!['cancelled','completed'].includes(q.status)),...n.contextInteractions.filter(q=>q.branch_id===b&&q.kind==='live'&&['requested','accepted'].includes(q.status))].map(q=>q.staff_id).filter(id=>id&&!rosterIds.has(id))).size;result.load.unassignedBookings=new Set(r.bookings.filter(q=>!q.staff_id&&!['cancelled','completed'].includes(q.status)).map(q=>q.booking_id)).size;}
 else delete result.summary;return result;
}
function preferencePost(d,me,b,x){
 role(me,'member');let key=b+':'+me.member_id;
 if(x.clear===true){delete d.next.memberPreferences[key];event(d,me,b,'member_preferences',me.member_id,'saved','cleared','會員撤回自願偏好');return {}}
 check(x.ack===true&&interactionPolicy.goals.includes(x.goal)&&interactionPolicy.pace.includes(x.pace),'請確認自願保存有效服務偏好');d.next.memberPreferences[key]={goal:x.goal,pace:x.pace,updated_at:now()};event(d,me,b,'member_preferences',me.member_id,'none','saved','會員自願保存偏好');return {};
}
// A quota belongs to the member across all venues. Branch reports only count that branch's actual orders.
function benefitUsage(d,me,b){
 const manager=['admin','reviewer'].includes(me.role),member=me.role==='member';if(!member&&!manager)return null;
 const periods=[...seasons.map(s=>({key:s.id,label:s.name,period:String(seasonYear(s.id)),active:seasonInfo().includes(s.id),matches:q=>q.season===s.id&&q.campaign_year===seasonYear(s.id)})),{key:'outings',label:'館外公開陪同',period:quarterKey(),active:true,matches:q=>q.offsite&&Number.isFinite(Date.parse(q.created_at))&&quarterKey(new Date(q.created_at).toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}))===quarterKey()}];
 const orders=d.next.services.filter(q=>member?q.member_id===me.member_id:q.branch_id===b),tier=member?privileges[me.member.tier_id-1]:null;
 const rows=periods.map(p=>{let q=orders.filter(p.matches),completed=q.filter(v=>v.status==='completed').length,released=q.filter(v=>['cancelled','declined'].includes(v.status)).length,held=q.length-completed-released,quota=member?p.key==='outings'?tier.outings:tier.seasonQuota:null;return {key:p.key,label:p.label,period:p.period,active:p.active,requests:q.length,completed,released,held,...(member?{quota,remaining:Math.max(0,quota-completed-held)}:{}),quality:{responded:q.filter(v=>v.status==='completed'&&v.feedback?.member).length,completed}}});
 return {scope:member?'all_venues':'selected_venue',rows};
}
function get(d,me,b,p){
 const n=d.next,prof=me.member_id?memberProfile(d,me.member_id):null;
 if(p==='/benefits'){return {tiers,catalog,privileges,seasons,usage:benefitUsage(d,me,b),activeSeasons:seasonInfo(),remaining:memberQuota(d,me),member:prof?.member,upgrades:n.upgrades.filter(q=>me.role==='member'?q.member_id===me.member_id:['admin','reviewer'].includes(me.role)),participated:!!(n.participation[me.member_id]||[]).includes(date()),staff:Object.values(d.branches).flatMap(v=>v.staff).filter(s=>s.current_branch_id===b).map(s=>({staff_id:s.staff_id,name:s.display_name,code:s.code,job:s.job,availability:s.availability})),pointsRule:'每日一次免費安全與服務導覽確認 +1 點；累積完成服務每次 +1 點（每天最多一次）；斗內不計點。級距申請由管理端確認。'}}
 if(p==='/services'){let manager=['admin','reviewer'].includes(me.role),orders=n.services.filter(q=>q.branch_id===b&&memberOwned(me,q)).map(q=>{
 const {feedback,improvement,preferences,clarification,...base}=q,visible=me.role==='member'?{...base,reports:q.reports.map(({stage,at})=>({stage,at})),alertLevel:q.alertLevel,alerts:q.alerts.map(a=>({level:a.level,status:a.status,at:a.at}))}:base;return {...visible,interaction:serviceInteraction(d,q,me)};
 });let summaries={onsite:interactionSummary(orders.filter(q=>!q.offsite&&!q.season),manager),offsite:interactionSummary(orders.filter(q=>q.offsite&&!q.season),manager),seasonal:interactionSummary(orders.filter(q=>!!q.season),manager)};return {catalog,orders,privileges,seasons,activeSeasons:seasonInfo(),remaining:memberQuota(d,me),interactionPolicy,summaries}}
 if(p==='/identity'){role(me,'staff','admin','reviewer');if(me.role==='staff')return {bio:bio(d,me.staff_id),attendance:attendance(d,me.staff_id)};return {cases:Object.values(n.bio).filter(q=>isStaff(d,q.staff_id)?.current_branch_id===b),attendance:d.branches[b].staff.map(s=>attendance(d,s.staff_id))}}
 if(p==='/access'){role(me,'staff','admin','reviewer');let person=isStaff(d,me.staff_id),rooms=d.branches[b].rooms.filter(r=>restrictedRoles[r.room_type]).map(r=>({...r,eligible:me.role!=='staff'||person?.current_branch_id===b&&restrictedRoles[r.room_type].includes(person.code),authorizedRoles:restrictedRoles[r.room_type]}));return {eligible:me.role==='staff'&&rooms.some(r=>r.eligible),rooms,permits:n.access.filter(q=>q.branch_id===b&&(me.role!=='staff'||q.staff_id===me.staff_id)),bio:me.role==='staff'?bio(d,me.staff_id):null}}
 if(p==='/planning'){role(me,'admin','reviewer');return {...planning(d),operational:operationalTwin(d,me)}}
}
function post(d,me,b,parts,x){const n=d.next,k=parts[0],id=+parts[1],act=parts[2],e=(type,i,from,to,why,bb=b)=>event(d,me,bb,type,i,from,to,why);
 if(k==='benefits'){
 if(parts[1]==='participate'){role(me,'member');let a=n.participation[me.member_id]||(n.participation[me.member_id]=[]);check(!a.includes(date()),'今日已完成免費導覽點數');check(x.ack===true,'請確認已理解安全與服務說明');a.push(date());me.member.points++;e('participation',me.member_id,'pending','completed','免費導覽確認');return {}}
 if(parts[1]==='upgrade'){role(me,'member');let tier=tiers[me.member.tier_id];check(tier&&me.member.points>=tier.points,'尚未達下一級點數');check(!n.upgrades.some(q=>q.member_id===me.member_id&&q.status==='requested'),'已有待審申請');let q={id:++d.seq,branch_id:b,member_id:me.member_id,from:me.member.tier_id,to:tier.tier_id,status:'requested',owner_id:me.user_id,created_at:now()};n.upgrades.unshift(q);e('benefits',q.id,'created','requested','會員提交升級');return {}}
 let q=n.upgrades.find(q=>q.id===id);role(me,'admin');check(q?.status==='requested'&&['approve','decline'].includes(act),'申請狀態不符');check(String(x.reason||'').trim(),'請提供審核理由');let m=memberProfile(d,q.member_id).member;if(act==='approve'){check(m.points>=tiers[q.to-1].points&&m.tier_id===q.from,'級距或點數已變更');m.tier_id=q.to;m.tier_name=tiers[q.to-1].tier_name;m.advance_days=tiers[q.to-1].advance_days}q.status=act==='approve'?'approved':'declined';q.reviewer_id=me.user_id;e('benefits',id,'requested',q.status,x.reason,q.branch_id);return {}
 }
 if(k==='services'){
 if(parts.length===1){role(me,'member');let c=catalog.find(c=>c.id===x.service_id),s=isStaff(d,x.staff_id);check(c&&me.member.tier_id>=c.tier,'會員級距不符');check(s&&s.current_branch_id===b&&s.code===c.role&&s.availability==='available','指定員工資格或所在館不符');check(!n.services.some(q=>q.staff_id===s.staff_id&&!['completed','cancelled','declined'].includes(q.status)),'此員工有未結服務');let offsite=c.offsite;check(!offsite||x.public_place===true,'外出僅限經核准公開場地的非私密活動');let tier=privileges[me.member.tier_id-1],plan=null;
 if(c.season){check(seasonInfo().includes(c.season),'此季節活動尚未開放');check(memberQuota(d,me).season[c.season]>0,'本季活動名額已用完');}
 if(offsite){check(memberQuota(d,me).outings>0,'本季外出陪同名額已用完');let location=String(x.venue||'').trim(),day=String(x.day||''),minutes=Number(x.duration),slot=String(x.slot||'');let ahead=(Date.parse(day+'T00:00:00Z')-Date.parse(date()+'T00:00:00Z'))/86400000;
 check(location.length>=2&&location.length<=80&&['10:00','13:00','16:00'].includes(slot)&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(ahead)&&ahead>=0&&ahead<=tiers[me.member.tier_id-1].advance_days&&[60,90,120,180,240].includes(minutes)&&minutes<=tier.maxMinutes,'請填寫有效公開場所、日期、時段及級距時間上限');
 check(x.safety_ack===true,'須確認安全與自願同意規則');plan={venue:location,day,slot,duration:minutes,checkpoints:[0,Math.min(30,minutes/2),minutes],policy:'OUT-2026-12',agreed:true};}
 let quarter=Math.floor(new Date().getMonth()/3),year=new Date().getFullYear();if(c.offer==='季節禮遇'||c.offer==='限定名額'){let used=n.services.filter(q=>q.member_id===me.member_id&&q.service_id===c.id&&!['cancelled','declined'].includes(q.status)&&new Date(q.created_at).getFullYear()===year&&Math.floor(new Date(q.created_at).getMonth()/3)===quarter).length;check(used<Math.max(1,me.member.tier_id-1),'本季此項禮遇名額已用完')}let preferences=x.preferences??{goal:'一般服務',pace:'一般節奏'};check(preferences&&interactionPolicy.goals.includes(preferences.goal)&&interactionPolicy.pace.includes(preferences.pace),'需求偏好不合法');let q={id:++d.seq,branch_id:b,preferences:{goal:preferences.goal,pace:preferences.pace},member_id:me.member_id,staff_id:s.staff_id,staff:s.display_name,member:me.member.display_name,service_id:c.id,name:c.name,offsite,plan,season:c.season||null,campaign_year:c.season?seasonYear(c.season):null,status:'requested',reports:[],alerts:[],alertLevel:0,elapsed:0,created_at:now(),reason:'',public_place:offsite?'已確認公開場所（示範）':'館內'};n.services.unshift(q);e('service_orders',q.id,'created','requested','會員申請');return {}}
 let q=n.services.find(q=>q.id===id);check(q&&memberOwned(me,q),'非本人服務');check(q.branch_id===b,'非本館服務');if(['feedback','improve','review_improvement','return_improvement'].includes(act))return feedbackAction(d,me,q,act,x);let from=q.status;const own=()=>{role(me,'staff');check(me.staff_id===q.staff_id,'非受派員工')};const admin=()=>role(me,'admin');
 if(act==='clarify'){own();check(from==='requested'&&!q.clarification,'只能提出一次待釐清事項；會員回覆後可再次提出');check(interactionPolicy.clarifications.includes(x.reason),'請選擇釐清原因');q.clarification={status:'pending',reason:x.reason,at:now()};q.updated_at=now();e('service_interaction',id,'requested','clarification_requested','員工提出需求釐清',q.branch_id);return {}}
 if(act==='revise'){role(me,'member');check(['requested','accepted'].includes(from),'已核准後不得單方修改需求');let pref=x.preferences;check(pref&&interactionPolicy.goals.includes(pref.goal)&&interactionPolicy.pace.includes(pref.pace),'需求偏好不合法');q.preferences={goal:pref.goal,pace:pref.pace};q.preferenceVersion=(q.preferenceVersion||1)+1;q.clarification=null;q.status='requested';q.updated_at=now();e('service_interaction',id,from,'preference_revised','會員重新確認需求，第 '+q.preferenceVersion+' 版',q.branch_id);if(from==='accepted')e('service_orders',id,from,'requested','修改需求須重新取得員工同意',q.branch_id);return {}}

 if(act==='accept'||act==='decline'){own();check(from==='requested','邀請已處理');check(act==='decline'||!q.clarification,'須先完成需求釐清');q.status=act==='accept'?'accepted':'declined';if(act==='decline')q.clarification=null}
 else if(act==='approve'){admin();check(from==='accepted','未經員工同意');check(String(x.reason||'').trim(),'須審核記錄');q.status='approved';q.reviewer_id=me.user_id}
 else if(act==='start'){own();check(from==='approved','尚未核准');check(!q.offsite||anyFresh(bio(d,me.staff_id)),'外出服務須完成示範身分驗證');let att=attendance(d,me.staff_id);check(att.status!=='resting'&&(att.workMinutes||0)<240,'先完成示範休息流程');q.status='active';if(q.offsite)q.reports.push({stage:'出發',at:now()});q.elapsed=0}
 else if(act==='arrive'||act==='return'){own();check(q.offsite&&['active','alert'].includes(from),'非外出進行中');let stage=act==='arrive'?'抵達':'返館';check(q.reports.length===(act==='arrive'?1:2),'須依序回報出發、抵達、返館');q.reports.push({stage,at:now()});q.elapsed=0;q.lastSafety=now();q.recoveryRequired=false}
 else if(act==='heartbeat'){own();check(q.offsite&&['active','alert'].includes(from),'非外出進行中');q.elapsed=0;q.lastSafety=now();q.recoveryRequired=false;q.heartbeat=(q.heartbeat||0)+1}
 else if(act==='tick'){admin();check(q.offsite&&['active','alert'].includes(from),'非外出進行中');q.elapsed+=3;for(let [m,level] of [[3,1],[9,2],[15,3]])if(q.elapsed>=m&&q.alertLevel<level){q.alertLevel=level;q.alerts.push({level,status:'open',at:now(),reason:'模擬失聯 '+m+' 分鐘'});q.status='alert';q.recoveryRequired=true}}
 else if(act==='safety_acknowledge'){own();check(!q.offsite&&from==='alert','限館內安全警報');q.lastSafety=now();q.elapsed=0;q.recoveryRequired=false}
 else if(act==='sos'){own();check(['active','alert'].includes(from),'服務未開始');q.status='alert';q.recoveryRequired=true;q.alertLevel=3;q.alerts.push({level:3,status:'open',at:now(),reason:'員工主動求助（模擬）'});}
 else if(act==='resolve'){admin();check(from==='alert'&&q.lastSafety&&q.elapsed===0&&!q.recoveryRequired,'須先取得員工安全回報');check(String(x.reason||'').trim(),'須填寫處置理由');q.alerts.forEach(a=>a.status='resolved');q.status='active';q.alertLevel=0;q.recoveryRequired=false}
 else if(act==='complete'){own();check(from==='active'&&(!q.offsite||q.reports.length===3),'未完成三次回報或警報未解除');q.status='completed';let m=memberProfile(d,q.member_id).member,key='service:'+q.member_id+':'+date();if(!n.participation[key]){n.participation[key]=[date()];m.points++}}
 else if(act==='safe_return'){own();check(q.offsite&&from==='stop_requested','尚未提出安全停止');q.status='stopped';q.safe_at=now();q.elapsed=0;q.recoveryRequired=false}
 else if(act==='close_stop'){admin();check(from==='stopped'&&String(x.reason||'').trim(),'需員工安全離場及管理查核');q.status='cancelled';q.alerts.forEach(a=>a.status='resolved')}
 else if(act==='cancel'){role(me,'member','staff','admin');check(['requested','accepted','approved','active','alert'].includes(from),'已結案');check(me.role!=='member'||['requested','accepted','approved'].includes(from),'進行中請由員工或管理端安全停止');check(String(x.reason||'').trim(),'需填理由');if(q.offsite&&['active','alert'].includes(from)){q.status='stop_requested';q.recoveryRequired=true;q.alertLevel=3;q.alerts.push({level:3,status:'open',at:now(),reason:'安全停止：待員工回報'});}else {q.status='cancelled';q.clarification=null}}
 else throw Error('未知服務動作');q.updated_at=now();e('service_orders',id,from,q.status,x.reason||act,q.branch_id);return {}
 }
 if(k==='identity'){
 if(parts[1]==='verify'){role(me,'staff');let q=bio(d,me.staff_id);check(q.status!=='locked','已鎖定，須管理端人工覆核');check(['face','fingerprint','device'].includes(x.method)&&typeof x.success==='boolean','模擬驗證參數無效');let from=q.status,method=x.method==='device'?'fingerprint':x.method;q.method=method;q.methods[method].verified_at=x.success?now():null;q.failures=x.success?0:q.failures+1;q.status=x.success?'verified':q.failures>=3?'locked':'unverified';q.updated_at=now();e('biometrics',q.id,from,q.status,x.success?'模擬成功':'模擬失敗第 '+q.failures+' 次',me.current_branch_id);return {}}
 if(parts[1]==='unlock'){role(me,'admin');let q=n.bio[x.staff_id];check(q?.status==='locked','非待解鎖案件');check(String(x.reason||'').trim(),'須人工覆核理由');q.status='unverified';q.methods.face.verified_at=null;q.methods.fingerprint.verified_at=null;q.failures=0;q.updated_at=now();q.reviewer_id=me.user_id;e('biometrics',q.id,'locked','unverified',x.reason,isStaff(d,q.id).current_branch_id);return {}}
 if(parts[1]==='labor'){role(me,'staff');let q=attendance(d,me.staff_id),from=q.status;q.workMinutes=q.workMinutes||0;q.restMinutes=q.restMinutes||0;if(x.action==='advance'){check(from==='on_duty'&&q.workMinutes<240,'須在上工中且未達示範休息警報');q.workMinutes=Math.min(240,q.workMinutes+15);}else if(x.action==='break'){check(from==='on_duty','非上工狀態');q.status='resting';q.restMinutes=0;}else if(x.action==='rest'){check(from==='resting','尚未開始休息');q.restMinutes=Math.min(30,q.restMinutes+15);}else if(x.action==='resume'){check(from==='resting'&&q.restMinutes>=30,'須完成 30 分鐘示範休息');q.status='on_duty';q.workMinutes=0;q.restMinutes=0;}else throw Error('未知工時動作');q.updated_at=now();e('attendance',q.id,from,q.status,'工時模擬 '+x.action,me.current_branch_id);return {}}
 if(parts[1]==='clock'){role(me,'staff');let q=attendance(d,me.staff_id),from=q.status;check(['in','out'].includes(x.action),'無效動作');check(x.action==='in'?from==='off_duty'&&anyFresh(bio(d,me.staff_id)):['on_duty','resting'].includes(from),'出勤狀態或驗證不符');q.status=x.action==='in'?'on_duty':'off_duty';q.lastMethod=bio(d,me.staff_id).method;q[x.action==='in'?'clock_in_at':'clock_out_at']=now();if(x.action==='in'){q.workMinutes=0;q.restMinutes=0;}q.updated_at=now();e('attendance',q.id,from,q.status,x.action,me.current_branch_id);return {}}
 }
 if(k==='access'){
 const person=isStaff(d,me.staff_id),qualified=room=>check(person&&room&&restrictedRoles[room.room_type]?.includes(person.code)&&person.current_branch_id===b,'限本館該區域授權職務');
 const reason=()=>{let v=String(x.reason||'').trim();check(v&&v.length<=250,'請提供 1 至 250 字處理理由');return v};
 if(parts.length===1){role(me,'staff');check(person?.current_branch_id===b,'限本館授權職務');let room=d.branches[b].rooms.find(r=>restrictedRoles[r.room_type]&&r.room_id===x.room_id);check(room,'限制區域不存在或非本館');qualified(room);check(!n.access.some(q=>q.staff_id===me.staff_id&&['requested','approved','entered','exited'].includes(q.status)),'已有尚未結案的機房申請');let q={id:++d.seq,branch_id:b,room_id:room.room_id,room_name:room.name,staff_id:me.staff_id,staff:person.display_name,job:person.job,reason:reason(),status:'requested',created_at:now(),updated_at:now()};n.access.unshift(q);e('access',q.id,'created','requested',q.reason);return {id:q.id}}
 let q=n.access.find(q=>q.id===id);check(q&&q.branch_id===b,'未找到本館門禁申請');let from=q.status,why=act;
 const owner=()=>{role(me,'staff');check(q.staff_id===me.staff_id,'非本人門禁申請')};
 if(act==='approve'||act==='deny'){role(me,'admin');check(from==='requested','門禁申請已處理');why=reason();q.status=act==='approve'?'approved':'denied';q.reviewer_id=me.user_id;q.review_reason=why;if(act==='approve')q.expires_at=new Date(Date.now()+30*60000).toISOString()}
 else if(act==='enter'){owner();let room=d.branches[b].rooms.find(r=>r.room_id===q.room_id);qualified(room);check(from==='approved'&&Date.parse(q.expires_at)>Date.now(),'須先核准且許可尚未過期');let v=bio(d,me.staff_id);check(fresh(v,'face')&&fresh(v,'fingerprint'),'須在五分鐘內完成人臉與指紋雙重模擬身分驗證');check(room&&n.access.filter(r=>r.room_id===q.room_id&&r.status==='entered').length<room.capacity,'機房已達示範容量');q.status='entered';q.entered_at=now();q.method='face+fingerprint';why='員工已模擬雙重驗證及進入';}
 else if(act==='exit'){owner();check(from==='entered','尚未進入機房');q.status='exited';q.exited_at=now();why='員工安全離開，不受驗證鎖定限制';}
 else if(act==='close'){role(me,'admin');check(from==='exited','必須先完成離開回報');why=reason();q.status='closed';q.closed_at=now();q.review_reason=why;}
 else if(act==='cancel'){check(me.role==='admin'||me.role==='staff'&&q.staff_id===me.staff_id,'非本人申請');check(['requested','approved'].includes(from),'只能取消尚未進入的許可');why=reason();q.status='cancelled'}
 else throw Error('未知門禁操作');q.updated_at=now();e('access',id,from,q.status,why);return {}
 }
 if(k==='planning'){role(me,'admin');let a=x.plan;check(a&&[1,2,3].every(i=>{let v=a[i];return v&&['activePct','tip','direct','company','overhead','demand','productive','employer'].every(k=>Number.isFinite(v[k])&&v[k]>=0)&&v.activePct<=100&&v.direct+v.company<=100&&v.productive>=1&&v.productive<=100&&v.employer<=100&&v.tip<=100000&&v.demand<=100000&&v.overhead<=100000000}),'情境參數不合法');n.plan=a;e('planning',0,'draft','saved','更新三館損益情境');return {}}
 throw Error('未知操作')
}
// One read-only snapshot: observed demo events, current work and facility state, never budget forecasts.
function operationalTwin(d,me){
 role(me,'admin','reviewer');
 const stamp=new Date(),today=stamp.toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}),month=today.slice(0,7),nowMs=+stamp,ledger=window.VenueOps.tipEvents(d),rows=[],signals=[];
 const signal=(b,key,label,count,route)=>{if(count>0)signals.push({b,key,label,count,route})};
 for(let b of [1,2,3]){
  const r=d.branches[b],n=d.next,eng=engagement(d,me,b),live=d.live?.sessions||[],maintenance=r.maintenance.filter(q=>q.status!=='closed'),services=n.services.filter(q=>q.branch_id===b),contexts=n.contextInteractions.filter(q=>q.branch_id===b),activeServices=services.filter(q=>!closedService(q)),bookings=r.bookings.filter(q=>!['cancelled','completed'].includes(q.status)),unique=q=>new Set(q.map(x=>x.booking_id)).size;
  const assetsBlocked=r.assets.filter(q=>['fault','repairing','inspection'].includes(q.status)),uncovered=assetsBlocked.filter(q=>!maintenance.some(m=>m.asset_id===q.id)).length;
  const overdue=unique(bookings.filter(q=>q.status==='confirmed'&&Date.parse(q.start_at)<nowMs));
  const roomCheck=unique(bookings.filter(q=>q.status==='confirmed'&&Date.parse(q.start_at)>=nowMs&&Date.parse(q.start_at)<=nowMs+86400000&&!r.rooms.some(v=>v.room_id===q.room_id&&v.status==='available')));
  const moneyRows=ledger.filter(q=>q.branch===b&&q.date.slice(0,7)===month&&q.date<=today),money=moneyRows.reduce((a,q)=>{for(let k of ['gross','employee','company','direct','custody'])a[k]+=q[k];a[q.kind==='退款'?'refunds':'supports']++;return a},{gross:0,employee:0,company:0,direct:0,custody:0,refunds:0,supports:0});
  const quality=[...services,...contexts].filter(q=>q.improvement&&q.improvement.status!=='closed'),caseCount=(d.tipCases||[]).filter(q=>q.branch===b&&q.status!=='closed').length;
  const support=r.support.filter(q=>['requested','accepted'].includes(q.status)).length;
  rows.push({b,headcount:eng.load.headcount,completed90:eng.summary.completed,activeMembers90:eng.summary.activeMembers,repeatMembers90:eng.summary.repeatMembers,unknownDates:eng.summary.unknownDates,bookings:unique(bookings),serviceOrders:activeServices.length,liveRequests:contexts.filter(q=>q.kind==='live'&&['requested','accepted'].includes(q.status)).length,liveSessions:live.filter(q=>q.branch_id===b&&q.status==='live').length,rooms:r.rooms.length,roomsAvailable:r.rooms.filter(q=>q.status==='available').length,assets:r.assets.length,assetsBlocked:assetsBlocked.length,maintenance:maintenance.length,money});
  signal(b,'safety','外出安全警示／待處理停止',activeServices.filter(q=>['alert','stop_requested','stopped'].includes(q.status)).length,'outing');
  signal(b,'uncovered','故障或修繕設備未有未結工單',uncovered,'maintenance');
  signal(b,'overdue','已確認預約逾開始時間',overdue,'booking');
  signal(b,'room','未來24小時預約場地需核對',roomCheck,'booking');
  signal(b,'unassigned','待派員預約（去重）',eng.load.unassignedBookings,'booking');
  signal(b,'roster','未結工作涉及非本館員工',eng.load.outsideRoster,'support');
  signal(b,'serviceQuality','館內服務改善未結案',quality.filter(q=>!q.kind&&!q.offsite&&!q.season).length,'services');
  signal(b,'outingQuality','公開陪同改善未結案',quality.filter(q=>q.offsite).length,'outing');
  signal(b,'seasonQuality','季節服務改善未結案',quality.filter(q=>q.season).length,'seasonal');
  signal(b,'bookingQuality','預約改善未結案',quality.filter(q=>q.kind==='booking').length,'booking');
  signal(b,'liveQuality','直播改善未結案',quality.filter(q=>q.kind==='live').length,'live');
  signal(b,'transaction','交易疑義尚未結案',caseCount,'tipcases');
  signal(b,'rights','非金流權益申訴尚未結案',(n.rightsCases||[]).filter(q=>q.branch===b&&rightsVisible(me,q)&&rightsActive(q)).length,'tipcases');
  signal(b,'support','來源館調度待同意或啟動',support,'support');
 }
 return {asOf:stamp.toISOString(),day:today,month,rows,signals};
}
// Scheduling checks are shared by preview and mutation. Taiwan calendar day determines published coverage.
const shiftDayStart=t=>Math.floor((t+28800000)/86400000)*86400000-28800000;
const validWindow=(start,end)=>Number.isFinite(Date.parse(start))&&Number.isFinite(Date.parse(end))&&Date.parse(end)>Date.parse(start);
const timeOverlap=(a,z,b,y)=>Date.parse(a)<Date.parse(y)&&Date.parse(z)>Date.parse(b);
const pendingBooking=q=>!['cancelled','completed'].includes(q.status);
function shiftCoverage(d,sid,b,start,end,{excludeShift=null,added=null}={}){
 const a=Date.parse(start),z=Date.parse(end);
 if(!validWindow(start,end))return 'conflict';
 const first=shiftDayStart(a),last=shiftDayStart(z-1)+86400000;
 const shifts=Object.entries(d.branches).flatMap(([bb,r])=>r.shifts.filter(q=>q.staff_id===sid&&q.status==='scheduled'&&q.shift_id!==excludeShift).map(q=>({...q,branch:+bb})));
 if(added)shifts.push(added);
 const dayShifts=shifts.filter(q=>Date.parse(q.shift_start)<last&&Date.parse(q.shift_end)>first);
 if(!dayShifts.length)return 'unknown';
 // Explicit other-venue duty overlaps are never bookable, even with legacy conflicting data.
 if(dayShifts.some(q=>q.branch!==b&&timeOverlap(q.shift_start,q.shift_end,start,end)))return 'conflict';
 let cursor=a;
 for(let q of dayShifts.filter(q=>q.branch===b).sort((x,y)=>Date.parse(x.shift_start)-Date.parse(y.shift_start))){
  let from=Date.parse(q.shift_start),to=Date.parse(q.shift_end);
  if(from<=cursor&&to>cursor)cursor=to;if(cursor>=z)return 'covered';
 }
 return 'conflict';
}
function staffTimeStatus(d,sid,b,start,end,excludeBooking=null){
 let s=isStaff(d,sid);if(!s||s.current_branch_id!==b)return 'conflict';
 if(Object.values(d.branches).some(r=>r.bookings.some(q=>q.staff_id===sid&&q.booking_id!==excludeBooking&&pendingBooking(q)&&timeOverlap(q.start_at,q.end_at,start,end))))return 'conflict';
 return shiftCoverage(d,sid,b,start,end);
}
function bookingAvailability(d,me,b,query){
 role(me,'member','admin','reviewer');let start=query.get('start_at'),end=query.get('end_at'),room=+query.get('room_id'),r=d.branches[b];
 check(validWindow(start,end)&&Date.parse(start)>Date.now(),'請先選擇有效的未來時段');
 if(me.role==='member')check(Date.parse(start)<Date.now()+me.member.advance_days*86400000,'超出會員可預約天數');
 let selected=r.rooms.find(q=>q.room_id===room&&['vip_suite','bar'].includes(q.room_type));check(selected,'場地不存在');
 const roomAvailable=selected.status==='available'&&!r.bookings.some(q=>q.room_id===room&&pendingBooking(q)&&timeOverlap(q.start_at,q.end_at,start,end));
 return {roomAvailable,staff:r.staff.filter(s=>s.current_branch_id===b).map(s=>({staff_id:s.staff_id,status:staffTimeStatus(d,s.staff_id,b,start,end)}))};
}
function shiftAudit(d,me,b){
 role(me,'admin','reviewer','staff');const r=d.branches[b],nowMs=Date.now(),rows=r.bookings.filter(q=>q.staff_id&&pendingBooking(q)&&Date.parse(q.end_at)>nowMs&&(me.role!=='staff'||me.staff_id===q.staff_id)).map(q=>({booking_id:q.booking_id,staff_id:q.staff_id,staff:q.staff,start_at:q.start_at,end_at:q.end_at,status:staffTimeStatus(d,q.staff_id,b,q.start_at,q.end_at,q.booking_id)}));
 return {rows,covered:rows.filter(q=>q.status==='covered').length,unknown:rows.filter(q=>q.status==='unknown').length,conflict:rows.filter(q=>q.status==='conflict').length};
}
// Recheck outstanding obligations when proposing, activating and returning.
function transferBlockers(d,sid,b){
 const r=d.branches[b],n=d.next,block=[];
 if(r.shifts.some(q=>q.staff_id===sid&&q.status==='scheduled'&&Date.parse(q.shift_end)>Date.now()))block.push('未結班別');
 if(n.access.some(q=>q.staff_id===sid&&['requested','approved','entered','exited'].includes(q.status)))block.push('未結機房許可');
 if(n.services.some(q=>q.staff_id===sid&&!closedService(q)))block.push('未結服務');
 if(r.bookings.some(q=>q.staff_id===sid&&!['cancelled','completed'].includes(q.status)))block.push('未結預約');
 if(r.maintenance.some(q=>q.assignee_id===sid&&q.status!=='closed'))block.push('未結修繕');
 if((d.live?.sessions||[]).some(q=>q.host_id===sid&&q.branch_id===b&&['pending','scheduled','live'].includes(q.status)))block.push('未結直播');
 if(n.contextInteractions.some(q=>q.staff_id===sid&&q.kind==='live'&&['requested','accepted'].includes(q.status)))block.push('未結直播互動');
 return block;
}
function planning(d){let defaultPlan={activePct:40,tip:2500,direct:15,company:15,overhead:1500000,demand:12000,productive:75,employer:12};let scenarios={},rows=[];for(let b=1;b<=3;b++){let v={...defaultPlan,demand:[16500,8500,8500][b-1],overhead:[1800000,1400000,1100000][b-1],...d.next.plan[b]},p=window.VenueOps.payrollGet(d,{role:'admin'},b).summary,head=p.headcount,mem=d.branches[b].reports.members,gross=Math.round(mem*v.activePct/100*v.tip),companyGross=Math.round(gross*(v.company/100+(100-v.direct-v.company)/100*.2)),reserve=Math.round(companyGross*.05),income=companyGross-reserve,employee=gross-companyGross,employer=Math.round(p.fixed*v.employer/100),cost=p.fixed+p.reserve+employer+v.overhead,ratio=(v.company/100+(100-v.direct-v.company)/100*.2)*.95,breakEven=ratio>0?Math.ceil(cost/ratio):null,cap=Math.floor(head*160*v.productive/100),need=Math.ceil(v.demand/(160*v.productive/100));scenarios[b]=v;rows.push({b,mem,head,gross,companyGross,reserve,income,employee,employer,cost,fixed:p.fixed,festival:p.reserve,overhead:v.overhead,net:income-cost,breakEven,capacity:cap,demand:v.demand,need,delta:head-need})}
 let suggestions=[];let spare=rows.map(r=>({...r}));for(let r of spare.filter(r=>r.delta<0))for(let s of spare.filter(s=>s.b!==r.b&&s.delta>0)){let count=Math.min(-r.delta,s.delta);if(count){suggestions.push({from:s.b,to:r.b,count});r.delta+=count;s.delta-=count}}
 return {scenarios,rows,suggestions};
}
function attachWorkflow(d,me,b,res){
 const n=d.next,scope=me.role==='admin'||me.role==='reviewer',records=[];
 for(let q of n.services.filter(q=>q.branch_id===b&&memberOwned(me,q)))records.push({type:q.offsite?'outing_orders':q.season?'season_orders':'service_orders',id:q.id,status:q.status,owner_id:q.staff_id,owner_kind:'staff',reviewer_id:q.reviewer_id,updated_at:q.updated_at||q.created_at});
 for(let q of n.upgrades.filter(q=>q.branch_id===b&&(scope||me.member_id===q.member_id)))records.push({type:'benefits',id:q.id,status:q.status,owner_id:q.member_id,owner_kind:'member',reviewer_id:q.reviewer_id,updated_at:q.created_at});
 for(let q of Object.values(n.bio).filter(q=>isStaff(d,q.staff_id)?.current_branch_id===b&&(scope||me.staff_id===q.staff_id)))records.push({type:'biometrics',id:q.id,status:q.status,owner_id:q.staff_id,owner_kind:'staff',reviewer_id:q.reviewer_id,updated_at:q.updated_at});
 for(let q of Object.values(n.attendance).filter(q=>isStaff(d,q.staff_id)?.current_branch_id===b&&(scope||me.staff_id===q.staff_id)))records.push({type:'attendance',id:q.id,status:q.status,owner_id:q.staff_id,owner_kind:'staff',updated_at:q.updated_at});
 for(let q of n.access.filter(q=>q.branch_id===b&&(scope||me.staff_id===q.staff_id)))records.push({type:'access',id:q.id,status:q.status,owner_id:q.staff_id,owner_kind:'staff',reviewer_id:q.reviewer_id,updated_at:q.updated_at});
 Object.assign(res.kinds,{access:'特殊區域進出及查核',service_orders:'館內服務',outing_orders:'戶外陪同',season_orders:'季節活動',benefits:'會員升級',biometrics:'身分驗證',attendance:'出勤',planning:'經營情境',participation:'參與點數'});res.rules.push(...rules,...(me.role==='member'?[]:[['限制區域','access','access','requested','approved/denied','管理核准／拒絕','管理端','本館人員與工作理由'],['限制區域','access','access','approved','entered','進入機房','員工本人','30 分鐘許可及 5 分鐘內人臉＋指紋模擬驗證'],['限制區域','access','access','entered','exited','安全離開','員工本人','不受辨識鎖定影響'],['限制區域','access','access','exited','closed','查核結案','管理端','填寫查核理由']]));
 for(let q of records){res.counts[q.type]??={};res.counts[q.type][q.status]=(res.counts[q.type][q.status]||0)+1;res.cases.push(q)}
 for(let e of n.events.filter(e=>e.branch_id===b&&(scope||e.actor_id===me.user_id)))res.logs.unshift({type:e.type,id:e.target_id,from_status:e.from,to_status:e.to,actor_id:e.actor_id,actor_role:'示範',changed_at:e.at,reason:e.reason});
 return res;
}
return {init,get,post,engagement,rightsCasesGet,rightsCasesPost,shiftCoverage,staffTimeStatus,bookingAvailability,shiftAudit,validWindow,timeOverlap,lifecycle,trainingOutcome,operationalTwin,transferBlockers,preferencePost,contextGet,contextPost,bookingContexts,liveCloseContexts,tiers,catalog,status,rules,planning,attachWorkflow,privileges,seasons,seasonInfo,restrictedRoles};
})();
