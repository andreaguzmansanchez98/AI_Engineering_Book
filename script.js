const $ = id => document.getElementById(id);

function crear(etiqueta, contenido, clase) {
  const el = document.createElement(etiqueta);
  el.textContent = contenido;
  if (clase) el.className = clase;
  return el;
}

// ---------- Búho, estrellas y confeti ----------
const globo = $("globo");
let relojGlobo;
let ultimoMensaje; // función, para poder repetirlo en otro idioma

function hablar(mensaje) {
  clearTimeout(relojGlobo);
  ultimoMensaje = mensaje;
  globo.textContent = mensaje();
  globo.classList.remove("oculto");
  relojGlobo = setTimeout(() => globo.classList.add("oculto"), 5000);
}

const datos = [
  ["Para la IA, 100 piezas (tokens) en inglés son unas 75 palabras 🧩", "For AI, 100 pieces (tokens) in English are about 75 words 🧩"],
  ["Las primeras ideas de modelos de lenguaje tienen más de 70 años 👵", "The first ideas about language models are over 70 years old 👵"],
  ["Una IA puede equivocarse. ¡Comprueba lo que te diga! 🔍", "AI can make mistakes. Check what it tells you! 🔍"],
  ["Los modelos que entienden texto e imágenes se llaman multimodales 🖼️", "Models that understand text and pictures are called multimodal 🖼️"]
];
let dato = 0;
$("lulo").addEventListener("click", () => {
  const actual = datos[dato++ % datos.length];
  hablar(() => t(...actual));
});

const ganadas = new Set();
const TOTAL = 7;

function ganarEstrella(parada) {
  if (ganadas.has(parada)) return;
  ganadas.add(parada);
  const cuantas = ganadas.size;
  $("estrellas").textContent = cuantas;
  $("progreso").style.width = `${(cuantas / TOTAL) * 100}%`;
  lanzarConfeti();
  hablar(() => cuantas === TOTAL
    ? t("¡INCREÍBLE! Tienes las 7 estrellas. ¡Eres explorador experto de la IA! 🏆", "AMAZING! You have all 7 stars. You are an expert AI explorer! 🏆")
    : t(`¡Bravo! Ganaste una estrella ⭐ (${cuantas} de ${TOTAL})`, `Hooray! You won a star ⭐ (${cuantas} of ${TOTAL})`));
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

// ---------- 1. Tokens ----------
function pintarTokens() {
  const tokens = $("texto").value.match(/'\p{L}+|\p{L}+|\p{N}+|[^\s\p{L}\p{N}]/gu) || [];
  const fichas = tokens.map((token, i) => {
    const ficha = crear("span", token, "ficha");
    ficha.style.animationDelay = `${i * 0.08}s`;
    return ficha;
  });
  $("tokens").replaceChildren(...fichas, crear("strong", t(`= ${tokens.length} piezas`, `= ${tokens.length} pieces`)));
}

$("texto").addEventListener("input", pintarTokens);
$("cortar").addEventListener("click", () => {
  pintarTokens();
  if ($("texto").value.trim()) ganarEstrella("tokens");
});

// ---------- 2. Adivina ----------
const rondas = {
  es: [
    { frase: "El cielo es de color ___", opciones: ["zapato", "azul", "correr"], correcta: 1 },
    { frase: "El perro mueve la ___", opciones: ["cola", "nube", "mesa"], correcta: 0 },
    { frase: "Antes de dormir me lavo los ___", opciones: ["árboles", "coches", "dientes"], correcta: 2 }
  ],
  en: [
    { frase: "The sky is ___", opciones: ["shoe", "blue", "run"], correcta: 1 },
    { frase: "The dog wags its ___", opciones: ["tail", "cloud", "table"], correcta: 0 },
    { frase: "Before bed I brush my ___", opciones: ["trees", "cars", "teeth"], correcta: 2 }
  ]
};
let ronda = 0;
let estado = "nuevo"; // nuevo, mal, bien o fin

function pintarRonda() {
  const actual = rondas[idioma][ronda];
  const acertada = estado === "bien" || estado === "fin";
  $("frase").textContent = acertada ? actual.frase.replace("___", actual.opciones[actual.correcta]) : actual.frase;
  $("respuesta-adivina").textContent = {
    nuevo: "",
    mal: t("🙈 Mmm… esa no suena bien. ¡Prueba otra!", "🙈 Hmm… that one sounds odd. Try another!"),
    bien: t("✅ ¡Muy bien!", "✅ Well done!"),
    fin: t("🎯 ¡Adivinas como un modelo de lenguaje!", "🎯 You guess like a language model!")
  }[estado];

  let botones = [];
  if (estado === "bien") {
    const siguiente = crear("button", t("Siguiente ➡️", "Next ➡️"));
    siguiente.addEventListener("click", () => { ronda++; estado = "nuevo"; pintarRonda(); });
    botones = [siguiente];
  } else if (estado !== "fin") {
    botones = actual.opciones.map((opcion, i) => {
      const boton = crear("button", opcion);
      boton.addEventListener("click", () => adivinar(i));
      return boton;
    });
  }
  $("opciones-adivina").replaceChildren(...botones);
}

function adivinar(i) {
  if (i !== rondas[idioma][ronda].correcta) estado = "mal";
  else estado = ronda === rondas[idioma].length - 1 ? "fin" : "bien";
  pintarRonda();
  if (estado === "fin") ganarEstrella("adivina");
}

// ---------- Tren de autosupervisión ----------
const vagones = ["I", "love", "street", "food", "."];
let vagon = 0;

function pintarBotonTren() {
  $("paso").textContent = vagon === vagones.length
    ? t("🔁 Otra vez", "🔁 Again")
    : t("🚂 Añadir un vagón", "🚂 Add a wagon");
}

$("paso").addEventListener("click", () => {
  if (vagon === vagones.length) {
    vagon = 0;
    $("tren").replaceChildren();
  } else {
    if (vagon === 0) $("tren").append(crear("span", "🚂"));
    $("tren").append(crear("span", vagones[vagon++], "ficha"));
  }
  pintarBotonTren();
});

// ---------- 3. Cartas ----------
const cartas = [...document.querySelectorAll(".carta")];
const vistas = new Set();

cartas.forEach(carta => carta.addEventListener("click", () => {
  const girada = carta.classList.toggle("girada");
  carta.setAttribute("aria-pressed", girada);
  vistas.add(carta);
  if (vistas.size === cartas.length) ganarEstrella("cartas");
}));

// ---------- 4. Ayudas ----------
const usos = [
  { icono: "💻", es: ["Programar", "Ayuda a escribir instrucciones para las computadoras."], en: ["Coding", "It helps write instructions for computers."] },
  { icono: "🖼️", es: ["Imágenes y vídeo", "Crea dibujos, fotos y vídeos."], en: ["Images and video", "It creates drawings, photos and videos."] },
  { icono: "✏️", es: ["Escribir", "Ayuda con correos, cuentos e informes."], en: ["Writing", "It helps with emails, stories and reports."] },
  { icono: "🎓", es: ["Aprender", "Puede ser un tutor que explica a tu ritmo."], en: ["Learning", "It can be a tutor that explains at your pace."] },
  { icono: "💬", es: ["Conversar", "Responde preguntas y hasta da voz a personajes de videojuegos."], en: ["Chatting", "It answers questions and even gives voice to video game characters."] },
  { icono: "📰", es: ["Resumir", "Convierte textos larguísimos en ideas cortas."], en: ["Summarizing", "It turns very long texts into short ideas."] },
  { icono: "🗂️", es: ["Ordenar", "Encuentra fotos y organiza información."], en: ["Organizing", "It finds photos and organizes information."] },
  { icono: "🤖", es: ["Hacer tareas", "Ayuda a planear viajes o llenar formularios."], en: ["Doing tasks", "It helps plan trips or fill in forms."] }
];
const descubiertas = new Set();
let usoElegido;

function pintarDetalle() {
  if (!usoElegido) {
    $("detalle-uso").textContent = t("👆 Toca una burbuja", "👆 Tap a bubble");
    return;
  }
  const cuenta = `${descubiertas.size} ${t("de", "of")} ${usos.length}`;
  $("detalle-uso").textContent = `${usoElegido.icono} ${usoElegido[idioma][1]} (${cuenta})`;
}

usos.forEach(uso => {
  uso.boton = crear("button", "");
  uso.boton.addEventListener("click", () => {
    uso.boton.classList.add("vista");
    descubiertas.add(uso);
    usoElegido = uso;
    pintarDetalle();
    if (descubiertas.size === usos.length) ganarEstrella("usos");
  });
  $("botones-usos").append(uso.boton);
});

function pintarUsos() {
  usos.forEach(uso => uso.boton.replaceChildren(crear("b", uso.icono), uso[idioma][0]));
  pintarDetalle();
}

// ---------- 5. Mochila ----------
const casillas = [...document.querySelectorAll("#mochila input")];
casillas.forEach(c => c.addEventListener("change", () => {
  if (casillas.every(x => x.checked)) ganarEstrella("mochila");
}));

// ---------- 6. Torre (de abajo hacia arriba) ----------
const capas = [
  { es: ["🔌 Infraestructura", "las máquinas que hacen funcionar todo"], en: ["🔌 Infrastructure", "the machines that make everything work"] },
  { es: ["🧠 Modelos", "crear y entrenar el cerebro"], en: ["🧠 Models", "creating and training the brain"] },
  { es: ["📱 Aplicaciones", "lo que usan las personas"], en: ["📱 Applications", "what people use"] }
];
let pisos = 0;
let fallo = false;

function pintarTorre() {
  $("torre-construida").replaceChildren(...capas.slice(0, pisos).map(c => crear("div", c[idioma].join(": "), "piso")));

  $("bloques").replaceChildren(...[2, 0, 1].filter(i => i >= pisos).map(i => {
    const boton = crear("button", capas[i][idioma][0]);
    boton.addEventListener("click", () => {
      fallo = i !== pisos;
      if (!fallo) pisos++;
      pintarTorre();
      if (pisos === capas.length) ganarEstrella("torre");
    });
    return boton;
  }));

  let pista = "";
  if (fallo) pista = t("💥 ¡Se tambalea! Piensa qué va más abajo.", "💥 It wobbles! Think what goes lower.");
  else if (pisos === capas.length) pista = t("🏰 ¡Torre terminada!", "🏰 Tower finished!");
  else if (pisos > 0) pista = t("👍 ¡Firme! Sigue.", "👍 Solid! Keep going.");
  $("pista").textContent = pista;
}

// ---------- Reto final ----------
const preguntas = [
  { es: ["¿Cómo se llaman los pedacitos en que la IA corta el texto?", ["Tokens", "Ladrillos", "Migas"]], en: ["What are the little bits AI cuts text into?", ["Tokens", "Bricks", "Crumbs"]], c: 0 },
  { es: ["¿Qué hace un modelo de lenguaje que genera texto?", ["Cocina", "Adivina lo que viene después", "Duerme"]], en: ["What does a language model that writes text do?", ["It cooks", "It guesses what comes next", "It sleeps"]], c: 1 },
  { es: ["¿Con qué técnica el modelo se entrena más y cambia por dentro?", ["Prompt engineering", "RAG", "Finetuning"]], en: ["Which technique trains the model more and changes it inside?", ["Prompt engineering", "RAG", "Finetuning"]], c: 2 },
  { es: ["¿Qué va en la base de la torre de la IA?", ["Las aplicaciones", "La infraestructura", "El confeti"]], en: ["What goes at the base of the AI tower?", ["Applications", "Infrastructure", "Confetti"]], c: 1 }
];
let respuestas = []; // opción elegida en cada pregunta

function pintarQuiz() {
  $("preguntas").replaceChildren(...preguntas.map((pregunta, i) => {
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

  const contestadas = respuestas.filter(r => r !== undefined).length;
  const aciertos = preguntas.filter((p, i) => respuestas[i] === p.c).length;
  const total = preguntas.length;
  $("puntuacion").textContent = contestadas < total ? "" : aciertos >= 3
    ? t(`🏆 ¡${aciertos} de ${total}! ¡Genial!`, `🏆 ${aciertos} of ${total}! Great!`)
    : t(`💪 ${aciertos} de ${total}. ¡Inténtalo otra vez!`, `💪 ${aciertos} of ${total}. Try again!`);
}

function responder(i, j) {
  respuestas[i] = j;
  pintarQuiz();
  const contestadas = respuestas.filter(r => r !== undefined).length;
  const aciertos = preguntas.filter((p, k) => respuestas[k] === p.c).length;
  if (contestadas === preguntas.length && aciertos >= 3) ganarEstrella("quiz");
}

$("reiniciar").addEventListener("click", () => { respuestas = []; pintarQuiz(); });

// ---------- Libro que pasa las hojas ----------
const libro = $("libro");
const hojas = [...libro.querySelectorAll(".hoja")];
let pasadas = 0;

function pintarLibro() {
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

// ---------- Pintar todo, al empezar y al cambiar de idioma ----------
function pintarTodo() {
  [pintarTokens, pintarRonda, pintarBotonTren, pintarUsos, pintarTorre, pintarQuiz, pintarLibro].forEach(pintar => pintar());
}

document.addEventListener("cambio-idioma", () => {
  pintarTodo();
  if (ultimoMensaje) globo.textContent = ultimoMensaje();
});

traducirFijo();
pintarTodo();
hablar(() => t("¡Hola! Soy Lulo. Juega en cada parada y junta estrellas ⭐", "Hi! I'm Lulo. Play at every stop and collect stars ⭐"));
