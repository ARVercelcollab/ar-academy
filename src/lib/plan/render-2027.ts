import { CSS_PLAN } from "./plantilla-css";
import { CSS_EXTRA, JS_PLAN, esc } from "./render";
import type { Plan2027 } from "./plan-2027";
import { ETIQUETA_EJEMPLO, WA_NUM, FOTO_CAPTURA, FOTOGRAMA_CLASE, TITULO_CORTO, clasesCaptura2027 } from "./plan-2027";

/**
 * El plan 2027 con el MISMO diseño que la página del plan de producción (render.ts): su CSS, su
 * cabecera, sus tarjetas de clase, su ruta y su guion. Lo que cambia es el contenido (Carlos, 29-11):
 * El ORDEN es el del plan de antes (Carlos, 30-11):
 *   01 · Dónde estás y tu objetivo: el mini mapa, su objetivo 2027 y cuánto se paga según el trabajo;
 *   02 · Tus primeras clases: la mentalidad, una clase por lo que pidió y una alumna como ella;
 *   03 · Tu hoja de ruta entera: el vídeo de la hoja de ruta de Ari y los 10 pasos con sus clases;
 *   04 · De regalo: la revisión de su perfil, en vino;
 *   05 · Tu siguiente paso: el cierre del plan de antes, con el mensaje por WhatsApp.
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

function mmss(s: number): string {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// La portada de YouTube del vídeo, como en el plan de producción (render.ts): maxresdefault y, si el
// vídeo no la tiene, sddefault.
function portada(yt: string): string {
  return `<img src="https://i.ytimg.com/vi/${esc(yt)}/maxresdefault.jpg" alt="" loading="lazy" onload="if(this.naturalWidth<200)this.onerror()" onerror="this.onerror=this.onload=null;this.src=this.src.replace('maxresdefault','sddefault')">`;
}

// La imagen de una clase. En el plan, la portada de YouTube. En las capturas de la cabecera de /plan
// (`captura`), nada de YouTube: la foto de FOTO_CAPTURA si la hay; si no, el fotograma propio del vídeo.
function miniatura(yt: string, captura: boolean): string {
  if (!captura) return portada(yt);
  const foto = FOTO_CAPTURA[yt] || (FOTOGRAMA_CLASE.has(yt) ? `/plan/2027/clases/${yt}.webp` : "");
  return foto ? `<img src="${esc(foto)}" alt="" loading="lazy" width="640" height="360">` : portada(yt);
}

function mayuscula(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

// Lo que la plantilla de producción no trae: el objetivo, la marca del paso 5, la revisión de
// regalo, los huecos de la preview y la franja de la demostración.
const CSS_2027 = `<style>
.obj{margin:30px 0 8px;border:1px solid var(--line);padding:22px 22px 20px}
.obj small{display:block;font-size:10.5px;letter-spacing:.16em;color:var(--vino);font-weight:500;margin-bottom:10px;text-transform:uppercase}
.obj .cifra{display:block;font-size:clamp(30px,8vw,44px);line-height:1.02;letter-spacing:-.03em;font-weight:300;text-transform:uppercase}
.obj .cifra+span{display:block;font-size:14.5px;color:var(--tx-2);margin-top:6px}
.niv{margin:22px 0 0}
.niv>small{display:block;font-size:10.5px;letter-spacing:.16em;color:var(--tx-3);font-weight:500;margin-bottom:8px;text-transform:uppercase}
.niv .cap{align-items:flex-start}
.niv .capn b{display:block;color:var(--tx);font-weight:500;margin-bottom:2px}
.niv .fuente{font-size:12px;color:var(--tx-3) !important;margin:10px 0 0}
.capn .ej{display:block;margin:7px 0 2px;padding-left:10px;border-left:2px solid var(--oro);color:var(--tx);font-size:13.5px;line-height:1.4}
.niv .dep{margin:16px 0 0;font-size:15.5px;line-height:1.45;color:var(--tx)}
.mptag{display:inline-flex;align-items:center;margin:0 0 10px;font-size:9.5px;letter-spacing:.14em;color:var(--tx);background:var(--oro);padding:5px 9px;font-weight:500;text-transform:uppercase}
.st.aqui .stn{background:var(--vino);color:#fff;border-color:var(--vino)}
.premio{background:var(--vino);color:#fff;padding:64px 0}
.premio .lab{color:var(--oro)}
.premio h2{color:#fff}
.premio h2 .it{color:var(--oro)}
.premio p{color:rgba(255,255,255,.86)}
.premio p b{color:#fff}
.premio .regalo{display:inline-flex;align-items:center;gap:8px;margin:0 0 18px;font-size:10.5px;letter-spacing:.16em;color:var(--tx);background:var(--oro);padding:6px 10px;font-weight:500;text-transform:uppercase}
.premio ul{list-style:none;margin:18px 0 0;padding:0;display:flex;flex-direction:column;gap:8px}
.premio li{display:flex;gap:10px;font-size:15.5px;color:rgba(255,255,255,.9)}
.premio li::before{content:"";flex:none;width:6px;height:6px;margin-top:9px;background:var(--oro)}
.premio .cta-wrap{margin-top:26px}
.hq{display:block;border:1.5px dashed #c79a2b;background:#fff8e6;color:#6b4e00;padding:10px 12px;font-size:12.5px;line-height:1.4;margin:12px 0 0;text-transform:none;letter-spacing:0}
.clf .hq{position:absolute;left:10px;right:10px;bottom:10px;z-index:3;margin:0}
.clf img{opacity:1}
.clf .dur{display:none}
.clb2{display:flex;gap:14px;align-items:flex-start;padding:14px 16px 15px}
.clb2 .clwhy{padding:0;flex:1}
.cl.hueco .clf{cursor:default}
.cl.hueco .clf .play{display:none}
.demo{position:fixed;left:0;right:0;bottom:0;z-index:90;background:#161616;color:#fff;font-size:12px;text-align:center;padding:8px 12px;letter-spacing:.02em;line-height:1.5}
.demo a{color:#fff;margin:0 6px}
.demo a.on{color:var(--oro)}
</style>`;

// En el plan que recibe cada chica: la portada de YouTube y el play grande en el centro, como en
// YouTube (Carlos, 29-11: «el play… en la parte normal, donde va»).
const CSS_PORTADA = `<style>
.cls .clf,.rv .clf{place-items:center;padding-bottom:0}
.cls .clf .play,.rv .clf .play{width:66px;height:66px;background:rgba(255,255,255,.95);box-shadow:0 8px 26px rgba(0,0,0,.28)}
.cls .clf .play::before,.rv .clf .play::before{border-left-width:18px;border-top-width:11px;border-bottom-width:11px;margin-left:6px}
@media (max-width:430px){
.rv .clf{padding-bottom:0}
.cls .clf .play,.rv .clf .play{width:58px;height:58px}
.cls .clf .play::before,.rv .clf .play::before{border-left-width:16px;border-top-width:9.5px;border-bottom-width:9.5px;margin-left:5px}
}
</style>`;

// Solo en las capturas de la cabecera de /plan, donde nada debe parecer YouTube: el fotograma limpio
// con nuestra etiqueta (clase, duración y título) y un play discreto en la esquina.
const CSS_FOTOGRAMA = `<style>
.clet{position:absolute;left:12px;bottom:12px;z-index:2;max-width:calc(100% - 78px);background:#fff;color:var(--tx);padding:8px 11px 9px;font-size:13.5px;line-height:1.25;font-weight:400;letter-spacing:-.005em;text-transform:none;box-shadow:0 6px 18px rgba(22,22,22,.18)}
.clet small{display:block;font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--vino);font-weight:500;margin-bottom:3px}
.clf .play{position:absolute;right:12px;bottom:12px;width:42px;height:42px;background:rgba(255,255,255,.92);z-index:2}
.clf .play::before{border-left-width:11px;border-top-width:6.5px;border-bottom-width:6.5px;margin-left:3px}
.clf::after{content:"";position:absolute;left:0;right:0;bottom:0;height:45%;background:linear-gradient(to top,rgba(0,0,0,.28),transparent);z-index:1;pointer-events:none}
.rv .clf .play{width:42px;height:42px}
</style>`;

// El guion de producción con cuatro cambios: la franja dice «Tu plan personalizado 2027»; el paso «hot» del mini
// mapa es el 8 (pasarela y fotopose, en la numeración de 2027); la clase de Carlos, mientras se monta,
// no abre reproductor; y el vídeo de los niveles avisa como «clase», no como «hoja de ruta».
function jsPlan2027(): string {
  const cambios: [string, string][] = [
    ["'Plan personalizado · preparado para '", "'Tu plan personalizado 2027 · preparado para '"],
    ["if(m===7)b.className='hot';if(m===ini&&m!==7)b.className='st1';", "if(m===8)b.className='hot';if(m===ini&&m!==8)b.className='st1';"],
    ["function abre(){ embed(", "function abre(){ if(!c.dataset.yt)return; embed("],
    ["embed(rv,rv.dataset.yt,s,'ruta')", "embed(rv,rv.dataset.yt,s,'clase')"],
    // El vídeo de la hoja de ruta de Ari, antes de los 10 pasos.
    [
      "var wam=document.getElementById('wamsg')",
      "var rh=document.querySelector('#rvh .clf');if(rh){rh.setAttribute('role','button');rh.setAttribute('tabindex','0');rh.setAttribute('aria-label','Ver el vídeo de la hoja de ruta');var abreRH=function(){ if(!rh.querySelector('iframe')) embed(rh,rh.dataset.yt,0,'ruta'); };rh.addEventListener('click',abreRH);rh.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){e.preventDefault();abreRH();} });}\nvar wam=document.getElementById('wamsg')",
    ],
  ];
  let js = JS_PLAN;
  for (const [a, b] of cambios) {
    if (!js.includes(a)) throw new Error(`render-2027: el guion de producción cambió (${a.slice(0, 40)}…)`);
    js = js.replace(a, b);
  }
  return js;
}

// El cierre del plan de antes (render.ts, cierre de la formación), tal cual: la frase y el mensaje.
const WA_FRASE = "¡QUIERO ACCEDER!";
const WA_RESTO =
  "Arianny, ya vi mi plan y la hoja de ruta, y estoy comprometida y lista para trabajar de la mano contigo y con tu equipo. ¿Hay una plaza disponible para mí este mes?";

// Vistas para las capturas de la cabecera de /plan (solo con /plan/demo?captura=1&vista=…): cada una
// deja en una pantalla de móvil una parte del plan de verdad, compactada.
const CSS_VISTA: Record<"hoja" | "pasos" | "niveles", string> = {
  hoja: `<style>
header,#clases,#revision,#acceso,footer,.rp{display:none!important}
#donde{padding:22px 0 0}
#donde h2,#donde .wrap>p,#donde .mini,#donde .minicap,#donde .niv{display:none!important}
#donde .obj{margin:4px 0 16px;padding:14px 18px}
#donde .obj .cifra{font-size:30px}
#ruta{padding:0 0 10px;border-top:0!important}
#ruta::before,#ruta::after{display:none!important}
#ruta .lab,#ruta h2,#ruta .wrap>p,#rvh{display:none!important}
.route{margin-top:4px;padding-left:44px}
.rline{left:16px}
.st{padding:0 0 13px!important;opacity:1!important;transform:none!important}
.st::before{display:none!important}
.st .stwhy,.st .strow,.st .stplayer{display:none!important}
.stn{left:-44px;width:32px;height:32px;font-size:10px}
.st h3{font-size:16px;margin:0;line-height:32px}
.st .starttag{margin:0 8px 0 0;font-size:8.5px;padding:3px 7px;float:right;position:relative;top:7px}
.st.final .starttag,.st .youtag{display:none!important}
.st.you .stn{background:#fff;color:var(--tx-2);border-color:var(--line-2)}
.st.mp{display:flex;flex-direction:column;align-items:flex-start}
.st.mp h3{order:1;font-weight:500}
.st.mp .mptag{order:2;margin:-3px 0 0;font-size:8.5px;padding:3px 7px}
.st.mp .stn{background:var(--oro);border-color:var(--oro);color:var(--tx)}
</style>`,
  pasos: `<style>
header,#donde,#ruta,#revision,#acceso,footer,.rp{display:none!important}
#clases{padding:26px 0 10px}
#clases h2,#clases .wrap>p{display:none!important}
#clases .prog{margin:0 0 16px}
.cls{gap:16px}
.cl{opacity:1!important;transform:none!important}
.cl .clb2{display:none}
</style>`,
  niveles: `<style>
header,#clases,#ruta,#revision,#acceso,footer,.rp{display:none!important}
#donde{padding:22px 0 10px}
#donde h2,#donde .wrap>p,#donde .mini,#donde .minicap,#donde .obj{display:none!important}
#donde .niv{margin-top:0}
</style>`,
};

export function renderPlan2027(
  p: Plan2027,
  opts: { ejemplo?: number; limpio?: boolean; vista?: "hoja" | "pasos" | "niveles" } = {},
): string {
  const chips = p.chips
    .map((c, k) => `<span class="chip" style="animation-delay:${(0.15 + k * 0.1).toFixed(2)}s">${esc(c)}</span>`)
    .join("\n      ");

  const niveles = p.niveles
    .map(
      (n) =>
        `<li><button class="cap" data-start="${seg(n.s)}"><span class="capt">${mmss(seg(n.s))}</span><span class="capn"><b>${esc(n.nombre)}</b>${esc(n.cifras)}${n.ejemplo ? `<span class="ej">${esc(n.ejemplo)}</span>` : ""}${n.suyo ? "<em>Por aquí va tu objetivo</em>" : ""}</span></button></li>`,
    )
    .join("\n        ");

  const ruta = p.ruta
    .map((st) => {
      const cls = ["st", st.aqui ? "aqui" : "", st.destacado ? "mp" : "", st.entraTodoElMundo ? "you" : "", st.final ? "final" : ""].filter(Boolean).join(" ");
      const tags =
        (st.aqui ? `<span class="starttag">Estás aquí</span> ` : "") +
        (st.destacado ? `<span class="mptag">Donde las marcas empiezan a pagarte más</span> ` : "") +
        (st.entraTodoElMundo ? `<span class="youtag">Por aquí entra casi todo el mundo</span>` : "") +
        (st.final ? `<span class="starttag">La salida</span>` : "");
      const chip = st.clase
        ? `<button class="cchip" data-yt="${esc(st.clase.yt)}" data-start="${seg(st.clase.start)}" data-t="${esc(st.clase.texto)}">${esc(st.clase.texto)}</button>`
        : "";
      return `<div class="${cls}" data-big="${esc(st.n)}"><span class="stn">${esc(st.n)}</span>
        ${tags}
        <h3>${esc(st.nombre)}</h3>
        <p class="stwhy">${rico(st.porQue)}</p>
        <div class="strow">${st.mentora ? `<span class="mchip">${rico(st.mentora)}</span>` : ""}${chip}</div>${chip ? '\n        <div class="stplayer"><div class="clf"></div></div>' : ""}
      </div>`;
    })
    .join("\n      ");

  // En la captura de la izquierda de la cabecera de /plan, sus tres tarjetas (mentalidad, Carlos, posado).
  const clases = (opts.vista === "pasos" ? clasesCaptura2027() : p.clases)
    .map((c, k) => {
      const hueco = !!c.hueco;
      const img = c.imagen
        ? `<img src="${esc(c.imagen)}" alt="" loading="lazy" style="object-position:70% 40%">`
        : miniatura(c.yt, !!opts.limpio);
      const marca = hueco && p.huecos ? `<span class="hq"><b>Hueco:</b> vídeo en montaje, con los puntos clave de las clases de marca personal.</span>` : "";
      const titulo = TITULO_CORTO[c.yt] || c.titulo;
      const dur = c.etiqueta.replace(/^Clase · /, "");
      return `<article class="cl${hueco ? " hueco" : ""}" data-cl="${k}" data-yt="${hueco ? "" : esc(c.yt)}" data-start="${seg(c.start)}">
        <div class="clf">${img}${opts.limpio ? `<span class="clet"><small>Clase ${k + 1} · ${esc(dur)}</small>${esc(titulo)}</span>` : ""}<div class="play" aria-hidden="true"></div>${marca}</div>
        <div class="clb2"><p class="clwhy"><b>${esc(c.porQueTitulo)}</b> ${esc(c.porQue)}</p><button class="vw" aria-label="Marcar como vista">✓</button></div>
      </article>`;
    })
    .join("\n      ");

  const ini = p.ruta.find((s) => s.aqui);
  // `limpio`: sin la franja de la demostración, para sacar las capturas de la landing.
  const demo = opts.limpio
    ? ""
    : p.demo
    ? `<div class="demo">Vista previa del plan 2027 · demostración: no se guarda nada ni se avisa a nadie.${
        opts.ejemplo
          ? `<br>${ETIQUETA_EJEMPLO.map((t, k) => `<a href="/plan/demo?ejemplo=${k + 1}"${opts.ejemplo === k + 1 ? ' class="on"' : ""}>${esc(t)}</a>`).join(" · ")}`
          : ""
      }</div>`
    : p.previa
      ? '<div class="previa">Vista previa de la setter · no cuenta como abierto</div>'
      : "";

  const datosJS = JSON.stringify({ t: p.token, nombre: p.nombre, previa: p.previa || p.demo, cierre: "", nclases: p.clases.length }).replace(
    /</g,
    "\\u003c",
  );

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${p.nombre ? `El plan personalizado 2027 de ${esc(p.nombre)}` : "Tu plan personalizado 2027"} · AR Academy</title>
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#831A36">
<meta property="og:title" content="Tu plan personalizado 2027 · AR Academy">
<meta property="og:description" content="Preparado con lo que me contaste. Léelo con calma.">
<meta property="og:image" content="https://www.ariannyrivasacademy.com/plan/og-plan-10-junto.jpg">
<link rel="icon" href="/plan/icono-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/plan/icono-180.png">
<link rel="stylesheet" href="https://use.typekit.net/cbv1cvv.css">
${CSS_PLAN}
${CSS_EXTRA}
${CSS_2027}
${opts.limpio ? CSS_FOTOGRAMA : CSS_PORTADA}
${opts.vista ? CSS_VISTA[opts.vista] : ""}
</head>
<body>
<div class="rp"><i id="rp"></i></div>
<div class="tickbar"><div class="tickrow" id="tick"></div></div>
<header>
  <div class="halo"></div>
  <div class="wrap">
    <span class="lab">Tu plan personalizado 2027 · preparado para ti · léelo con calma</span>
    <h1 id="h1">${p.nombre ? esc(p.nombre) + ", " + esc(p.h1[0]) : esc(mayuscula(p.h1[0]))} <span class="it">${esc(p.h1[1])}</span></h1>
    <div class="chips">
      ${chips}
    </div>${
      p.cita
        ? `
    <div class="said">
      <small>Esto me lo contaste tú</small>
      <p>«${esc(p.cita)}»</p>
      <p class="saidr">${rico(p.citaRespuesta)}</p>
    </div>`
        : ""
    }${
      p.huecos && !p.videoAri
        ? `
    <span class="hq"><b>Hueco:</b> aquí va el vídeo de Ari explicando el plan (30-60 s). Todavía no está grabado.</span>`
        : ""
    }
  </div>
</header>
<section class="top-line" id="donde">
  <div class="wrap">
    <span class="lab">01 · Dónde estás y tu objetivo</span>
    <h2>Dónde estás hoy <span class="it">y a dónde vas en 2027.</span></h2>
    <p>Estos son los 10 pasos con los que trabajamos con las alumnas de mi mentoría. Te marco dónde estás tú.</p>
    <div class="mini" id="mini" aria-label="Los 10 pasos del camino"></div>
    <div class="minicap"><span><b>Paso ${p.pasoInicio}</b> · estás aquí${ini ? ` (${esc(ini.nombre.toLowerCase())})` : ""}</span><span><b>Paso 8</b> · por aquí entra casi todo el mundo</span></div>
    ${
      p.objetivo.cifra
        ? `<div class="obj"><small>Tu objetivo 2027</small><span class="cifra">${esc(p.objetivo.cifra)}</span><span>${esc(p.objetivo.linea)}</span></div>`
        : ""
    }
    ${p.objetivo.parrafos.map((x) => `<p>${rico(x)}</p>`).join("\n    ")}
    <div class="niv">
      <small>Cuánto se paga de verdad, según el trabajo</small>
      <div class="rv" id="rv">
        <div class="clf" data-yt="${esc(p.videoNiveles.yt)}">${miniatura(p.videoNiveles.yt, !!opts.limpio)}${opts.limpio ? `<span class="clet"><small>Clase · 9 min</small>${esc(TITULO_CORTO[p.videoNiveles.yt] || p.videoNiveles.titulo)}</span>` : ""}<div class="play" aria-hidden="true"></div></div>
        <div class="rvt"><small>Te lo cuento en esta clase · toca uno y empieza ahí</small></div>
      </div>
      <div class="caps"><ol>
        ${niveles}
      </ol></div>
      <p class="dep">Depende del trabajo que elijas: lo que más paga son las campañas, y casi nadie sabe que los derechos de imagen se cobran aparte.</p>
      <p class="fuente">Las cifras para empezar y con experiencia son las que cuento en el vídeo. Las de campañas, de castings reales que nos llegan a la agencia y de lo que cuento en el vídeo. Cambian según la marca, el uso de la imagen y el país.</p>
    </div>
  </div>
</section>
<section class="top-line" id="clases">
  <div class="wrap">
    <span class="lab">02 · Tus primeras clases</span>
    <h2>Empieza por aquí. <span class="it">Hoy.</span></h2>
    <p>Estas clases las elegimos para ti, según tus respuestas: para que tengas claridad para crear tu marca personal y sepas qué tienes que hacer. Míralas antes de nuestra llamada: así, cuando hablemos, ya sabes de qué va cada cosa.</p>
    <div class="prog"><span>Has visto <b id="pc">0 de ${p.clases.length}</b></span><span class="mbar"><i id="pb"></i></span></div>
    <div class="cls">
      ${clases}
    </div>
  </div>
</section>
<section class="top-line" id="ruta">
  <div class="wrap">
    <span class="lab">03 · Tu hoja de ruta entera</span>
    <h2>Los mismos pasos con los que trabajamos <span class="it">con las alumnas de mi mentoría.</span></h2>
    <p>Esta es la hoja de ruta que sigo con mis alumnas en la academia, y hemos comprobado que funciona. Aquí abajo te dejo las clases que hemos elegido para tu caso, según lo que me contaste.</p>
    <div class="rv" id="rvh">
      <div class="clf" data-yt="${esc(p.videoRuta.yt)}">${miniatura(p.videoRuta.yt, !!opts.limpio)}<div class="play" aria-hidden="true"></div></div>
      <div class="rvt"><small>La hoja de ruta · contada por mí</small><h3>${esc(p.videoRuta.titulo)}</h3></div>
    </div>
    <div class="route" id="route">
      <div class="rline"><i id="rl"></i></div>
      ${ruta}
    </div>
  </div>
</section>
<section class="premio" id="revision">
  <div class="wrap">
    <span class="lab">04 · De regalo</span>
    <h2>La revisión <span class="it">de tu perfil.</span></h2>
    <p>Revisamos tu perfil y tus fotos: cuáles le sirven a una marca y cuáles no, y para qué trabajos encajas según lo que me contaste.</p>
    <p>Tu perfil es tu carta de presentación como modelo y creadora. Antes de contratarte, una marca mira tu perfil y tu marca personal, porque no solo quiere belleza: quiere conexión, valores y marca.</p>
    <div class="cta-wrap">
      <a class="pillbtn big full btnwa" id="revbtn" href="${esc(p.waRevision)}" target="_blank" rel="noopener">Si todavía no has pedido tu revisión, agéndala aquí</a>
    </div>
  </div>
</section>
<section class="top-line" id="acceso">
  <div class="wrap">
    <span class="lab">05 · Tu siguiente paso</span>
    <h2>Si estás lista, <span class="it">da el paso.</span></h2>
    <p>Si has visto todo esto y te hace sentido, ya sabes cómo trabajamos. Con esta hoja de ruta preparamos a cada alumna en todas sus facetas para que sea una profesional excelente, no solo como modelo o creadora, sino en todas las áreas de su vida. Y le abrimos un abanico de oportunidades en marcas, castings, pasarelas y contenido.</p>
    <p>Si tienes claro que quieres trabajar con nosotros: cada mes abrimos <b>un número limitado de plazas</b> en <b>The Perfect Model</b>, nuestro programa más avanzado, para trabajar conmigo y con mi equipo, acompañada de principio a fin. No trabajamos con todo el mundo, solo con chicas comprometidas y decididas.</p>
    <p><b>Sin marca personal no hay carrera:</b> es lo que hace que las marcas te elijan y te paguen más.</p>
    <div class="wa">
      <small>Si estás lista para empezar, envíame este mensaje por WhatsApp</small>
      <p><span id="wamsg" data-w="${esc(WA_FRASE)}"></span><span class="caret"></span></p>
      <p class="wa2">${esc(WA_RESTO)}</p>
    </div>
    <div class="cta-wrap">
      <a class="pillbtn big full btnwa" id="wabtn" href="https://wa.me/${WA_NUM}?text=${encodeURIComponent(WA_FRASE + " " + WA_RESTO)}" target="_blank" rel="noopener">Enviar mi mensaje por WhatsApp</a>
    </div>
  </div>
</section>
<footer>
  AR Academy · la academia sin estereotipos<br>
  Página privada · solo tuya · no aparece en buscadores<br>
  <a href="/plan#legal">Privacidad</a> · <a href="/plan#legal">Aviso legal</a> · <a href="/plan#legal">Cookies</a>
</footer>
${demo}
<script>window.__PLAN=${datosJS};</script>
<script>${jsPlan2027()}</script>
</body>
</html>`;
}
