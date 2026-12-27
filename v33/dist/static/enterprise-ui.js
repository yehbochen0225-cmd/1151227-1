'use strict';
const E=VenueEnterprise;
const enterpriseRolePages=E.roles.map(r=>['job'+r.code,r.name]);
const enterpriseCenterPages=[['enterprise','企業營運總覽'],['interact','會員互動中心'],['hospitality','餐飲與吧台中心'],['siteops','場館設備與安全'],['hcm','人才資本中心'],['ledger','三方透明資金中心'],['management','營運管理中心'],['controlcenter','系統控制中心']];
function enterpriseSetup(){
 for(const [p,n] of enterpriseCenterPages)navGroups[p]=n;
 for(const r of E.roles)navGroups['job'+r.code]=enterpriseCenterPages[r.center][1];
 for(let r of Object.keys(menus)){
   menus[r].push(enterpriseCenterPages[0],enterpriseCenterPages[1],enterpriseCenterPages[5]);
   if(r==='staff'||r==='admin'||r==='reviewer')menus[r].push(...enterpriseCenterPages.filter((_,i)=>![0,1,5].includes(i)),...enterpriseRolePages);
 }
}
const eroute=(p,title)=>menus[me.role].some(v=>v[0]===p)?btn(title,"go('"+p+"')"):'';
const eCard=(r)=>'<article class="ent-role"><span class="ent-code">'+r.code+'</span><h3>'+esc(r.name)+'</h3><p>'+esc(r.zone)+' · '+esc(r.task)+'</p><span class="ent-target">目標 '+esc(r.metric)+' ≥ '+r.target+'%</span>'+btn('開啟工作台',"go('job"+r.code+"')")+'</article>';
const erReason=(p,def)=>{const reason=prompt('請填寫示範理由（勿輸入真實個資）',def);if(reason)mutate('/enterprise/'+p,{reason})};
function eInterview(id){let s=prompt('輸入面試評分 0–100','80');if(s!==null)mutate('/enterprise/candidate/'+id+'/interview',{score:Number(s)})}
function eReview(){let staff=+$('eStaff').value,scores=E.criteria.map((_,i)=>Number($('eS'+i).value));mutate('/enterprise/review',{staff,scores})}
function eScore(){let nums=E.criteria.map((_,i)=>Number($('eS'+i).value));$('eScore').textContent=E.score(nums).toFixed(1)}
function eSalary(){let x=Number($('eBase').value),y=Number($('eYears').value),r=Number($('eRate').value);$('eNext').textContent=Number.isFinite(x+y+r)&&x>=0&&y>=0&&y<=40&&r>=0&&r<=8?money(E.salary(x,y,r)):'請核對參數'}
function eCareer(){let track=$('eTrack').value,reason=prompt('發展目標（示範）','提升職能及跨部門協作');if(reason)mutate('/enterprise/career',{track,reason})}
function eTask(code){erReason('task','已完成工作清單與交接')} // specific code passed below
function eTaskSubmit(code){let reason=prompt('工作交接／完成確認（示範）','已完成工作清單及安全交接');if(reason)mutate('/enterprise/task',{code,reason})}
async function enterprisePage(){
 let d=await get('/enterprise'),r=d.roles.find(r=>'job'+r.code===page),manager=['admin','reviewer'].includes(me.role),admin=me.role==='admin',reviewer=me.role==='reviewer';
 const badge='<div class="ent-banner"><div class="ent-kicker">VENUEOS / ENTERPRISE 3.3</div><h2>'+esc(r?r.name:enterpriseCenterPages.find(x=>x[0]===page)?.[1]||'企業工作區')+'</h2><p>'+esc(branchName(branch))+' · 示範資料，無真實金流或生物辨識採集</p></div>';
 if(r){
   let own=d.own===r.code,task=d.tasks.filter(t=>t.code===r.code);
   return badge+'<div class="cards">'+metric('崗位區域',r.zone)+metric('量化目標',r.target+'%',r.metric)+metric('已回報工作',task.length+' 筆')+'</div>'+card('職務責任與操作','<p>'+esc(r.task)+'</p><div class="actions">'+eroute(r.route,'進入原業務工作台')+eroute('identity','人臉／指紋模擬與上下班')+eroute('access','崗位門禁與授權')+eroute('history','交易與收入明細')+eroute('hcm','人才與職涯')+(own?btn('回報每日工作完成',"eTaskSubmit('"+r.code+"')",'primary'):'<span class="pill warn">職務瀏覽 · 非本人不得提交</span>')+'</div><p>本人完成驗證、在館上工後才可提交每日清單。各區管制仍按原有門禁權限辦理。</p>')+card('工作紀錄',table(['編號','員工','工作','回報','時間'],task.map(t=>[t.id,t.staff,esc(t.task),esc(t.reason),local(t.at)])))
 }
 if(page==='hcm'){
   let own=d.staff[0],opts=d.staff.map(s=>'<option value="'+s.id+'">'+esc(s.name+' · '+s.code)+'</option>').join(''),rOpts=d.roles.map(r=>'<option value="'+r.code+'">'+esc(r.name)+'</option>').join('');
   let html=badge+'<div class="cards">'+metric('職務體系','26 類')+metric('職級制度','G1 – G8')+metric('職涯路徑','專業／管理')+metric('評鑑權重','100%')+'</div>';
   html+=card('年資加薪與職級試算','<div class="form-grid">'+field('基本月薪（NT$）','<input id="eBase" type="number" min="0" value="'+(own?.base||36000)+'" oninput="eSalary()">')+field('年資','<input id="eYears" type="number" min="0" max="40" value="'+(own?.years||3)+'" oninput="eSalary()">')+field('年度調薪率（%）','<input id="eRate" type="number" min="0" max="8" value="3" oninput="eSalary()">')+'</div><div class="ent-num" id="eNext">'+money(E.salary(own?.base||36000,own?.years||3,3))+'</div><p>提案試算，不等於已核准薪資。薪資、斗內、津貼分開記帳。</p>'+table(['職級','示範底薪起點','專業／管理路徑'],E.grades.map((g,i)=>['G'+(i+1),money(g),esc(['培訓／培訓','正式／正式','資深／資深','專家／組長','導師／值班主管','高級專家／部門經理','首席專家／館長','資深首席／總部主管'][i])]))+eroute('payroll','查看原薪酬管理'));
   if(admin)html+=card('招募人才 · 建立虛構職缺',field('招聘職務','<select id="eJob">'+rOpts+'</select>')+btn('新增示範候選人',"mutate('/enterprise/candidate',{code:$('eJob').value})",'primary'));
   if(manager)html+=card('人才招募流程',table(['候選人','職位','面試分數','狀態','操作'],d.candidates.map(t=>[esc(t.name),esc(d.roles.find(r=>r.code===t.code).name),t.score??'—',esc(t.status),admin&&t.status==='待面試'?btn('填寫面試分數','eInterview('+t.id+')'):reviewer&&t.status==='待覆核'?btn('建議任用',"erReason('candidate/"+t.id+"/approve','覆核面試及職能')")+btn('不予推薦',"erReason('candidate/"+t.id+"/reject','需補充職能證據')"):'—'])));
   if(admin)html+=card('六維績效評鑑',field('員工','<select id="eStaff">'+opts+'</select>')+'<div class="form-grid">'+E.criteria.map((n,i)=>field(n+' '+E.weights[i]+'%','<input id="eS'+i+'" type="number" min="0" max="100" value="85" oninput="eScore()">')).join('')+'</div><p>加權總分 <strong id="eScore">85.0</strong></p>'+btn('送獨立覆核','eReview()','primary')+'<p>不可自動淘汰、扣薪或解僱；改善須人工覆核及提供輔導。</p>');
   html+=card('考核與改善輔導',table(['員工','分數','建議','狀態','操作'],d.reviews.map(t=>[t.staff,t.score,esc(t.recommendation),esc(t.status),reviewer&&t.status==='待覆核'?btn('核准考核',"erReason('review/"+t.id+"/approve','已覆核六維證據')"):admin&&t.status==='已覆核'&&t.score<75?btn('開啟30日輔導',"erReason('review/"+t.id+"/coach','安排訓練與合理改善目標')"):admin&&t.status==='輔導中'?btn('送複評',"erReason('review/"+t.id+"/close','已確認改善及員工回饋')"):'—'])));
   if(me.role==='staff')html+=card('雙軌升遷申請',field('職涯路線','<select id="eTrack"><option>專業軌</option><option>管理軌</option></select>')+btn('送出發展申請','eCareer()','primary'));
   html+=card('職涯發展紀錄',table(['員工','軌道','申請原因','狀態','操作'],d.career.map(t=>[t.staff,esc(t.track),esc(t.reason),esc(t.status),reviewer&&t.status==='待覆核'?btn('列入候選',"erReason('career/"+t.id+"/approve','待人工確認職級與職缺')")+btn('待改善',"erReason('career/"+t.id+"/reject','建議補足技能')"):'—'])));
   return html;
 }
 if(page==='ledger'){let ts=await get('/tips'),ps=await get('/payments'),active=ts.filter(t=>t.status!=='refunded'),sum=(xs,k)=>xs.reduce((n,t)=>n+(t[k]||0),0);
 return badge+'<div class="cards">'+metric('授權原始支持金額',fmt(sum(active,'gross_tip')))+metric('員工歸屬',fmt(sum(active,'employee_minor')))+metric('公司歸屬',fmt(sum(active,'company_minor')))+metric('收退款淨額',fmt(sum(ps,'amount')),'含訂金支付與反向退款')+'</div>'+card('共同交易編號與分帳明細',table(['共同交易 ID','原額','員工','公司','狀態','資金用途'],ts.map(t=>[esc(t.gateway_tx_id),fmt(t.gross_tip),fmt(t.employee_minor),fmt(t.company_minor),pill(t.status),btn('查詳細分配','showAllocation('+t.tip_id+')')]))+eroute('history','完整交易及收退款')+eroute('finance','公司資金用途')+eroute('expense','支出憑證')+eroute('refund','退款覆核')+eroute('payroll','薪資保障'))}
 const i=enterpriseCenterPages.findIndex(x=>x[0]===page),routes={0:[['overview','原營運總覽'],['planning','三館損益'],['twin','數位孿生']],1:[['staff','選擇員工'],['booking','預約'],['services','服務派工'],['tip','自願支持'],['live','直播競賽'],['tiers','會員權益'],['outing','外出安全']],2:[['booking','吧台預約與訂金'],['twin','設備狀態']],3:[['twin','數位孿生'],['maintenance','維修驗收'],['access','門禁']],6:[['shifts','班表'],['support','跨館支援'],['planning','損益'],['workflow','流程稽核']],7:[['identity','人臉／指紋模擬'],['access','區域權限'],['risk','風險控管'],['auditDesign','系統設計核對']]};
 return badge+'<div class="cards">'+metric('工作職務','26 類')+metric('管理中心','8 個')+metric('營運場館','3 館')+metric('金流狀態','模擬')+'</div>'+card('業務入口','<div class="actions">'+(routes[i]||[]).map(([p,t])=>eroute(p,t)).join('')+'</div>')+(me.role!=='member'?'<div class="ent-grid">'+d.roles.filter(r=>i===0||r.center===i).map(eCard).join('')+'</div>':'');
}
