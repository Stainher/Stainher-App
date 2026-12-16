// Each invocation must claim a single queued job with its one-time token.
// The caller cannot supply email addresses, amounts or message content.
const env = Deno.env.get;
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const sender = (env("EMAIL_FROM") || "ismael.galvez@stainher.cl").replace(/^.*<([^>]+)>.*$/, "$1").trim();
const apiKey = env("BREVO_API_KEY")?.trim();
const key = env("SUPABASE_SERVICE_ROLE_KEY")!;
const url = env("SUPABASE_URL") + "/rest/v1/avisos_rendicion";
function message(job: any) {
  const d = job.datos;
  const request = job.evento === "solicitud";
  const amount = "$" + Number(d.monto).toLocaleString("es-CL");
  const date = d.fecha.split("-").reverse().join("/");
  const title = request ? "Nueva solicitud de rendición" : "Transferencia registrada";
  const lines = [
    title, "", "Solicitante: " + (d.nombre || "Sin nombre"),
    (request ? "Monto solicitado: " : "Monto transferido: ") + amount,
    (request ? "Fecha del gasto: " : "Fecha de transferencia: ") + date,
    ...(request ? ["Documento: " + d.documento, "Concepto: " + d.concepto] : []),
    "Referencia: " + job.referencia, "",
    "Revisa el detalle en Boletas a rendir de Stainher App.",
    "https://stainher.github.io/Stainher-App/"
  ];
  return { sender: {email: sender, name: "Stainher App"}, to: [{email:d.correo}],
    subject: "Stainher | " + title + " · " + amount, textContent: lines.join("\n"),
    headers: {idempotencyKey: job.id} };
}
Deno.serve(async req => {
  if (req.method !== "POST") return new Response(null,{status:405});
  const token = req.headers.get("x-job-token") || "";
  if (!uuid.test(token)) return new Response(null,{status:401});
  const id = (await req.json().catch(()=>null))?.id;
  if (typeof id !== "string" || !uuid.test(id)) return new Response(null,{status:400});
  const patch = async (busy:boolean, data:object) => {
    const res = await fetch(url+"?id=eq."+id+"&token=eq."+token+"&procesando=eq."+busy+"&enviado=is.null", {
      method:"PATCH", headers:{apikey:key, Authorization:"Bearer "+key, Prefer:"return=representation","Content-Type":"application/json"},
      body:JSON.stringify(data),signal:AbortSignal.timeout(5000)});
    if (!res.ok) throw Error("queue "+res.status);
    return (await res.json())[0];
  };
  const job = await patch(false,{procesando:true});
  if (!job) return new Response(null,{status:403});
  let ok = false, result = "configuracion";
  if (apiKey && sender.includes("@") && job.datos.correo?.includes("@")) {
    const payload = message(job);
    if (job.evento === "prueba") {
      ok = true;
      result = "prueba sin envio";
    } else {
      try {
        const res = await fetch("https://api.brevo.com/v3/smtp/email",{
          method:"POST",headers:{"api-key":apiKey,"Content-Type":"application/json"},
          body:JSON.stringify(payload),signal:AbortSignal.timeout(10000)});
        const info = await res.json().catch(()=>({}));
        ok = res.ok || info.code === "duplicate_parameter" && /idempotency/i.test(info.message || "");
        result = String(info.messageId || info.code || res.status).slice(0,150);
      } catch { result = "error de conexion"; }
    }
  }
  await patch(true,{procesando:false, token:null, resultado:result, ...(ok ? {enviado:new Date().toISOString(),siguiente:null} : {})});
  return Response.json({ok},{status:ok?200:502});
});
