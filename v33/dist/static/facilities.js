/* All three halls, fictional facility plan. No live sensors or real surveillance. */
window.VenueFacility=(()=>{
const independent=[
['R20','人資管理師',45000,1000,3500],['R21','財務會計',48000,1000,4000],['R22','資訊管理師',52000,1500,5000],['R23','停車／泊車服務',35000,3500,1000],['R24','廚房餐務',39000,3000,2500],['R25','行政專員',38000,1000,2000],['R26','衛安保全督導',48000,4000,3500]];
const zones=[
['entertainment','娛樂機台區',3,18,30,'1F'],['chat','聊天交流區',3,12,0,'1F'],['member_lounge','會員休息區',2,16,0,'1F'],['lobby','大廳接待',1,30,0,'1F'],['security','衛安保全中心',1,6,0,'1F'],['kitchen','廚房備餐',1,10,0,'1F'],['parking','停車空間',1,30,0,'B1'],['valet','停車員工管理站',1,4,0,'B1'],['staff_rest','員工休息區',2,15,0,'B1'],['admin','行政管理區',1,8,0,'B1']];
const roomKind={vip_suite:'KTV 包廂',bar:'酒吧吧檯',livestream:'直播室',server_room:'資訊機房（限制區）',...Object.fromEntries(zones.map(z=>[z[0],z[1]]))};
const devices=[['kitchen','廚房冷藏設備','KT-COLD',4],['security','安全通訊設備','SEC-COM',4],['lobby','迎賓服務終端','REC-TERM',3],['parking','停車管理終端','PARK-TERM',4],['valet','停車交接終端','VALET-TERM',2],['staff_rest','員工休息區設備','REST-AV',3],['admin','行政資訊終端','IT-WS',3],['livestream','直播影音控制台','LIVE-CTRL',4],['bar','吧檯備餐設備','BAR-SVC',3]];
function init(d){
 if(d.facilityVersion===2)return d;
 if(d.facilityVersion!==1){
 for(let [b,branch] of Object.entries(d.branches)){
  let i=0;const bi=+b,code=['TPE','TXG','KHH'][bi-1];
  // Reallocate seven existing employees to distinct internal roles; keep their globally stable IDs.
  let pool=branch.staff.filter(s=>!['R08','R13','R09'].includes(s.code)).slice(-7);
  for(let [idx,s] of pool.entries()){const r=independent[idx];s.code=r[0];s.job=r[1];s.specialty=r[1]}
  for(let q of d.live.studios.filter(v=>v.branch_id===bi))if(!branch.rooms.some(r=>r.room_id===q.room_id))branch.rooms.push({...q});
  for(let z of zones){let [type,name,n,cap,_,floor]=z;for(let j=1;j<=n;j++){const r={room_id:1000+bi*100+i++,branch_id:bi,room_type:type,capacity:type==='parking'?[48,40,32][bi-1]:cap,billing_unit_min:null,status:'available',name:name+(n>1?' '+String(j).padStart(2,'0'):''),version:1,floor};branch.rooms.push(r)}}
  for(let r of branch.rooms){r.floor=r.floor||(r.room_type==='vip_suite'?'2F':r.room_type==='livestream'?'2F':'1F');r.group=roomKind[r.room_type]}
  let games=branch.rooms.filter(r=>r.room_type==='entertainment');
  for(let [index,a] of branch.assets.entries()){
   if(index<30){a.room_id=games[index%games.length].room_id;a.name='非博彩娛樂終端 '+String(index+1).padStart(2,'0');a.model='DEMO-ET-'+String(index+1).padStart(2,'0')}
  }
  let k=0;for(let [kind,name,model,n] of devices){let rooms=branch.rooms.filter(r=>r.room_type===kind);for(let j=0;j<n;j++){let room=rooms[j%rooms.length];branch.assets.push({id:2000+bi*100+k,branch_id:bi,room_id:room.room_id,asset_code:code+'-INF-'+String(++k).padStart(3,'0'),name:name+' '+(j+1),model:'DEMO-'+model+'-'+(j+1),status:'standby',version:1})}}
  branch.reports.assets=branch.assets.length;branch.reports.rooms=branch.rooms.length;
 }
 }
 for(let [b,br] of Object.entries(d.branches)){
  let room=br.rooms.find(r=>r.room_type==='server_room');
  if(!room){room={room_id:1800+Number(b),branch_id:Number(b),room_type:'server_room',capacity:4,status:'available',name:'資訊機房・限制區',floor:'B1',group:roomKind.server_room,version:1};br.rooms.push(room);}
  for(let a of br.assets.filter(a=>String(a.model).startsWith('DEMO-IT-WS-'))){a.room_id=room.room_id;a.name='機房資訊設備 '+a.model.split('-').at(-1);}
  br.reports.rooms=br.rooms.length;
 }
 d.facilityVersion=2;return d;
}
function get(d,me,b){const br=d.branches[b],publicKinds=['vip_suite','bar','livestream','entertainment','chat','member_lounge','lobby','parking'];let rooms=br.rooms.filter(r=>me.role!=='member'||publicKinds.includes(r.room_type)).map(r=>{if(!window.VenueNext.restrictedRoles[r.room_type])return r;let occupancy=d.next.access.filter(q=>q.room_id===r.room_id&&q.status==='entered').length;return {...r,restricted:true,occupancy,status:occupancy?'in_use':'available'}});let ids=new Set(rooms.map(r=>r.room_id));let assets=br.assets.filter(a=>ids.has(a.room_id));return {rooms,assets,counts:rooms.reduce((a,r)=>(a[r.room_type]=(a[r.room_type]||0)+1,a),{}),roomKind,privateRestricted:me.role==='member'}}
return {init,get,independent,roomKind};
})();
