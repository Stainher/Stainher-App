const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const fecha='2026-12-25',user_id='1';
const db={perfiles:[{id:user_id,nombre:'Prueba'}],feriados_vacaciones:[{fecha,nombre:'Navidad'}],solicitudes_v15:[],dotacion_contrato:[{user_id,estado:'activo',aplica_turnos:true}]};
const window={state:{turnYearV1512:2026,turnMonthV1512:12},sb:{from(name){
  return new Proxy({data:db[name],error:null},{get(obj,k,proxy){return k in obj||k==='then'?obj[k]:()=>proxy}});
}}};
const ctx={window,document:{readyState:'loading',addEventListener(){},getElementById(){},createElement(){return {}},head:{appendChild(){}}}};
for(const file of ['turnos-v1524','stainher-turnos-light-contrast-r18','stainher-turnos-holidays-r18']){
 vm.runInNewContext(fs.readFileSync('assets/'+file+'.js','utf8'),ctx);
}
async function check(turno_base,tipo,hours,estado_publicacion='publicado'){
 db.turnos_malla_v1512=[{user_id,fecha,turno_base,estado_publicacion}];
 db.turnos_novedades_v15=tipo?[{tipo,user_id,fecha_inicio:'2026-12-21',fecha_fin:'2026-12-28',cantidad:4}]:[];
 const r=await window.v1516TurnMonthlyRows();
 assert.equal(r.total.hf,hours);
 assert.equal(r.rows[0].hf,hours);
 assert.equal(r.rows[0].eventos.filter(e=>e.tipo==='feriado').length,hours?1:0);
}
(async()=>{
 for(const shift of ['A','C']){
  for(const type of ['vacaciones','permiso','permiso_ausencia','ausencia','licencia_medica','falta','suspendido_encierro'])await check(shift,type,0);
  await check(shift,null,12);
  await check(shift,'feriado',4);
  await check(shift,'hora_extra',12);
  await check(shift,null,0,'borrador');
 }
 await check('L',null,0);
 db.dotacion_contrato=[{user_id,estado:'activo',aplica_turnos:true,fecha_desvinculacion:fecha}];
 await check('A','permiso',0);
 assert.equal((await window.v1516TurnMonthlyRows()).rows[0].eventos.length,1);
 db.dotacion_contrato=[{user_id,estado:'inactivo',fecha_desvinculacion:'2026-12-28'},{user_id:'2',estado:'activo',aplica_turnos:true}];
 db.turnos_malla_v1512.push({...db.turnos_malla_v1512[0],user_id:'2'});
 db.turnos_novedades_v15=[{user_id,tipo:'hora_extra',fecha_inicio:fecha,cantidad:3}];
 // Un perfil sin contrato conserva la malla completa del mes.
 db.perfiles.push({id:'3',nombre:'Sin contrato'});
 for(let day=1;day<=31;day++)db.turnos_malla_v1512.push({...db.turnos_malla_v1512[0],user_id:'3',fecha:'2026-12-'+String(day).padStart(2,'0')});
 const active=await window.v1516TurnMonthlyRows();
 assert.deepEqual(Array.from(active.rows,r=>r.uid),['2']);
 assert.equal(active.total.hf,12);
 assert.equal(active.total.he,0);
 window.state.v1520TurnData={selection:'inactive',range:{start:'2026-12-01'},people:[{user_id}]};
 const history=await window.v1516TurnMonthlyRows();
 assert.deepEqual(Array.from(history.rows,r=>r.uid),[user_id]);
 assert.equal(history.total.hf,12);
 assert.equal(history.total.he,3);
 // El informe usa la selección de la malla, incluso personas sin turnos.
 const grid=window.state.v1520TurnData={
   range:{start:'2026-12-01',end:'2026-12-31'},
   people:[{user_id:'4',nombre:'Sin turno'},{user_id:'2',nombre:'En turno'}],
   shifts:db.turnos_malla_v1512,holidays:db.feriados_vacaciones,events:[]
 };
 window.sb.from=()=>{throw Error('El informe no debe consultar otra nómina')};
 const report=window.v1516TurnMonthlyRows;
 assert.deepEqual(Array.from((await report()).rows,r=>r.uid),['4','2']);
 assert.equal((await report()).total.hf,12);
 const event={id:'hf',user_id:'2',fecha_inicio:fecha,fecha_fin:fecha,tipo:'feriado',cantidad:5};
 grid.events=[event];
 assert.equal((await report()).total.hf,5);
 window.sb.from=()=>({update:changes=>({eq:(_,id)=>{assert.equal(id,event.id);Object.assign(event,changes)}})});
 await window.v1524RemoveEvent(event.id);
 assert.ok(window.v1524IsExcludedHF(event));
 grid.hfExclusions=[event];grid.events=[];
 const removed=await report();
 assert.equal(removed.total.hf,0);
 assert.equal(removed.rows[1].eventos.length,0);
 grid.hfExclusions=[];
 grid.events=[{user_id:'2',tipo:'permiso',fecha_inicio:fecha,fecha_fin:'2026-12-27'}];
 const permit=await report();
 assert.equal(permit.total.permisos,3);
 assert.equal(permit.total.faltas,0);
 assert.equal(permit.total.hf,0);
 grid.events=[];
 assert.equal((await report()).total.hf,12);
 grid.holidays=[];
 assert.equal((await report()).total.hf,0);
 console.log('HF malla e informe OK');
})();
