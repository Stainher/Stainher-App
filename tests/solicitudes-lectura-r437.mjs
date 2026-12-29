import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const html = readFileSync('index.html','utf8');
const start = html.lastIndexOf('renderSolicitudesV15=async function(){');
const source = html.slice(start,html.indexOf('\n};',start)+3);
for (const role of ['administrador','confiabilidad','planificador','tecnico','supervisor','gerente','recursos_humanos']) {
  const filters = [];
  const query = {select(){return this}, order(){return this}, or(filter){filters.push(filter);return this}, data:[]};
  const context = {
    state:{session:{user:{id:'me'}}}, sb:{from:()=>query},
    document:{getElementById:()=>({})}, v11Role:()=>role, canViewV11:()=>true,
    v1517CanCreateRequest:()=>false, v1514SetGlobalHeader:()=>{}
  };
  await vm.runInNewContext(source+'\nrenderSolicitudesV15()',context);
  const field = role==='recursos_humanos'?'rrhh_user_id':'aprobador_user_id';
  assert.deepEqual(filters,['administrador','confiabilidad','planificador'].includes(role)
    ? [] : [`solicitante_user_id.eq.me,${field}.eq.me`],role);
}
