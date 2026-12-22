// Capítulo 1: juegos propios. Lo compartido está en ../../comun/base.js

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

// ---------- Arranque ----------
iniciarPagina({
  id: "01",
  titulo: ["¡Aventura en el mundo de la IA! · Capítulo 1", "An AI adventure! · Chapter 1"],
  saludo: ["¡Hola! Soy Lulo. Juega en cada parada y junta estrellas ⭐", "Hi! I'm Lulo. Play at every stop and collect stars ⭐"],
  datos: [
    ["Para la IA, 100 piezas (tokens) en inglés son unas 75 palabras 🧩", "For AI, 100 pieces (tokens) in English are about 75 words 🧩"],
    ["Las primeras ideas de modelos de lenguaje tienen más de 70 años 👵", "The first ideas about language models are over 70 years old 👵"],
    ["Una IA puede equivocarse. ¡Comprueba lo que te diga! 🔍", "AI can make mistakes. Check what it tells you! 🔍"],
    ["Los modelos que entienden texto e imágenes se llaman multimodales 🖼️", "Models that understand text and pictures are called multimodal 🖼️"]
  ],
  preguntas: [
    { es: ["¿Cómo se llaman los pedacitos en que la IA corta el texto?", ["Tokens", "Ladrillos", "Migas"]], en: ["What are the little bits AI cuts text into?", ["Tokens", "Bricks", "Crumbs"]], c: 0 },
    { es: ["¿Qué hace un modelo de lenguaje que genera texto?", ["Cocina", "Adivina lo que viene después", "Duerme"]], en: ["What does a language model that writes text do?", ["It cooks", "It guesses what comes next", "It sleeps"]], c: 1 },
    { es: ["¿Con qué técnica el modelo se entrena más y cambia por dentro?", ["Prompt engineering", "RAG", "Finetuning"]], en: ["Which technique trains the model more and changes it inside?", ["Prompt engineering", "RAG", "Finetuning"]], c: 2 },
    { es: ["¿Qué va en la base de la torre de la IA?", ["Las aplicaciones", "La infraestructura", "El confeti"]], en: ["What goes at the base of the AI tower?", ["Applications", "Infrastructure", "Confetti"]], c: 1 }
  ],
  pintar: [pintarTokens, pintarRonda, pintarBotonTren, pintarUsos, pintarTorre],
  ingles: {
    ".enlaces a": ["🏠 Chapters", "🧩 Pieces", "🔮 Guess", "🦸 Powers", "🎨 Helpers", "🗺️ Plan", "🏰 Tower", "🏆 Challenge"],

    "#libro h3": ["The End!", "Once upon a time…", "Word pieces", "Guess it!", "Learning by reading", "Super models", "AI engineering", "Think first"],
    "#libro p": [
      "Now it's your turn to play.",
      "…some computers learned to write, draw and chat.",
      "AI cuts text into little bits called <b>tokens</b>.",
      "A <b>language model</b> guesses what comes next.",
      "The text itself teaches the answer. So it reads a LOT!",
      "<b>Foundation models</b> can do many jobs.",
      "It means building useful things with those already trained models.",
      "Who will it help? How will you know it works well?"
    ],
    "#libro a": ["Let's play! 🚀"],

    ".etiqueta": ["Chapter 1 of the book <em>AI Engineering</em>, by Chip Huyen, explained for explorers"],
    "h1": ["An adventure in the world of <span>Artificial Intelligence</span>!"],
    "header a.grande": ["Start! 🚀"],

    "#palabras h2": ["🧩 Stop 1: The pieces of words"],
    "#palabras > p": [
      "AI doesn't read like you do. It cuts sentences into little bits called <strong>tokens</strong>, like puzzle pieces.",
      "This cutter is a toy version: real AIs cut a bit differently."
    ],
    "#palabras > label": ["Type something and watch it break into pieces:"],
    "#cortar": ["✂️ Cut!"],

    "#adivina h2": ["🔮 Stop 2: The guessing machine"],
    "#adivina h3": ["How does it learn? By reading a lot! 📚"],
    "#adivina > p:not([id])": [
      "A <strong>language model</strong> guesses which word comes next. Can you do it?",
      "AI hides the next word, tries to guess it and then checks. That way, the text itself teaches it. This is called <strong>self-supervision</strong>."
    ],

    "#superpoderes h2": ["🦸 Stop 3: The super models"],
    "#superpoderes > p": [
      "When a model is very big and learns to do many things, it's called a <strong>foundation model</strong>. Some understand text <em>and</em> pictures.",
      "<strong>Tap the three cards</strong> to find out how to teach them tricks:"
    ],
    ".dorso": [
      "You give clear instructions and examples. Like explaining the rules of a game!",
      "You let it look up saved information. Like an open-book exam!",
      "You train it more with new examples. It changes inside!"
    ],

    "#usos h2": ["🎨 Stop 4: How can AI help?"],
    "#usos > p:not([id])": ["Discover the <strong>8 helpers</strong>. Tap them all!"],

    "#plan h2": ["🗺️ Stop 5: Think before you build!"],
    "#plan > p": ["Making a fun demo is easy. Making something that works really well is much harder. Check your explorer backpack:"],

    "#torre h2": ["🏰 Stop 6: Build the AI tower"],
    "#torre > p:not([id])": ["Towers are built from the bottom up. Tap the blocks in order: first the one that <strong>holds everything</strong>."],

    "#quiz h2": ["🏆 The big final challenge"],
    "#reiniciar": ["🔁 Play again"],
    "footer": ["Notes to play with, based on chapter 1 of <em>AI Engineering</em> (Chip Huyen)."],
    "#mochila span": [
      "Why do I want to make it? 🤔",
      "What will AI do and what will people do? 🤝",
      "What makes it special? ✨",
      "How will I know it works well? 📏",
      "Who will look after it when things change? 🔧"
    ]
  }
});
