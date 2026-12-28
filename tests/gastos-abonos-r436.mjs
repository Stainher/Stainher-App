import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const src=readFileSync('assets/stainher-v1524-gastos-r342.js','utf8');
const input={dataset:{},get valueAsNumber(){return Number(this.value)}};
const balance={},calls=[];
const form={elements:{importe:input},querySelectorAll:()=>[{value:'a'}],querySelector:s=>s==='#r436-balance'?balance:{value:'test'}};
const window={state:{profile:{rol:'administrador'}},sb:{
 rpc:async(...args)=>{calls.push(args);return {}},
 from:()=>({select(){return this},eq(){return this},in(){return {data:['t1','t2','old'].map(id=>({id,fecha:'2026-12-20'}))}}})
}};
const document={getElementById:id=>id==='r348-transfer-form'?form:{}};
vm.runInNewContext(src.slice(0,src.indexOf('window.StainherGastosR342={'))+
 "unpaidRows=[{id:'a',realizado_por_nombre:'Test',monto:100000}]; window.api={transferTotal,submitTransfer,periodTransfers,unpaidRows,transferMarkup};})();",{window,document});
const {transferTotal,submitTransfer,periodTransfers,unpaidRows,transferMarkup}=window.api;
assert.match(transferMarkup(),/Monto transferido/);
transferTotal(true);
assert.equal(input.value,100000);
for(const n of [0,-1,1.5,100001,NaN]){input.value=n;assert.equal(transferTotal().valid,false)}
await submitTransfer({preventDefault(){},currentTarget:form});
assert.equal(calls.length,0);
input.value=60000;
transferTotal();
assert.equal(balance.textContent,'$40.000');
const submit=()=>submitTransfer({preventDefault(){},currentTarget:form});
await submit();
assert.equal(calls[0][0],'registrar_abono_r436');
assert.equal(calls[0][1].p_monto,60000);
unpaidRows[0].reembolso_personal_monto=60000;
transferTotal(true);
assert.equal(input.value,40000);
await submit();
assert.equal(calls[1][1].p_saldo,40000);
unpaidRows[0].reembolso_personal_monto=0;
transferTotal(true);
await submit();
assert.equal(calls[2][0],'registrar_transferencia_gastos_r348');
const rows=await periodTransfers([{transferencia_id:'t2',abonos_r436:{t1:60000,t2:40000},reembolso_personal_monto:100000},{transferencia_id:'old',reembolso_personal_monto:15000}]);
assert.deepEqual(Object.fromEntries(rows.map(r=>[r.id,r.periodTotal])),{t1:60000,t2:40000,old:15000});
console.log('OK abonos y saldos');
