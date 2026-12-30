const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH, args:['--no-sandbox']});
 try{
 const page=await browser.newPage();
 page.setDefaultTimeout(3000);
 page.on('pageerror',e=>console.error(e));
 await page.setContent('<div id="page-turnos"></div>');
 await page.evaluate(()=>{
   const people=['Supervisor','Técnico','Supervisor'].map((cargo,i)=>({nombre:'Persona '+i,cargo,user_id:String(i),area:'tecnico',orden:i,estado:'activo',aplica_turnos:true,supervisor_user_id:i===1?'0':null}));
   window.state={turnYearV1512:2027,turnMonthV1512:1};
   window.v11Role=()=>'administrador';
   window.canViewV11=window.v1520CanEdit=()=>true;
   window.v1520LoadTurnData=async()=>({range:{start:'2027-01-01',end:'2027-01-31'},people,allPeople:people,events:[],shifts:[],groups:[]});
   window.sb={rpc:async(name,args)=>{window.saved={name,args};return {error:null}}};
 });
 await page.addScriptTag({path:'assets/stainher-turnos-direct-r18.js'});
 for(const width of [1450,390]){
   await page.setViewportSize({width,height:850});
   await page.evaluate(()=>window.renderTurnosV15());
   assert.equal(await page.locator('.r18-month').evaluate(el=>getComputedStyle(el).color),'rgb(255, 255, 255)');
   const label=width>900?'.r18-desktop tbody tr>td:first-child':'.r18-mobile-person>.r18-person-name';
   const colors=await page.locator(label).evaluateAll(els=>els.map(el=>getComputedStyle(el).backgroundColor));
   assert.equal(colors[0],'rgb(220, 237, 255)');
   assert.equal(colors[0],colors[2]);
   assert.notEqual(colors[0],colors[1]);
   assert.equal(await page.locator('.r18-turn-cell[data-r440-supervisor]').count(),0);
   const move=page.locator('[data-move438="1"]:visible').first();
   const bounds=await move.boundingBox();
   assert.equal(bounds.height,width>900?24:32);
   assert.equal(bounds.width,bounds.height);
   if(width>900){
     const heights=await move.evaluate(button=>{
       const row=button.closest('tr'), before=row.offsetHeight;
       button.remove();
       return [before,row.offsetHeight];
     });
     assert.equal(heights[0],heights[1]);
     await page.evaluate(()=>window.renderTurnosV15());
   }
   await move.click();
   await page.selectOption('[name=lead]','2');
   assert.equal(await page.inputValue('[name=position]'),'3');
   await page.click('dialog button[type=submit]');
   assert.deepEqual(await page.evaluate(()=>window.saved),{name:'mover_dotacion_r438',args:{p_usuario:'1',p_supervisor:'2',p_anterior:'0',p_posicion:3,p_filas:['0','1','2']}});
 }
 await page.evaluate(()=>{window.v11Role=()=>'tecnico';return window.renderTurnosV15()});
 assert.equal(await page.locator('[data-move438]').count(),0);
 const html=fs.readFileSync('index.html','utf8');
 const m=html.match(/const MONTHS_ES=.*?;\nwindow.MONTHS_ES=MONTHS_ES;/)[0];
 const header=html.slice(html.indexOf('function installCorporatePdfV95'),html.indexOf('pdfHeader=function(doc,title,subtitle='));
 const calls=[];
 const doc=new Proxy({__stainherPdfV95:false,internal:{pageSize:{getWidth:()=>297}},autoTable:null},{get:(t,k)=>k in t?t[k]:(...args)=>calls.push([k,...args])});
 new Function('window','doc',m+header+"installCorporatePdfV95(doc,'Informe Mensual de Turnos y Novedades',window.MONTHS_ES[0]+' 2027')")({},doc);
 assert.equal(calls.at(-1)[1],'Enero 2027');
 assert.deepEqual(calls.filter(c=>c[0]==='setTextColor').at(-1),['setTextColor',255,255,255]);
 console.log('Malla y encabezado R438 OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
