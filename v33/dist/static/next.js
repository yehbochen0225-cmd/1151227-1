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
 d.next.access??=[];for(let br of Object.values(d.branches))for(let person of br.staff)bio(d,person.staff_id);if(!d.profiles.escort){d.profiles.escort={...d.profiles.staff,user_id:15,username:'staff-013',staff_id:13,current_branch_id:1}}d.tiers=tiers;for(let p of Object.values(d.profiles))if(p.role==='member'){let t=tiers[p.member.tier_id-1]||tiers[0];Object.assign(p.member,{tier_name:t.tier_name,advance_days:t.advance_days})}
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
function get(d,me,b,p){
 const n=d.next,prof=me.member_id?memberProfile(d,me.member_id):null;
 if(p==='/benefits'){return {tiers,catalog,privileges,seasons,activeSeasons:seasonInfo(),remaining:memberQuota(d,me),member:prof?.member,upgrades:n.upgrades.filter(q=>me.role==='member'?q.member_id===me.member_id:['admin','reviewer'].includes(me.role)),participated:!!(n.participation[me.member_id]||[]).includes(date()),staff:Object.values(d.branches).flatMap(v=>v.staff).filter(s=>s.current_branch_id===b).map(s=>({staff_id:s.staff_id,name:s.display_name,code:s.code,job:s.job,availability:s.availability})),pointsRule:'每日一次免費安全與服務導覽確認 +1 點；累積完成服務每次 +1 點（每天最多一次）；斗內不計點。級距申請由管理端確認。'}}
 if(p==='/services'){let orders=n.services.filter(q=>q.branch_id===b&&memberOwned(me,q)).map(q=>me.role==='member'?{...q,reports:q.reports.map(({stage,at})=>({stage,at})),alertLevel:q.alertLevel,alerts:q.alerts.map(a=>({level:a.level,status:a.status,at:a.at}))}:q);return {catalog,orders,privileges,seasons,activeSeasons:seasonInfo(),remaining:memberQuota(d,me)}}
 if(p==='/identity'){role(me,'staff','admin','reviewer');if(me.role==='staff')return {bio:bio(d,me.staff_id),attendance:attendance(d,me.staff_id)};return {cases:Object.values(n.bio).filter(q=>isStaff(d,q.staff_id)?.current_branch_id===b),attendance:d.branches[b].staff.map(s=>attendance(d,s.staff_id))}}
 if(p==='/access'){role(me,'staff','admin','reviewer');let person=isStaff(d,me.staff_id),rooms=d.branches[b].rooms.filter(r=>restrictedRoles[r.room_type]).map(r=>({...r,eligible:me.role!=='staff'||person?.current_branch_id===b&&restrictedRoles[r.room_type].includes(person.code),authorizedRoles:restrictedRoles[r.room_type]}));return {eligible:me.role==='staff'&&rooms.some(r=>r.eligible),rooms,permits:n.access.filter(q=>q.branch_id===b&&(me.role!=='staff'||q.staff_id===me.staff_id)),bio:me.role==='staff'?bio(d,me.staff_id):null}}
 if(p==='/planning'){role(me,'admin','reviewer');return planning(d)}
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
 let quarter=Math.floor(new Date().getMonth()/3),year=new Date().getFullYear();if(c.offer==='季節禮遇'||c.offer==='限定名額'){let used=n.services.filter(q=>q.member_id===me.member_id&&q.service_id===c.id&&!['cancelled','declined'].includes(q.status)&&new Date(q.created_at).getFullYear()===year&&Math.floor(new Date(q.created_at).getMonth()/3)===quarter).length;check(used<Math.max(1,me.member.tier_id-1),'本季此項禮遇名額已用完')}let q={id:++d.seq,branch_id:b,member_id:me.member_id,staff_id:s.staff_id,staff:s.display_name,member:me.member.display_name,service_id:c.id,name:c.name,offsite,plan,season:c.season||null,campaign_year:c.season?seasonYear(c.season):null,status:'requested',reports:[],alerts:[],alertLevel:0,elapsed:0,created_at:now(),reason:'',public_place:offsite?'已確認公開場所（示範）':'館內'};n.services.unshift(q);e('service_orders',q.id,'created','requested','會員申請');return {}}
 let q=n.services.find(q=>q.id===id);check(q&&memberOwned(me,q),'非本人服務');let from=q.status;const own=()=>{role(me,'staff');check(me.staff_id===q.staff_id,'非受派員工')};const admin=()=>role(me,'admin');
 if(act==='accept'||act==='decline'){own();check(from==='requested','邀請已處理');q.status=act==='accept'?'accepted':'declined'}
 else if(act==='approve'){admin();check(from==='accepted','未經員工同意');check(String(x.reason||'').trim(),'須審核記錄');q.status='approved';q.reviewer_id=me.user_id}
 else if(act==='start'){own();check(from==='approved','尚未核准');check(!q.offsite||anyFresh(bio(d,me.staff_id)),'外出服務須完成示範身分驗證');let att=attendance(d,me.staff_id);check(att.status!=='resting'&&(att.workMinutes||0)<240,'先完成示範休息流程');q.status='active';if(q.offsite)q.reports.push({stage:'出發',at:now()});q.elapsed=0}
 else if(act==='arrive'||act==='return'){own();check(q.offsite&&['active','alert'].includes(from),'非外出進行中');let stage=act==='arrive'?'抵達':'返館';check(q.reports.length===(act==='arrive'?1:2),'須依序回報出發、抵達、返館');q.reports.push({stage,at:now()});q.elapsed=0;q.lastSafety=now();q.recoveryRequired=false}
 else if(act==='heartbeat'){own();check(q.offsite&&['active','alert'].includes(from),'非外出進行中');q.elapsed=0;q.lastSafety=now();q.recoveryRequired=false;q.heartbeat=(q.heartbeat||0)+1}
 else if(act==='tick'){admin();check(q.offsite&&['active','alert'].includes(from),'非外出進行中');q.elapsed+=3;for(let [m,level] of [[3,1],[9,2],[15,3]])if(q.elapsed>=m&&q.alertLevel<level){q.alertLevel=level;q.alerts.push({level,status:'open',at:now(),reason:'模擬失聯 '+m+' 分鐘'});q.status='alert';q.recoveryRequired=true}}
 else if(act==='sos'){own();check(['active','alert'].includes(from),'服務未開始');q.status='alert';q.recoveryRequired=true;q.alertLevel=3;q.alerts.push({level:3,status:'open',at:now(),reason:'員工主動求助（模擬）'});}
 else if(act==='resolve'){admin();check(from==='alert'&&q.lastSafety&&q.elapsed===0&&!q.recoveryRequired,'須先取得員工安全回報');check(String(x.reason||'').trim(),'須填寫處置理由');q.alerts.forEach(a=>a.status='resolved');q.status='active';q.alertLevel=0;q.recoveryRequired=false}
 else if(act==='complete'){own();check(from==='active'&&(!q.offsite||q.reports.length===3),'未完成三次回報或警報未解除');q.status='completed';let m=memberProfile(d,q.member_id).member,key='service:'+q.member_id+':'+date();if(!n.participation[key]){n.participation[key]=[date()];m.points++}}
 else if(act==='safe_return'){own();check(q.offsite&&from==='stop_requested','尚未提出安全停止');q.status='stopped';q.safe_at=now();q.elapsed=0;q.recoveryRequired=false}
 else if(act==='close_stop'){admin();check(from==='stopped'&&String(x.reason||'').trim(),'需員工安全離場及管理查核');q.status='cancelled';q.alerts.forEach(a=>a.status='resolved')}
 else if(act==='cancel'){check(['requested','accepted','approved','active','alert'].includes(from),'已結案');check(me.role!=='member'||['requested','accepted','approved'].includes(from),'進行中請由員工或管理端安全停止');check(String(x.reason||'').trim(),'需填理由');if(q.offsite&&['active','alert'].includes(from)){q.status='stop_requested';q.recoveryRequired=true;q.alertLevel=3;q.alerts.push({level:3,status:'open',at:now(),reason:'安全停止：待員工回報'});}else q.status='cancelled'}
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
return {init,get,post,tiers,catalog,status,rules,planning,attachWorkflow,privileges,seasons,seasonInfo,restrictedRoles};
})();
