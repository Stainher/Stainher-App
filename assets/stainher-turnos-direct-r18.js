/* Stainher App V15.24 r18 · Turnos y Novedades autoritativo.
 * Bypassa la cadena histórica de wrappers de renderTurnosV15.
 * Usa v1520LoadTurnData solo como capa de datos; renderiza una vez con índices en memoria.
 */
(function installStainherTurnosDirectR18(){
  'use strict';
  if(window.__STAINHER_TURNOS_DIRECT_R18__)return;
  window.__STAINHER_TURNOS_DIRECT_R18__=true;

  // R435: conserva privacidad también al ejecutar el módulo de forma aislada.
  const technical=()=>window.v1520TurnIsTechnical?.()??String(window.v11Role?.()||window.state?.v15PreviewRole||window.state?.profile?.rol||'').toLowerCase()==='tecnico';
  const detailUid=()=>window.v1520TurnDetailUid?.()??String((window.state?.v15PreviewRole?window.state?.v15PreviewUser?.id:window.state?.session?.user?.id)||'');
  const ownDetail=uid=>window.v1520TurnOwnDetail?.(uid)??(!technical()||!!detailUid()&&String(uid||'')===detailUid());
  const eventVisible=ev=>window.v1520TurnEventVisible?.(ev)??(ownDetail(ev?.user_id)||(!['hora_extra','feriado'].includes(String(ev?.tipo||''))&&!/^horas?\b/i.test(String(ev?.unidad||''))));

  const BUILD='20260909-r29-calendar-groups';
  const ABSENCE=new Set(['vacaciones','licencia_medica','falta','ausencia','permiso','permiso_ausencia','suspendido_encierro']);
  const LABELS={encierro_planificado:'Encierro dentro de turno',encierro_no_planificado:'Encierro fuera de turno',suspendido_encierro:'Suspendido por encierro',dia_adicional:'Día adicional',hora_extra:'Horas extra',feriado:'Horas feriado',vacaciones:'Vacaciones',licencia_medica:'Licencia médica',permiso:'Permiso / ausencia',falta:'Falta / ausencia',capacitacion:'Capacitación',otro:'Otra novedad',encierro:'Encierro'};
  const CODES={encierro_planificado:'ET',encierro_no_planificado:'EF',suspendido_encierro:'SE',dia_adicional:'DA',hora_extra:'HE',feriado:'HF',vacaciones:'V',licencia_medica:'LM',permiso:'P',falta:'F',capacitacion:'CAP',otro:'EV',encierro:'ENC'};
  let seq=0;
  const directScript=document.currentScript;
  let hpNavigationLoad;

  function loadHpNavigation(){
    if(window.StainherHPTurnos||!directScript?.src)return Promise.resolve();
    if(!hpNavigationLoad){
      hpNavigationLoad=new Promise(resolve=>{
        const url=new URL('stainher-v1524-hp-router-r57.js',directScript.src);
        url.searchParams.set('build','20261118-hp-first-render');
        const script=document.createElement('script');
        script.src=url.href;
        script.onload=resolve;
        script.onerror=()=>{
          hpNavigationLoad=null;
          script.remove();
          resolve();
        };
        document.head.appendChild(script);
      });
    }
    return hpNavigationLoad;
  }

  const esc=value=>String(value==null?'':value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const iso=(y,m,d)=>`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  const daysIn=(y,m)=>new Date(Number(y),Number(m),0).getDate();
  const monthName=(m)=>window.MONTHS_ES?.[Number(m)-1]||new Intl.DateTimeFormat('es-CL',{month:'long'}).format(new Date(2026,Number(m)-1,1));
  const fmtDate=value=>window.v1520Date?.(value)||window.fmtDateCL?.(value)||String(value||'');
  const canEdit=()=>Boolean(window.v1520CanEdit?.('turnos'));
  const label=t=>LABELS[String(t||'')]||window.v1520TurnTypeLabel?.(t)||String(t||'Evento').replaceAll('_',' ');
  const code=t=>CODES[String(t||'')]||window.v1520TurnTypeShort?.(t)||'EV';

  function mountStyle(){
    if(document.getElementById('stainher-turnos-direct-r18-style'))return;
    const s=document.createElement('style');s.id='stainher-turnos-direct-r18-style';s.textContent=`
      #page-turnos .r18-turn-meta{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin:0 0 10px;color:var(--muted);font-size:10px}
      #page-turnos .r18-turn-meta .status{font-size:9px}
      #page-turnos .r18-turn-toolbar{display:grid;grid-template-columns:auto minmax(130px,1fr) auto minmax(180px,260px);gap:8px;align-items:end;margin:10px 0}
      #page-turnos .r18-turn-toolbar:has([data-r18-personnel]){grid-template-columns:auto minmax(130px,1fr) auto repeat(2,minmax(150px,240px))}
      @media(max-width:900px){#page-turnos .r18-turn-toolbar:has([data-r18-personnel]){grid-template-columns:44px 1fr 44px}}
      html body #page-turnos .r18-matrix tr>td[data-r440-supervisor]:first-child,
      html body #page-turnos .r18-mobile-person[data-r440-supervisor]>.r18-person-name{
        background:#dcedff!important;color:#103e69!important;box-shadow:inset 4px 0 #1672b8!important
      }
      html body #page-turnos .r18-mobile-person[data-r440-supervisor]>.r18-person-name{
        padding:6px 40px 6px 10px;border-radius:5px
      }
      html body #page-turnos .r18-matrix tr>td[data-r440-supervisor]:first-child .r18-person-name,
      html body #page-turnos .r18-matrix tr>td[data-r440-supervisor]:first-child .r18-person-role{
        color:#103e69!important;font-weight:700!important
      }
      /* El control lateral no participa en el alto de la fila. */
      html body #page-turnos .r18-matrix:has([data-move438]) tr>th:first-child{
        width:200px!important;min-width:200px!important
      }
      html body #page-turnos .r18-matrix tr>td:first-child:has([data-move438]){
        padding-right:38px!important;width:200px!important;min-width:200px!important
      }
      html body #page-turnos .r18-mobile-person:has([data-move438]){position:relative}
      html body #page-turnos .r18-mobile-person:has([data-move438])>:is(.r18-person-name,.r18-person-role){padding-right:40px!important}
      html body #page-turnos :is(.r18-matrix,.r18-mobile-person) button[data-move438]{
        --move-size:24px;position:absolute!important;right:6px!important;top:50%!important;transform:translateY(-50%)!important;
        display:grid!important;place-items:center!important;box-sizing:border-box!important;margin:0!important;padding:0!important;
        width:var(--move-size)!important;min-width:0!important;max-width:var(--move-size)!important;
        height:var(--move-size)!important;min-height:0!important;max-height:var(--move-size)!important;
        background:#e5f2ff!important;color:#075892!important;border:1px solid #98c5e9!important;border-radius:6px!important;cursor:pointer
      }
      html body #page-turnos .r18-mobile-person button[data-move438]{--move-size:32px;top:8px!important;transform:none!important}
      html body #page-turnos button[data-move438]:is(:hover,:focus-visible){outline:2px solid #1975aa;outline-offset:1px}
      dialog.move438{width:min(440px,92vw);box-sizing:border-box;border:1px solid var(--line,#aaa);border-radius:16px;padding:22px;color:inherit;background:var(--panel,white)}
      dialog.move438::backdrop{background:#0d253c88}
      .move438 form,.move438 label{display:grid;gap:12px;min-width:0}
      .move438 select{width:100%;min-width:0}
      .move438 small{line-height:1.5}
      .move438 h3{margin:0}
      .move438 [role=alert]{color:#c53d23}
      html body #page-turnos .r18-turn-toolbar .r18-month{background:linear-gradient(110deg,#114572,#1975aa)!important;color:white!important;text-transform:capitalize;display:flex;align-items:center;justify-content:center;min-height:42px;border:1px solid var(--line);border-radius:9px;background:var(--panel2);font-weight:800}
      #page-turnos .r18-turn-actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-bottom:10px}
      #page-turnos .r18-kpis{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px;margin:10px 0}
      #page-turnos .r18-kpi{min-width:0;border:1px solid var(--line);border-radius:11px;padding:11px;background:var(--panel,#0d141c)}
      #page-turnos .r18-kpi span{display:block;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.03em}
      #page-turnos .r18-kpi b{display:block;margin-top:5px;font-size:25px;line-height:1;color:var(--text,#fff)}
      #page-turnos .r18-kpi small{display:block;margin-top:5px;color:var(--muted);font-size:9px}
      #page-turnos .r18-kpis-secondary{grid-template-columns:repeat(3,minmax(0,1fr))}
      #page-turnos .r18-turn-tabs{display:flex;gap:8px;margin:12px 0}
      /* R226 mobile tab fix: equal tracks for Malla, Eventos and optional HP report.
         The real three-button tab set is wider than viewport under old flex rules. */
      @media(max-width:780px){
        html body #page-turnos .r18-turn-tabs{
          display:grid!important;grid-auto-flow:column!important;
          grid-auto-columns:minmax(0,1fr)!important;grid-template-columns:none!important;
          align-items:stretch!important;justify-content:stretch!important;gap:6px!important;
          width:100%!important;max-width:100%!important;min-width:0!important;
          box-sizing:border-box!important;margin:12px 0!important;
          padding:0!important;overflow:visible!important;transform:none!important
        }
        html body #page-turnos .r18-turn-tabs > :is(button,.btn,[role="tab"]),
        html:is([data-theme="light"],[data-theme="modern"]) body #page-turnos .r18-turn-tabs > :is(button,.btn,[role="tab"]){
          display:flex!important;align-items:center!important;justify-content:center!important;
          flex:none!important;min-width:0!important;max-width:100%!important;width:100%!important;
          min-height:64px!important;height:auto!important;box-sizing:border-box!important;
          padding:8px 3px!important;font-size:clamp(11px,2.9vw,13px)!important;
          line-height:1.2!important;text-align:center!important;white-space:normal!important;
          overflow-wrap:normal!important;word-break:normal!important;hyphens:none!important;
          overflow:visible!important;text-overflow:clip!important;transform:none!important
        }
      }
            #page-turnos .r18-matrix{width:100%;max-width:100%;overflow:auto;border:1px solid var(--line);border-radius:11px;background:var(--panel,#0d141c)}
      #page-turnos .r18-matrix table{border-collapse:collapse;min-width:1180px;width:100%;table-layout:fixed}
      /* R263: mobile scroll is isolated to the matrix; keep collaborator visible. */
      @media(max-width:780px){
        html body #page-turnos .r18-matrix{
          width:100%!important;max-width:100%!important;min-width:0!important;
          overflow-x:auto!important;overflow-y:auto!important;
          overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;
          scrollbar-gutter:stable;
        }
        html body #page-turnos .r18-matrix table{min-width:1180px!important;width:max(100%,1180px)!important}
        html body #page-turnos .r18-matrix :is(th,td):first-child{
          position:sticky!important;left:0!important;min-width:170px!important;width:170px!important;
          box-shadow:2px 0 0 var(--line,#b7cbdc)!important;
        }
        html body #page-turnos .r18-matrix th:first-child{z-index:4!important}
        html body #page-turnos .r18-matrix td:first-child{z-index:3!important}
      }

      #page-turnos .r18-matrix th,#page-turnos .r18-matrix td{border:1px solid var(--line);padding:4px;text-align:center;height:38px;font-size:9px;box-sizing:border-box}
      #page-turnos .r18-matrix th{background:var(--panel2,#151f2a);color:var(--muted);position:sticky;top:0;z-index:2}
      #page-turnos .r18-matrix th:first-child,#page-turnos .r18-matrix td:first-child{position:sticky;left:0;width:170px;min-width:170px;text-align:left;background:var(--panel,#0d141c);z-index:3;padding:6px 8px}
      #page-turnos .r18-matrix th:first-child{z-index:4;background:var(--panel2,#151f2a)}
      #page-turnos .r29-personnel-group{margin:18px 0;min-width:0;max-width:100%}
      #page-turnos .r29-personnel-group>h3{margin:0 0 9px;padding:9px 12px;border-left:3px solid var(--accent,#60a5fa);background:var(--panel2,#151f2a);color:var(--text,#fff);font-size:14px}
      #page-turnos .r18-matrix .r18-person-name{display:block!important;line-height:1.3;white-space:normal;overflow-wrap:anywhere}
      #page-turnos .r18-matrix .r18-person-role{display:block!important;margin-top:4px;color:var(--muted,#94a3b8);font-size:9px;font-weight:400;line-height:1.3;white-space:normal}
      #page-turnos .r18-turn-cell.editable{cursor:pointer}
      #page-turnos .r18-turn-cell.editable:hover{outline:1px solid #60a5fa;outline-offset:-1px}
      #page-turnos .r18-shift{display:inline-flex;align-items:center;justify-content:center;min-width:25px;height:22px;border-radius:6px;border:1px solid currentColor;font-weight:900}
      #page-turnos .r18-shift.A{color:#93c5fd;background:rgba(59,130,246,.14)}#page-turnos .r18-shift.C{color:#86efac;background:rgba(34,197,94,.12)}#page-turnos .r18-shift.L{color:#cbd5e1;background:rgba(148,163,184,.12)}
      #page-turnos .r18-cell-events{display:flex;gap:2px;justify-content:center;flex-wrap:wrap;margin-top:2px}
      #page-turnos .r18-event-code{display:inline-flex;align-items:center;justify-content:center;min-width:20px;padding:1px 3px;border-radius:5px;border:1px solid #475569;color:#cbd5e1;font-size:7px;font-weight:900}
      #page-turnos .r18-events{display:grid;gap:8px}
      #page-turnos .r18-event-row{display:grid;grid-template-columns:105px minmax(150px,.9fr) minmax(160px,.9fr) 90px minmax(220px,1.5fr) auto;gap:9px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:9px;background:var(--panel,#0d141c);font-size:10px}
      #page-turnos .r18-event-row small{display:block;color:var(--muted);margin-top:2px}
      #page-turnos .r18-mobile{display:none}
      #page-turnos .r18-mobile-person{border:1px solid var(--line);border-radius:11px;padding:9px;background:var(--panel,#0d141c);margin-bottom:9px}
      #page-turnos .r18-mobile-person>.r18-person-name{display:block;line-height:1.25}
      #page-turnos .r18-mobile-person>.r18-person-role{display:block;margin-top:3px;color:var(--muted);font-size:10px;line-height:1.25}
      #page-turnos .r18-mobile-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-top:7px}
      #page-turnos .r18-mobile-day{min-height:48px;border:1px solid var(--line);border-radius:7px;padding:4px;text-align:center;font-size:8px}
      #page-turnos .r18-mobile-date{display:flex;align-items:baseline;justify-content:center;gap:3px;line-height:1}
      #page-turnos .r18-mobile-weekday{color:var(--muted);font-size:7px;font-weight:500}
      @media(max-width:900px){#page-turnos .r18-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}#page-turnos .r18-kpis-secondary{grid-template-columns:1fr 1fr 1fr}#page-turnos .r18-turn-toolbar{grid-template-columns:44px 1fr 44px}#page-turnos .r18-turn-toolbar label{grid-column:1/-1}#page-turnos .r18-event-row{grid-template-columns:1fr 1fr}#page-turnos .r18-event-row>*:nth-child(5){grid-column:1/-1}.r18-event-row .actions{grid-column:1/-1}.r18-desktop{display:none!important}#page-turnos .r18-mobile{display:block}}
      @media(max-width:520px){
        #page-turnos .r18-kpis,#page-turnos .r18-kpis-secondary{grid-template-columns:repeat(2,minmax(0,1fr))}
        /* Mobile R226 hotfix: actions stay accessible without filling five separate rows. */
        #page-turnos .r18-turn-actions{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px!important;margin:10px 0 12px!important}
        #page-turnos .r18-turn-actions .btn{width:100%!important;min-width:0!important;min-height:44px!important;padding:9px 6px!important;font-size:13px!important;line-height:1.2!important;white-space:normal!important;overflow-wrap:anywhere!important}
        #page-turnos .r18-turn-actions [data-r18-new]{grid-column:1/-1}
        /* Diagnostic timing is available on desktop, not presented as a mobile control. */
        #page-turnos .r18-turn-meta{display:none!important}
        /* Keep all seven weekdays visible; use readable badges and touch-size day cells. */
        #page-turnos .r18-mobile-person{padding:9px!important;min-width:0;max-width:100%;box-sizing:border-box}
        #page-turnos .r18-mobile-days{grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}
        #page-turnos .r18-mobile-day{min-width:0;min-height:62px!important;padding:4px 1px!important;box-sizing:border-box;overflow:visible}
        #page-turnos .r18-mobile-date{gap:2px;flex-wrap:wrap;align-items:center;line-height:1.2}
        #page-turnos .r18-mobile-weekday{font-size:9px!important}
        #page-turnos .r18-mobile-date b{font-size:10px}
        #page-turnos .r18-mobile-day .r18-shift{min-width:24px!important;min-height:24px!important;font-size:11px!important}
        #page-turnos .r18-mobile-day .r18-cell-events{gap:2px 1px;margin-top:4px}
        #page-turnos .r18-mobile-day .r18-event-code{font-size:9px!important;line-height:1.15!important;min-width:0;max-width:100%;padding:2px 2px!important;white-space:normal;overflow-wrap:anywhere;box-sizing:border-box}
      }
    `;document.head.appendChild(s);
  }

  function makeIndexes(d,y,m){
    const shifts=new Map(),byDate=new Map(),byUserDate=new Map(),profiles=d.profiles instanceof Map?d.profiles:new Map();
    for(const sh of d.shifts||[])shifts.set(`${sh.user_id}|${sh.fecha}`,sh);
    const departures=new Map((d.people||[]).filter(p=>p.fecha_desvinculacion).map(p=>[String(p.user_id),p.fecha_desvinculacion]));
    for(const ev of d.events||[]){
      let start=String(ev.fecha_inicio||''),end=String(ev.fecha_fin||ev.fecha_inicio||'');if(!start||!end)continue;
      const departure=departures.get(String(ev.user_id));
      if(departure&&end>=departure){const previous=new Date(departure+'T00:00:00Z');previous.setUTCDate(previous.getUTCDate()-1);end=previous.toISOString().slice(0,10)}
      if(start<d.range.start)start=d.range.start;if(end>d.range.end)end=d.range.end;if(start>end)continue;
      for(let dt=new Date(start+'T12:00:00'),last=new Date(end+'T12:00:00');dt<=last;dt.setDate(dt.getDate()+1)){
        const date=`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
        if(!byDate.has(date))byDate.set(date,[]);byDate.get(date).push(ev);
        const key=`${ev.user_id}|${date}`;if(!byUserDate.has(key))byUserDate.set(key,[]);byUserDate.get(key).push(ev);
      }
    }
    const additional=new Set(),inside=new Set(),outside=new Set(),suspended=new Set();
    for(const [key,events] of byUserDate){
      if(events.some(e=>e.tipo==='dia_adicional'))additional.add(key);
      if(events.some(e=>e.tipo==='encierro_planificado'||(e.tipo==='encierro'&&['A','C'].includes(String(e.turno_base||'')))))inside.add(key);
      if(events.some(e=>e.tipo==='encierro_no_planificado'||(e.tipo==='encierro'&&String(e.turno_base||'')==='L')))outside.add(key);
      if(events.some(e=>e.tipo==='suspendido_encierro'))suspended.add(key);
    }
    return {shifts,byDate,byUserDate,profiles,additional,inside,outside,suspended};
  }

  function coverage(d,idx,date){
    const scheduled=(d.people||[]).filter(p=>['A','C'].includes(idx.shifts.get(`${p.user_id}|${date}`)?.turno_base));
    const events=idx.byDate.get(date)||[];
    const blocked=new Set(events.filter(e=>ABSENCE.has(String(e.tipo))).map(e=>String(e.user_id)));
    const extra=new Set(events.filter(e=>e.tipo==='dia_adicional'||e.tipo==='encierro_no_planificado'||(e.tipo==='encierro'&&String(e.turno_base)==='L')).map(e=>String(e.user_id)));
    const available=scheduled.filter(p=>!blocked.has(String(p.user_id))).length+extra.size;
    return {scheduled:scheduled.length,available,absent:scheduled.filter(p=>blocked.has(String(p.user_id))).length,pct:scheduled.length?Math.min(100,available/scheduled.length*100):100};
  }

  function eventBadges(events){return (events||[]).slice(0,3).map(ev=>`<span class="r18-event-code" title="${esc(label(ev.tipo))}${ownDetail(ev.user_id)&&ev.motivo?' · '+esc(ev.motivo):''}">${esc(code(ev.tipo))}</span>`).join('')}

  function matrixHtml(d,idx,y,m,edit){
    const groups=[['Personal técnico y supervisores',[]],['Personal administrativo',[]],['Prevención',[]]];
    for(const person of d.people||[]){
      const cargo=String(person.cargo||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
      const group=/prevencion|\bapr\b/.test(cargo)?2:/administr|confiabilidad|planifica|programa|gerente|contador/.test(cargo)?1:0;
      groups[group][1].push(person);
    }
    const visible=groups.filter(([,people])=>people.length);
    if(!visible.length)return matrixGroupHtml(d,idx,y,m,edit);
    return visible.map(([title,people])=>`<section class="r29-personnel-group"><h3>${title} · ${people.length}</h3>${matrixGroupHtml({...d,people},idx,y,m,edit)}</section>`).join('');
  }

  function matrixGroupHtml(d,idx,y,m,edit){
    const days=daysIn(y,m);
    const head=Array.from({length:days},(_,i)=>{const day=i+1,date=iso(y,m,day),dt=new Date(date+'T12:00:00');return `<th>${dt.toLocaleDateString('es-CL',{weekday:'short'}).slice(0,2)}<br>${day}</th>`}).join('');
    const rows=(d.people||[]).map(p=>`<tr><td${isLead(p)?' data-r440-supervisor':''}><b class="r18-person-name">${esc(p.nombre||'')}</b><small class="r18-person-role">${esc(p.cargo||'')}</small>${moveButton(p,edit)}</td>${Array.from({length:days},(_,i)=>{const date=iso(y,m,i+1),sh=idx.shifts.get(`${p.user_id}|${date}`),base=String(sh?.turno_base||'—'),events=idx.byUserDate.get(`${p.user_id}|${date}`)||[];return `<td class="r18-turn-cell ${edit?'editable':''}" data-r18-uid="${esc(p.user_id)}" data-r18-date="${date}"><span class="r18-shift ${esc(base)}">${esc(base)}</span>${events.length?`<div class="r18-cell-events">${eventBadges(events)}</div>`:''}</td>`}).join('')}</tr>`).join('');
    return `<div class="r18-matrix r18-desktop"><table><thead><tr><th>Colaborador</th>${head}</tr></thead><tbody>${rows||'<tr><td colspan="32">Sin personas en la malla.</td></tr>'}</tbody></table></div>${mobileHtml(d,idx,y,m,edit)}`;
  }

  function mobileHtml(d,idx,y,m,edit){
    const days=daysIn(y,m);
    return `<div class="r18-mobile">${(d.people||[]).map(p=>`<article class="r18-mobile-person"${isLead(p)?' data-r440-supervisor':''}><b class="r18-person-name">${esc(p.nombre||'')}</b><small class="r18-person-role">${esc(p.cargo||'')}</small>${moveButton(p,edit)}<div class="r18-mobile-days">${Array.from({length:days},(_,i)=>{const date=iso(y,m,i+1),weekday=new Intl.DateTimeFormat('es-CL',{weekday:'short'}).format(new Date(date+'T12:00:00')).replace('.','').replace(/^./,letter=>letter.toUpperCase()),sh=idx.shifts.get(`${p.user_id}|${date}`),base=String(sh?.turno_base||'—'),events=idx.byUserDate.get(`${p.user_id}|${date}`)||[];return `<div class="r18-mobile-day ${edit?'editable':''}" data-r18-uid="${esc(p.user_id)}" data-r18-date="${date}"><span class="r18-mobile-date"><small class="r18-mobile-weekday">${esc(weekday)}</small><b>${i+1}</b></span><span class="r18-shift ${esc(base)}">${esc(base)}</span>${events.length?`<div class="r18-cell-events">${eventBadges(events)}</div>`:''}</div>`}).join('')}</div></article>`).join('')||'<div class="empty">Sin personas en la malla.</div>'}</div>`;
  }

  function eventsHtml(d,idx,edit){
    const rows=[...(d.events||[])].filter(ev=>ownDetail(ev.user_id)).sort((a,b)=>String(b.fecha_inicio||'').localeCompare(String(a.fecha_inicio||'')));
    return `<div class="r18-events">${rows.map(ev=>{const p=(d.people||[]).find(x=>String(x.user_id)===String(ev.user_id)),creator=idx.profiles.get?.(String(ev.created_by))||'—';return `<article class="r18-event-row"><div><b>${esc(fmtDate(ev.fecha_inicio))}</b><small>${ev.fecha_fin&&ev.fecha_fin!==ev.fecha_inicio?'al '+esc(fmtDate(ev.fecha_fin)):''}</small></div><div><b>${esc(p?.nombre||'Usuario')}</b><small>${esc(p?.cargo||'')}</small></div><div><span class="r18-event-code">${esc(code(ev.tipo))}</span> ${esc(label(ev.tipo))}</div><div><b>${Number(ev.cantidad||0)} ${esc(ev.unidad||'')}</b><small>${esc(creator)}</small></div><div>${esc(ev.observacion||ev.motivo||'Sin detalle')}</div>${edit?`<div class="actions"><button class="btn" data-r18-edit-event="${esc(ev.id)}">Editar</button><button class="btn danger-btn" data-r18-delete-event="${esc(ev.id)}">Eliminar</button></div>`:'<div></div>'}</article>`}).join('')||'<div class="empty">Sin eventos registrados en el período.</div>'}</div>`;
  }

  const canMove=()=>window.v11Role?.()==='administrador' && !window.state.v15PreviewRole &&
    !window.state.v15PreviewUser && window.v1520CanEdit?.('dotacion');
  const isLead=p=>/supervisor/i.test(p.cargo||'');
  function moveButton(p,edit){
    return edit&&canMove()?`<button type="button" data-move438="${esc(p.user_id)}" aria-label="Mover a ${esc(p.nombre)}" title="Mover a ${esc(p.nombre)}"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v12M4 6l4-4 4 4M4 10l4 4 4-4"/></svg></button>`:'';
  }

  function openMove(d,uid){
    if(!canMove()||d.selection)return;
    const active=d.allPeople.filter(p=>p.user_id&&p.estado==='activo'&&p.aplica_turnos);
    const person=active.find(p=>p.user_id===uid);
    if(!person)return;
    const rows=active.filter(p=>p.area===person.area).sort((a,b)=>
      (a.orden??Infinity)-(b.orden??Infinity)||a.user_id.localeCompare(b.user_id));
    const others=rows.filter(p=>p!==person);
    const leads=active.filter(isLead);
    const dialog=document.createElement('dialog');
    dialog.className='move438';
    dialog.setAttribute('aria-label','Mover colaborador');
    dialog.innerHTML=`<form>
      <h3>Mover colaborador</h3><strong>${esc(person.nombre)}</strong>
      ${isLead(person)?'<small>El supervisor mantiene su equipo.</small>':`<label>Supervisor / grupo
        <select name="lead" class="field"><option value="">Sin grupo</option>
        ${leads.map(p=>`<option value="${esc(p.user_id)}">${esc(p.nombre)}</option>`).join('')}
        </select></label>`}
      <label>Posición en el área
        <select name="position" class="field"><option value="1">1 · Al inicio</option>
        ${others.map((p,i)=>`<option value="${i+2}">${i+2} · Después de ${esc(p.nombre)}</option>`).join('')}
        </select></label>
      <small>El cambio se guarda en Dotación para todos los meses. El supervisor define el grupo visible. Los turnos y las novedades se conservan.</small>
      <div role="alert"></div><div class="actions"><button type="button" class="btn">Cancelar</button>
      <button class="btn primary" type="submit">Guardar cambios</button></div></form>`;
    document.body.append(dialog);
    const form=dialog.querySelector('form'),{lead,position}=form.elements;
    position.value=String(rows.indexOf(person)+1);
    if(lead){
      if(person.supervisor_user_id&&!leads.some(p=>p.user_id===person.supervisor_user_id))
        lead.add(new Option(person.supervisor_nombre||'Supervisor actual',person.supervisor_user_id));
      lead.value=person.supervisor_user_id||'';
      lead.onchange=()=>{
        const i=others.findLastIndex(p=>lead.value&&(p.user_id===lead.value||p.supervisor_user_id===lead.value));
        position.value=String(i<0?rows.indexOf(person)+1:i+2);
      };
    }
    dialog.onclose=()=>dialog.remove();
    form.querySelector('button').onclick=()=>dialog.close();
    form.onsubmit=async e=>{
      e.preventDefault();
      if(!canMove()||form.ariaBusy==='true')return;
      const old=person.supervisor_user_id||null, next=lead?(lead.value||null):old;
      const args={p_usuario:uid,p_posicion:Number(position.value),p_supervisor:next,p_anterior:old,p_filas:rows.map(p=>p.user_id)};
      form.ariaBusy='true';
      dialog.oncancel=e=>e.preventDefault();
      for(const el of form.elements)el.disabled=true;
      try{
        const {error}=await window.sb.rpc('mover_dotacion_r438',args);
        if(error)throw error;
        dialog.close();
        if(old!==next)window.state.turnGroupV1512='';
        await directRender();
        window.toast?.('Dotación actualizada.','ok');
      }catch(error){
        form.ariaBusy='false';
        dialog.oncancel=null;
        for(const el of form.elements)el.disabled=false;
        dialog.querySelector('[role=alert]').textContent=error.message||'No se pudo guardar.';
      }
    };
    dialog.showModal();
  }

  function bind(page,d,edit){
    page.querySelectorAll('[data-move438]').forEach(btn=>btn.onclick=()=>openMove(d,btn.dataset.move438));
    page.querySelectorAll('[data-r18-uid][data-r18-date]').forEach(cell=>cell.addEventListener('click',()=>{if(edit)window.v1520OpenShiftCell?.(cell.dataset.r18Uid,cell.dataset.r18Date)}));
    page.querySelector('[data-r18-prev]')?.addEventListener('click',()=>step(-1));
    page.querySelector('[data-r18-next]')?.addEventListener('click',()=>step(1));
    page.querySelector('[data-r18-today]')?.addEventListener('click',today);
    page.querySelector('[data-r18-personnel]')?.addEventListener('change',e=>{window.state.turnPersonnelStatus=e.target.value;window.state.turnGroupV1512='';directRender()});
    page.querySelector('[data-r18-group]')?.addEventListener('change',e=>{window.state.turnGroupV1512=e.target.value;directRender()});
    page.querySelector('[data-r18-tab="malla"]')?.addEventListener('click',()=>{window.state.v1520TurnTab='malla';directRender()});
    page.querySelector('[data-r18-tab="novedades"]')?.addEventListener('click',()=>{window.state.v1520TurnTab='novedades';directRender()});
    page.querySelector('[data-r18-template]')?.addEventListener('click',()=>window.v1514DownloadTurnTemplate?.());
    page.querySelector('[data-r18-import]')?.addEventListener('click',()=>window.v1514OpenTurnImport?.());
    page.querySelector('[data-r18-medical]')?.addEventListener('click',()=>window.v15MedicalLeaveModal());
    page.querySelector('[data-r18-new]')?.addEventListener('click',()=>window.v1520OpenTurnEvent?.());
    page.querySelector('[data-r18-report]')?.addEventListener('click',()=>{if(typeof window.v1516OpenTurnMonthlyReport==='function')window.v1516OpenTurnMonthlyReport();else window.v1520TurnReport?.()});
    page.querySelector('[data-r18-refresh]')?.addEventListener('click',()=>directRender());
    page.querySelectorAll('[data-r18-edit-event]').forEach(b=>b.addEventListener('click',()=>window.v1520OpenTurnEvent?.(b.dataset.r18EditEvent)));
    page.querySelectorAll('[data-r18-delete-event]').forEach(b=>b.addEventListener('click',()=>window.v1520DeleteTurnEvent?.(b.dataset.r18DeleteEvent)));
  }

  function step(delta){let y=Number(window.state.turnYearV1512||new Date().getFullYear()),m=Number(window.state.turnMonthV1512||new Date().getMonth()+1)+delta;while(m<1){m+=12;y--}while(m>12){m-=12;y++}window.state.turnYearV1512=y;window.state.turnMonthV1512=m;directRender()}
  function today(){const d=new Date();window.state.turnYearV1512=d.getFullYear();window.state.turnMonthV1512=d.getMonth()+1;directRender()}

  async function directRender(){
    if(!window.canViewV11?.('turnos'))return;
    const page=document.getElementById('page-turnos');if(!page)return;
    const token=++seq,start=performance.now();mountStyle();
    window.state.turnYearV1512=Number(window.state.turnYearV1512||new Date().getFullYear());
    window.state.turnMonthV1512=Number(window.state.turnMonthV1512||new Date().getMonth()+1);
    if(!['malla','novedades'].includes(String(window.state.v1520TurnTab||'')))window.state.v1520TurnTab='malla';
    page.innerHTML='<div class="empty">Cargando Turnos y Novedades…</div>';
    try{
      if(typeof window.v1520LoadTurnData!=='function')throw new Error('No está disponible la capa de datos de Turnos.');
      const loadStart=performance.now();
      const [loaded]=await Promise.all([window.v1520LoadTurnData(),loadHpNavigation()]);
      const events=(loaded.events||[]).filter(eventVisible);
      const excluded=e=>window.v1524IsExcludedHF?.(e);
      const d={...loaded,events:events.filter(e=>!excluded(e)),hfExclusions:events.filter(excluded)};
      if(token!==seq)return;
      const loadMs=Math.round(performance.now()-loadStart);window.state.v1520TurnData=d;window.state.v1512TurnData=d;
      const y=Number(window.state.turnYearV1512),m=Number(window.state.turnMonthV1512),idx=makeIndexes(d,y,m),edit=canEdit()&&!d.selection;
      const now=new Date(),todayIso=iso(now.getFullYear(),now.getMonth()+1,now.getDate()),ref=todayIso>=d.range.start&&todayIso<=d.range.end?todayIso:d.range.start,cov=coverage(d,idx,ref);
      const buildStart=performance.now();
      const groupOptions=(d.groups||[]).map(([id,n])=>`<option value="${esc(id)}" ${String(window.state.turnGroupV1512||'')===String(id)?'selected':''}>${esc(n)}</option>`).join('');
      const medical=['administrador','recursos_humanos'].includes(window.v11Role?.())&&!window.state.v15PreviewRole;
      const personnelFilter=['administrador','gerente'].includes(String(window.v11Role?.()||''))?`<label>Personal<select class="field" data-r18-personnel><option value="">Activo</option><option value="inactive" ${d.selection==='inactive'?'selected':''}>Desactivado · todos</option>${(d.inactivePeople||[]).map(p=>`<option value="${esc(p.user_id)}" ${d.selection===String(p.user_id)?'selected':''}>${esc(p.nombre)}</option>`).join('')}</select></label>`:'';
      const tab=window.state.v1520TurnTab;
      const content=tab==='malla'?matrixHtml(d,idx,y,m,edit):eventsHtml(d,idx,edit);
      const html=`<div class="topbar"><div><h2>Turnos y Novedades</h2><p>Planifica y consulta la malla A/C/L y los eventos reales de la dotación.</p></div></div>
        <div class="r18-turn-meta"><span class="status ok">Turnos directos · r18</span><span>${(d.people||[]).length} colaborador(es) · ${loadMs} ms datos</span></div>
        <div class="r18-turn-actions">${edit?'<button class="btn" data-r18-template>↓ Plantilla anual</button><button class="btn" data-r18-import>↑ Importar Excel</button><button class="btn primary" data-r18-new>+ Nuevo evento</button>':''}${medical?'<button type="button" class="btn" data-r18-medical>+ Registrar licencia médica</button>':''}<button class="btn" data-r18-report>↓ Informe</button>${edit?'<button class="btn" data-r18-refresh>↻ Actualizar vista</button>':''}</div>
        <div class="r18-turn-toolbar"><button class="btn" data-r18-prev>‹</button><div class="r18-month">${esc(monthName(m))} ${y}</div><button class="btn" data-r18-next>›</button><label>Grupo<select class="field" data-r18-group><option value="">Todos</option>${groupOptions}</select></label>${personnelFilter}</div>
        <div class="r18-kpis"><div class="r18-kpi"><span>Programados · ${esc(fmtDate(ref))}</span><b>${cov.scheduled}</b></div><div class="r18-kpi"><span>Disponibles efectivos</span><b>${cov.available}</b></div><div class="r18-kpi"><span>Ausentes programados</span><b>${cov.absent}</b></div><div class="r18-kpi"><span>Días adicionales · mes</span><b>${idx.additional.size}</b><small>Acumulado del mes seleccionado</small></div><div class="r18-kpi"><span>Cobertura operativa</span><b>${cov.pct.toFixed(1)}%</b><small>No utiliza dotación contractual</small></div></div>
        <div class="r18-kpis r18-kpis-secondary"><div class="r18-kpi"><span>Encierro dentro de turno</span><b>${idx.inside.size}</b></div><div class="r18-kpi"><span>Encierro fuera de turno</span><b>${idx.outside.size}</b></div><div class="r18-kpi"><span>Suspendido por encierro</span><b>${idx.suspended.size}</b></div></div>
        <div class="r18-turn-tabs"><button class="btn ${tab==='malla'?'active':''}" data-r18-tab="malla">Malla</button><button class="btn ${tab==='novedades'?'active':''}" data-r18-tab="novedades">Eventos y novedades</button></div><div data-r18-content>${content}</div>`;
      const buildMs=Math.round(performance.now()-buildStart),domStart=performance.now();page.innerHTML=html;const domMs=Math.round(performance.now()-domStart);
      page.querySelector('.r18-turn-meta')?.insertAdjacentHTML('beforeend',`<span>render ${buildMs} ms · DOM ${domMs} ms · total ${Math.round(performance.now()-start)} ms</span>`);
      bind(page,d,edit);
      window.StainherHPTurnos?.enhance();
      try{window.v1514SetGlobalHeader?.('turnos')}catch(_){ }
    }catch(error){if(token!==seq)return;console.error('[Turnos directos r18]',error);page.innerHTML=`<div class="notice error"><b>No fue posible cargar Turnos y Novedades.</b><br>${esc(error?.message||String(error))}<br><small>Renderizador directo r18 · ${BUILD}</small></div>`}
  }
  directRender.__r18Direct=true;

  function installAuthoritative(){
    mountStyle();
    window.renderTurnosV15=directRender;
    window.v1520TurnStep=step;window.v1520TurnToday=today;
    if(typeof window.v1523Renderer==='function'&&!window.v1523Renderer.__r18){const base=window.v1523Renderer;const fn=pg=>pg==='turnos'?directRender():base(pg);fn.__r18=true;fn.__base=base;window.v1523Renderer=fn}
    if(typeof window.v1519RenderModule==='function'&&!window.v1519RenderModule.__r18){const base=window.v1519RenderModule;const fn=pg=>pg==='turnos'?directRender():base(pg);fn.__r18=true;fn.__base=base;window.v1519RenderModule=fn}
    document.documentElement.dataset.stainherTurnosRenderer='r18-direct';
  }

  function boot(){installAuthoritative();window.addEventListener('stainher:modules-ready',installAuthoritative,{once:true});setTimeout(installAuthoritative,800)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
