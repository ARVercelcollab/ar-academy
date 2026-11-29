import type { Plan2027, Video2027 } from "./plan-2027";
import { ETIQUETA_EJEMPLO } from "./plan-2027";
import { esc } from "./render";

/**
 * El HTML del plan 2027 (tablero F del lienzo, validado por Carlos el 27-11). Página sola, sin el
 * píxel de Meta ni banner de cookies: la URL lleva su token. Todo lo que viene de ella pasa por
 * `esc`. Los textos nuestros llevan **negrita** y [[cursiva en vino]].
 */

function rico(s: string): string {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\[\[(.+?)\]\]/g, '<span class="it">$1</span>');
}

function seg(s: unknown): number {
  const n = Math.floor(Number(s));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

const PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
const WA_ICO =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.5A8.4 8.4 0 1 1 21 11.5z"/></svg>';

// Una clase de YouTube que se abre ahí mismo al pulsarla.
function video(v: Video2027, extra = ""): string {
  return `<button class="yt" type="button" data-yt="${esc(v.yt)}" data-start="${seg(v.start)}" aria-label="Ver: ${esc(v.titulo)}">
      <img src="https://i.ytimg.com/vi/${esc(v.yt)}/hqdefault.jpg" alt="" loading="lazy"><span class="pl">${PLAY}</span>${extra}
    </button>`;
}

const CSS = `<style>
*{box-sizing:border-box}
:root{--n:#161616;--v:#831a36;--o:#e3b25e;--os:#fbf5ea;--g1:#2b2b2b;--g2:#4a4a4a;--g3:#5c5c5c;--l:#e4e4e4;--wa:#1f7a44}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:#fff;color:var(--n);font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:16px;line-height:1.5;-webkit-font-smoothing:antialiased}
.w{max-width:560px;margin:0 auto;padding:0 20px}
.pv{position:relative;z-index:50;background:#fff3c4;color:#5a4300;font-size:12.5px;line-height:1.35;padding:8px 16px;text-align:center;border-bottom:1px solid #ecd98a}
.pv a{color:inherit;font-weight:600}
.pv .ej{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:6px}
.pv .ej a{border:1px solid #d7bf5c;border-radius:999px;padding:3px 9px;text-decoration:none;font-weight:500;background:#fff8dc}
.pv .ej a.on{background:#5a4300;color:#fff;border-color:#5a4300}
.hq{display:block;border:1.5px dashed #c79a2b;background:#fff8e6;color:#6b4e00;border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.4}
.hd{background:var(--n);color:#eee;padding:22px 0 26px}
.logo{display:block;font-size:17px;font-weight:500;letter-spacing:-.02em;line-height:.95;color:#fff}
.eb{display:block;margin-top:16px;font-size:11px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--o)}
h1{margin:10px 0 16px;font-size:clamp(32px,9vw,44px);line-height:.98;font-weight:500;letter-spacing:-.035em;text-transform:uppercase;color:#fff}
h1 em,h2 .it,.it{font-style:italic;font-weight:300;color:var(--o)}
h2 .it{color:var(--v)}
.va{position:relative;height:210px;border-radius:16px;overflow:hidden;background:#000}
.va img{width:100%;height:100%;object-fit:cover;object-position:50% 20%;display:block;opacity:.92}
.va .vl{position:absolute;left:12px;bottom:12px;font-size:12px;font-weight:600;background:var(--n);color:#fff;border-radius:999px;padding:6px 10px}
.va .hq{position:absolute;left:12px;right:12px;top:12px}
.va .bp{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:60px;height:60px;border-radius:50%;border:0;background:var(--v);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
.va iframe,.va video{position:absolute;inset:0;width:100%;height:100%;border:0}
.s{padding:30px 0;border-bottom:1px solid var(--l)}
.lab{display:block;font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--v);margin-bottom:12px}
h2{margin:18px 0 10px;font-size:26px;line-height:1.05;font-weight:500;letter-spacing:-.03em;text-transform:uppercase}
p{margin:0 0 12px;color:var(--g1)}
p b{font-weight:600;color:var(--n)}
.k{font-size:12px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--g3);margin:0 0 8px}
blockquote{margin:0 0 14px;font-size:16.5px;line-height:1.45;font-style:italic;color:var(--g1);background:#f4f4f4;border-radius:12px;padding:14px 16px}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 6px}
.chip{font-size:12px;font-weight:500;border:1px solid #d9d9d9;border-radius:999px;padding:6px 11px}
.big{display:block;font-size:clamp(40px,12vw,52px);font-weight:600;letter-spacing:-.05em;line-height:1;margin-top:4px}
.big+.sub{display:block;font-size:15px;color:var(--g2);margin:6px 0 16px}
.card{border:1px solid var(--l);border-radius:14px;overflow:hidden;margin:14px 0}
.card .ct{padding:12px 14px}
.card small{display:block;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--g3);margin-bottom:3px}
.card h3{margin:0 0 6px;font-size:15px;font-weight:600;line-height:1.3}
.card p{font-size:14px;margin:0;color:var(--g2)}
.card.oro{border:1.5px solid var(--o);background:var(--os)}
.yt{all:unset;box-sizing:border-box;position:relative;display:block;width:100%;aspect-ratio:16/9;background:#000;cursor:pointer;overflow:hidden}
.yt img{width:100%;height:100%;object-fit:cover;display:block;opacity:.88}
.yt .pl{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:52px;height:52px;border-radius:50%;background:var(--v);color:#fff;display:flex;align-items:center;justify-content:center}
.yt iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.yt:focus-visible{outline:2px solid var(--v);outline-offset:2px}
.mont{position:relative;aspect-ratio:16/9;background:#000;overflow:hidden}
.mont img{width:100%;height:100%;object-fit:cover;object-position:70% 40%;display:block;opacity:.8}
.mont .hq{position:absolute;left:10px;right:10px;bottom:10px}
.pill{display:inline-block;align-self:flex-start;font-size:10px;font-weight:700;letter-spacing:.06em;color:var(--n);background:var(--o);border-radius:999px;padding:2px 8px;margin-top:4px}
ol.ruta{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
.ruta details{border-radius:10px}
.ruta summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;font-size:14.5px;color:var(--g1);border-radius:10px}
.ruta summary::-webkit-details-marker{display:none}
.ruta summary::after{content:"+";font-weight:300;font-size:18px;line-height:1;color:var(--g3)}
.ruta details[open] summary::after{content:"–"}
.ruta .aqui summary{background:var(--v);color:#fff;font-weight:600}
.ruta .aqui summary::after{color:#fff}
.ruta .tag{font-size:10.5px;font-weight:700;letter-spacing:.1em;background:#fff;color:var(--v);border-radius:999px;padding:3px 8px;margin-left:auto}
.ruta .oro{border:1.5px solid var(--o);background:var(--os)}
.ruta .oro summary{font-weight:700}
.ruta .oro small{display:block;font-size:12.5px;font-weight:400;color:var(--g3)}
.ruta .sal{border-top:1px solid var(--l);border-radius:0;margin-top:4px}
.ruta .sal summary{font-weight:600}
.ruta .det{padding:4px 12px 14px}
.ruta .det p{font-size:14px;color:var(--g2);margin:0 0 8px}
.ruta .men{font-size:13px;color:var(--g3);margin:0 0 10px}
.ruta .det .yt{border-radius:10px}
.ruta .ct2{font-size:13px;font-weight:600;margin:8px 0 0}
.sem .ct{display:flex;flex-direction:column;gap:2px}
.casos{display:grid;gap:10px;margin-top:12px}
.casos .card{margin:0}
.fin{margin:26px 20px 30px;background:var(--n);color:#eee;border-radius:20px;padding:22px 20px}
.fin .lab{color:var(--o)}
.fin p.t{margin:0 0 10px;font-size:22px;line-height:1.1;font-weight:500;letter-spacing:-.03em;text-transform:uppercase;color:#fff}
.fin p{color:#c9c9c9;font-size:14.5px}
.bwa{display:flex;align-items:center;justify-content:center;gap:10px;height:54px;border-radius:999px;background:var(--wa);color:#fff;text-decoration:none;font-size:15px;font-weight:600;margin-top:14px}
.bwa:focus-visible{outline:2px solid #fff;outline-offset:3px}
@media(min-width:600px){.fin{max-width:520px;margin:30px auto 36px}}
footer{padding:22px 20px 40px;text-align:center;font-size:11.5px;line-height:1.8;color:#8a8a8a}
footer a{color:inherit}
</style>`;

export function renderPlan2027(p: Plan2027, opts: { ejemplo?: number } = {}): string {
  const nombre = p.nombre ? esc(p.nombre) : "";

  const barraDemo = p.demo
    ? `<div class="pv"><b>Vista previa del plan 2027</b> · plan de demostración: no se guarda nada ni se avisa a nadie.${
        opts.ejemplo
          ? `<div class="ej">${ETIQUETA_EJEMPLO.map(
              (t, k) => `<a href="/plan/demo?ejemplo=${k + 1}"${opts.ejemplo === k + 1 ? ' class="on"' : ""}>${esc(t)}</a>`,
            ).join("")}</div>`
          : ""
      }</div>`
    : "";

  const videoAri = p.videoAri
    ? `<div class="va" id="va" data-bunny="${esc(p.videoAri)}"><img src="/plan/2027/ari-backstage.jpg" alt="Arianny Rivas"><button class="bp" type="button" aria-label="Ver el vídeo de Ari">${PLAY}</button><span class="vl">Ari te explica tu plan · 1 min</span></div>`
    : p.huecos
      ? `<div class="va"><img src="/plan/2027/ari-backstage.jpg" alt="Arianny Rivas"><span class="hq"><b>Hueco:</b> aquí va el vídeo de Ari explicando el plan (30-60 s). Todavía no está grabado.</span><span class="vl">Ari te explica tu plan · 1 min</span></div>`
      : "";

  const cita = p.cita
    ? `<p class="k">${p.citaEsSuya ? "Esto es lo que me contaste" : "Esto me lo contaste tú"}</p>
    <blockquote>«${esc(p.cita)}»</blockquote>`
    : "";

  const chips = p.chips.map((c) => `<span class="chip">${esc(c)}</span>`).join("");

  const ruta = p.ruta
    .map((st) => {
      const cls = [st.aqui ? "aqui" : "", st.destacado && !st.aqui ? "oro" : ""].filter(Boolean).join(" ");
      const sub = st.destacado ? `<small>Donde las marcas empiezan a pagarte más</small>` : "";
      const tag = st.aqui ? `<span class="tag">ESTÁS AQUÍ</span>` : "";
      const clase = st.clase
        ? `<p class="ct2">Una clase abierta de este paso:</p>${video({ yt: st.clase.yt, start: st.clase.start, titulo: st.clase.texto, etiqueta: "" })}<p class="men" style="margin-top:6px">${esc(st.clase.texto)}</p>`
        : "";
      return `<li><details class="${cls}"${st.aqui ? " open" : ""}><summary><span>${st.n} · ${esc(st.nombre)}${st.aqui ? "" : sub}</span>${tag}</summary>
        <div class="det">${st.aqui && st.destacado ? `<p><b>Donde las marcas empiezan a pagarte más.</b></p>` : ""}<p>${rico(st.porQue)}</p>${st.mentora ? `<p class="men">${rico(st.mentora)}</p>` : ""}${clase}</div></details></li>`;
    })
    .join("\n      ");

  const salida = `<li><details class="sal"><summary><span>Salida: representación con AR Agency</span></summary>
        <div class="det"><p>${rico(p.salida.porQue)}</p>${video({ yt: p.salida.clase.yt, titulo: p.salida.clase.texto, etiqueta: "" })}<p class="men" style="margin-top:6px">${esc(p.salida.clase.texto)}</p></div></details></li>`;

  const semanas = p.semanas
    .map((s) => {
      const media = s.video
        ? video(s.video)
        : `<div class="mont"><img src="${esc(s.imagen || "")}" alt="Carlos explica marca personal">${
            p.huecos
              ? `<span class="hq"><b>Hueco:</b> vídeo en montaje, con los puntos clave de las clases de marca personal.</span>`
              : ""
          }</div>`;
      return `<div class="card sem${s.soloEnTuPlan ? " oro" : ""}">${media}<div class="ct"><small>${esc(s.etiqueta)}</small><h3>${esc(s.titulo)}</h3>${
        s.soloEnTuPlan ? `<span class="pill">SOLO EN TU PLAN</span>` : ""
      }<p>${rico(s.porQue)}</p></div></div>`;
    })
    .join("\n    ");

  const casos = p.otrosCasos
    .map(
      (c) =>
        `<div class="card">${video(c.video)}<div class="ct"><small>${esc(c.video.etiqueta)}</small><h3>${esc(c.nombre)}</h3><p>${esc(c.linea)}</p></div></div>`,
    )
    .join("\n      ");
  const ali = p.huecos
    ? `<div class="hq"><b>Hueco · caso en directo:</b> Ali. Falta confirmar sus datos y su permiso de imagen.</div>`
    : "";

  const datosJS = JSON.stringify({ t: p.token, previa: p.previa || p.demo }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${nombre ? `El plan 2027 de ${nombre}` : "Tu plan 2027"} · AR Academy</title>
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#161616">
<meta property="og:title" content="Tu plan 2027 · AR Academy">
<meta property="og:description" content="Preparado con lo que me contaste. Léelo con calma.">
<link rel="icon" href="/plan/icono-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/plan/icono-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,300..700;1,14..32,300..500&display=swap" rel="stylesheet">
${CSS}
</head>
<body>
${barraDemo}
<header class="hd"><div class="w">
  <span class="logo">AR<br>Academy</span>
  <span class="eb">Preparado con lo que me contaste</span>
  <h1>${nombre ? `El plan 2027 de <em>${nombre}.</em>` : `Tu plan <em>2027.</em>`}</h1>
  ${videoAri}
</div></header>

<section class="s"><div class="w">
  <span class="lab">01 · Dónde estás</span>
  ${cita}
  <div class="chips">${chips}</div>
  <h2>${esc(p.donde.titulo[0])} <span class="it">${esc(p.donde.titulo[1])}</span></h2>
  ${p.donde.parrafos.map((x) => `<p>${rico(x)}</p>`).join("\n  ")}
</div></section>

<section class="s"><div class="w">
  <span class="lab">02 · A dónde vas</span>
  <span class="big">${esc(p.objetivo.cifra)}</span><span class="sub">${esc(p.objetivo.linea)}</span>
  ${p.objetivo.parrafos.map((x) => `<p>${rico(x)}</p>`).join("\n  ")}
  <div class="card">${video(p.objetivo.clase)}<div class="ct"><small>${esc(p.objetivo.clase.etiqueta)}</small><h3>${esc(p.objetivo.clase.titulo)}</h3><p>${esc(p.objetivo.clase.porQue)}</p></div></div>
  <p>${rico(p.objetivo.salida)}</p>
</div></section>

<section class="s"><div class="w">
  <span class="lab">03 · Tu hoja de ruta</span>
  <p>Así trabajamos con las alumnas de la formación. Cada paso existe porque el anterior lo hizo posible. Toca cada paso para ver de qué va, con quién se hace y una clase abierta.</p>
  <ol class="ruta">
      ${ruta}
      ${salida}
  </ol>
</div></section>

<section class="s"><div class="w">
  <span class="lab">04 · Tus primeros pasos</span>
  <p>Míralos antes de que acabe el año, para empezar 2027 con el pie derecho. Uno por semana.</p>
  ${semanas}
</div></section>

<section class="s"><div class="w">
  <span class="lab">05 · Ellas empezaron donde tú</span>
  <p>Chicas que estaban donde estás tú, contado por ellas.</p>
  <div class="casos">
      ${casos}
      ${ali}
  </div>
</div></section>

<div class="fin">
  <span class="lab">06 · Tu siguiente paso</span>
  <p class="t">¿Miramos tu perfil juntas?</p>
  <p>Una llamada de 10-15 minutos, gratis: tu foto, tu bio, tus fotos y para qué trabajos encajas.</p>
  <a class="bwa" href="${esc(p.waRevision)}" target="_blank" rel="noopener" id="rev">${WA_ICO}Pedir mi revisión por WhatsApp</a>
</div>

<section class="s" style="border-bottom:0"><div class="w">
  <span class="lab">Para quién no es</span>
  <p>Si lo que buscas es hacerte famosa rápido y sin trabajar, este no es tu sitio y prefiero decírtelo ya.</p>
  <p><b>Aquí no filtramos por altura ni por talla. Filtramos por compromiso.</b> Es lo único que no puedo poner yo por ti.</p>
</div></section>

<footer>
  AR Academy · la academia sin estereotipos<br>
  Página privada · solo tuya · no aparece en buscadores<br>
  <a href="/plan#legal">Privacidad</a> · <a href="/plan#legal">Aviso legal</a> · <a href="/plan#legal">Cookies</a>
</footer>
<script>window.__PLAN=${datosJS};</script>
<script>(function(){
var P=window.__PLAN||{};
function avisa(ev,yt){
  if(P.previa||!P.t)return;
  var body=JSON.stringify({t:P.t,ev:ev,yt:yt||''});
  try{ if(navigator.sendBeacon){navigator.sendBeacon('/api/plan/evento',new Blob([body],{type:'application/json'}));return} }catch(e){}
  try{ fetch('/api/plan/evento',{method:'POST',headers:{'Content-Type':'application/json'},body:body,keepalive:true}) }catch(e){}
}
setTimeout(function(){ if(document.visibilityState!=='hidden') avisa('abierto'); },2500);
document.querySelectorAll('.yt').forEach(function(b){
  b.addEventListener('click',function(){
    if(b.querySelector('iframe'))return;
    var f=document.createElement('iframe'), s=Math.floor(+b.dataset.start||0);
    /* La página no manda «de dónde vienes» (no-referrer), pero el reproductor de YouTube lo exige
       («Error 153»): al iframe solo le llega el dominio, nunca la URL con el token. */
    f.referrerPolicy='strict-origin-when-cross-origin';
    f.src='https://www.youtube-nocookie.com/embed/'+b.dataset.yt+'?autoplay=1&rel=0&modestbranding=1&playsinline=1'+(s>0?'&start='+s:'');
    f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen=true; f.title='Clase';
    b.appendChild(f); avisa('clase',b.dataset.yt);
  });
});
var va=document.getElementById('va');
if(va&&va.dataset.bunny){
  va.querySelector('.bp').addEventListener('click',function(){
    var v=document.createElement('video'); v.controls=true; v.autoplay=true; v.playsInline=true;
    v.src='https://vz-171fc963-c2a.b-cdn.net/'+va.dataset.bunny+'/play_720p.mp4';
    va.appendChild(v); avisa('clase','ari-2027');
  });
}
})();</script>
</body>
</html>`;
}
