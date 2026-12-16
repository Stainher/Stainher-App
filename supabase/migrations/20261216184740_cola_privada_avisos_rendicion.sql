create table public.avisos_rendicion (
 id uuid primary key default gen_random_uuid(),
 evento text not null check(evento in ('solicitud','transferencia','prueba')),
 referencia uuid not null,
 destinatario uuid not null,
 datos jsonb not null,
 creado timestamptz not null default now(),
 intentos int not null default 0,
 siguiente timestamptz default now(),
 token uuid, procesando boolean not null default false,
 enviado timestamptz, resultado text,
 unique(evento,referencia,destinatario)
);
alter table public.avisos_rendicion enable row level security;
revoke all on public.avisos_rendicion from public, anon, authenticated;
grant select,update on public.avisos_rendicion to service_role;
create index avisos_rendicion_pendientes on public.avisos_rendicion(siguiente) where enviado is null;

create function public.encolar_aviso_rendicion() returns trigger
language plpgsql security definer set search_path='' as $$
declare admin_id constant uuid := '44b92981-9398-42cb-a334-a51baa876125';
 persona text; correo text; datos_evento jsonb; destino uuid; destinos uuid[];
begin
 select p.nombre into persona from public.perfiles p where p.id=new.user_id;
 if tg_argv[0]='solicitud' then
   destinos:=array[admin_id];
   datos_evento:=jsonb_build_object('nombre',coalesce(persona,new.nombre_solicitante),'monto',new.monto,
   'fecha',new.fecha_gasto,'documento',concat_ws(' ',new.tipo_documento,new.numero_documento),'concepto',new.concepto);
 else
   destinos:=array[admin_id,new.user_id];
   datos_evento:=jsonb_build_object('nombre',persona,'monto',new.monto_total,'fecha',new.fecha_transferencia);
 end if;
 foreach destino in array destinos loop
   select lower(trim(u.email)) into correo from auth.users u where u.id=destino;
   insert into public.avisos_rendicion(evento,referencia,destinatario,datos)
   values(tg_argv[0],new.id,destino,datos_evento||jsonb_build_object('correo',correo))
   on conflict(evento,referencia,destinatario) do nothing;
 end loop;
 return new;
end $$;
revoke all on function public.encolar_aviso_rendicion() from public,anon,authenticated;
create function public.despachar_avisos_rendicion() returns void
language plpgsql set search_path='' as $$
declare tarea record;
begin
 for tarea in
   update public.avisos_rendicion set token=gen_random_uuid(),procesando=false,
     intentos=intentos+1,siguiente=now()+interval '2 minutes'
   where id in (select id from public.avisos_rendicion where enviado is null and siguiente<=now()
     and intentos<6 order by creado limit 20 for update skip locked)
   returning id,token
 loop
   perform net.http_post(url:='https://xeqoooouoknpbgyazjkj.supabase.co/functions/v1/avisar-rendicion',
    headers:=jsonb_build_object('Content-Type','application/json','x-job-token',tarea.token),
    body:=jsonb_build_object('id',tarea.id),timeout_milliseconds:=25000);
 end loop;
end $$;
revoke all on function public.despachar_avisos_rendicion() from public,anon,authenticated;
