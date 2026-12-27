'use strict';
const TF=VenueTwinFlow, twinGroup='18 職位・三方孿生';
function twinFlowSetup(){navGroups.twinflow=twinGroup;for(let r of TF.spec)navGroups['flow'+r.code]=twinGroup;for(let role of Object.keys(menus))menus[role].push(['twinflow','三方連動總覽'],...TF.spec.map(r=>['flow'+r.code,r.name]))}
const tfRole={member:'會員端',staff:'員工端',admin:'管理端',reviewer:'獨立覆核端'};
const tfStatus=s=>'<span class="pill '+(['reverse_pending','rework'].includes(s)?'warn':s==='cancelled'?'bad':'')+'">'+esc(TF.states[s]||s||'建立')+'</span>';
const tfBtn=(t,id,act)=>btn(t,"tfAct("+id+",'"+act+"')",act==='reverse'?'':'primary');
function tfCreate(code){let note=prompt('請輸入示範需求；勿輸入真實個資','請依工作清單確認及交接');if(note)mutate('/twinflow',{code,note,branch_id:branch})}
function tfAct(id,act){let note=prompt('本次操作說明（示範）','已確認流程及紀錄');if(!note)return;let x={note,branch_id:branch};if(act==='assign')x.staff=+$('tfStaff'+id).value;if(['confirm','submit'].includes(act)){let score=prompt(act==='confirm'?'服務評價 1–5':'交接品質自評 1–5','5');if(score===null)return;x.rating=Number(score)}if(act==='link'){let tx=prompt('既有交易共同編號（在交易紀錄複製）','');if(!tx)return;x.transaction=tx}if(act.startsWith('resolve-')){x.decision=act.slice(8);act='resolve'}mutate('/twinflow/'+id+'/'+act,x)}
const tfBacklog=(rows)=>rows.filter(q=>!['closed','cancelled'].includes(q.status));
function tfActions(q,d){let a=[],r=me.role,s=q.status,owner=r==='staff'&&q.staff===me.staff_id;
 if(r==='admin'&&['requested','rework'].includes(s)){
   let ps=d.staff.filter(p=>p.code===q.code);if(ps.length)a.push('<label class="field">同職務派工<select id="tfStaff'+q.id+'">'+ps.map(p=>'<option value="'+p.id+'">'+esc(p.name)+' #'+p.id+'</option>').join('')+'</select></label>'+tfBtn('指派',q.id,'assign'));else a.push('<span class="pill warn">本館無符合職務人員</span>');
 }
 if(owner&&s==='assigned')a.push(tfBtn('接受任務',q.id,'accept'),tfBtn('婉拒／重新派工',q.id,'decline'));
 if(owner&&s==='accepted')a.push(eroute('identity','模擬驗證與打卡'),tfBtn('開始服務',q.id,'start'));
 if(owner&&s==='active')a.push(tfBtn('完成／交接',q.id,'submit'));
 if(r==='admin'&&s==='submitted')a.push(tfBtn('管理驗收',q.id,'verify'));
 if(r==='member'&&s==='verified')a.push(tfBtn('確認並評價',q.id,'confirm'));
 if((r==='member'||r==='admin'||owner)&&['assigned','accepted','active','submitted','verified','closed'].includes(s))a.push(tfBtn('逆向申訴／退回',q.id,'reverse'));
 if((r==='member'||r==='admin')&&s==='requested')a.push(tfBtn('取消請求',q.id,'cancel'));
 if(r==='reviewer'&&s==='reverse_pending')a.push(tfBtn('退回重辦',q.id,'resolve-rework'),tfBtn('駁回申訴',q.id,'resolve-rejected'),tfBtn('核准取消',q.id,'resolve-cancelled'));
 if(r==='member'&&['verified','closed'].includes(s)&&!q.tip)a.push(eroute('history','查看既有交易'),tfBtn('關聯既有支持交易',q.id,'link'));
 return '<div class="actions">'+a.join('')+'</div>';
}
function tfCase(q,d){let r=TF.spec.find(r=>r.code===q.code);let min=q.started&&q.finished?Math.round((Date.parse(q.finished)-Date.parse(q.started))/60000):null;
return '<article class="tf-case"><div class="tf-case-top"><div><span class="ent-code">CASE-'+q.id+'</span><h3>'+esc(r.name)+' · '+esc(q.request)+'</h3></div>'+tfStatus(q.status)+'</div><div class="tf-case-meta"><span>場館 '+esc(branchName(q.branch))+'</span><span>承辦 '+esc(q.staffName)+'</span><span>服務分鐘 '+(min??'—')+'</span><span>會員評價 '+(q.rating??'—')+'</span></div>'+tfActions(q,d)+(q.ledger?'<div class="tf-money"><b>共同交易 '+esc(q.ledger.id)+'</b>　原額 '+fmt(q.ledger.amount)+'　員工 '+fmt(q.ledger.employee)+'　公司 '+fmt(q.ledger.company)+' · '+pill(q.ledger.status)+'</div>':'<div class="muted">未連結既有交易；本案件不產生金流。</div>')+'<details><summary>案件歷程 · '+q.events.length+' 筆</summary>'+table(['時間','角色','原狀態','新狀態','說明'],q.events.map(e=>[local(e.at),esc(tfRole[e.role]||e.role),tfStatus(e.from),tfStatus(e.to),esc(e.note)]))+'</details></article>'}
function tfSteps(){let f=['會員請求','管理派工','員工接受','驗證及執行','回報交接','管理驗收','會員確認'],r=['申訴／異常','凍結進程','獨立覆核','取消／回復','退回重辦'];return '<div class="tf-flow"><h3>正向孿生</h3><div class="tf-steps">'+f.map((x,i)=>'<div><span>'+esc(x)+'</span></div>').join('')+'</div><h3>逆向孿生</h3><div class="tf-steps reverse">'+r.map(x=>'<div><span>'+esc(x)+'</span></div>').join('')+'</div><p class="muted">同一案件編號與歷史，不刪除紀錄；逆向核准不自動退款、扣薪或變更設備原始工單。</p></div>'}
const tfPain=[['跨端資訊不一致','一筆案件、同一狀態、逐步事件紀錄；避免重複台帳。'],['員工被動派工與崗位越權','同職務、同館、本人同意、模擬驗證與上工；可拒絕。'],['對帳或退款爭議','既有交易 ID 關聯，分帳原額、員工、公司同步；逆向交易仍由原財務流程處理。'],['異常未結案','逆向待覆核暫停正向；獨立覆核退回、取消或維持原狀態。'],['品質與工時無追蹤','服務開始／完成時間、員工交接自評、會員確認；不直接扣薪。'],['透明與個資衝突','會員只見本人案件；員工僅本人受派；內部人資、財務及資訊流程不可由會員建立。']];
async function twinFlowPage(){let d=await get('/twinflow'),r=TF.spec.find(r=>'flow'+r.code===page),rows=r?d.cases.filter(q=>q.code===r.code):d.cases;let canCreate=me.role==='admin'||me.role==='member'&&r?.publicRequest;
 let hd='<section class="ent-banner"><div class="ent-kicker">VENUEOS / 3.3.1</div><h2>'+esc(r?r.name:'18 職位 · 三方孿生工作台')+'</h2><p>'+esc(tfRole[me.role])+' · '+esc(branchName(branch))+' · 同一案件資料來源 / 模擬營運</p></section>';
 let closed=rows.filter(q=>q.status==='closed'),spent=rows.filter(q=>q.started&&q.finished),mean=spent.length?Math.round(spent.reduce((n,q)=>n+(Date.parse(q.finished)-Date.parse(q.started))/60000,0)/spent.length):'—';
 let summary='<div class="cards">'+metric('授權案件',rows.length)+' '+metric('待結案',tfBacklog(rows).length)+' '+metric('已結案',closed.length)+' '+metric('平均服務分鐘',mean)+'</div>';
 if(!r)return hd+summary+tfSteps()+card('18 職位入口','<div class="ent-grid">'+TF.spec.map(v=>'<article class="ent-role"><span class="ent-code">'+v.code+'</span><h3>'+esc(v.name)+'</h3><p>'+esc(v.request)+'</p><span class="muted">'+(v.publicRequest?'會員可提出請求':'內部工作／會員僅見公開說明')+'</span>'+btn('檢視三方工作台',"go('flow"+v.code+"')")+'</article>').join('')+'</div>')+card('問題與裁決',table(['痛點','本版裁決'],tfPain.map(x=>x.map(esc))))+card('我的授權案件',rows.length?rows.map(q=>tfCase(q,d)).join(''):'<div class="empty">目前無案件，可從職位入口建立示範請求。</div>');
 let panel=card('本職位工作流程','<div class="tf-triplet"><section><h3>會員端</h3><p>'+esc(r.publicRequest?r.request:'公開服務說明；不揭露內部資料')+'</p></section><section><h3>員工端</h3><p>'+esc(r.checklist)+'、'+esc(r.deliver)+'</p></section><section><h3>管理端</h3><p>同館同職務派工，驗收及'+esc(r.reverse)+'</p></section></div><div class="actions">'+(canCreate?btn(me.role==='member'?'建立我的服務請求':'建立內部工作單',"tfCreate('"+r.code+"')",'primary'):'<span class="muted">依既有權限操作，不開放越權建立。</span>')+eroute('ledger','三方原交易中心')+eroute('identity','出勤與身分模擬')+'</div>');return hd+summary+panel+tfSteps()+card('授權案件及狀態',rows.length?rows.map(q=>tfCase(q,d)).join(''):'<div class="empty">尚無授權案件。</div>')
}
