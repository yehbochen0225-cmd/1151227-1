'use strict';
let camera=null,casting=0,sharing=false,tipSession=null,workerId=1,previousLive='',dirty=false;
const statuses={invited:'邀請中',accepted:'等待雙方開播',scheduled:'已核准',live:'直播中',active:'投票開放',review:'評審中',suspended:'已停播',published:'已公布',ended:'已結束',cancelled:'已取消',pending:'待核准'};
function roleSetup(){
 const n=id=>window.VENUE_ROSTER[id].name; Object.assign(accounts,{staff:n(1)+' · 員工',repair:n(9)+' · 修繕',host1:n(8)+' · 台北主播',host2:n(128)+' · 台中主播',host3:n(228)+' · 高雄主播',worker:'其他員工'})
 Object.assign(labels,{in_progress:'服務中',completed:'已完成',cleaning:'清消中',maintenance:'停用維修',occupied:'使用中',succeeded:'成功',rejected:'已退回',scheduled:'已排班',busy:'服務中'})
 for(let role in menus){
  menus[role].splice(1,0,['live',role==='staff'?'直播主工作台':role==='member'?'跨館直播競賽':role==='admin'?'賽事管理':'賽事評分'])
  if(['admin','staff'].includes(role))menus[role].push(['shifts','班表管理'])
  if(['admin','reviewer'].includes(role))menus[role].push(['expense','支出與憑證'])
 }
}
function firstPanel(stats,assets,ranks){
 let ok=100-Math.round(100*stats.unavailable/stats.assets)
 let primary=me.role==='member'?['booking','預約場地']:me.role==='staff'?['booking','查看派工']:['finance','檢視資金去向']
 let heading=me.role==='member'?'今天想去哪裡？':me.role==='staff'?'今日工作安排':'館內營運狀態'
 return `<section class="hero"><div class="hero-text"><div class="sub">${branchName(branch)}　 /　${new Date().toLocaleDateString('zh-TW')}</div><h2>${heading}</h2><div class="actions">${btn(primary[1],"go('"+primary[0]+"')",'primary')}${btn('跨館直播競賽',"go('live')")}</div></div><div class="rings"><div class="dial" style="--fill:${ok}%"><strong>${ok}%</strong><small>設備正常率</small></div></div></section>`
}
function statusTitle(v){return '<span class="pill">'+esc(statuses[v]||v)+'</span>'}
const livePost=(path,x={})=>mutate('/live/'+path,x);
function contestBox(m){
 let sum=m.entries.reduce((v,e)=>v+e.votes,0),mine=m.entries.find(e=>e.host_id===me.staff_id)
 let side=m.entries.map((e,j)=>{
  let bar=sum?Math.round(100*e.votes/sum):50
  let buttons=''
  if(me.role==='member'&&m.status==='active'&&!m.voted)buttons+=btn('免費投一票',`castVote(${m.id},${e.id})`,'primary')
  if(me.role==='reviewer'&&m.status==='review'&&e.quality===null)buttons+=btn('填寫評分',`judge(${m.id},${e.id})`,'primary')
  if(e.status==='live'&&me.role==='member')buttons+=btn('自願支持',`liveTip(${e.session_id},${e.host_id},${e.branch_id})`)
  if(e.host_id===me.staff_id&&m.status==='invited'&&e.response==='pending')buttons+=btn('接受邀請',`answer(${m.id},true)`,'primary')+btn('婉拒',`answer(${m.id},false)`)
  return `<article class="duel side${j}"><div class="row-between"><b>${branchName(e.branch_id)}</b>${statusTitle(e.status)}</div><div class="screen"><span>${e.status==='live'?'模擬直播畫面':'場次 '+e.session_id}</span>${e.status==='live'?'<img data-watch="'+e.session_id+'" alt="">':''}</div><h2>${esc(e.host_name)}</h2><p class="muted">${esc(e.title)}</p><div class="row-between"><b>${e.votes} 票</b><b>${e.score===undefined?'尚未評分':e.score+' 分'}</b></div><div class="bar"><i style="width:${bar}%"></i></div><p>${esc(e.reason||({yes:'已同意參賽',no:'已婉拒',pending:'等待回覆'}[e.response]))}</p><div class="actions">${buttons}</div></article>`
 }).join('')
 let result=''
 if(m.status==='published'){
  let [a,b]=m.entries;result='<h3>比賽結果　'+(a.score===b.score?'雙方平手':esc((a.score>b.score?a:b).host_name)+' 勝出')+'</h3>'
 }
 if(me.role==='admin'&&m.status==='review'&&m.entries.every(e=>e.score!==undefined))result+=btn('覆核並公布結果',`publishResult(${m.id})`,'primary')
 return `<section class="panel card"><div class="row-between"><h2>跨館對決 #${m.id}</h2><span>${statusTitle(m.status)}　${m.status==='active'?'<b data-deadline="'+m.deadline+'"></b>':''}</span></div><div class="grid2">${side}</div>${result}<div class="muted small">${m.voted?'已投票　':''}內容 40% · 免費互動 30% · 服務 20% · 合作 10%　每人一票，斗內不計分。</div></section>`
}
async function livePage(){
 let [data,quality]=await Promise.all([api('/live/sessions'),get('/context-interactions?kind=live')]);previousLive=JSON.stringify([data,quality])
 let {sessions,studios,contests,host}=data, admin=me.role==='admin', html=''
 let taken=new Set(contests.flatMap(m=>m.entries.map(e=>e.session_id)))
 const candidates=sessions.filter(s=>s.status==='scheduled'&&!taken.has(s.id))
 const opts=candidates.map(s=>`<option value="${s.id}">${esc(s.host_name)} · ${esc(s.title)}</option>`).join('')
 if(!host&&me.role==='staff')html+='<p class="muted">切換至台北、台中或高雄主播即可操作直播場次。</p>'
 html+=contests.map(contestBox).join('')
 if(host)html+=card('申請新場次',form('studioForm',field('節目名稱','<input id="showName" required maxlength="80">')+field('所在館直播間','<select id="studio">'+studios.filter(s=>s.branch_id===me.current_branch_id).map(s=>'<option value="'+s.room_id+'">'+esc(s.name)+'</option>').join('')+'</select>'),'applyLive()','送出申請'))
 if(admin&&candidates.length>=2)html+=card('建立新對決',form('matchForm','<div class="form-grid">'+field('第一位','<select id="leftSide">'+opts+'</select>')+field('第二位','<select id="rightSide">'+opts+'</select>')+'</div>','invite()','邀請雙方'))
 let liveSolo=sessions.filter(s=>s.status==='live'&&!taken.has(s.id))
 html+=liveSolo.map(s=>card(s.host_name+' · '+s.title,'<div class="screen"><span>模擬直播畫面</span><img data-watch="'+s.id+'" alt=""></div>'+(me.role==='member'?btn('自願支持',`liveTip(${s.id},${s.host_id},${s.branch_id})`):''))).join('')
 let rows=sessions.map(s=>{
  let mine=s.host_id===me.staff_id,actions=''
  const control=(label,act)=>btn(label,`liveAction(${s.id},'${act}')`)
  if(admin&&s.status==='pending')actions+=control('核准','approve')
  if(mine&&s.status==='scheduled')actions+=control('開播','start')
  
  if(mine&&['live','scheduled'].includes(s.status))actions+=control('結束','end')
  if(admin&&['pending','scheduled','live'].includes(s.status))actions+=control('停播','suspend')
  if(me.role==='member'&&s.status==='live'&&!quality.rows.some(q=>q.source_id===s.id))actions+=btn('申請模擬互動',`requestLiveInteraction(${s.id},${s.branch_id})`,'primary');
  if(me.role==='member'&&s.status==='ended')actions+=btn('自願支持',`liveTip(${s.id},${s.host_id},${s.branch_id})`);
  actions+=btn('檢舉',`flagLive(${s.id})`)
  return [s.id,branchName(s.branch_id),esc(s.studio),esc(s.host_name),esc(s.title),statusTitle(s.status),actions]
 })
 return html+card('三館場次',table(['編號','分館','場地','主播藝名','節目','狀態','操作'],rows)+'<p class="muted small">線上展示僅模擬開播、投票、評分與公布；不開啟攝影機、不傳送影像。</p>')+contextPanel(quality,'live')
}
function applyLive(){livePost('sessions',{room_id:+$('studio').value,title:$('showName').value})}
function invite(){livePost('contests',{left:+$('leftSide').value,right:+$('rightSide').value})}
function answer(i,accept){livePost('contests/'+i+'/respond',{accept})}
function castVote(i,entry_id){if(confirm('每場限一票，確定投給這位主播？'))livePost('contests/'+i+'/votes',{entry_id})}
function publishResult(i){if(confirm('確定雙方分數正確並公布？'))livePost('contests/'+i+'/publish')}
function flagLive(i){let reason=prompt('說明需要調查的事項');if(reason)livePost('sessions/'+i+'/reports',{reason})}
function liveAction(i,a){if(['end','suspend'].includes(a)&&!confirm('確定中止這個場次？進行中的競賽將結算或取消。'))return;if(casting===i)stopVideo();livePost('sessions/'+i+'/'+a)}
function judge(i,entry_id){
 let x={entry_id};for(let [k,label] of [['quality','內容品質'],['standards','服務規範'],['team','團隊合作']]){let v=prompt(label+'（0–100 分）');if(!v?.trim())return;x[k]=Number(v)}
 x.reason=prompt('評分理由（雙方可見）');if(x.reason)livePost('contests/'+i+'/reviews',x)
}
function liveTip(id,sid,b){chosenStaff=sid;branch=b;$('branch').value=b;tipSession=id;bookingTipId=null;serviceTipId=null;go('tip')}
function stopVideo(){camera?.getTracks().forEach(t=>t.stop());camera=null;casting=0}
window.addEventListener('pagehide',stopVideo)
async function startVideo(id){notice('本展示停用真實拍攝、錄音與直播影像；請使用模擬直播狀態。',true)}
let receiving=false
setInterval(async()=>{
 if(page!=='live'||receiving)return
 receiving=true
 try{await Promise.all([...document.querySelectorAll('[data-watch]')].map(async el=>{
 const r=await fetch('/api/v1/live/sessions/'+el.dataset.watch+'/frame',{headers:{Authorization:'Bearer '+token},cache:'no-store'})
 if(r.status!==200){el.removeAttribute('src');return}
 const url=URL.createObjectURL(await r.blob());el.onload=el.onerror=()=>URL.revokeObjectURL(url);el.src=url
 }))}catch{document.querySelectorAll('[data-watch]').forEach(e=>e.removeAttribute('src'))}finally{receiving=false}
},500)
setInterval(()=>document.querySelectorAll('[data-deadline]').forEach(el=>{let n=Math.max(0,Math.ceil((new Date(el.dataset.deadline)-Date.now())/1000));el.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}),1000)
async function shiftPage(){
 let [ss,audit]=await Promise.all([get('/shifts'),get('/shift-coverage')]),html=''
 if(me.role==='admin'){
 let staff=await get('/staff')
 html=card('新增班別',form('shiftForm',field('在館員工','<select id="shiftStaff">'+staffOptions(staff).replace(/<option[^>]*>[^<]*<\/option>/,'')+'</select>')+'<div class="form-grid">'+field('開始','<input required type="datetime-local" id="sFrom">')+field('結束','<input required type="datetime-local" id="sTo">')+'</div>','newShift()','新增班別'))
 }
 return html+card('預約與班表核對','<p class="muted">依本館尚未結束的指定員工預約核對。沒有當日已排班別視為待確認，而非可用人力；有班表則須完整覆蓋，取消班別不得使已覆蓋預約失去保障。</p><div class="cards">'+metric('班表覆蓋',audit.covered)+metric('班表待確認',audit.unknown)+metric('時段衝突',audit.conflict)+'</div>'+table(['預約編號','員工','時段','班表核對'],audit.rows.map(q=>['#'+q.booking_id,esc(q.staff),local(q.start_at)+' ～ '+local(q.end_at),({covered:'已覆蓋',unknown:'待確認',conflict:'衝突'})[q.status]]))+btn('查看原預約工作台',"go('booking')"))+card('已排班別',table(['員工','開始','結束','狀態','操作'],ss.map(s=>[esc(s.display_name),local(s.shift_start),local(s.shift_end),pill(s.status),me.role==='admin'&&s.status==='scheduled'?btn('取消班別',`mutate('/shifts/${s.shift_id}/cancel')`):'—'])))
}
function newShift(){mutate('/shifts',{branch_id:branch,staff_id:+$('shiftStaff').value,start_at:new Date($('sFrom').value).toISOString(),end_at:new Date($('sTo').value).toISOString()})}
let reconcilePeriod='';
async function financeReconcilePanel(){
 let d=await api('/finance-reconcile'+(reconcilePeriod?'?period='+encodeURIComponent(reconcilePeriod):''));reconcilePeriod=d.period;
 let sum=k=>d.rows.reduce((n,q)=>n+k(q),0),basis={published_provisional:'已發布暫結',published_final:'已發布期末批次',current_policy_estimate:'現行政策試算'};
 let route=(b,p,label)=>menus[me.role].some(q=>q[0]===p)?btn(label,`openTwinSource(${b},'${p}')`):'—';
 return card('三館月度勾稽 · 示範帳本','<div class="form-grid">'+field('統計月份','<input id="reconcileMonth" type="month" max="'+esc(d.currentPeriod)+'" value="'+esc(d.period)+'" onchange="chooseReconcileMonth()">')+'</div><div class="cards">'+metric('公司淨支持',fmt(sum(q=>q.tx.company)))+metric('規畫準備金後',fmt(sum(q=>q.available)))+metric('薪酬基準及核准非人事支出',fmt(sum(q=>q.payroll.total+q.expenses.approvedOther)))+metric('勾稽差額（非正式損益）',fmt(sum(q=>q.comparison)))+'</div><p class="muted">支持以交易館別與退款發生月份歸屬，薪酬以原薪資館別歸屬。正數公司淨支持提5%規畫準備金，沒有實際提存；支出依核准日期，待覆核依登錄日期。薪酬為完整月份基準，不是實際支付；核准人事憑證另列，避免與薪酬重複相加。未計入未登錄費用、稅費、雇主成本、未重分類人事憑證等，不可視為實際損益或現金。</p>'+table(['場館','淨支持總額','員工直接／公司代收','公司淨份額','薪酬基準（固定＋三節）','核准非人事支出','核准人事憑證（另列）','待覆核支出','勾稽差額'],d.rows.map(q=>[branchName(q.b),fmt(q.tx.gross),fmt(q.tx.direct)+' / '+fmt(q.tx.custody),fmt(q.tx.company),fmt(q.payroll.total)+'<div class="muted">'+basis[q.payroll.kind]+(q.payroll.id?' #'+q.payroll.id:'')+'</div>',fmt(q.expenses.approvedOther),fmt(q.expenses.approvedPersonnel),fmt(q.expenses.pending),fmt(q.comparison)]))+ '<details class="pay-details"><summary>來源核對及待補資料</summary>'+table(['館別','未具日期支出（跨期）','無效金額筆數','來源工作台'],d.rows.map(q=>[branchName(q.b),q.expenses.undated+' 筆 · '+fmt(q.expenses.undatedAmount),q.expenses.invalid,route(q.b,'history','交易')+' '+route(q.b,'payroll','薪資')+' '+route(q.b,'expense','支出')]))+'</details>');
}
function chooseReconcileMonth(){let v=$('reconcileMonth').value;if(v){reconcilePeriod=v;go('finance')}}
async function expensesPage(){
 let [items,finance]=await Promise.all([get('/expenses'),get('/settlements')]),html=''
 if(me.role==='admin')html=card('登錄支出',form('costForm',field('預算科目','<select id="cat">'+finance.planned.map(c=>'<option value="'+esc(c.code)+'">'+esc(c.name)+'</option>').join('')+'</select>')+field('示範憑證編號','<input id="refNo" required maxlength="80">')+field('支出金額（元）','<input type="number" required min="1" id="cost">'),'addCost()','送交財務覆核'))
 return html+card('憑證明細',table(['憑證編號','科目','金額','登錄／覆核時間','狀態','操作'],items.map(e=>[esc(e.evidence_ref),esc(e.name),fmt(e.amount_minor),local(e.created_at)+' / '+local(e.reviewed_at),pill(e.status),me.role==='reviewer'&&e.status==='pending'?btn('核准',`verifyCost(${e.id},'approved')`)+btn('退回',`verifyCost(${e.id},'rejected')`):'—'])))
}
function addCost(){mutate('/expenses',{category:$('cat').value,branch_id:branch,evidence_ref:$('refNo').value,amount_minor:Math.round(Number($('cost').value)*100)})}
function verifyCost(i,action){mutate('/expenses/'+i+'/review',{action})}
function closeCase(i){let reason=prompt('調查結果與處理方式');if(reason)mutate('/risk/'+i+'/resolve',{reason})}
let bookingTipId=null;
function bookingTip(id,sid){chosenStaff=sid;bookingTipId=id;serviceTipId=null;tipSession=null;go('tip')}
function bookingSupportCell(b){let rows=b.linked_support||[];return rows.length?rows.map(t=>'<div class="small">'+esc(t.tx)+' · '+fmt(t.net)+(t.status==='refunded'?'（已退款）':'')+'</div>').join(''):'—'}
function interactionLedgerCard(d){let names={service:'館內／館外／限定服務',booking:'指定員工預約',live:'直播場次',standalone:'獨立自願支持',unverified:'待查核關聯'};return card('互動來源與交易勾稽','<p class="muted">已核對來源 '+d.linked+' / '+d.total+' 筆；獨立支持不冒充服務紀錄。金額為本站示範帳務，退款保留原始筆數。</p>'+table(['來源','交易數','退款數','原始金額','淨額','員工淨額','公司淨額'],d.groups.map(g=>[names[g.kind],g.count,g.refunded,fmt(g.gross),fmt(g.net),fmt(g.employee),fmt(g.company)])))}
function bookOps(b){
 let id=b.booking_id
 if(me.role==='member'&&b.status==='completed'&&b.staff_id&&b.assignment_status==='accepted')return btn('自願支持指定員工',`bookingTip(${ id },${b.staff_id})`,'primary');
 if(me.role==='member'&&['pending','confirmed'].includes(b.status))return btn('改期',`moveBooking(${id})`)
 if(me.role==='admin'&&['confirmed','in_progress'].includes(b.status))return btn(b.status==='confirmed'?'入場':'結束服務',`mutate('/bookings/${id}/service',{action:'${b.status==='confirmed'?'start':'finish'}'})`,'primary')
 return ''
}
function moveBooking(id){let start_at=$('start').value,end_at=$('end').value;if(!start_at||!end_at)return notice('請先在上方預約欄選擇新時段',true);if(confirm('改期至 '+start_at+' ～ '+end_at+'？原指定員工須重新同意。'))mutate('/bookings/'+id+'/move',{start_at:new Date(start_at).toISOString(),end_at:new Date(end_at).toISOString()})}
let spatial=false,roomFocus=0
function floorMap(rooms,assets){
 const current=rooms.find(r=>r.room_id===roomFocus)
 const tiles=rooms.map(r=>{
  const nodes=assets.filter(a=>a.room_id===r.room_id)
  return `<button class="place ${r.status} ${roomFocus===r.room_id?'focus':''}" onclick="chooseRoom(${r.room_id})"><b>${esc(r.name)}</b><small>${esc(labels[r.status]||r.status)} · ${nodes.length} 台</small></button>`
 }).join('')
 return card('場館配置',`<div class="row-between"><div class="actions">${btn('平面圖','spatial=false;render()',spatial?'':'primary')}${btn('立體示意','spatial=true;render()',spatial?'primary':'')}${btn('全部設備','chooseRoom(0)')}</div><span class="small muted">示範配置，選取場地可篩選設備</span></div>
 <div class="floor ${spatial?'perspective':''}"><div class="tiles">${tiles}</div></div>
 ${current?'<div class="row-between"><b>'+esc(current.name)+' · '+current.capacity+' 人</b>'+(me.role==='member'&&current.status==='available'?btn('預約這個場地','bookRoom('+current.room_id+')','primary'):me.role==='admin'&&current.status==='cleaning'?btn('清消完成',`mutate('/rooms/${current.room_id}/clean')`):pill(current.status))+'</div>':''}`)
}
function chooseRoom(id){roomFocus=id;render()}
async function bookRoom(id){await go('booking');if($('room')){$('room').value=id;dirty=true}}
