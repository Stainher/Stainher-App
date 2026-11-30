create policy solicitudes_cristian_lagos_aprobador_asignado
on public.solicitudes_v15
as restrictive
for select
to authenticated
using (
  (select auth.uid()) <> 'b2a5b1d0-23e4-47a5-9fd3-830fda383d18'::uuid
  or aprobador_user_id = (select auth.uid())
);
