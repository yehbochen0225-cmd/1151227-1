'use strict';
const $=id=>document.getElementById(id), esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), fmt=x=>new Intl.NumberFormat('zh-TW',{style:'currency',currency:'TWD',maximumFractionDigits:2}).format((x||0)/100), local=x=>x?new Date(x).toLocaleString('zh-TW',{hour12:false}):'—';
const accounts={member:'會員 A',member2:'會員 B',staff:'員工',repair:'修繕員',admin:'管理端',reviewer:'財務覆核'};
const menus={member:[['overview','營運總覽'],['booking','場館預約'],['staff','指定員工'],['tip','自願支持'],['history','交易透明'],['ranking','三方排行榜'],['tiers','會員階級'],['twin','數位孿生']],staff:[['overview','工作總覽'],['booking','我的派工'],['history','交易透明'],['ranking','三方排行榜'],['twin','設備與場地'],['maintenance','修繕工單'],['support','跨館支援']],admin:[['overview','三館營運總覽'],['booking','預約管理'],['staff','人力編制'],['history','交易透明'],['ranking','三方排行榜'],['tiers','會員階級'],['twin','數位孿生'],['maintenance','修繕管理'],['support','跨館調度'],['finance','資金去向'],['refund','退款覆核'],['risk','稽核與風控']],reviewer:[['overview','覆核總覽'],['history','交易透明'],['ranking','三方排行榜'],['finance','資金去向'],['refund','退款覆核'],['risk','稽核與風控']]};
let token='',me={},account='member',roleAccountCode='',page='overview',branch=1,version=0,busy=false,loading=false,chosenStaff=null;
const branchName=n=>({1:'台北旗艦館',2:'台中藝文館',3:'高雄港灣館'}[n]||n);
const labels={standby:'待機',in_use:'使用中',fault:'故障',repairing:'修繕中',inspection:'待驗收',open:'待處理',assigned:'已指派',closed:'已結案',available:'可用',pending:'待確認',confirmed:'已確認',cancelled:'已取消',requested:'待回覆',accepted:'已接受',declined:'已婉拒',active:'支援中',returned:'已返館',held:'訂金保留',refund_pending:'退款申請',refunded:'已退款',settled:'已入帳',approved:'已覆核',high:'高',medium:'中',low:'低'};
const pill=x=>'<span class="pill '+(['fault','high','declined'].includes(x)?'bad':['pending','inspection','repairing','requested','refund_pending','open'].includes(x)?'warn':'')+'">'+esc(labels[x]||x)+'</span>';
const table=(heads,rows)=>rows.length?'<div class="table-wrap"><table><thead><tr>'+heads.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<div class="empty">目前尚無資料</div>';
const card=(title,body)=>'<section class="card panel"><h2>'+esc(title)+'</h2>'+body+'</section>', metric=(n,v,foot='')=>'<div class="card"><div class="metric-label">'+esc(n)+'</div><div class="metric">'+esc(v)+'</div><div class="metric-foot">'+esc(foot)+'</div></div>';
const btn=(label,fn,cls='')=>'<button type="button" class="'+cls+'" onclick="'+fn+'">'+esc(label)+'</button>';
function notice(text,error=false){$('status').innerHTML='<div class="'+(error?'error':'success')+'">'+esc(text)+'</div>';}
async function api(path,opts={}){let r=await fetch('/api/v1'+path,{...opts,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token,...opts.headers}});let d=await r.json();if(!r.ok)throw Error(typeof d.detail==='string'?d.detail:JSON.stringify(d.detail));return d}
const get=(p)=>api(p+(p.includes('?')?'&':'?')+'branch_id='+branch);
async function mutate(p,x,idempotent=false){if(busy)return;busy=true;document.querySelectorAll('main button').forEach(x=>x.disabled=true);try{const body=JSON.stringify({branch_id:branch,...(x||{})}),scope=token+p+body;
 if(idempotent&&mutate.scope!==scope){mutate.scope=scope;mutate.key=crypto.randomUUID()}
 let r=await api(p,{method:'POST',body,headers:idempotent?{'Idempotency-Key':mutate.key}: {}});
 if(idempotent)mutate.scope=null;dirty=false;if(p.startsWith('/benefits')){me=await api('/auth/me');renderNav()}if(r.transaction){tipSession=null;serviceTipId=null;bookingTipId=null;page='history';renderNav()}notice(r.transaction?'完成：'+r.transaction.gateway_tx_id+' · '+fmt(r.transaction.amount):'操作已提交，三端資料已更新');await render();return r}catch(e){if(idempotent&&e instanceof TypeError)notice('網路中斷，請先檢查交易紀錄。原頁以相同內容重試將沿用請求鍵。',true);else notice(e.message,true)}finally{busy=false;document.querySelectorAll('main button').forEach(x=>x.disabled=false)}}
async function login(a,id,jobCode){try{
 if(a==='worker'){workerId=id||Number(prompt('請輸入員工編號 1 至 300',workerId));if(!workerId)return}
 stopVideo();dirty=false;tipSession=null;serviceTipId=null;bookingTipId=null;roomFocus=0;$('content').innerHTML='';const d=await api('/auth/demo',{method:'POST',body:JSON.stringify({account:a,staff_id:workerId})});token=d.token;me=await api('/auth/me');account=a;roleAccountCode=jobCode||'';page=a.startsWith('host')?'live':me.role==='staff'&&me.code?'job'+me.code:'overview';branch=Number(me.current_branch_id||me.home_branch_id||1);$('branch').value=branch;version=0;chosenStaff=null;renderNav();$('status').innerHTML='';await render()}catch(e){notice(e.message,true)}}
async function loginRole(code){if(busy)return;try{const role=VenueEnterprise.roles.find(r=>r.code===code);if(!role)throw Error('未知職務');const people=await get('/staff');const employee=people.filter(s=>s.code===code&&s.current_branch_id===branch).sort((a,b)=>a.staff_id-b.staff_id)[0];if(!employee)throw Error(branchName(branch)+'目前沒有此職務示範人員，請切換場館。');await login('worker',employee.staff_id,code)}catch(e){notice(e.message,true)}}
const navAliases={enterprise:'overview',interact:'services',hospitality:'booking',siteops:'twin',ledger:'history',management:'planning',controlcenter:'risk'};
function canonicalPage(p){return navAliases[p]||p}
const menuArchitecture=[
 ['營運總覽',['overview']],
 ['會員服務',['staff','booking','services','tiers','outing']],
 ['直播與活動',['live','seasonal','ranking']],
 ['場館與安全',['twin','maintenance','identity','access']],
 ['人才與職涯',['hcm','shifts','support']],
 ['薪酬與交易',['payroll','tip','history','finance','expense']],
 ['營運分析',['planning','workflow']],
 ['稽核與爭議',['tipcases','refund','risk','auditDesign']]
];
function visibleNav(){
 const all=new Map(menus[me.role].map(([p,n])=>[canonicalPage(p),n]));
 if(me.role==='staff'){
   const r=VenueEnterprise.roles.find(r=>r.code===me.code);
   const serviceRoutes=VenueNext.catalog.filter(c=>c.role===me.code).map(c=>c.season?'seasonal':c.offsite?'outing':'services');
   const allowed=new Set([...serviceRoutes,'job'+me.code,'identity','access','hcm','payroll','history','tipcases','shifts','support','workflow',...(r?.ops.routes||[]).map(canonicalPage),canonicalPage(r?.route)]);
   return [['我的職務',[['job'+me.code,r?.name||'我的工作台']]],...menuArchitecture.slice(1).map(([g,p])=>[g,p.filter(k=>all.has(k)&&allowed.has(k)).map(k=>[k,all.get(k)])])].filter(([,p])=>p.length);
 }
 return menuArchitecture.map(([g,p])=>[g,p.filter(k=>all.has(k)&&(k!=='outing'||me.role!=='member'||me.member.tier_id>=4)).map(k=>[k,all.get(k)])]).filter(([,p])=>p.length);
}
function switchNamed(el){if(el.value)login(el.value)}
function switchRole(el){if(el.value)loginRole(el.value)}
function demoAccountButtons(){
 const names=(keys)=>keys.filter(k=>accounts[k]).map(k=>'<option value="'+k+'" '+(account===k&&!roleAccountCode?'selected':'')+'>'+esc(accounts[k])+'</option>').join('');
 const roles=VenueEnterprise.roles.map(r=>'<option value="'+r.code+'" '+(roleAccountCode===r.code?'selected':'')+'>'+esc(r.name)+'</option>').join('');
 return '<div class="account-switch"><label for="namedAccount">會員・指定帳號</label><select id="namedAccount" onchange="switchNamed(this)"><option value="">選擇示範帳號</option><optgroup label="會員級距">'+names(['member','member2','member3','member4','member5','member6'])+'</optgroup><optgroup label="員工及管理">'+names(Object.keys(accounts).filter(k=>!k.startsWith('member')))+'</optgroup></select><label for="roleAccount">職務帳號（26 類）</label><select id="roleAccount" onchange="switchRole(this)"><option value="">依目前場館選擇職務</option>'+roles+'</select></div>';
}
function renderNav(){
 $('accounts').innerHTML=demoAccountButtons();$('quickIdentity').hidden=true;
 $('role').textContent=me.staff_id?(me.display_name+' · '+me.job+' #'+me.staff_id):me.role==='member'?(me.member.tier_name+' · '+me.member.display_name):accounts[account];
 $('nav').innerHTML=visibleNav().map(([g,entries])=>'<div class="nav-group">'+esc(g)+'</div>'+entries.map(([k,v])=>'<button class="'+(k===page?'active':'')+'" onclick="go(\''+k+'\')">'+esc(v)+'</button>').join('')).join('');
}
async function go(p){p=canonicalPage(p);if(p==='overview'&&me.role==='staff'&&me.code)p='job'+me.code;if(p!=='live')stopVideo();if(p!=='tip'){tipSession=null;serviceTipId=null;bookingTipId=null};dirty=false;page=p;$('content').innerHTML='';$('status').innerHTML='';renderNav();await render()}
$('branch').onchange=()=>{roomFocus=0;floorLevel='all';floorKind='';tipSession=null;serviceTipId=null;bookingTipId=null;dirty=false;branch=Number($('branch').value);version=0;chosenStaff=null;render()};
const staffOptions=(staff,selected)=>'<option value="">不指定／支持公司</option>'+staff.map(s=>'<option value="'+s.staff_id+'" '+(selected===s.staff_id?'selected':'')+'>'+esc(s.display_name+' · '+s.job)+'</option>').join('');
const form=(id,html,action,label)=>'<form id="'+id+'" onsubmit="event.preventDefault();'+action+'">'+html+'<button class="primary" type="submit">'+label+'</button></form>';
const field=(label,el)=>'<label class="field">'+label+el+'</label>';
const methodSelect='<select id="method"><option value="sandbox_card">模擬信用卡</option><option value="sandbox_bank">模擬網銀轉帳</option><option value="sandbox_mobile">模擬行動支付</option><option value="sandbox_cash">模擬現金</option></select>';
async function render(){if(loading)return;let theme=page==='seasonal'&&seasonChoice?seasonChoice:VenueNext.seasonInfo().at(-1);let campaign=VenueNext.seasons.find(s=>s.id===theme);$('seasonShortcut').textContent=campaign?.name||'四季活動';if(document.body)document.body.dataset.season=theme;loading=true;let currentPage=page,currentBranch=branch,currentAccount=account;try{
$('title').textContent=menus[me.role].find(x=>x[0]===page)?.[1]||'營運總覽';let html='';
if(page.startsWith('jobR')||page==='hcm')html=await enterprisePage();
if(page==='services')html=await servicesPage()
if(page==='outing')html=await servicesPage(true)
if(page==='seasonal')html=await servicesPage(false,true)
if(page==='access')html=await accessPage()
if(page==='identity')html=await identityPage()
if(page==='planning')html=await planningPage()
if(page==='payroll')html=await payrollPage();
if(page==='tipcases')html=await tipCasesPage()
if(page==='workflow')html=await workflowPage()
if(page==='live')html=await livePage()
if(page==='shifts')html=await shiftPage()
if(page==='expense')html=await expensesPage()
if(page==='overview'){
 let w=await get('/workflow');
 if(me.role==='member'){
  html=memberPrivilegePanel(await get('/benefits'),me.member)+card('我的服務與支持','<div class="actions">'+btn('預約場館',"go('booking')",'primary')+btn('選擇員工',"go('staff')")+btn('自願支持',"go('tip')")+btn('交易明細',"go('history')")+'</div>')+dashboardTasks(w);
 }else{
  let [stats,pay,f]=await Promise.all([get('/reports'),get('/payroll'),get('/settlements')]);
  html='<div class="cards">'+metric('目前場館人力',stats.staff+' 人')+metric('待處理設備',stats.unavailable+' 台')+metric('每月固定人事預算',money(pay.summary.fixed))+metric('本館公司支持淨額',fmt(f.company_minor),'累計示範交易')+'</div>'+dashboardTasks(w)+card('營運作業','<div class="actions">'+btn('薪酬及5日結算',"go('payroll')",'primary')+btn('三方交易明細',"go('history')")+btn('互動與交易爭議',"go('tipcases')")+btn('三館營運分析',"go('planning')")+'</div>');
 }
 html+=await interactionQualityOverview();html+=engagementOverview(await get('/engagement'));
}
if(page==='staff'){let ss=await get('/staff');html=rosterCards(ss)}
if(page==='booking'){let [data,quality]=await Promise.all([get('/bookings'),get('/context-interactions?kind=booking')]);if(me.role==='member'){let [rs,ss,ps,m]=await Promise.all([get('/rooms'),get('/staff'),get('/deposit-policies'),api('/members/me')]);let dt=new Date(Date.now()+3600000*2);let dt2=new Date(dt.getTime()+3600000);const dtVal=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);html=card('建立預約',form('bookForm','<p class="muted">目前 '+esc(m.tier_name)+'，可提前 '+m.advance_days+' 天。包廂 '+fmt(ps.find(p=>p.kind==='vip_suite').amount_minor)+'、酒吧 '+fmt(ps.find(p=>p.kind==='bar').amount_minor)+'，各自保留與退款，不計入斗內。示範政策，不代表歷史原始條款。</p><div class="form-grid">'+field('場地','<select id="room" onchange="clearBookingPreview()">'+rs.map(r=>'<option value="'+r.room_id+'">'+esc(r.name)+' · '+esc(labels[r.status]||r.status)+'</option>').join('')+'</select>')+field('指定員工（選填）','<select id="staffChoice">'+staffOptions(ss,chosenStaff).replace('不指定／支持公司','不指定')+'</select>')+field('加派人員（可複選，合計 5 人）','<select multiple size="4" id="others">'+staffOptions(ss).replace(/<option[^>]*>[^<]*<\/option>/,'')+'</select>')+field('開始時間','<input id="start" type="datetime-local" onchange="clearBookingPreview()" required value="'+dtVal(dt)+'">')+field('結束時間','<input id="end" type="datetime-local" onchange="clearBookingPreview()" required value="'+dtVal(dt2)+'">')+field('訂金支付',methodSelect)+'</div><div class="actions">'+btn('檢查時段及員工','previewBooking()')+'</div><div id="bookAvailability" class="muted" role="status">班表尚未檢查；送出時仍會重新核對。</div>','submitBooking()','確認預約與模擬訂金'))}
html+=card(me.role==='staff'?'我的指定任務':'預約清單',table(['預約編號','場地','會員','指定員工','開始時間','狀態','訂金','關聯支持','操作'],data.map(b=>[esc(b.booking_no),esc(b.room),esc(b.member),esc(b.staff),local(b.start_at)+' ～ '+local(b.end_at),pill(b.status)+' '+(b.assignment_status?pill(b.assignment_status):''),fmt(b.deposit_minor)+' '+pill(b.deposit_status),bookingSupportCell(b),bookOps(b)+(['member','staff'].includes(me.role)&&b.status==='completed'&&b.staff_id&&b.assignment_status==='accepted'&&!quality.rows.some(q=>q.source_id===b.booking_id&&q.staff_id===b.staff_id)?btn('開啟舊預約回饋','openBookingFeedback('+b.booking_id+','+b.staff_id+')'):'')+(me.role==='staff'&&b.status==='pending'&&b.assignment_status==='requested'?btn('接受','respond('+b.booking_id+',true)','primary')+' '+btn('婉拒','respond('+b.booking_id+',false)'):['member','admin'].includes(me.role)&&['pending','confirmed'].includes(b.status)?btn('取消','cancelBooking('+b.booking_id+')','danger'):'') ])));html+=contextPanel(quality,'booking');}
if(page==='tip'){let ss=await get('/staff');html='<div class="grid2">'+card('自願支持',form('tipForm','<div class="form-grid">'+((bookingTipId||serviceTipId||tipSession)?'<p class="muted">已關聯 '+(bookingTipId?'預約 #'+bookingTipId:serviceTipId?'服務 #'+serviceTipId:'直播 #'+tipSession)+'；受款人已固定，可返回原頁取消，不強制支持。</p>':'')+field('支持情境','<select id="supportChannel" '+(tipSession?'disabled':'')+'><option value="onsite" '+(!tipSession?'selected':'')+'>館內 · 現場開啟網站</option><option value="remote" '+(tipSession?'selected':'')+'>館外 · 網站或直播支持</option></select>')+field('支持對象','<select id="recipient" onchange="updatePreview()">'+staffOptions(ss,chosenStaff)+'</select>')+field('收款方式','<select id="receiptMode" onchange="updatePreview()"><option value="company_collected">公司代收（員工示範 80%／公司 20%）</option><option value="employee_direct">直接員工收款（員工 100%）</option></select>')+field('金額（新台幣）','<input id="amount" type="number" min="1" max="100000" placeholder="輸入自願支持金額" step="1" required oninput="updatePreview()">')+field('付款方式',methodSelect)+'</div><label class="small"><input type="checkbox" id="ack" required> 我理解這是自願、模擬交易，支持不等於購買服務，不能要求額外待遇。</label>','submitTip()','確認模擬斗內'))+card('付款前揭露','<div id="preview" class="receipt"></div><p class="small muted">公司份額另做預算規畫，未直接撥付股東。直接員工收款不抽成。正式支付、抽成與分配需另行核准。</p>')+'</div>'}
if(page==='history'){let [data,payments,contexts]=await Promise.all([get('/tips'),get('/payments'),get('/interaction-ledger')]);const settled=data.filter(t=>t.status!=='refunded'),sum=k=>settled.reduce((n,t)=>n+(t[k]||0),0);html='<div class="cards">'+metric('支持淨額',fmt(sum('gross_tip')))+metric('員工歸屬',fmt(sum('employee_minor')))+metric('公司份額',fmt(sum('company_minor')))+metric('正反向支付筆數',payments.length+' 筆')+'</div>'+interactionLedgerCard(contexts)+card('共同交易編號 · 授權帳務',table(['交易編號','會員','收款對象','支持情境','原始金額','員工取得','公司份額','狀態','日期','操作'],data.map(t=>['<span class="mono">'+esc(t.gateway_tx_id)+'</span>',esc(t.member),esc(t.staff||'支持公司')+(t.session_id?' · 直播 #'+t.session_id:'')+(t.service_ref?' · 服務 #'+t.service_ref:'')+(t.booking_ref?' · 預約 #'+t.booking_ref:''),esc(channelName(t.support_channel)),fmt(t.gross_tip),fmt(t.employee_minor),fmt(t.company_minor),pill(t.status),local(t.created_at),btn('金額去向','showAllocation('+t.tip_id+')')+(['member','admin'].includes(me.role)&&t.status==='settled'?' '+btn('申請退款','requestRefund('+t.payment_id+')','danger'):'')+(['member','staff'].includes(me.role)?' '+btn('提出疑義','openTipCase('+t.tip_id+')'):'')])));html+=card('所有授權模擬支付與負向交易',table(['交易編號','類型','金額','關聯原交易','狀態','時間'],payments.map(p=>[esc(p.gateway_tx_id),esc({deposit:'訂金',voluntary_tip:'自願斗內',refund:'退款'}[p.channel_type]||p.channel_type),fmt(p.amount),esc(p.parent_tx),pill(p.status),local(p.created_at)])));html+=card('透明化原則','<p>顯示共同交易 ID、金額、員工及公司分配；會員限本人、員工限相關收入、管理與覆核端可稽核。未授權個人資訊不得擴散。退款保留原交易並新增反向帳務。</p>')}
if(page==='ranking'){let r=await get('/rankings');html='<div class="grid2">'+card('員工支持榜（示範）',table(['員工','支持總額','員工份額','公司份額'],r.staff.map(x=>[esc(x.name),fmt(x.gross),fmt(x.employee),fmt(x.company)])))+card('單位支持榜',table(['單位','支持總額','員工份額','公司份額'],r.units.map(x=>[esc(x.name),fmt(x.gross),fmt(x.employee),fmt(x.company)])))+'</div>'+card('會員支持紀錄', '<p class="muted">非管理端只列同意公開暱稱者的合計；不影響基本服務或派工優先。</p>'+table(['會員暱稱','支持合計'],r.members.map(x=>[esc(x.name),fmt(x.gross)]))+(me.role==='member'?'<div>'+btn('同意公開暱稱','setConsent(true)','primary')+' '+btn('撤回公開','setConsent(false)')+'</div>':''));}
if(page==='tiers')html=await tierPage();
if(page==='twin')html=await detailedFloor();
if(page==='auditDesign')html=designAuditPage();
if(page==='maintenance'){let [data,ss]=await Promise.all([get('/maintenance'),get('/staff')]);html=card('維修工單 · 開單 → 指派 → 維修 → 驗收',table(['設備','問題','指派','狀態','操作'],data.map(t=>{let b='—';if(me.role==='admin'&&t.status==='open'){let opts=ss.filter(s=>['R07','R09'].includes(s.code));b='<select id="assign'+t.id+'">'+opts.map(s=>'<option value="'+s.staff_id+'">'+esc(s.display_name)+'</option>').join('')+'</select> '+btn('指派','assignTask('+t.id+')','primary')}if(me.role==='staff'&&t.assignee_id===me.staff_id){if(t.status==='assigned')b=btn('開始修繕','maint('+t.id+',\'start\')','primary');if(t.status==='repairing')b=btn('完成修繕','maint('+t.id+',\'complete\')','primary')}if(me.role==='admin'&&t.status==='inspection')b=btn('通過驗收','maint('+t.id+',\'approve\')','primary')+' '+btn('退回','maint('+t.id+',\'reject\')');return[esc(t.asset_code),esc(t.issue),esc(t.assignee),pill(t.status),b]})))}
if(page==='support'){let [data,ss]=await Promise.all([get('/support'),get('/staff')]);if(me.role==='admin')html=card('建立跨館支援邀請',form('supportForm','<div class="form-grid">'+field('目前館員工','<select id="supportStaff">'+ss.map(s=>'<option value="'+s.staff_id+'">'+esc(s.display_name+' · '+s.job)+'</option>').join('')+'</select>')+field('目的館','<select id="targetBranch">'+[1,2,3].filter(b=>b!==branch).map(b=>'<option value="'+b+'">'+branchName(b)+'</option>').join('')+'</select>')+field('支援原因','<input id="supportReason" required value="臨時營運支援">')+field('支援時數','<input id="supportHours" type="number" value="4" min="1" max="12">')+'</div>','sendSupport()','發出邀請'));html+=card('調度清單',table(['員工','原館','目的館','同意','狀態','操作'],data.map(r=>[esc(r.staff),branchName(r.from_branch),branchName(r.to_branch),r.consent?'已同意':'尚未同意',pill(r.status),me.role==='staff'&&r.status==='requested'?btn('接受','supportAct('+r.id+',\'accept\')','primary')+' '+btn('拒絕','supportAct('+r.id+',\'decline\')'):me.role==='admin'&&r.status==='accepted'?btn('啟動支援','supportAct('+r.id+',\'activate\')','primary'):me.role==='admin'&&r.status==='active'?btn('返原館','supportAct('+r.id+',\'return\')'):'—'])))}
if(page==='finance'){let f=await get('/settlements');html=await financeReconcilePanel()+'<div class="cards">'+metric('公司支持淨額（累計）',fmt(f.company_minor))+metric('員工歸屬淨額（累計）',fmt(f.employee_minor))+metric('訂金負債',fmt(f.deposits_minor))+metric('公司規畫準備金',fmt(f.reserve_minor),'5% · 非員工扣款')+'</div>'+card('公司管銷配置 · 累計示範計畫','<p class="muted">'+esc(f.policy)+'；示範資金分配'+(f.ledger_balanced?'平衡':'不平衡')+'</p>'+table(['預算項目','比率','規畫金額','累計核准支出（示範）','配置'],f.planned.map(r=>[esc(r.name),(r.bps/100).toFixed(1)+'%',fmt(r.planned_minor),fmt(r.actual_minor),'<div class="bar" style="width:120px"><i style="width:'+r.bps/100+'%"></i></div>'])));}
if(page==='refund'){let rs=await get('/refunds');html=card('退款申請與獨立覆核',table(['原交易','原金額','理由','狀態','操作'],rs.map(r=>[esc(r.gateway_tx_id),fmt(r.amount),esc(r.reason),pill(r.status),me.role==='reviewer'&&r.status==='pending'?btn('核准反向交易','approveRefund('+r.id+')','primary'):'—'])))}
if(page==='risk'){let [rs,as]=await Promise.all([get('/risk'),get('/audit-logs')]);html=card('風險控制清單',table(['分類','嚴重度','說明','狀態','處理'],rs.map(r=>[esc(r.category),pill(r.severity),esc(r.description),pill(r.status),me.role==='admin'&&r.status==='open'&&r.category!=='上線閘門'?btn('結案',`closeCase(${r.id})`):'—'])))+card('模擬稽核軌跡',table(['序號','動作','資料表','主鍵','操作者','時間'],as.map(a=>[a.audit_id,esc(a.action_code),esc(a.target_table),esc(a.target_pk),a.actor_user_id,local(a.created_at)])))}
if(currentPage===page&&currentBranch===branch&&currentAccount===account){$('content').innerHTML=html;if(page==='staff')filterRoster();if(page==='tip'){if(tipSession||serviceTipId||bookingTipId)$('recipient').disabled=true;updatePreview()}}
}catch(e){notice(e.message,true)}finally{loading=false;if(currentPage!==page||currentBranch!==branch||currentAccount!==account)render()}}
function selectStaff(id){chosenStaff=id;go('booking')}
function clearBookingPreview(){let box=$('bookAvailability');if(box)box.textContent='時段已變更，請重新檢查；送出時仍會重新核對。';for(let id of ['staffChoice','others'])for(let o of Array.from($(id)?.options||[])){if(o.dataset?.original){o.textContent=o.dataset.original;o.disabled=false}}}
async function previewBooking(){
 try {let a=new Date($('start').value).toISOString(),z=new Date($('end').value).toISOString(),room=$('room').value,b=branch,box=$('bookAvailability');box.textContent='正在核對預約與班表…';
 let r=await get('/booking-availability?'+new URLSearchParams({room_id:room,start_at:a,end_at:z}));if(page!=='booking'||branch!==b||$('room').value!==room||new Date($('start').value).toISOString()!==a||new Date($('end').value).toISOString()!==z)return;
 let name={covered:'班表覆蓋',unknown:'班表待確認',conflict:'時段衝突'},map=new Map(r.staff.map(s=>[s.staff_id,s.status]));for(let id of ['staffChoice','others'])for(let o of Array.from($(id)?.options||[])){if(!o.value)continue;o.dataset.original??=o.textContent;let v=map.get(+o.value);o.textContent=o.dataset.original+' · '+(name[v]||'待確認');o.disabled=v==='conflict'&&!o.selected}
 box.innerHTML='<b>'+ (r.roomAvailable?'場地可申請':'場地暫不可申請')+'</b>；班表覆蓋 '+r.staff.filter(q=>q.status==='covered').length+' 人、待確認 '+r.staff.filter(q=>q.status==='unknown').length+' 人、衝突 '+r.staff.filter(q=>q.status==='conflict').length+' 人。班表待確認仍可申請，但須員工同意；結果非保留名額。';
 }catch(e){notice(e.message,true)}
}
function submitBooking(){mutate('/bookings',{branch_id:branch,room_id:Number($('room').value),staff_ids:[+$('staffChoice').value,...Array.from($('others').selectedOptions,o=>+o.value)].filter(Boolean),start_at:new Date($('start').value).toISOString(),end_at:new Date($('end').value).toISOString(),method:$('method').value},true)}
function respond(id,yes){mutate('/bookings/'+id+'/respond',{decision:yes?'accept':'decline'})}
function cancelBooking(id){let reason=prompt('取消原因','行程異動');if(reason)mutate('/bookings/'+id+'/cancel',{reason})}
function updatePreview(){let recipient=$('recipient'),mode=$('receiptMode'),a=Math.max(0,Number($('amount')?.value||0)*100),s=Number(recipient?.value);if(mode?.options){mode.options[1].disabled=!s;if(!s&&mode.value==='employee_direct')mode.value='company_collected'}let d=mode?.value==='employee_direct',emp=s?(d?a:Math.floor(a*.8)):0,co=a-emp,p=$('preview');if(p)p.innerHTML='<p><strong>'+esc(recipient?.selectedOptions?.[0]?.textContent||'支持公司')+'</strong> · '+esc(branchName(branch))+'</p><div class="metric">'+fmt(a)+'</div><div class="split"><div style="width:'+(a?emp/a*100:0)+'%"></div><div style="width:'+(a?co/a*100:0)+'%"></div></div><div class="row-between"><span>員工 '+fmt(emp)+'</span><span>公司 '+fmt(co)+'</span></div><p class="small">公司份額預留 '+fmt(Math.floor(co*.05))+'；其餘規畫營運。確認收款人及金額後送出。</p>'}
function submitTip(){if(!$('ack').checked)return;mutate('/tips',{branch_id:branch,staff_id:Number($('recipient').value)||null,session_id:tipSession,service_ref:serviceTipId,booking_ref:bookingTipId,amount_minor:Number($('amount').value)*100,receipt_mode:$('receiptMode').value,support_channel:$('supportChannel').value,method:$('method').value,acknowledged:true},true)}
async function showAllocation(id){try{const a=await api('/tips/'+id+'/allocation');let panel=document.createElement('section');$('allocation')?.remove();panel.id='allocation';panel.className='card panel';panel.innerHTML='<h2>單筆資金去向 '+esc(a.transaction)+'</h2><p>原額 '+fmt(a.gross_minor)+' · 員工 '+fmt(a.employee_minor)+' · 公司 '+fmt(a.company_minor)+' · 規畫準備金 '+fmt(a.reserve_minor)+' · 股東分配 '+fmt(a.shareholder_minor)+'</p>'+table(['公司規畫項目','金額'],a.planned.map(x=>[esc(x.name),fmt(x.minor)]))+'<p class=muted>'+ (a.status==='refunded'?'此交易已退款；以下為原始規畫、非現行淨額。':'僅展示預算分配，非實際已發生費用。') +'</p>'+'<button type="button" onclick="this.parentElement.remove()">關閉</button>';$('content').prepend(panel);panel.scrollIntoView({behavior:'smooth'})}catch(e){notice(e.message,true)}}
function setConsent(v){mutate('/members/me/leaderboard',{opt_in:v})}
function requestRefund(id){let reason=prompt('退款申請原因','交易疑義');if(reason)mutate('/refunds',{payment_id:id,reason})}
function approveRefund(id){if(confirm('確認建立反向帳務？'))mutate('/refunds/'+id+'/approve',{})}
function fault(id){let issue=prompt('請描述故障問題','設備無法正常啟動');if(issue)mutate('/assets/'+id+'/fault',{issue})}
function assignTask(id){mutate('/maintenance/'+id+'/transition',{action:'assign',staff_id:Number($('assign'+id).value)})}
function maint(id,action){let x={action};if(action==='complete'){x.resolution=prompt('修繕結果','已完成測試，等待驗收');if(!x.resolution)return}mutate('/maintenance/'+id+'/transition',x)}
function sendSupport(){mutate('/support',{branch_id:branch,staff_id:Number($('supportStaff').value),to_branch:Number($('targetBranch').value),start_at:new Date(Date.now()-1000).toISOString(),end_at:new Date(Date.now()+Number($('supportHours').value)*3600000).toISOString(),reason:$('supportReason').value})}
function supportAct(id,action){mutate('/support/'+id+'/transition',{action})}

let calendarDate=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'});
document.addEventListener('input',e=>{if(e.target.closest('form'))dirty=true})
setInterval(async()=>{
 if(!token||busy||loading)return
 const badge=document.querySelector('.live')
 try{
 let refresh=false
 if(page==='live'){
   const [d,q]=await Promise.all([api('/live/sessions'),get('/context-interactions?kind=live')])
   refresh=JSON.stringify([d,q])!==previousLive
   if(casting&&!d.sessions.some(s=>s.id===casting&&s.status==='live'))stopVideo()
 }else{
   const r=await api('/events?branch_id='+branch+'&after='+version)
   refresh=r.changed
   if(!dirty&&!document.querySelector('#allocation'))version=r.revision
 }
 let today=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'});if(today!==calendarDate&&page==='payroll'&&!dirty){refresh=true;calendarDate=today}if(refresh&&!dirty&&page!=='tip'&&!document.querySelector('#allocation')){if(me.role==='member'){me=await api('/auth/me');renderNav()}await render()}
 badge.innerHTML='<i></i>'+(dirty?'編輯中':'三端同步')
 }catch(e){badge.textContent='同步中斷，請重新登入'}
},2500)
roleSetup();upgradeMenus();expandExperience();enterpriseSetup();menus.reviewer.push(['booking','預約與品質覆核']);navGroups.tipcases='會員與透明';for(const k in menus)menus[k].push(['tipcases','互動與交易爭議'])
login('member')
