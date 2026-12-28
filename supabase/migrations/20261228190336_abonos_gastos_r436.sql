alter table public.gastos_operacionales_r342 add column abonos_r436 jsonb not null default '{}'::jsonb;
create function public.registrar_abono_r436(p_gastos uuid[],p_fecha date,p_pagado_por text,p_monto bigint,p_saldo bigint,p_archivo text default null)
returns uuid language plpgsql set search_path='' as $$

declare n integer;n_total integer;n_personas integer;total bigint;persona uuid;nombre text;tid uuid; g record; restante bigint:=p_monto; importe bigint;
begin
 if lower(public.mi_rol()) is distinct from 'administrador' then raise exception 'Solo administracion puede registrar transferencias';end if;
 if p_fecha is null or trim(coalesce(p_pagado_por,''))='' then raise exception 'Indique fecha y responsable';end if;
 n:=coalesce(array_length(p_gastos,1),0);
 if n=0 or n>100 or (select count(distinct x) from unnest(p_gastos) x)<>n then raise exception 'Seleccione hasta 100 documentos distintos';end if;
 select count(*),count(distinct coalesce(realizado_por::text,'externo:'||lower(trim(realizado_por_nombre)))),coalesce(sum(monto-reembolso_personal_monto),0),(array_agg(realizado_por))[1],min(realizado_por_nombre)
 into n_total,n_personas,total,persona,nombre
 from (select * from public.gastos_operacionales_r342 where id=any(p_gastos) order by id for update) locked;
 if n_total<>n or n_personas<>1 then raise exception 'Los documentos deben pertenecer a una sola persona';end if;
 if exists(select 1 from public.gastos_operacionales_r342 where id=any(p_gastos) and
 (anulado or reembolso_personal_monto>=monto or (reembolso_personal_monto>0 and abonos_r436='{}')))
 then raise exception 'Uno o mas documentos ya fueron reembolsados o anulados';end if;
 if total is distinct from p_saldo then raise exception 'El saldo cambió. Actualice los gastos.'; end if;
 if p_monto is null or p_monto<1 or p_monto>total then raise exception 'Monto fuera del saldo seleccionado'; end if;
 insert into public.gastos_transferencias_r348(realizado_por,realizado_por_nombre,fecha,pagado_por,monto_total)
 values(persona,nombre,p_fecha,trim(p_pagado_por),p_monto) returning id into tid;

 for g in select * from public.gastos_operacionales_r342 where id=any(p_gastos) order by fecha,id loop
  exit when restante=0;
  importe:=least(restante,g.monto-g.reembolso_personal_monto);
  update public.gastos_operacionales_r342 set
   abonos_r436=abonos_r436||jsonb_build_object(tid::text,importe),
   transferencia_id=tid,reembolso_personal_monto=reembolso_personal_monto+importe,
   reembolso_personal_fecha=p_fecha,reembolso_personal_por=trim(p_pagado_por),
   medio_reembolso_personal='transferencia',updated_at=now() where id=g.id;
  if not found then raise exception 'No se pudo abonar el gasto'; end if;
  restante:=restante-importe;
 end loop;
 if restante<>0 then raise exception 'Saldo insuficiente'; end if;
 if p_archivo is not null then perform public.adjuntar_comprobante_transferencia_r420(tid,p_archivo); end if;
 return tid;
end $$;
revoke all on function public.registrar_abono_r436(uuid[],date,text,bigint,bigint,text) from public,anon;
grant execute on function public.registrar_abono_r436(uuid[],date,text,bigint,bigint,text) to authenticated;

create or replace function public.anular_transferencia_gastos_r352(p_transferencia uuid,p_motivo text)
returns integer language plpgsql set search_path='' as $$

declare tr public.gastos_transferencias_r348%rowtype; n integer:=0; g record; pagos jsonb; previo record;
begin
 if lower(public.mi_rol()) is distinct from 'administrador' then raise exception 'Solo administración puede anular transferencias';end if;
 if length(trim(coalesce(p_motivo,'')))<5 then raise exception 'Indique un motivo válido';end if;
 select * into tr from public.gastos_transferencias_r348 where id=p_transferencia for update;
 if not found then raise exception 'Transferencia no encontrada';end if;
 if tr.anulada then raise exception 'Transferencia anulada previamente';end if;

 if tr.finanzas_recuperado and exists(select from public.gastos_operacionales_r342 where abonos_r436 ? p_transferencia::text)
 then raise exception 'Transferencia ya recuperada en Finanzas'; end if;
 for g in select * from public.gastos_operacionales_r342 where not anulado
 and (transferencia_id=p_transferencia or abonos_r436 ? p_transferencia::text) order by id for update loop
  pagos:=g.abonos_r436-p_transferencia::text;
  select id,fecha,pagado_por into previo from public.gastos_transferencias_r348
    where pagos ? id::text and not anulada order by created_at desc,id limit 1;
  update public.gastos_operacionales_r342 set abonos_r436=pagos,
   transferencia_id=previo.id,reembolso_personal_monto=coalesce((select sum(value::bigint) from jsonb_each_text(pagos)),0),
   reembolso_personal_fecha=previo.fecha,reembolso_personal_por=coalesce(previo.pagado_por,''),
   medio_reembolso_personal=case when previo.id is null then 'pendiente' else 'transferencia' end,updated_at=now()
   where id=g.id;
  n:=n+1;
 end loop;
 if n=0 then raise exception 'No existen gastos activos vinculados';end if;
 update public.gastos_transferencias_r348
 set anulada=true,anulada_por=auth.uid(),anulada_en=now(),motivo_anulacion=trim(p_motivo)
 where id=p_transferencia;
 return n;
end $$;

create or replace function public.registrar_recuperacion_finanzas_r348(p_transferencia uuid,p_fecha date)
returns void language plpgsql set search_path='' as $$

declare tr public.gastos_transferencias_r348%rowtype;
begin
 if (select lower(public.mi_rol()))<>'administrador' then raise exception 'Acceso no autorizado';end if;
 if p_fecha is null then raise exception 'Indique fecha de recuperacion';end if;
 select * into tr from public.gastos_transferencias_r348 where id=p_transferencia for update;
 if not found then raise exception 'Transferencia no encontrada';end if;
 if tr.anulada then raise exception 'Transferencia anulada'; end if;
 if tr.finanzas_recuperado then raise exception 'Transferencia ya regularizada';end if;
 update public.gastos_transferencias_r348 set finanzas_recuperado=true,fecha_finanzas=p_fecha where id=p_transferencia;
 update public.gastos_operacionales_r342 set reembolso_finanzas_monto=case when abonos_r436='{}' then monto
 else reembolso_finanzas_monto+(abonos_r436->>p_transferencia::text)::bigint end,reembolso_finanzas_fecha=p_fecha,updated_at=now() where transferencia_id=p_transferencia or abonos_r436 ? p_transferencia::text;
end $$;
notify pgrst,'reload schema';