create trigger aviso_solicitud_rendicion after insert on public.boletas_rendir_r354
 for each row when(new.estado='pendiente') execute function public.encolar_aviso_rendicion('solicitud');
create trigger aviso_transferencia_rendicion after insert on public.boletas_reintegros_r354
 for each row execute function public.encolar_aviso_rendicion('transferencia');
select cron.schedule('avisos-boletas-rendicion','* * * * *','select public.despachar_avisos_rendicion()');
