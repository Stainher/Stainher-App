create policy solicitudes_lectura_equipo_r437
on public.solicitudes_v15 for select to authenticated
using ((select public.mi_rol()) in ('confiabilidad', 'planificador'));
