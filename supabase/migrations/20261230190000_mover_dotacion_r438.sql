-- Cambia la posición y el grupo juntos, sin modificar turnos ni novedades.
create function public.mover_dotacion_r438(p_usuario uuid, p_posicion integer,
  p_supervisor uuid, p_anterior uuid, p_filas uuid[])
returns void language plpgsql security invoker set search_path = '' as $$
declare
  persona public.dotacion_contrato%rowtype;
  filas uuid[];
  nombre_jefe text;
  primera integer;
  afectadas integer;
begin
  if public.mi_rol() is distinct from 'administrador' then
    raise exception 'Solo Administración puede organizar la malla.';
  end if;
  perform 1 from public.dotacion_contrato where estado='activo' and aplica_turnos
    order by user_id for update;
  select * into strict persona from public.dotacion_contrato
    where user_id=p_usuario and estado='activo' and aplica_turnos;
  select array_agg(user_id order by orden,user_id), coalesce(min(orden),0)
    into filas,primera from public.dotacion_contrato
    where area=persona.area and estado='activo' and aplica_turnos and user_id is not null;
  if filas is null or filas is distinct from p_filas or persona.supervisor_user_id is distinct from p_anterior then
    raise exception 'La dotación cambió. Actualiza la malla antes de mover.';
  end if;
  if p_posicion is null or p_posicion not between 1 and cardinality(filas) then
    raise exception 'Posición fuera de rango.';
  end if;
  if p_supervisor is distinct from p_anterior then
    if persona.cargo ilike '%supervisor%' or p_supervisor=p_usuario then
      raise exception 'Asignación inválida.';
    end if;
    if p_supervisor is not null then
      select d.nombre into strict nombre_jefe from public.dotacion_contrato d
        join public.perfiles p on p.id=d.user_id
        where d.user_id=p_supervisor and d.estado='activo' and d.aplica_turnos
          and d.cargo ilike '%supervisor%' and p.activo and p.rol='supervisor';
    end if;
    update public.dotacion_contrato set supervisor_user_id=p_supervisor, supervisor_nombre=nombre_jefe
      where user_id=p_usuario and estado='activo' and aplica_turnos;
    if not found then raise exception 'Sin permiso para reasignar.'; end if;
  end if;
  if filas[p_posicion] is distinct from p_usuario then
    filas := array_remove(filas,p_usuario);
    filas := filas[1:p_posicion-1] || array[p_usuario] || filas[p_posicion:cardinality(filas)];
    update public.dotacion_contrato d set orden=primera+t.pos-1
      from unnest(filas) with ordinality as t(uid,pos)
      where d.user_id=t.uid and d.area=persona.area and d.estado='activo' and d.aplica_turnos;
    get diagnostics afectadas = row_count;
    if afectadas<>cardinality(filas) then raise exception 'No se pudo ordenar la dotación.'; end if;
  end if;
end $$;
revoke all on function public.mover_dotacion_r438(uuid,integer,uuid,uuid,uuid[]) from public, anon;
grant execute on function public.mover_dotacion_r438(uuid,integer,uuid,uuid,uuid[]) to authenticated;
