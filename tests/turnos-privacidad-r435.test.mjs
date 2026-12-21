import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const direct=readFileSync(new URL('../assets/stainher-turnos-direct-r18.js',import.meta.url),'utf8');
const contrast=readFileSync(new URL('../assets/stainher-turnos-light-contrast-r18.js',import.meta.url),'utf8');
function fixture(role) {
 let boot;
 const page={innerHTML:'',querySelectorAll:()=>[],querySelector:()=>null};
 const doc={readyState:'loading',currentScript:null,documentElement:{dataset:{}},getElementById:id=>id==='page-turnos'?page:{},addEventListener:(type,fn)=>{if(type==='DOMContentLoaded')boot=fn}};
 const people=[{user_id:'p1',nombre:'Técnico 1',cargo:'Técnico'},{user_id:'p2',nombre:'Técnico 2',cargo:'Técnico'},{user_id:'s1',nombre:'Supervisor 1',cargo:'Supervisor'}];
 const data={range:{start:'2026-12-01',end:'2026-12-31'},people,shifts:people.map(p=>({user_id:p.user_id,fecha:'2026-12-08',turno_base:'A',estado_publicacion:'publicado'})),events:people.map(p=>({id:p.user_id,user_id:p.user_id,tipo:'hora_extra',cantidad:6,unidad:'horas',fecha_inicio:'2026-12-08',fecha_fin:'2026-12-08',motivo:'PRIVATE_'+p.user_id})),groups:[],profiles:new Map(),holidays:[{fecha:'2026-12-08',nombre:'Feriado'}]};
 const win={state:{profile:{rol:role},session:{user:{id:'p1'}},turnYearV1512:2026,turnMonthV1512:12,v1520TurnTab:'malla'},v11Role:()=>role,canViewV11:()=>true,v1520CanEdit:()=>false,v1520LoadTurnData:async()=>data,addEventListener:()=>{},v1523Renderer:()=>{}};
 new Function('window','document','setTimeout','performance',direct)(win,doc,()=>{},{now:()=>0});boot();
 return {win,page,doc,data};
}
test('Técnico conserva malla del equipo, pero HE y eventos sólo propios',async()=>{
 const {win,page}=fixture('tecnico');
 await win.renderTurnosV15();
 assert.match(page.innerHTML,/Técnico 2/);
 assert.match(page.innerHTML,/Supervisor 1/);
 assert.match(page.innerHTML,/PRIVATE_p1/);
 assert.doesNotMatch(page.innerHTML,/PRIVATE_p2|PRIVATE_s1/);
 assert.deepEqual(win.state.v1520TurnData.events.map(e=>e.user_id),['p1']);
 win.state.v1520TurnTab='novedades';await win.renderTurnosV15();
 assert.match(page.innerHTML,/Técnico 1/);
 assert.doesNotMatch(page.innerHTML,/Técnico 2|Supervisor 1/);
});
test('Supervisor conserva HE del equipo',async()=>{
 const {win,page}=fixture('supervisor');await win.renderTurnosV15();
 assert.match(page.innerHTML,/PRIVATE_p1/);assert.match(page.innerHTML,/PRIVATE_p2/);assert.match(page.innerHTML,/PRIVATE_s1/);
});
test('HF calculadas también limitadas al técnico conectado',()=>{
 const {win,doc,data}=fixture('tecnico');
 const instrumented=contrast.replace('function eventBadge(ev){','window.testDerived=derivedHolidayEvents; function eventBadge(ev){');
 new Function('window','document',instrumented)(win,doc);
 assert.deepEqual(win.testDerived(data).map(ev=>ev.user_id),['p1']);
});
