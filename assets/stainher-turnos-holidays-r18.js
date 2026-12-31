/* Stainher App V15.24 r18 · Feriados automáticos en Turnos e Informe mensual.
 * - Destaca feriados de feriados_vacaciones en la malla.
 * - El informe calcula HF con la misma función de la malla antes de renderizar.
 */
(function installStainherHolidayHoursR18(){
  'use strict';
  if(window.__STAINHER_HOLIDAY_HOURS_R18__)return;
  window.__STAINHER_HOLIDAY_HOURS_R18__=true;

  const holidayCache=new Map();
  let observer=null,decorateQueued=false;

  const pad=n=>String(n).padStart(2,'0');
  const iso=(y,m,d)=>`${y}-${pad(m)}-${pad(d)}`;

  function mountStyle(){
    if(document.getElementById('stainher-turnos-holidays-r18-style'))return;
    const s=document.createElement('style');s.id='stainher-turnos-holidays-r18-style';s.textContent=`
      #page-turnos .r18-matrix thead th[data-r18-holiday]{background:rgba(245,158,11,.18)!important;color:#fbbf24!important;box-shadow:inset 0 -2px 0 #f59e0b}
      #page-turnos .r18-matrix thead th[data-r18-holiday]::after{content:'F';display:inline-flex;align-items:center;justify-content:center;margin-left:2px;min-width:12px;height:12px;border-radius:4px;background:#f59e0b;color:#111827;font-size:7px;font-weight:900;vertical-align:top}
      #page-turnos .r18-turn-cell[data-r18-holiday],#page-turnos .r18-mobile-day[data-r18-holiday]{background:rgba(245,158,11,.08)!important;box-shadow:inset 0 0 0 1px rgba(245,158,11,.38)}
      #page-turnos .r18-mobile-day[data-r18-holiday]>b:first-child{color:#fbbf24!important}
      .v1524-calendar-day[data-r18-holiday],.v1524-full-calendar th[data-r18-holiday],.v1524-full-calendar td[data-r18-holiday]{background:rgba(245,158,11,.10)!important;box-shadow:inset 0 0 0 1px rgba(245,158,11,.32)}
      .v1524-calendar-day[data-r18-holiday] .v1524-calendar-day-number,.v1524-full-calendar th[data-r18-holiday]{color:#fbbf24!important;font-weight:700!important}
      .r18-auto-holiday-note{margin:10px 0;padding:9px 11px;border:1px solid rgba(245,158,11,.38);border-radius:9px;background:rgba(245,158,11,.08);font-size:10px;line-height:1.45;color:var(--text,#e5edf5)}
      .r18-auto-holiday-note b{color:#fbbf24}
      .r18-auto-holiday-row td{background:rgba(245,158,11,.05)}
      html[data-theme="light"] #page-turnos .r18-matrix thead th[data-r18-holiday]{background:#fff0c2!important;color:#8a4b00!important;box-shadow:inset 0 -2px 0 #d97706}
      html[data-theme="light"] #page-turnos .r18-turn-cell[data-r18-holiday],html[data-theme="light"] #page-turnos .r18-mobile-day[data-r18-holiday],html[data-theme="light"] .v1524-calendar-day[data-r18-holiday],html[data-theme="light"] .v1524-full-calendar th[data-r18-holiday],html[data-theme="light"] .v1524-full-calendar td[data-r18-holiday]{background:#fff8e7!important;box-shadow:inset 0 0 0 1px #e0aa54}
      html[data-theme="light"] #page-turnos .r18-mobile-day[data-r18-holiday]>b:first-child,html[data-theme="light"] .v1524-calendar-day[data-r18-holiday] .v1524-calendar-day-number,html[data-theme="light"] .v1524-full-calendar th[data-r18-holiday]{color:#8a4b00!important}
      html[data-theme="light"] .r18-auto-holiday-note{background:#fff8e7;color:#3b2a12;border-color:#e0aa54}
      html[data-theme="light"] .r18-auto-holiday-note b{color:#8a4b00}
      /* R270: holiday full-column translucent red; today blue outline. */
      #page-turnos .r18-matrix thead th[data-r18-holiday],
      #page-turnos .r18-matrix tbody td[data-r18-holiday],
      #page-turnos .r18-turn-cell[data-r18-holiday],
      #page-turnos .r18-mobile-day[data-r18-holiday]{
        background:rgba(224,45,62,.13)!important;
        box-shadow:inset 0 0 0 1px rgba(194,38,56,.24)!important;
      }
      #page-turnos .r18-matrix thead th[data-r18-holiday]{color:#962337!important;border-bottom:2px solid #c43e52!important}
      #page-turnos .r18-matrix thead th[data-r18-holiday]::after{background:#c43e52!important;color:#fff!important}
      #page-turnos .r18-matrix :is(th,td)[data-r270-today],
      #page-turnos .r18-turn-cell[data-r270-today],
      #page-turnos .r18-mobile-day[data-r270-today]{
        outline:2px solid #078fa6!important;
        outline-offset:-2px!important;
        box-shadow:inset 0 0 0 2px rgba(7,143,166,.20)!important;
      }
      #page-turnos .r18-matrix thead th[data-r270-today]{
        background:rgba(7,143,166,.20)!important;color:#065f78!important;
        font-weight:850!important;
      }
      #page-turnos .r18-matrix thead th[data-r270-today]::before{
        content:'HOY';display:block;font-size:8px;font-weight:900;letter-spacing:.05em;
      }
      #page-turnos .r18-matrix thead th[data-r18-holiday][data-r270-today]{
        background:linear-gradient(135deg,rgba(224,45,62,.18),rgba(7,143,166,.20))!important;
      }
      html[data-theme="dark"] #page-turnos .r18-matrix thead th[data-r18-holiday]{color:#ffc1c9!important}
      html[data-theme="dark"] #page-turnos .r18-matrix thead th[data-r270-today]{color:#9aebff!important}
    `;document.head.appendChild(s);
  }

  async function loadHolidays(start,end){
    const key=`${start}|${end}`;
    if(holidayCache.has(key))return holidayCache.get(key);
    if(!window.sb)return [];
    const q=await window.sb.from('feriados_vacaciones').select('fecha,nombre').gte('fecha',start).lte('fecha',end).order('fecha',{ascending:true});
    if(q.error){console.warn('[r18 feriados] No se pudo leer feriados_vacaciones',q.error);return []}
    const rows=(q.data||[]).map(x=>({fecha:String(x.fecha),nombre:String(x.nombre||'Feriado')}));
    holidayCache.set(key,rows);return rows;
  }

  async function decorateTurnos(){
    const page=document.getElementById('page-turnos');if(!page||!window.sb)return;
    const y=Number(window.state?.turnYearV1512||new Date().getFullYear()),m=Number(window.state?.turnMonthV1512||new Date().getMonth()+1),days=new Date(y,m,0).getDate();
    const start=iso(y,m,1),end=iso(y,m,days),holidays=await loadHolidays(start,end),map=new Map(holidays.map(h=>[h.fecha,h.nombre]));
    const now=new Date(),today=iso(now.getFullYear(),now.getMonth()+1,now.getDate());
    page.querySelectorAll('[data-r18-date]').forEach(node=>{
      const date=String(node.dataset.r18Date||''),name=map.get(date);
      if(name){node.dataset.r18Holiday=name;node.title=name}else{delete node.dataset.r18Holiday;if(node.title&&holidays.some(h=>h.nombre===node.title))node.removeAttribute('title')}
      if(date===today)node.dataset.r270Today='';else delete node.dataset.r270Today;
    });
    page.querySelectorAll('.r18-matrix').forEach(table=>{
      const heads=[...table.querySelectorAll('thead th')];
      heads.forEach((th,index)=>{
        if(index===0)return;
        const date=iso(y,m,index),name=map.get(date);
        if(name){th.dataset.r18Holiday=name;th.title=name}else{delete th.dataset.r18Holiday;th.removeAttribute('title')}
        if(date===today)th.dataset.r270Today='';else delete th.dataset.r270Today;
        table.querySelectorAll('tbody tr').forEach(tr=>{
          const td=tr.children[index];if(!td)return;
          if(name)td.dataset.r18Holiday=name;else delete td.dataset.r18Holiday;
          if(date===today)td.dataset.r270Today='';else delete td.dataset.r270Today;
        });
      });
    });
  }

  function scheduleTurnDecoration(){
    if(decorateQueued)return;decorateQueued=true;
    requestAnimationFrame(()=>{decorateQueued=false;decorateTurnos().catch(err=>console.warn('[r18 feriados] decoración',err))});
  }

  function observeTurnos(){
    const page=document.getElementById('page-turnos');if(!page||observer)return;
    observer=new MutationObserver(scheduleTurnDecoration);
    observer.observe(page,{childList:true,subtree:true});
    scheduleTurnDecoration();
  }

  function decorateReportCalendars(r){
    if(!r)return;
    const holidays=new Map((r.__r18Holidays||[]).map(h=>[h.fecha,h.nombre]));
    document.querySelectorAll('.v1524-calendar-day').forEach(day=>{
      const n=Number(day.querySelector('.v1524-calendar-day-number')?.textContent||0);if(!n)return;
      const date=iso(r.y,r.m,n),name=holidays.get(date);if(name){day.dataset.r18Holiday=name;day.title=name}else{delete day.dataset.r18Holiday}
    });
    const table=document.querySelector('.v1524-full-calendar table');if(table){
      const heads=table.querySelectorAll('thead th');heads.forEach((th,index)=>{if(index===0)return;const date=iso(r.y,r.m,index),name=holidays.get(date);if(name){th.dataset.r18Holiday=name;th.title=name;table.querySelectorAll(`tbody tr td:nth-child(${index+1})`).forEach(td=>{td.dataset.r18Holiday=name;td.title=name})}});
    }
  }

  function patchReportDom(r){
    const modal=[...document.querySelectorAll('#modalRoot .modal')].find(x=>/Informe mensual/i.test(x.textContent||''));if(!modal)return;
    const table=modal.querySelector('#v1524ReportSummaryTable');
    if(table){
      if(!modal.querySelector('.r18-auto-holiday-note'))table.closest('.v1524-report-summary')?.insertAdjacentHTML('beforebegin','<div class="r18-auto-holiday-note"><b>HF automáticas:</b> Se muestran las HF de la malla publicada. Los turnos A y C suman 12 h salvo permiso, vacaciones, licencia, falta, ausencia o suspensión por encierro. Si hay HF manuales, se respeta el registro.</div>');
    }
    decorateReportCalendars(r);
  }

  function installReportFilterDecorator(){
    const current=window.v1524FilterTurnReport;if(typeof current!=='function'||current.__r18HolidayDecorator)return;
    const wrapped=function(){const out=current.apply(this,arguments);setTimeout(()=>decorateReportCalendars(window.state?.v1516TurnReport),0);return out};
    wrapped.__r18HolidayDecorator=true;wrapped.__base=current;window.v1524FilterTurnReport=wrapped;
  }

  function chainHasFlag(fn,flag){const seen=new Set();let cur=fn;while(typeof cur==='function'&&!seen.has(cur)){if(cur[flag])return true;seen.add(cur);cur=cur.__base}return false}

  function installReportWrapper(){
    const current=window.v1516OpenTurnMonthlyReport;if(typeof current!=='function'||chainHasFlag(current,'__r18HolidayHours'))return;
    const wrapped=async function(){
      const out=await current.apply(this,arguments);
      try{
        const r=window.state?.v1516TurnReport;if(r){installReportFilterDecorator();patchReportDom(r)}
      }catch(error){console.error('[r18 HF automático]',error);window.toast?.('El informe se generó, pero no fue posible destacar los feriados.','error')}
      return out;
    };
    wrapped.__r18HolidayHours=true;wrapped.__base=current;window.v1516OpenTurnMonthlyReport=wrapped;
    if(typeof window.v1520TurnReport==='function')window.v1520TurnReport=wrapped;
  }

  function boot(){
    mountStyle();observeTurnos();installReportWrapper();installReportFilterDecorator();
    window.addEventListener('stainher:modules-ready',()=>{installReportWrapper();installReportFilterDecorator();observeTurnos();scheduleTurnDecoration()});
    let tries=0;const retry=setInterval(()=>{installReportWrapper();installReportFilterDecorator();observeTurnos();if(++tries>30)clearInterval(retry)},250);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();