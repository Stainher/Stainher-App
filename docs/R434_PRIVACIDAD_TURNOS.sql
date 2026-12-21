-- R434: ingresos por HE/HF privados para técnicos; conservar estados operativos del grupo.
alter policy clean_turnos_novedades_select on public.turnos_novedades_v15
  using (
    public.tiene_permiso('turnos','ver')
    and case (select public.mi_rol())
      when 'tecnico' then
        user_id = (select auth.uid())
        or (public.mismo_grupo_dotacion_v1512(user_id)
            and tipo not in ('hora_extra','feriado')
            and coalesce(unidad,'') !~* '^horas?([[:space:]]|$)')
      when 'supervisor' then public.mismo_grupo_dotacion_v1512(user_id)
      else true
    end
  );
