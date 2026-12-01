/* Stainher V15.24 · R177 · cierre operacional de solicitudes. */
(()=>{
  'use strict';
  const BUILD='20261201-informe-compras';
  if(window.__STAINHER_REQUEST_CLOSE_R177__===BUILD)return;
  window.__STAINHER_REQUEST_CLOSE_R177__=BUILD;
  const ELIGIBLE=new Set(['otro','permiso','cambio_turno']);
  const CATEGORIES={epp:'EPP',insumos:'Insumos',repuestos:'Repuestos'};
  const categoryOptions=()=>Object.entries(CATEGORIES).map(([value,label])=>`<option value="${value}">${label}</option>`).join('');
  const role=()=>String(window.v11Role?.()||window.state?.profile?.rol||'').toLowerCase();
  const uid=()=>String(window.state?.session?.user?.id||window.state?.user?.id||'');
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dateTime=v=>v?new Date(v).toLocaleString('es-CL'):'—';
  function mountFilterStyle(){
    if(document.getElementById('stainher-request-filter-r180-style'))return;
    const style=document.createElement('style');
    style.id='stainher-request-filter-r180-style';
    style.textContent=`
      #page-solicitudes .v152-request-card.r180-filter-hidden{display:none!important}
      /* R281: the filter must outrank every compact/expanded grid display rule. */
      html body #page-solicitudes .v152-request-grid > .v152-request-card.r180-filter-hidden,
      html body #page-solicitudes[data-stainher-solicitudes-view="compact"] .v152-request-grid > .v152-request-card.r180-filter-hidden,
      html body #page-solicitudes[data-stainher-solicitudes-view="expanded"] .v152-request-grid > .v152-request-card.r180-filter-hidden{
        display:none!important;
        visibility:hidden!important;
      }
      #page-solicitudes .request-description-link{color:inherit;text-decoration:underline;overflow-wrap:anywhere}
      #page-solicitudes [data-r178-tabs]{
        width:100%!important;
        box-sizing:border-box!important;
      }
      #page-solicitudes [data-r179-type-tabs]{
        display:grid!important;
        grid-template-columns:repeat(3,minmax(0,1fr))!important;
        gap:10px!important;
        width:100%!important;
        box-sizing:border-box!important;
      }
      #page-solicitudes [data-r181-state-tabs]{
        display:grid!important;
        grid-template-columns:repeat(2,minmax(0,1fr))!important;
        gap:10px!important;
        width:100%!important;
        box-sizing:border-box!important;
      }
      #page-solicitudes [data-r181-state-tabs][hidden],
      #page-solicitudes [data-r181-state-tabs].r184-state-tabs-hidden{
        display:none!important;
      }
      #page-solicitudes [data-r178-tabs]{
        margin-left:0!important;
        margin-right:0!important;
        padding-left:18px!important;
        padding-right:18px!important;
      }
      #page-solicitudes .v152-request-grid{
        width:100%!important;
        box-sizing:border-box!important;
      }
      #page-solicitudes .v152-request-card{
        width:100%!important;
        box-sizing:border-box!important;
        margin-left:0!important;
        margin-right:0!important;
      }
      /* R280: the requests grid follows the actual content width at browser zoom. */
      #page-solicitudes .v152-request-grid{container-type:inline-size!important;min-width:0!important}
      #page-solicitudes[data-stainher-solicitudes-view="compact"] .v152-request-card{
        display:grid!important;
        grid-template-columns:repeat(5,minmax(0,1fr))!important;
        grid-auto-flow:row!important;
        gap:8px 12px!important;
        min-width:0!important;max-width:100%!important;
        overflow:visible!important;box-sizing:border-box!important;
      }
      #page-solicitudes[data-stainher-solicitudes-view="compact"] .v152-request-card > [data-r133-field]{
        grid-column:auto!important;grid-row:auto!important;min-width:0!important;
        overflow-wrap:anywhere!important;
      }
      #page-solicitudes[data-stainher-solicitudes-view="compact"] .v152-request-card .v154-request-actions{
        grid-column:1/-1!important;grid-row:auto!important;
        display:flex!important;flex-wrap:wrap!important;
        justify-content:flex-start!important;align-items:center!important;
        gap:6px!important;width:100%!important;min-width:0!important;max-width:100%!important;
        padding-top:5px!important;box-sizing:border-box!important;
      }
      #page-solicitudes[data-stainher-solicitudes-view="compact"] .v152-request-card .v154-request-actions .btn{
        flex:0 1 auto!important;min-width:0!important;max-width:100%!important;
        width:auto!important;height:auto!important;min-height:34px!important;
        white-space:normal!important;overflow-wrap:anywhere!important;
        box-sizing:border-box!important;margin:0!important;
      }
      @container (max-width:1050px){
        #page-solicitudes[data-stainher-solicitudes-view="compact"] .v152-request-card{
          grid-template-columns:repeat(3,minmax(0,1fr))!important;
        }
      }
      @container (max-width:640px){
        #page-solicitudes[data-stainher-solicitudes-view="compact"] .v152-request-card{
          grid-template-columns:repeat(2,minmax(0,1fr))!important;
        }
      }
      @container (max-width:390px){
        #page-solicitudes[data-stainher-solicitudes-view="compact"] .v152-request-card{
          grid-template-columns:minmax(0,1fr)!important;
        }
      }
      #page-solicitudes [data-r179-type-tabs] .btn,
      #page-solicitudes [data-r181-state-tabs] .btn{
        width:100%!important;
        min-width:0!important;
        min-height:42px!important;
        height:42px!important;
        display:flex!important;
        align-items:center!important;
        justify-content:center!important;
        padding:8px 12px!important;
        text-align:center!important;
        white-space:nowrap!important;
      }
      @media(max-width:680px){
        #page-solicitudes [data-r179-type-tabs]{
          grid-template-columns:repeat(2,minmax(0,1fr))!important;
        }
        #page-solicitudes [data-r179-type="otras"]{
          grid-column:1/-1!important;
        }
        #page-solicitudes [data-r181-state-tabs]{
          grid-template-columns:repeat(2,minmax(0,1fr))!important;
        }
        #page-solicitudes [data-r179-type-tabs] .btn,
        #page-solicitudes [data-r181-state-tabs] .btn{
          min-height:46px!important;
          height:46px!important;
          font-size:15px!important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function canFinalize(row){
    if(!row||row.estado!=='aprobada'||!ELIGIBLE.has(String(row.tipo||'')))return false;
    return role()==='administrador'||uid()===String(row.aprobador_user_id||'');
  }

  function wrapStatus(){
    const current=window.v1517RequestStatus;
    if(typeof current!=='function'||current.__r177)return false;
    const wrapped=function(row){
      if(String(row?.estado||'')==='finalizada')return ['ok','Finalizada'];
      return current.apply(this,arguments);
    };
    wrapped.__r177=true;wrapped.__base=current;
    window.v1517RequestStatus=wrapped;try{v1517RequestStatus=wrapped}catch(_){}
    return true;
  }

  window.v177FinalizeRequestModal=function(id){
    const row=(window.state?.v154Requests||[]).find(x=>String(x.id)===String(id));
    if(!row)return window.toast?.('Solicitud no encontrada.','error');
    if(!canFinalize(row))return window.toast?.('Esta solicitud no está disponible para cierre operacional.','error');
    const root=document.getElementById('modalRoot');if(!root)return;
    root.innerHTML=`<div class="modal-bg"><div class="modal">
      <div class="row-between"><div><h3>Finalizar solicitud</h3><div class="muted">La aprobación autoriza la gestión; este cierre confirma que la gestión fue efectivamente completada.</div></div><button class="btn" type="button" onclick="closeModal()">Cerrar</button></div>
      <div class="notice success" style="margin-top:10px"><b>${esc(window.v152RequestLabel?.(row.tipo)||row.tipo)}</b><br>${esc(row.asunto||row.comentario||'Solicitud aprobada')}</div>
      <form id="v177FinalizeForm" class="form-grid" style="margin-top:12px">
        <label class="full">Observación de cierre<textarea class="field" name="observacion" rows="5" required maxlength="1000" placeholder="Ej.: Repuesto comprado y entregado para instalación. OC emitida y material recibido."></textarea></label>
        <div class="full"><button class="btn primary" type="submit">Marcar como finalizada</button></div>
      </form>
    </div></div>`;
    const form=document.getElementById('v177FinalizeForm');
    form.onsubmit=async e=>{
      e.preventDefault();
      const observation=String(new FormData(form).get('observacion')||'').trim();
      if(!observation)return window.toast?.('Debes registrar una observación de cierre.','error');
      const button=form.querySelector('[type="submit"]');if(button){button.disabled=true;button.textContent='Finalizando…'}
      try{
        const q=await window.sb.rpc('finalizar_solicitud_operacional_r177',{p_id:String(id),p_observacion:observation});
        if(q.error)throw q.error;
        const committed=Array.isArray(q.data)?q.data[0]:q.data;
        const local=(window.state?.v154Requests||[]).find(x=>String(x.id)===String(id));
        if(local)Object.assign(local,{
          estado:'finalizada',
          etapa:'finalizada',
          finalizada_at:committed?.finalizada_at||new Date().toISOString(),
          finalizada_por:committed?.finalizada_por||uid(),
          finalizacion_observacion:committed?.finalizacion_observacion||observation
        });
        window.state=window.state||{};
        window.state.r179SolicitudesType='otras';
        window.state.r178SolicitudesTab='finalizadas';
        try{await window.v15Notify?.('Solicitud finalizada',`Solicitud ${String(id).slice(0,8)} · gestión completada`,'normal',row.solicitante_user_id,'solicitudes',id)}catch(error){console.warn('[Stainher R179] aviso',error)}
        window.closeModal?.();
        await window.renderSolicitudesV15?.();
        await window.v15LoadNotifications?.();
        window.toast?.('Solicitud marcada como finalizada y movida a Finalizadas.','success');
      }catch(error){
        window.toast?.('No se pudo finalizar la solicitud: '+(error?.message||String(error)),'error');
        if(button&&document.body.contains(button)){button.disabled=false;button.textContent='Marcar como finalizada'}
      }
    };
  };

  function ensureTabs(page){
    const grid=page.querySelector('.v152-request-grid');if(!grid)return;
    let tabs=page.querySelector('[data-r178-tabs]');
    if(!tabs){
      tabs=document.createElement('div');tabs.dataset.r178Tabs='1';tabs.className='panel';tabs.style.marginBottom='12px';
      tabs.innerHTML=`<div class="row-between" style="gap:10px;flex-wrap:wrap"><div><b>Solicitudes</b><div class="muted">Cada solicitud se muestra únicamente dentro de su tipo. En Otras puedes separar gestiones activas de finalizadas.</div></div></div><div style="margin-top:10px" data-r179-type-tabs><button class="btn" type="button" data-r179-type="vacaciones">Vacaciones</button><button class="btn" type="button" data-r179-type="permisos">Permisos</button><button class="btn" type="button" data-r179-type="otras">Otras</button></div><div style="margin-top:10px" data-r181-state-tabs hidden><button class="btn primary" type="button" data-r178-tab="activas">Activas</button><button class="btn" type="button" data-r178-tab="finalizadas">Finalizadas <span data-r178-final-count></span></button></div>`;
      grid.insertAdjacentElement('beforebegin',tabs);
      const category=document.createElement('label');
      category.dataset.requestCategoryFilter='1';
      category.style.marginTop='10px';
      category.innerHTML=`Categoría <select class="field"><option value="">Todas</option><option value="sin_categoria">Sin categoría</option>${categoryOptions()}</select>`;
      const report=document.createElement('button');
      report.type='button';
      report.className='btn';
      report.dataset.requestPurchaseReport='1';
      report.style.marginTop='10px';
      report.textContent='Generar informe de compras';
      report.onclick=downloadPurchaseReport;
      tabs.append(category,report);
      category.querySelector('select').onchange=event=>{
        window.state.requestCategoryFilter=event.target.value;
        applyTab(page);
      };
      tabs.querySelectorAll('[data-r178-tab]').forEach(button=>button.addEventListener('click',()=>{
        window.state=window.state||{};window.state.r178SolicitudesTab=button.dataset.r178Tab;
        applyTab(page);
      }));
      tabs.querySelectorAll('[data-r179-type]').forEach(button=>button.addEventListener('click',()=>{
        window.state=window.state||{};window.state.r179SolicitudesType=button.dataset.r179Type;
        if(button.dataset.r179Type==='otras'&&!['activas','finalizadas'].includes(window.state.r178SolicitudesTab))window.state.r178SolicitudesTab='activas';
        applyTab(page);
      }));
    }
    applyTab(page);
  }
  function purchaseReportRows(rows){
    return rows.filter(row=>row.tipo==='otro'&&Object.hasOwn(CATEGORIES,row.categoria_operacional)&&
      ['aprobada','pendiente'].includes(row.estado)).sort((a,b)=>
        Number(b.estado==='aprobada')-Number(a.estado==='aprobada')||
        CATEGORIES[a.categoria_operacional].localeCompare(CATEGORIES[b.categoria_operacional],'es')||
        String(b.created_at||'').localeCompare(String(a.created_at||'')));
  }

  function downloadPurchaseReport(){
    const rows=purchaseReportRows(window.state?.v154Requests||[]);
    if(!rows.length)return window.toast?.('No hay solicitudes abiertas de EPP, Insumos o Repuestos.','info');
    const Pdf=window.jspdf?.jsPDF;
    if(!Pdf)return window.toast?.('No se pudo cargar el generador de PDF.','error');
    try{
      const doc=new Pdf({orientation:'portrait',unit:'mm',format:'a4'});
      const date=new Date();
      const options={timeZone:'America/Santiago'};
      const cut=new Intl.DateTimeFormat('es-CL',{...options,dateStyle:'short'}).format(date);
      const filenameDate=new Intl.DateTimeFormat('sv-SE',options).format(date);
      const approved=rows.filter(row=>row.estado==='aprobada').length;
      doc.autoTable({
        startY:38,margin:{top:38,right:12,bottom:17,left:12},
        head:[['','Estado / categoría','Solicitud y detalle','Fecha / ref.']],
        body:rows.map(row=>[
          '',
          (row.estado==='aprobada'?'Aprobada':'Pendiente de aprobación')+'\n'+CATEGORIES[row.categoria_operacional],
          [row.asunto||'Solicitud',row.comentario].filter(Boolean).join('\n'),
          [row.created_at?new Intl.DateTimeFormat('es-CL',{...options,dateStyle:'short'}).format(new Date(row.created_at)):'',String(row.id||'').slice(0,8).toUpperCase()].filter(Boolean).join('\n')
        ]),
        styles:{fontSize:9,cellPadding:2.6,overflow:'linebreak',valign:'top'},
        headStyles:{fillColor:[20,28,36]},
        columnStyles:{0:{cellWidth:9},1:{cellWidth:40},3:{cellWidth:25}},
        rowPageBreak:'avoid',
        didDrawCell({section,column,cell,row}){
          if(section==='body'&&column.index===0&&row.raw[1]){
            doc.setDrawColor(80,105,125);
            doc.rect(cell.x+2.5,cell.y+3,3.5,3.5);
          }
        },
        didDrawPage(){
          doc.setFillColor(20,28,36);
          doc.rect(0,0,210,31,'F');
          doc.setFillColor(239,91,42);
          doc.rect(0,31,210,1.3,'F');
          doc.setTextColor(255);
          doc.setFont('helvetica','bold');
          doc.setFontSize(11);
          doc.text('STAINHER ASCENSORES  /  DIVISIÓN ANDINA',12,9);
          doc.setFontSize(16);
          doc.text('Lista de compras pendientes',12,18);
          doc.setFont('helvetica','normal');
          doc.setFontSize(9);
          doc.text(`Corte ${cut} | ${approved} aprobadas | ${rows.length-approved} pendientes de aprobación`,12,25);
          doc.setTextColor(70,90,105);
          doc.setFontSize(8);
          doc.text('Proveedor / observaciones: __________________________________________',12,287);
          doc.text(String(doc.internal.getCurrentPageInfo().pageNumber),198,287,{align:'right'});
        }
      });
      doc.save(`Lista_Compras_Stainher_${filenameDate}.pdf`);
    }catch(error){
      window.toast?.('No se pudo generar el informe: '+error.message,'error');
    }
  }

  function requestCategory(type){
    type=String(type||'');
    if(type==='vacaciones')return 'vacaciones';
    if(['permiso','permiso_matrimonio','permiso_fallecimiento','permiso_nacimiento','justificativo'].includes(type))return 'permisos';
    return 'otras';
  }
  function applyTab(page){
    mountFilterStyle();
    window.state=window.state||{};
    if(!['vacaciones','permisos','otras'].includes(window.state.r179SolicitudesType))window.state.r179SolicitudesType='vacaciones';
    const selected=window.state?.r178SolicitudesTab||'activas',typeSelected=window.state.r179SolicitudesType,rows=window.state?.v154Requests||[],cards=[...page.querySelectorAll('.v152-request-card')];
    const useStateFilter=typeSelected==='otras';
    const report=page.querySelector('[data-request-purchase-report]');
    if(report)report.hidden=!useStateFilter;
    const filter=page.querySelector('[data-request-category-filter]');
    const selectedCategory=window.state.requestCategoryFilter||'';
    if(filter){
      filter.style.display=useStateFilter?'block':'none';
      filter.querySelector('select').value=selectedCategory;
    }
    const matchesCategory=row=>!useStateFilter||!selectedCategory||(row.categoria_operacional||'sin_categoria')===selectedCategory;
    const count=rows.filter(row=>requestCategory(row.tipo)==='otras'&&row.estado==='finalizada'&&matchesCategory(row)).length;
    const countNode=page.querySelector('[data-r178-final-count]');
    if(countNode)countNode.textContent=count?`(${count})`:'';
    const stateTabs=page.querySelector('[data-r181-state-tabs]');
    if(stateTabs){
      stateTabs.hidden=!useStateFilter;
      stateTabs.classList.toggle('r184-state-tabs-hidden',!useStateFilter);
    }
    let visibleCount=0;
    cards.forEach((card,index)=>{
      const row=rows[index];
      if(!row){card.classList.add('r180-filter-hidden');return}
      const isFinal=String(row.estado||'')==='finalizada';
      const category=requestCategory(row.tipo);
      const typeMatch=category===typeSelected;
      const stateMatch=!useStateFilter||(selected==='finalizadas'?isFinal:!isFinal);
      const show=typeMatch&&stateMatch&&matchesCategory(row);
      card.dataset.r180RequestId=String(row.id||'');
      card.dataset.r180RequestState=String(row.estado||'');
      card.dataset.r180RequestCategory=category;
      card.classList.toggle('r180-filter-hidden',!show);
      if(show)visibleCount++;
    });
    page.querySelectorAll('[data-r178-tab]').forEach(button=>button.classList.toggle('primary',button.dataset.r178Tab===selected));
    page.querySelectorAll('[data-r179-type]').forEach(button=>button.classList.toggle('primary',button.dataset.r179Type===typeSelected));
    const grid=page.querySelector('.v152-request-grid');
    let empty=page.querySelector('[data-r178-empty]');
    if(visibleCount===0){
      if(!empty){empty=document.createElement('div');empty.dataset.r178Empty='1';empty.className='notice';grid.insertAdjacentElement('beforebegin',empty)}
      if(typeSelected==='otras')empty.textContent=selected==='finalizadas'?'No hay otras solicitudes finalizadas.':'No hay otras solicitudes activas.';
      else if(typeSelected==='vacaciones')empty.textContent='No hay vacaciones registradas.';
      else if(typeSelected==='permisos')empty.textContent='No hay permisos registrados.';
      else empty.textContent='No hay solicitudes en esta categoría.';
    }else empty?.remove();
  }

  function linkifyDescription(card){
    const label=[...card.querySelectorAll('small')].find(node=>node.textContent.trim()==='Motivo / descripción');
    if(!label)return;
    const description=label.parentElement;
    for(const node of [...description.childNodes]){
      if(node.nodeType!==3)continue;
      const value=node.nodeValue;
      const fragment=document.createDocumentFragment();
      let cursor=0;
      for(const match of value.matchAll(/https?:\/\/[^\s<>"'\x60]+/gi)){
        let url=match[0].replace(/[.,;:!?]+$/,'');
        for(const [open,close] of [['(',')'],['[',']'],['{','}']]){
          while(url.endsWith(close)&&url.split(close).length>url.split(open).length)url=url.slice(0,-1);
        }
        let destination;
        try{destination=new URL(url)}catch(_){continue}
        if(!['http:','https:'].includes(destination.protocol))continue;
        fragment.append(value.slice(cursor,match.index));
        const link=document.createElement('a');
        link.className='request-description-link';
        link.href=destination.href;
        link.target='_blank';
        link.rel='noopener noreferrer';
        link.textContent=url;
        fragment.append(link);
        cursor=match.index+url.length;
      }
      if(cursor){
        fragment.append(value.slice(cursor));
        node.replaceWith(fragment);
      }
    }
  }

  function decorate(){
    const page=document.getElementById('page-solicitudes');if(!page)return;
    ensureTabs(page);
    const rows=window.state?.v154Requests||[],cards=[...page.querySelectorAll('.v152-request-card')];
    cards.forEach((card,index)=>{
      const row=rows[index];if(!row)return;
      linkifyDescription(card);
      // R280: creation date is informational only for Other requests.
      const period=card.querySelector('[data-r133-field="period"]')
        || [...card.children].find(node=>String(node.querySelector?.('small')?.textContent||'').trim().toLowerCase().startsWith('período'));
      if(period&&requestCategory(row.tipo)==='otras'){
        const label=period.querySelector('small');
        const value=period.querySelector('b');
        const date=row.created_at ? new Date(row.created_at) : null;
        if(label)label.textContent='Fecha de creación';
        if(value)value.textContent=date&&!Number.isNaN(date.getTime())
          ? new Intl.DateTimeFormat('es-CL',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'America/Santiago'}).format(date)
          : 'Fecha no registrada';
        [...period.querySelectorAll('small')].slice(1).forEach(node=>node.remove());
      }
      const actions=card.querySelector('.v154-request-actions')||card;
      decorateCategory(card,actions,row);
      actions.querySelectorAll('[data-r177-finalize]').forEach(x=>x.remove());
      card.querySelectorAll('[data-r177-final-info]').forEach(x=>x.remove());
      if(canFinalize(row)){
        const b=document.createElement('button');b.type='button';b.className='btn primary';b.dataset.r177Finalize=String(row.id);b.textContent='Marcar como finalizada';b.onclick=()=>window.v177FinalizeRequestModal(row.id);actions.appendChild(b);
      }
      if(String(row.estado||'')==='finalizada'){
        const info=document.createElement('div');info.className='wide notice success';info.dataset.r177FinalInfo='1';
        info.innerHTML='<b>Gestión finalizada</b><div style="margin-top:4px">'+esc(row.finalizacion_observacion||'Sin observación de cierre')+'</div><small>Finalizada: '+esc(dateTime(row.finalizada_at))+'</small>';
        actions.insertAdjacentElement('beforebegin',info);
      }
    });
  }

  function canEditOperationalRequest(row){
    return row.tipo==='otro'&&['administrador','recursos_humanos'].includes(role())&&
      !window.state?.v15PreviewRole&&!window.state?.v15PreviewUser;
  }

  function openOperationalRequestEditor(row){
    if(!canEditOperationalRequest(row))return;
    const root=document.getElementById('modalRoot');
    if(!root)return;
    root.innerHTML=`<div class="modal-bg"><div class="modal">
      <div class="row-between"><h3>Editar solicitud</h3><button class="btn" type="button" data-request-cancel>Cerrar</button></div>
      <form class="form-grid">
        <label class="full">Asunto<input class="field" name="asunto" maxlength="120" required value="${esc(row.asunto||'')}"></label>
        <label class="full">Motivo / descripción<textarea class="field" name="comentario" rows="5" required>${esc(row.comentario||'')}</textarea></label>
        <label class="full">Categoría<select class="field" name="categoria_operacional"><option value="">Sin categoría</option>${categoryOptions()}</select></label>
        <div class="full"><button class="btn primary" type="submit">Guardar cambios</button></div>
      </form>
    </div></div>`;
    const form=root.querySelector('form');
    const cancel=root.querySelector('[data-request-cancel]');
    cancel.onclick=()=>window.closeModal?.();
    form.elements.categoria_operacional.value=row.categoria_operacional||'';
    const initial=Object.fromEntries(new FormData(form));
    form.onsubmit=async event=>{
      event.preventDefault();
      if(!canEditOperationalRequest(row))return;
      const button=form.querySelector('[type="submit"]');
      if(button.disabled)return;
      const fields=Object.fromEntries(new FormData(form));
      if(!fields.asunto.trim()||!fields.comentario.trim())return window.toast?.('Completa el asunto y la descripción.','warn');
      const changes={};
      for(const key of Object.keys(initial)){
        if(fields[key]!==initial[key])changes[key]=fields[key].trim()||null;
      }
      if(!Object.keys(changes).length){window.closeModal?.();return}
      button.disabled=cancel.disabled=true;
      try{
        const {data,error}=await window.sb.from('solicitudes_v15')
          .update(changes).eq('id',row.id).eq('tipo','otro')
          .select('asunto,comentario,categoria_operacional').single();
        if(error)throw error;
        Object.assign(row,data);
      }catch(error){
        window.toast?.('No se pudo guardar la solicitud: '+(error.message||String(error)),'error');
        button.disabled=cancel.disabled=false;
        return;
      }
      if(root.contains(form))window.closeModal?.();
      window.toast?.('Solicitud actualizada.','success');
      if(document.getElementById('page-solicitudes')?.contains(document.querySelector('.v152-request-grid'))){
        try{await window.renderSolicitudesV15?.()}
        catch(error){window.toast?.('Cambios guardados. Actualiza el listado para verlos.','warn')}
      }
    };
  }

  function decorateCategory(card,actions,row){
    if(row.tipo!=='otro'||card.querySelector('[data-request-category]'))return;
    const label=document.createElement('label');
    label.dataset.requestCategory='1';
    if(!canEditOperationalRequest(row)){
      if(row.categoria_operacional)label.textContent=CATEGORIES[row.categoria_operacional];
    }else{
      label.innerHTML=`Categoría <select class="field"><option value="">Sin categoría</option>${categoryOptions()}</select>`;
      const select=label.querySelector('select');
      select.value=row.categoria_operacional||'';
      select.onchange=async()=>{
        const category=select.value||null;
        select.disabled=true;
        try{
          const {data,error}=await window.sb.from('solicitudes_v15')
            .update({categoria_operacional:category}).eq('id',row.id).eq('tipo','otro')
            .select('categoria_operacional').single();
          if(error)throw error;
          row.categoria_operacional=data.categoria_operacional;
          const page=card.closest('#page-solicitudes');
          if(page)applyTab(page);
          window.toast?.('Categoría actualizada.','success');
        }catch(error){
          select.value=row.categoria_operacional||'';
          window.toast?.('No se pudo actualizar la categoría: '+error.message,'error');
        }finally{select.disabled=false}
      };
    }
    actions.append(label);
    if(canEditOperationalRequest(row)){
      const edit=document.createElement('button');
      edit.type='button';
      edit.className='btn';
      edit.textContent='Editar solicitud';
      edit.onclick=()=>openOperationalRequestEditor(row);
      actions.append(edit);
    }
  }

  function wrapCategoryCreation(){
    const create=window.v1520CreateOwnRequest;
    if(typeof create==='function'&&!create.__operationalCategory){
      const wrapped=async function(request){
        if(request.tipo!=='otro'||!request.categoria_operacional)return create.apply(this,arguments);
        const {data,error}=await window.sb.rpc('crear_solicitud_propia_v1520',{
          p_tipo:request.tipo,p_fecha_inicio:request.fecha_inicio||null,p_fecha_fin:request.fecha_fin||null,
          p_asunto:request.asunto||null,p_comentario:request.comentario||null,
          p_firma_solicitante:request.firma_solicitante||null,p_categoria_operacional:request.categoria_operacional
        });
        if(error)throw error;
        return data;
      };
      wrapped.__operationalCategory=true;
      window.v1520CreateOwnRequest=wrapped;
      try{v1520CreateOwnRequest=wrapped}catch(_){}
    }
    const modal=window.v154RequestModal;
    if(typeof modal!=='function'||modal.__operationalCategory)return;
    const wrapped=async function(){
      const result=await modal.apply(this,arguments);
      const form=document.getElementById('v1522ReqForm');
      const type=form?.querySelector('[name="tipo"]');
      if(!type||form.querySelector('[name="categoria_operacional"]'))return result;
      const label=document.createElement('label');
      label.className='full';
      label.innerHTML=`Categoría <select class="field" name="categoria_operacional"><option value="">Sin categoría</option>${categoryOptions()}</select>`;
      type.closest('label').after(label);
      const select=label.querySelector('select');
      const sync=()=>{label.hidden=select.disabled=type.value!=='otro'};
      type.addEventListener('change',sync);
      sync();
      return result;
    };
    wrapped.__operationalCategory=true;
    window.v154RequestModal=window.v152RequestModal=window.v15VacationModal=wrapped;
    try{v154RequestModal=v152RequestModal=v15VacationModal=wrapped}catch(_){}
  }

  function wrapRender(){
    const current=window.renderSolicitudesV15;if(typeof current!=='function'||current.__r177)return false;
    const wrapped=async function(){const out=await current.apply(this,arguments);decorate();requestAnimationFrame(decorate);return out};
    wrapped.__r177=true;wrapped.__base=current;window.renderSolicitudesV15=wrapped;try{renderSolicitudesV15=wrapped}catch(_){}
    return true;
  }

  function install(){
    mountFilterStyle();wrapStatus();wrapRender();wrapCategoryCreation();decorate();
    document.documentElement.classList.remove('stainher-r184-request-loading');
    document.documentElement.classList.add('stainher-r184-request-ready');
    window.addEventListener('stainher:solicitudes-view-r133-ready',()=>{wrapStatus();wrapRender();decorate()});
    window.addEventListener('stainher:request-approver-r135-ready',()=>{wrapStatus();wrapRender();decorate()});
    window.addEventListener('stainher:approved-reroute-r138-ready',()=>{wrapStatus();wrapRender();decorate()});
    window.addEventListener('stainher:marriage-leave-r171-ready',()=>{wrapStatus();wrapRender();wrapCategoryCreation();decorate()});
  }
  window.StainherRequestCloseR177=Object.freeze({install,decorate,canFinalize,version:BUILD});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
