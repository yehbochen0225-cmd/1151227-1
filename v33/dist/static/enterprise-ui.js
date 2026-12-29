'use strict';
const E=VenueEnterprise;
const enterpriseRolePages=E.roles.map(r=>['job'+r.code,r.name]);
function enterpriseSetup(){
 for(let role of ['staff','admin','reviewer'])menus[role].push(['hcm','人才與職涯'],...enterpriseRolePages);
}
const eroute=(p,title)=>{p=canonicalPage(p);return menus[me.role].some(v=>v[0]===p)?btn(title,"go('"+p+"')"):''};
const erReason=(p,def)=>{const reason=prompt('請填寫示範理由（勿輸入真實個資）',def);if(reason)mutate('/enterprise/'+p,{reason})};
function eInterview(id){let s=prompt('輸入面試評分 0–100','80');if(s!==null)mutate('/enterprise/candidate/'+id+'/interview',{score:Number(s)})}
function eReview(){let staff=+$('eStaff').value,scores=E.criteria.map((_,i)=>Number($('eS'+i).value));mutate('/enterprise/review',{staff,scores})}
function eScore(){let nums=E.criteria.map((_,i)=>Number($('eS'+i).value));$('eScore').textContent=E.score(nums).toFixed(1)}
function eSalary(){let x=Number($('eBase').value),y=Number($('eYears').value),r=Number($('eRate').value);$('eNext').textContent=Number.isFinite(x+y+r)&&x>=0&&y>=0&&y<=40&&r>=0&&r<=8?money(E.salary(x,y,r)):'請核對參數'}
function eCompensation(){const staff=+$('compStaff').value,kind=$('compKind').value,career=+$('compCareer').value,reason=prompt('示範調薪理由（勿填個資）');if(reason)mutate('/enterprise/compensation',{staff,kind,career,reason})}
function compensationPanel(d,admin,reviewer){
 let c=d.compensation;if(!c)return '';
 let h='<p>年資加薪每年最多一次，示範固定 3%；升遷須使用已獨立覆核的本人職涯候選，每次一級（NT$1,500）。兩者均需獨立覆核，次月才納入薪酬，不回溯舊月、不自動扣薪。</p>';
 if(admin){let opts=c.rows.map(r=>'<option value="'+r.id+'">'+esc(r.name+' · '+r.code+' · G'+r.grade)+'</option>').join(''),candidates=c.rows.flatMap(r=>r.career.map(q=>'<option value="'+q.id+'">'+esc(r.name+' · '+q.track+' #'+q.id)+'</option>')).join('');
 h+=field('薪資歸屬館員工','<select id="compStaff">'+opts+'</select>')+field('調整類型','<select id="compKind"><option value="tenure">年資年度增薪</option><option value="promotion">職涯候選升一級</option></select>')+field('升遷關聯候選（年資可留空）','<select id="compCareer"><option value="">不指定</option>'+candidates+'</select>')+btn('提出次月調薪覆核','eCompensation()','primary');
 }
 h+=table(['員工','生效月試算職級','次月底薪','累計年資加給','可用升遷候選'],c.rows.map(r=>[esc(r.name)+' #'+r.id,'G'+r.grade,money(r.base),money(r.tenureIncrease),r.career.length]))+'<p class="muted">次月 '+esc(c.effective)+'；以上僅含已核准調整。歷史年資為示範資料，非實際到職證明。</p>';
 h+=table(['員工','類型','生效月份','增加月薪','狀態','理由／覆核','操作'],c.changes.map(q=>['#'+q.staff,q.kind==='tenure'?'年資':esc(q.track||'升遷'),esc(q.effective),money(q.increase),esc({pending:'待覆核',approved:'已核准',rejected:'已退回'}[q.status]),esc(q.reason)+(q.review?' / '+esc(q.review):''),reviewer&&q.status==='pending'?btn('核准',"erReason('compensation/"+q.id+"/approve','核對調整及有效月份')")+btn('退回',"erReason('compensation/"+q.id+"/reject','需補充資料')"):'—']));
 return card('年資與雙軌升遷 · 薪資生效紀錄',h+eroute('payroll','查看薪資結算'));
}
function eCareer(){let track=$('eTrack').value,reason=prompt('發展目標（示範）','提升職能及跨部門協作');if(reason)mutate('/enterprise/career',{track,reason})}
function eTask(code){erReason('task','已完成工作清單與交接')} // specific code passed below
function eTaskSubmit(code){let reason=prompt('工作交接／完成確認（示範）','已完成工作清單及安全交接');if(reason)mutate('/enterprise/task',{code,reason})}
function roleReportPreview(){const p=Number($('rpPlan').value),d=Number($('rpDone').value);$('rpRate').textContent=p>0&&d>=0&&d<=p&&$('rpDone').value!==''?(100*d/p).toFixed(1)+'%':'—'}
function submitRoleReport(code){mutate('/enterprise/role-report',{code,planned:Number($('rpPlan').value),done:Number($('rpDone').value),checks:[0,1,2].map(i=>$('rpCheck'+i).checked),reason:$('rpReason').value})}
let currentTrainingEvidence=[];
function filterTrainingEvidence(){let sid=+$('trainStaff').value;$('trainEvidence').innerHTML='<option value="">一般培訓（不關聯個案）</option>'+currentTrainingEvidence.filter(q=>q.staff===sid).map(q=>'<option value="'+q.type+':'+q.id+'">'+esc(q.label)+'</option>').join('')}
function submitTraining(){mutate('/enterprise/training',{staff:+$('trainStaff').value,topic:$('trainTopic').value,source:$('trainEvidence').value,reason:$('trainPlan').value})}
function trainingOutcomePanel(o){
 if(!o)return '';
 let rows=o.rows.filter(q=>q.beforeCompleted||q.afterCompleted);return '<details class="pay-details"><summary>培訓前後觀察 · '+(o.mature?'30日觀察完成':'觀察期尚未滿30日')+'</summary><p class="muted">獨立覆核完成時間 '+esc(local(o.anchor))+'；同一員工、同館及同類情境，前後各30日。評分須有完成事件及有效會員回饋時間；每期至少3位不同會員有效回饋且後期完整才顯示三項平均與差值。不是因果證明、考績或薪資依據。</p>'+ (rows.length?table(['情境','前完成／有效回饋','後完成／有效回饋','前平均／5','後平均／5','差值'],rows.map(q=>[esc(engagementNames[q.kind]),q.beforeCompleted+' / '+q.beforeSamples,q.afterCompleted+' / '+q.afterSamples,q.before??'—',q.after??'—',q.delta===null?'樣本或觀察期不足':(q.delta>0?'+':'')+q.delta])):'<p class="muted">沒有符合時間及情境的完成紀錄，不推估改善幅度。</p>')+'</details>';
}
function trainingPanel(d){let manager=['admin','reviewer'].includes(me.role),admin=me.role==='admin',reviewer=me.role==='reviewer',rows=d.training,done=rows.filter(q=>q.status==='已完成').length;let h='<div class="cards">'+metric('培訓提案',rows.length+' 筆')+metric('待員工確認',rows.filter(q=>q.status==='待員工確認').length+' 筆')+metric('待覆核',rows.filter(q=>q.status==='待覆核').length+' 筆')+metric('已覆核完成',done+' 筆')+'</div><p class="muted">以原始工作日報或互動改善案件為證據，可提出一般培訓。這不是對員工過錯的判定，完成紀錄僅供職涯人工審議。</p>';
 if(admin&&d.staff.length){currentTrainingEvidence=d.trainingEvidence;let sid=d.staff[0].id;h+=form('trainForm','<div class="form-grid">'+field('員工','<select id="trainStaff" onchange="filterTrainingEvidence()">'+d.staff.map(q=>'<option value="'+q.id+'">'+esc(q.name+' · '+q.code)+'</option>').join('')+'</select>')+field('培訓主題','<select id="trainTopic">'+d.trainingTopics.map(t=>'<option>'+esc(t)+'</option>').join('')+'</select>')+field('原始證據（選填）','<select id="trainEvidence"><option value="">一般培訓（不關聯個案）</option>'+currentTrainingEvidence.filter(q=>q.staff===sid).map(q=>'<option value="'+q.type+':'+q.id+'">'+esc(q.label)+'</option>').join('')+'</select>')+field('培訓方式及目標','<textarea id="trainPlan" required minlength="2" maxlength="150" placeholder="勿填寫真實個資"></textarea>')+'</div>','submitTraining()','提出培訓計畫')}
 h+=rows.map(q=>{let a=(label,act,def)=>btn(label,"erReason('training/"+q.id+"/"+act+"','"+def+"')");let controls=me.role==='staff'&&q.status==='待員工確認'?a('同意','accept','同意培訓計畫')+a('暫不參加','decline','本期暫不參加'):me.role==='staff'&&q.status==='進行中'?a('提交成果','submit','已完成學習及實作練習'):reviewer&&q.status==='待覆核'?a('確認完成','verify','已核對培訓成果')+a('補充成果','return','請補充實作證據'):'';
 return '<div class="interaction-detail"><div class="row-between"><b>'+esc(q.topic)+' · 員工 #'+q.staff+'</b><span class="pill">'+esc(q.status)+'</span></div><p>'+esc(q.plan)+'</p><p class="muted">證據：'+esc(q.source?.label||'一般培訓')+'；原始編號 #'+q.id+'</p>'+(q.result?'<p>學習成果：'+esc(q.result)+'</p>':'')+(q.review?'<p>覆核：'+esc(q.review)+'</p>':'')+'<div class="actions">'+controls+'</div><details class="pay-details"><summary>培訓歷程</summary>'+table(['狀態','時間','說明'],q.history.map(e=>[esc(e.status),local(e.at),esc(e.note||'建立提案')]))+'</details>'+trainingOutcomePanel(q.outcome)+'</div>'}).join('');
 return card('培訓與職能發展',h+(rows.length?'':'<p class="muted">尚無培訓提案。</p>'));
}
async function enterprisePage(){
 let d=await get('/enterprise'),r=d.roles.find(r=>'job'+r.code===page),manager=['admin','reviewer'].includes(me.role),admin=me.role==='admin',reviewer=me.role==='reviewer';
 const badge='<div class="ent-banner"><div class="ent-kicker">VENUEOS / ENTERPRISE 3.4</div><h2>'+esc(r?r.name:'人才與職涯')+'</h2><p>'+esc(branchName(branch))+' · 示範資料，無真實金流或生物辨識採集</p></div>';
 if(r){
   const own=d.own===r.code,task=d.tasks.filter(t=>t.code===r.code),reports=d.roleReports.filter(t=>t.code===r.code),o=r.ops;
   const plan=reports.reduce((n,t)=>n+t.planned,0),done=reports.reduce((n,t)=>n+t.done,0),rate=plan?done*100/plan:null,quality=reports.length?reports.reduce((n,t)=>n+t.checks.filter(Boolean).length,0)/(reports.length*3)*100:null;
   const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}),submitted=reports.some(t=>t.date===today);
   const routes={services:'服務與派工',booking:'預約／訂金',workflow:'交接與流程',twin:'設備與場館',risk:'異常與風控',shifts:'班表與人力',tiers:'會員權益',history:'透明交易明細',maintenance:'修繕工單',live:'直播工作區',ranking:'三方排行榜',access:'地域門禁',identity:'模擬身分及出勤',outing:'外出安全流程',expense:'支出與憑證',support:'跨館支援',planning:'營運規劃',ledger:'分帳與對帳',hcm:'人資與職涯',payroll:'薪酬管理',finance:'資金明細'};
   const linkList=[...new Set([...o.routes,r.route,'identity','access','hcm','payroll'].map(canonicalPage))].map(p=>eroute(p,routes[p]||'原業務')).join('');
   let html=badge+'<div class="cards">'+metric('崗位區域',r.zone)+metric(r.metric,rate===null?'—':rate.toFixed(1)+'%', '目標 ≥ '+r.target+'% · '+(rate===null?'尚無回報':rate>=r.target?'達標':'待改善'))+metric(o.done,done+' / '+plan,o.unit+' · 累計回報')+metric('品質檢核完成',quality===null?'—':quality.toFixed(1)+'%',reports.length+' 筆工作日報')+'</div>';
   html+=card('專屬業務及崗位操作','<p>'+esc(r.task)+'；依職務區域與既有授權辦理。</p><div class="actions">'+linkList+'</div>');
   const steps='<div class="role-steps">'+o.checks.map((v,i)=>'<div class="role-step"><strong>'+esc(v)+'</strong>'+(own&&!submitted?'<label><input type="checkbox" id="rpCheck'+i+'"> 已完成</label>':'')+'</div>').join('')+'</div>';
   if(own&&!submitted)html+=card('每日工作回報 · '+esc(today),'<form data-code="'+r.code+'" onsubmit="event.preventDefault();submitRoleReport(this.dataset.code)"><div class="form-grid">'+field(o.planned,'<input id="rpPlan" type="number" min="1" max="10000" step="1" required oninput="roleReportPreview()">')+field(o.done,'<input id="rpDone" type="number" min="0" max="10000" step="1" required oninput="roleReportPreview()">')+'</div><p>本次預估達成率：<strong id="rpRate">—</strong> ／ 目標 '+r.target+'%</p>'+steps+field('交接／異常備註（僅示範資料）','<textarea id="rpReason" required minlength="2" maxlength="150" placeholder="說明品質、未完成原因或交接事項"></textarea>')+'<button type="submit" class="primary">提交工作日報</button></form><p class="muted">需先模擬驗證及上工；當日僅能提交一次。未達目標不會自動扣薪或解僱。</p>');
   else html+=card('專屬品質與交接標準',steps+'<p class="muted">'+(own?'今日已回報；可查閱下方歷史。':manager?'管理及覆核端可查看同館日報，不可代員工填寫。':'其他職務唯讀；僅可回報本人職務。')+'</p>');
   html+=card('量化日報 · '+(manager?'同館本職務':'本人')+'歷史',table(['日報編號','日期','員工編號',o.planned,o.done,'達成率','檢核','交接說明'],reports.map(t=>[t.id,esc(t.date),t.staff,t.planned,t.done,(100*t.done/t.planned).toFixed(1)+'%',t.checks.filter(Boolean).length+'/3',esc(t.reason)]))+'<p class="muted">達成率＝完成數 ÷ 計畫數；累計按工作量加權。此資料為員工自行回報，並非獨立驗收或自動評分。</p>');
   if(task.length)html+=card('既有工作交接紀錄',table(['編號','員工','工作','回報','時間'],task.map(t=>[t.id,t.staff,esc(t.task),esc(t.reason),local(t.at)])));
   if(VenueNext.catalog.some(c=>c.role===r.code)){
    let v=await get('/services'),ids=new Set(d.staff.filter(s=>s.code===r.code).map(s=>s.id)),orders=v.orders.filter(q=>ids.has(q.staff_id));
    const need=orders.filter(q=>q.interaction.clarification).length,feedback=orders.filter(q=>['completed','cancelled','declined'].includes(q.status)&&!q.interaction.submitted.staff).length;
    html+=card('會員互動待辦','<div class="interaction-kpis"><div><small>需求待釐清</small><strong>'+need+'</strong></div><div><small>員工尚未回饋</small><strong>'+feedback+'</strong></div></div><div class="actions">'+[...new Set(VenueNext.catalog.filter(c=>c.role===r.code).map(c=>c.season?'seasonal':c.offsite?'outing':'services'))].map(k=>eroute(k,{services:'館內服務任務',seasonal:'季節活動',outing:'外出任務'}[k])).join('')+'</div><p class="muted">依實際服務單統計，不把會員消費或員工婉拒作為負面考核。</p>');
   }
   if(own||manager)html+=workloadPanel(await get('/engagement'),manager?r.code:null);
   return html;
 }
 if(page==='hcm'){
   let own=d.staff[0],opts=d.staff.map(s=>'<option value="'+s.id+'">'+esc(s.name+' · '+s.code)+'</option>').join(''),rOpts=d.roles.map(r=>'<option value="'+r.code+'">'+esc(r.name)+'</option>').join('');
   let html=badge+(manager?card('職務管理與日報',field('選擇職務工作台','<select id="manageRole" onchange="go(&quot;job&quot;+this.value)"><option value="">選擇 26 類職務</option>'+rOpts+'</select>')):'')+'<div class="cards">'+metric('職務體系','26 類')+metric('職級制度','G1 – G8')+metric('職涯路徑','專業／管理')+metric('評鑑權重','100%')+'</div>';
   html+=card('年資加薪與職級試算','<div class="form-grid">'+field('基本月薪（NT$）','<input id="eBase" type="number" min="0" value="'+(own?.base||36000)+'" oninput="eSalary()">')+field('年資','<input id="eYears" type="number" min="0" max="40" value="'+(own?.years||3)+'" oninput="eSalary()">')+field('年度調薪率（%）','<input id="eRate" type="number" min="0" max="8" value="3" oninput="eSalary()">')+'</div><div class="ent-num" id="eNext">'+money(E.salary(own?.base||36000,own?.years||3,3))+'</div><p>提案試算，不等於已核准薪資。薪資、斗內、津貼分開記帳。</p>'+table(['職級','示範底薪起點','專業／管理路徑'],E.grades.map((g,i)=>['G'+(i+1),money(g),esc(['培訓／培訓','正式／正式','資深／資深','專家／組長','導師／值班主管','高級專家／部門經理','首席專家／館長','資深首席／總部主管'][i])]))+eroute('payroll','查看原薪酬管理'));
   html+=compensationPanel(d,admin,reviewer);
   if(admin)html+=card('招募人才 · 建立虛構職缺',field('招聘職務','<select id="eJob">'+rOpts+'</select>')+btn('新增示範候選人',"mutate('/enterprise/candidate',{code:$('eJob').value})",'primary'));
   if(manager)html+=card('人才招募流程',table(['候選人','職位','面試分數','狀態','操作'],d.candidates.map(t=>[esc(t.name),esc(d.roles.find(r=>r.code===t.code).name),t.score??'—',esc(t.status),admin&&t.status==='待面試'?btn('填寫面試分數','eInterview('+t.id+')'):reviewer&&t.status==='待覆核'?btn('建議任用',"erReason('candidate/"+t.id+"/approve','覆核面試及職能')")+btn('不予推薦',"erReason('candidate/"+t.id+"/reject','需補充職能證據')"):'—'])));
   if(admin)html+=card('六維績效評鑑',field('員工','<select id="eStaff">'+opts+'</select>')+'<div class="form-grid">'+E.criteria.map((n,i)=>field(n+' '+E.weights[i]+'%','<input id="eS'+i+'" type="number" min="0" max="100" value="85" oninput="eScore()">')).join('')+'</div><p>加權總分 <strong id="eScore">85.0</strong></p>'+btn('送獨立覆核','eReview()','primary')+'<p>不可自動淘汰、扣薪或解僱；改善須人工覆核及提供輔導。</p>');
   html+=card('考核與改善輔導',table(['員工','分數','建議','狀態','操作'],d.reviews.map(t=>[t.staff,t.score,esc(t.recommendation),esc(t.status),reviewer&&t.status==='待覆核'?btn('核准考核',"erReason('review/"+t.id+"/approve','已覆核六維證據')"):admin&&t.status==='已覆核'&&t.score<75?btn('開啟30日輔導',"erReason('review/"+t.id+"/coach','安排訓練與合理改善目標')"):admin&&t.status==='輔導中'?btn('送複評',"erReason('review/"+t.id+"/close','已確認改善及員工回饋')"):'—'])));
   html+=trainingPanel(d);
   if(me.role==='staff')html+=card('雙軌升遷申請',field('職涯路線','<select id="eTrack"><option>專業軌</option><option>管理軌</option></select>')+btn('送出發展申請','eCareer()','primary'));
   html+=card('職涯發展紀錄',table(['員工','軌道','申請原因','已覆核培訓','狀態','操作'],d.career.map(t=>[t.staff,esc(t.track),esc(t.reason),d.training.filter(q=>q.staff===t.staff&&q.status==='已完成').length,esc(t.status),reviewer&&t.status==='待覆核'?btn('列入候選',"erReason('career/"+t.id+"/approve','待人工確認職級與職缺')")+btn('待改善',"erReason('career/"+t.id+"/reject','建議補足技能')"):'—'])));
   return html;
 }
 return card('工作區','請由左側選擇業務。');
}
