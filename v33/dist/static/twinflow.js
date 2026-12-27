/* V3.3.1 role-oriented bidirectional workflow sandbox. One case + immutable event trail. */
window.VenueTwinFlow=(()=>{
const spec=[
['R01','活動主持','活動報名','活動流程確認','節目完成／安全交接','活動取消或排程衝突',true],
['R02','舞池互動服務員','舞池互動協助','分區容量與秩序','活動回饋與離場','擁擠、衝突或中斷',true],
['R04','陪聊師／社交接待','指定公開聊天服務','雙方同意及安全界線','完成陪聊與雙向回饋','拒絕服務、騷擾、申訴',true],
['R05','會員關係管理師','會員需求諮詢','核對級距及可用服務','回覆需求與約定','待遇差異或客訴',true],
['R06','KTV包廂管家','包廂支援／交接','確認預約、設備與訂金','確認清場與交接','預約衝突、設備或退款疑義',true],
['R07','音響與燈光技師','音控設備協助','安全試機及音量檢查','記錄測試與交接','故障、復測或退回',true],
['R08','直播主','直播主題互動','節目與排播確認','節目完成與回饋','停播、檢舉或排播衝突',true],
['R09','修繕工程人員','設備故障回報','設備停用、工單檢查','提交修繕與管理驗收','驗收不合格／再次修繕',true],
['R10','外場／迎賓服務員','迎賓／桌邊請求','服務位置與需求確認','交接及會員確認','服務延遲或漏單',true],
['R12','衛安保全','場館安全協助','確認安全風險及處置範圍','處理完成與責任交接','安全異常及升級處理',true],
['R13','安全護送員','公開活動安全諮詢','鑽石以上、員工同意及原有三次回報流程','安全諮詢完成；外出另走原核准流程','異常求助及中止；不得以斗內換安全',false],
['R15','調酒師／吧台服務員','吧台服務（無酒精示範）','訂單與原料確認','製作、交接與核銷','漏單、品質異常或耗損',true],
['R16','採購與庫存管理員','內部庫存核對','清冊、批次及憑證核對','盤點回報','帳物差異及獨立覆核',false],
['R17','清潔人員','環境清潔請求','區域與清消安全','清潔完成與場地驗收','退回重清及區域停用',true],
['R18','值班管理師','調度與派工','班表與授權核對','完成交接','缺勤、調度衝突及替補',false],
['R20','人資管理師','內部人事流程','職務與權限核對','人工覆核交接','申訴、考核更正及複評',false],
['R21','財務會計人員','帳務查核','原交易與金額核對','提出覆核紀錄','逆向退款由既有財務流程處理',false],
['R22','資訊管理師','內部系統維運','權限、備份與測試核對','技術復測及交接','異常回滾與人工覆核',false]
].map(([code,name,request,checklist,deliver,reverse,publicRequest])=>({code,name,request,checklist,deliver,reverse,publicRequest}));
const sts={requested:'待派工',assigned:'待員工同意',accepted:'待開始',active:'執行中',submitted:'待驗收',verified:'待會員確認',closed:'已結案',reverse_pending:'逆向待覆核',rework:'重新處理',rejected:'逆向駁回',cancelled:'已取消'};
const state=d=>d.twinFlow||(d.twinFlow={cases:[]});
const people=d=>Object.values(d.branches).flatMap(v=>v.staff);
const owner=(q,me)=>me.role==='member'&&q.member===me.member_id||me.role==='staff'&&q.staff===me.staff_id||['admin','reviewer'].includes(me.role);
const note=x=>{let s=String(x.note||'').trim();if(s.length<2||s.length>120)throw Error('請填寫 2–120 字示範說明');return s};
const check=(v,m)=>{if(!v)throw Error(m)};
function get(d,me,b){let q=state(d).cases.filter(q=>q.branch===b&&owner(q,me)),manager=['admin','reviewer'].includes(me.role),all=people(d);return {spec,states:sts,cases:q.map(v=>({...v,staffName:all.find(s=>s.staff_id===v.staff)?.display_name||'未指派',events:v.events.map(e=>({at:e.at,from:e.from,to:e.to,role:e.role,note:me.role==='member'&&e.role!=='member'?'已記錄處理結果':e.note})),ledger:v.tip?d.branches[b].tips.find(t=>t.tip_id===v.tip&&(me.role!=='staff'||t.staff_id===me.staff_id))&&((t)=>({id:t.gateway_tx_id,amount:t.gross_tip,employee:t.employee_minor,company:t.company_minor,status:t.status}))(d.branches[b].tips.find(t=>t.tip_id===v.tip)):null})),staff:manager?all.filter(s=>s.current_branch_id===b).map(s=>({id:s.staff_id,code:s.code,name:s.display_name})):[],own:all.find(s=>s.staff_id===me.staff_id)?.code,simulation:true}}
function post(d,me,b,parts,x,log,newId){let n=state(d),id=+parts[1],act=parts[2],role=me.role,now=new Date().toISOString(),q;
if(!id){
 let r=spec.find(r=>r.code===x.code);check(r,'不支援職務');check(role==='admin'||role==='member'&&r.publicRequest,'此職務僅開放內部派工');
 let member=role==='member'?me.member_id:null;check(!n.cases.some(q=>q.branch===b&&q.member===member&&q.code===r.code&&!['closed','cancelled','rejected'].includes(q.status)),'已有未結案的同類請求');
 q={id:newId(),branch:b,code:r.code,member,staff:null,status:'requested',request:r.request,events:[{at:now,from:null,to:'requested',role,note:note(x)}],tip:null,rating:null,staffRating:null,started:null,finished:null};n.cases.unshift(q);log(b,'twin.created','twin_cases',q.id);return {ok:true,id:q.id};
}
q=n.cases.find(q=>q.id===id&&q.branch===b);check(q&&owner(q,me),'找不到授權案件');
let before=q.status,next=before,reason=note(x),isAdmin=role==='admin',isStaff=role==='staff'&&q.staff===me.staff_id,isMember=role==='member'&&q.member===me.member_id;
if(act==='assign'){check(isAdmin&&['requested','rework'].includes(before),'僅待派工或重辦案件可由管理端派工');let s=people(d).find(s=>s.staff_id===+x.staff&&s.current_branch_id===b&&s.code===q.code);check(s,'員工職務或館別不符');q.staff=s.staff_id;next='assigned'}
else if(act==='accept'){check(isStaff&&before==='assigned','限受派員工同意');next='accepted'}
else if(act==='decline'){check(isStaff&&before==='assigned','限受派員工婉拒');q.staff=null;next='requested'}
else if(act==='start'){check(isStaff&&before==='accepted','限已同意員工啟動');let s=people(d).find(s=>s.staff_id===me.staff_id);check(s?.current_branch_id===b,'員工不在此館');let r=window.VenueNext.get(d,me,b,'/identity');check(r.bio.status==='verified'&&r.attendance.status==='on_duty','請先模擬驗證並上工');q.started=now;q.finished=null;next='active'}
else if(act==='submit'){check(isStaff&&before==='active','限執行中員工回報');check(Number.isInteger(x.rating)&&x.rating>=1&&x.rating<=5,'請填寫交接品質 1–5');q.staffRating=x.rating;q.finished=now;next='submitted'}
else if(act==='verify'){check(isAdmin&&before==='submitted','限管理端驗收');next=q.member?'verified':'closed'}
else if(act==='confirm'){check(isMember&&before==='verified','限會員確認');check(Number.isInteger(x.rating)&&x.rating>=1&&x.rating<=5,'請給予服務評價 1–5');q.rating=x.rating;next='closed'}
else if(act==='reverse'){check((isMember||isAdmin||isStaff)&&['assigned','accepted','active','submitted','verified','closed'].includes(before),'此狀態不可提出逆向');q.previousStatus=before;next='reverse_pending'}
else if(act==='resolve'){check(role==='reviewer'&&before==='reverse_pending','限獨立覆核端決策');check(['rework','rejected','cancelled'].includes(x.decision),'無效覆核決策');next=x.decision==='rejected'?q.previousStatus:x.decision;if(next==='rework'){q.staff=null;q.started=null;q.finished=null;q.rating=null;q.staffRating=null}}
else if(act==='cancel'){check((isAdmin||isMember)&&before==='requested','僅未派工可取消');next='cancelled'}
else if(act==='link'){check(isMember&&['verified','closed'].includes(before)&&!q.tip,'限已驗收會員關聯交易');let t=d.branches[b].tips.find(t=>t.gateway_tx_id===String(x.transaction)&&t.member_id===q.member&&t.staff_id===q.staff);check(t,'找不到同館、同會員、同員工的交易');check(!n.cases.some(c=>c.tip===t.tip_id),'該交易已關聯其他案件');q.tip=t.tip_id}
else throw Error('未知孿生操作');
q.status=next;q.events.push({at:now,from:before,to:next,role,note:reason});log(b,'twin.'+act,'twin_cases',q.id);return {ok:true,id:q.id}
}
return {spec,states:sts,get,post};
})();
