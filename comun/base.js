// Funciones compartidas por la portada y todos los capítulos.
// Cada página llama a iniciarPagina({...}) al final de su propio script.

const $ = id => document.getElementById(id);

function crear(etiqueta, contenido, clase) {
  const el = document.createElement(etiqueta);
  el.textContent = contenido;
  if (clase) el.className = clase;
  return el;
}

// ---------- Guardado en el navegador ----------
function leer(clave) {
  try { return localStorage.getItem(clave); } catch { return null; }
}
function guardar(clave, valor) {
  try { localStorage.setItem(clave, valor); } catch {}
}
function leerProgreso() {
  try { return JSON.parse(leer("progreso")) || {}; } catch { return {}; }
}

// ---------- Idioma: "es" o "en" ----------
let idioma = leer("idioma") === "en" ? "en" : "es";
const t = (es, en) => (idioma === "en" ? en : es);

let pagina = {};     // configuración de la página actual
let capitulo;        // datos del capítulo actual (no existe en la portada)
const fijos = [];    // textos del HTML: original en español y su versión en inglés

function traducirFijo() {
  document.documentElement.lang = idioma;
  document.title = t(...pagina.titulo);
  fijos.forEach(f => (f.el.innerHTML = f[idioma]));
  const portada = document.querySelector(".portada");
  if (portada) portada.alt = t("Portada del libro AI Engineering, de Chip Huyen", "Cover of the book AI Engineering, by Chip Huyen");
  $("lulo").setAttribute("aria-label", t("Pedir un dato curioso a Lulo", "Ask Lulo for a fun fact"));
  $("idioma").textContent = t("🌎 English", "🌎 Español");
}

// ---------- Búho ----------
let relojGlobo;
let ultimoMensaje; // función, para poder repetirlo en otro idioma

function hablar(mensaje) {
  clearTimeout(relojGlobo);
  ultimoMensaje = mensaje;
  $("globo").textContent = mensaje();
  $("globo").classList.remove("oculto");
  relojGlobo = setTimeout(() => $("globo").classList.add("oculto"), 5000);
}

// ---------- Estrellas y confeti ----------
let ganadas = new Set();

function pintarMarcador() {
  if (!capitulo) return;
  $("estrellas").textContent = ganadas.size;
  $("total").textContent = capitulo.estrellas;
  $("progreso").style.width = `${(ganadas.size / capitulo.estrellas) * 100}%`;
}

function ganarEstrella(parada) {
  if (ganadas.has(parada)) return;
  ganadas.add(parada);
  guardar("progreso", JSON.stringify({ ...leerProgreso(), [capitulo.id]: [...ganadas] }));
  pintarMarcador();
  lanzarConfeti();
  const cuantas = ganadas.size;
  const total = capitulo.estrellas;
  hablar(() => cuantas === total
    ? t(`¡INCREÍBLE! Tienes las ${total} estrellas. ¡Eres explorador experto de la IA! 🏆`, `AMAZING! You have all ${total} stars. You are an expert AI explorer! 🏆`)
    : t(`¡Bravo! Ganaste una estrella ⭐ (${cuantas} de ${total})`, `Hooray! You won a star ⭐ (${cuantas} of ${total})`));
}

function lanzarConfeti() {
  const figuras = ["🎉", "⭐", "🎈", "✨", "💜"];
  for (let i = 0; i < 30; i++) {
    const pieza = crear("span", figuras[i % figuras.length], "confeti");
    pieza.style.left = `${Math.random() * 100}vw`;
    pieza.style.animationDelay = `${Math.random()}s`;
    pieza.setAttribute("aria-hidden", "true");
    document.body.append(pieza);
    setTimeout(() => pieza.remove(), 4000);
  }
}

// ---------- Cartas que giran (estrella "cartas" al verlas todas) ----------
function iniciarCartas() {
  const cartas = [...document.querySelectorAll(".carta")];
  const vistas = new Set();
  cartas.forEach(carta => carta.addEventListener("click", () => {
    carta.setAttribute("aria-pressed", carta.classList.toggle("girada"));
    vistas.add(carta);
    if (vistas.size === cartas.length) ganarEstrella("cartas");
  }));
}

// ---------- Reto final (estrella "quiz" con 3 de cada 4 aciertos) ----------
let respuestas = []; // opción elegida en cada pregunta

function resultadoQuiz() {
  const total = pagina.preguntas.length;
  const contestadas = respuestas.filter(r => r !== undefined).length;
  const aciertos = pagina.preguntas.filter((p, i) => respuestas[i] === p.c).length;
  return { total, aciertos, terminado: contestadas === total, aprobado: aciertos >= Math.ceil(total * 0.75) };
}

function pintarQuiz() {
  $("preguntas").replaceChildren(...pagina.preguntas.map((pregunta, i) => {
    const [enunciado, textos] = pregunta[idioma];
    const caja = crear("div", "", "pregunta");
    const opciones = crear("div", "", "opciones");
    const elegida = respuestas[i];

    textos.forEach((texto, j) => {
      const boton = crear("button", texto);
      if (elegida !== undefined) {
        boton.disabled = true;
        if (j === pregunta.c) { boton.classList.add("correcta"); boton.textContent += " ✅"; }
        else if (j === elegida) { boton.classList.add("incorrecta"); boton.textContent += " ❌"; }
      }
      boton.addEventListener("click", () => responder(i, j));
      opciones.append(boton);
    });
    caja.append(crear("p", `${i + 1}. ${enunciado}`), opciones);
    return caja;
  }));

  const { total, aciertos, terminado, aprobado } = resultadoQuiz();
  $("puntuacion").textContent = !terminado ? "" : aprobado
    ? t(`🏆 ¡${aciertos} de ${total}! ¡Genial!`, `🏆 ${aciertos} of ${total}! Great!`)
    : t(`💪 ${aciertos} de ${total}. ¡Inténtalo otra vez!`, `💪 ${aciertos} of ${total}. Try again!`);
}

function responder(i, j) {
  respuestas[i] = j;
  pintarQuiz();
  const { terminado, aprobado } = resultadoQuiz();
  if (terminado && aprobado) ganarEstrella("quiz");
}

// ---------- Libro que pasa las hojas ----------
let hojas = [];
let pasadas = 0;

function pintarLibro() {
  const libro = $("libro");
  hojas.forEach((hoja, i) => {
    const pasada = i < pasadas;
    hoja.classList.toggle("pasada", pasada);
    hoja.style.zIndex = pasada ? i + 1 : hojas.length - i;
    // Solo las páginas a la vista se pueden usar y leer
    hoja.querySelector(".frente").inert = i !== pasadas;
    hoja.querySelector(".reverso").inert = i !== pasadas - 1;
  });
  libro.querySelector(".hoja-fija").inert = pasadas !== hojas.length;
  libro.classList.toggle("abierto", pasadas > 0);
  const cerrado = pasadas === 0;
  const final = pasadas === hojas.length;
  $("atras").disabled = cerrado;
  $("atras").setAttribute("aria-label", t("Página anterior", "Previous page"));
  $("adelante").textContent = cerrado ? t("📖 Abrir", "📖 Open") : final ? t("📕 Cerrar", "📕 Close") : "▶";
  $("adelante").setAttribute("aria-label", cerrado ? t("Abrir el libro", "Open the book") : final ? t("Cerrar el libro", "Close the book") : t("Página siguiente", "Next page"));
  $("pagina-actual").textContent = cerrado
    ? t("¡Ábreme!", "Open me!")
    : t(`Páginas ${pasadas * 2 - 1} y ${pasadas * 2}`, `Pages ${pasadas * 2 - 1} and ${pasadas * 2}`);
}

function pasar(paso) {
  const destino = Math.min(Math.max(pasadas + paso, 0), hojas.length);
  if (destino === pasadas) return;
  const enMovimiento = hojas[Math.min(destino, pasadas)];
  pasadas = destino;
  pintarLibro();
  enMovimiento.style.zIndex = hojas.length + 1; // la hoja que gira va por encima
  setTimeout(pintarLibro, 900);
}

function iniciarLibro() {
  const libro = $("libro");
  hojas = [...libro.querySelectorAll(".hoja")];
  $("adelante").addEventListener("click", () => pasar(pasadas === hojas.length ? -hojas.length : 1));
  $("atras").addEventListener("click", () => pasar(-1));
  // Tocar la página derecha avanza; tocar la izquierda retrocede
  libro.addEventListener("click", e => {
    if (e.target.closest("a")) return;
    pasar(e.target.closest(".reverso") ? -1 : 1);
  });
  document.addEventListener("keydown", e => {
    if (e.target.matches("input") || window.scrollY > libro.offsetHeight) return;
    if (e.key === "ArrowRight") pasar(1);
    if (e.key === "ArrowLeft") pasar(-1);
  });
}

// ---------- Enlace al siguiente capítulo ----------
function pintarSiguiente() {
  const enlace = $("siguiente");
  if (!enlace) return;
  const proximo = CAPITULOS[CAPITULOS.indexOf(capitulo) + 1];
  enlace.hidden = !proximo?.listo;
  if (enlace.hidden) return;
  enlace.href = `../${proximo.carpeta}/index.html`;
  enlace.textContent = `${t("Siguiente capítulo", "Next chapter")}: ${proximo[idioma]} ➡️`;
}

/**
 * config: {
 *   id        número del capítulo ("01"); se omite en la portada
 *   titulo    [es, en] para la pestaña
 *   saludo    [es, en] lo primero que dice Lulo
 *   datos     [[es, en], ...] datos curiosos
 *   ingles    { selector: [textos en inglés, en orden de aparición] }
 *   preguntas reto final: [{ es: [enunciado, opciones], en: [...], c: correcta }]
 *   pintar    funciones que se repiten al cambiar de idioma
 * }
 */
function iniciarPagina(config) {
  pagina = config;
  capitulo = CAPITULOS.find(c => c.id === config.id);
  if (capitulo) ganadas = new Set(leerProgreso()[capitulo.id]);

  // Guardamos el español original antes de cambiar nada
  for (const [selector, textos] of Object.entries(config.ingles)) {
    document.querySelectorAll(selector).forEach((el, i) => fijos.push({ el, es: el.innerHTML, en: textos[i] }));
  }

  const pintar = [pintarMarcador, ...(config.pintar || [])];
  iniciarCartas();
  if ($("libro")) { iniciarLibro(); pintar.push(pintarLibro); }
  if ($("preguntas")) {
    $("reiniciar").addEventListener("click", () => { respuestas = []; pintarQuiz(); });
    pintar.push(pintarQuiz);
  }
  pintar.push(pintarSiguiente);
  const pintarTodo = () => pintar.forEach(f => f());

  let dato = 0;
  $("lulo").addEventListener("click", () => {
    const actual = config.datos[dato++ % config.datos.length];
    hablar(() => t(...actual));
  });

  $("idioma").addEventListener("click", () => {
    idioma = t("en", "es");
    guardar("idioma", idioma);
    traducirFijo();
    pintarTodo();
    if (ultimoMensaje) $("globo").textContent = ultimoMensaje();
  });

  traducirFijo();
  pintarTodo();
  hablar(() => t(...config.saludo));
}
