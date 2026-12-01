alter table public.solicitudes_v15
  add column categoria_operacional text,
  add constraint solicitudes_categoria_operacional_check
    check (categoria_operacional is null or
      (tipo = 'otro' and categoria_operacional in ('epp','insumos','repuestos')));

CREATE OR REPLACE FUNCTION public.crear_solicitud_propia_v1520(p_tipo text, p_fecha_inicio date, p_fecha_fin date, p_asunto text, p_comentario text, p_firma_solicitante text, p_categoria_operacional text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := (select auth.uid());
  v_role text;
  v_can_request boolean := true;
  v_approver uuid;
  v_approver_role text;
  v_id text;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión para crear una solicitud.'; end if;
  if btrim(coalesce(p_tipo,''))='' then raise exception 'Debes seleccionar el tipo de solicitud.'; end if;
  if p_tipo not in ('vacaciones','permiso','cambio_turno','otro') then raise exception 'Tipo de solicitud no válido.'; end if;

  select p.rol,coalesce(t.puede_solicitar,true)
  into v_role,v_can_request
  from public.perfiles p
  left join public.tipos_perfil_v1517 t on t.codigo=p.rol
  where p.id=v_uid and p.activo=true;

  if v_role is null then raise exception 'Perfil de usuario no disponible o inactivo.'; end if;
  if not coalesce(v_can_request,true) then raise exception 'Este perfil no participa como solicitante en el flujo operacional.'; end if;

  if p_tipo='otro' then
    if btrim(coalesce(p_asunto,''))='' then raise exception 'Debes indicar el asunto de la solicitud.'; end if;
  else
    if p_fecha_inicio is null or p_fecha_fin is null or p_fecha_fin<p_fecha_inicio then raise exception 'El rango de fechas no es válido.'; end if;
  end if;

  if v_role='administrador' then
    select p.id,p.rol into v_approver,v_approver_role
    from public.perfiles p
    join public.tipos_perfil_v1517 t on t.codigo=p.rol
    where p.activo=true and t.aprueba_administrador=true and p.id<>v_uid
    order by p.nombre nulls last,p.id
    limit 1;
    if v_approver is null then raise exception 'No existe un perfil Gerente activo configurado para aprobar solicitudes del Administrador.'; end if;
  else
    select p.id,p.rol into v_approver,v_approver_role
    from public.perfiles p
    where p.activo=true and p.rol='administrador' and p.id<>v_uid
    order by p.nombre nulls last,p.id
    limit 1;
    if v_approver is null then raise exception 'No existe un Administrador activo disponible para aprobar la solicitud.'; end if;
  end if;

  insert into public.solicitudes_v15(
    tipo,fecha_inicio,fecha_fin,asunto,comentario,categoria_operacional,estado,etapa,
    solicitante_user_id,solicitante_rol,created_by,
    aprobador_user_id,aprobador_rol,firma_solicitante,firmado_solicitante_at
  ) values (
    p_tipo,p_fecha_inicio,p_fecha_fin,nullif(btrim(coalesce(p_asunto,'')),''),p_comentario,p_categoria_operacional,
    'pendiente','aprobador',v_uid,v_role,v_uid,
    v_approver,v_approver_role,p_firma_solicitante,
    case when p_firma_solicitante is null then null else now() end
  ) returning id::text, aprobador_user_id, aprobador_rol
    into v_id, v_approver, v_approver_role;

  return jsonb_build_object(
    'id',v_id,'solicitante_user_id',v_uid,'solicitante_rol',v_role,
    'aprobador_user_id',v_approver,'aprobador_rol',v_approver_role,
    'estado','pendiente','etapa','aprobador','tipo',p_tipo,'asunto',p_asunto
  );
end;
$function$;

revoke all on function public.crear_solicitud_propia_v1520(text,date,date,text,text,text,text) from public, anon;
grant execute on function public.crear_solicitud_propia_v1520(text,date,date,text,text,text,text) to authenticated;

CREATE OR REPLACE FUNCTION public.crear_solicitud_propia_v1520(p_tipo text, p_fecha_inicio date DEFAULT NULL::date, p_fecha_fin date DEFAULT NULL::date, p_asunto text DEFAULT NULL::text, p_comentario text DEFAULT NULL::text, p_firma_solicitante text DEFAULT NULL::text)

returns jsonb language sql security invoker set search_path = 'public'
as $$
  select public.crear_solicitud_propia_v1520(p_tipo,p_fecha_inicio,p_fecha_fin,p_asunto,
    p_comentario,p_firma_solicitante,null::text);
$$;

