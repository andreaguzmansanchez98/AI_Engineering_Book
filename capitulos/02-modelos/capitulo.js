// Capítulo 2: juegos propios. Lo compartido está en ../../comun/base.js

// ---------- 1. ¿Qué come un modelo? ----------
const materias = [
  { es: ["🐘 Animales", "¿Qué animal tiene trompa?", "El elefante."], en: ["🐘 Animals", "Which animal has a trunk?", "The elephant."] },
  { es: ["➗ Matemáticas", "¿Cuánto es 5 + 3?", "Son 8."], en: ["➗ Math", "What is 5 + 3?", "It's 8."] },
  { es: ["🎵 Música", "¿Cuántas cuerdas tiene un violín?", "Tiene 4."], en: ["🎵 Music", "How many strings does a violin have?", "It has 4."] }
];
const comidos = new Set();
let preguntado = false;

function pintarComida() {
  $("libros").replaceChildren(...materias.map((materia, i) => {
    const boton = crear("button", materia[idioma][0], comidos.has(i) ? "elegido" : "");
    boton.setAttribute("aria-pressed", comidos.has(i));
    boton.addEventListener("click", () => {
      comidos.has(i) ? comidos.delete(i) : comidos.add(i);
      preguntado = false;
      pintarComida();
    });
    return boton;
  }));
  $("charla").replaceChildren(...(preguntado ? materias.map((materia, i) =>
    crear("li", `${materia[idioma][1]} 🤖 ${comidos.has(i) ? materia[idioma][2] : t("No sé… ¡no lo he leído!", "I don't know… I never read it!")}`)
  ) : []));
}

$("preguntar").addEventListener("click", () => {
  preguntado = true;
  pintarComida();
  if (comidos.size === materias.length) ganarEstrella("comida");
});

// ---------- 2. Linterna de la atención ----------
const frasesLuz = {
  es: [
    { pregunta: "¿Quién estaba cansada?", palabras: ["La", "gata", "no", "saltó", "la", "caja", "porque", "estaba", "cansada"], c: 1 },
    { pregunta: "¿Qué no queremos que se derrita?", palabras: ["Guardé", "el", "helado", "en", "la", "nevera", "para", "que", "aguante"], c: 2 },
    { pregunta: "¿Quién tiene hambre?", palabras: ["El", "perro", "de", "Ana", "ladra", "porque", "tiene", "hambre"], c: 1 }
  ],
  en: [
    { pregunta: "Who was tired?", palabras: ["The", "cat", "didn't", "jump", "the", "box", "because", "it", "was", "tired"], c: 1 },
    { pregunta: "What don't we want to melt?", palabras: ["I", "put", "the", "ice cream", "in", "the", "freezer", "to", "keep", "it", "cold"], c: 3 },
    { pregunta: "Who is hungry?", palabras: ["Ana's", "dog", "barks", "because", "it", "is", "hungry"], c: 1 }
  ]
};
let luz = 0;
let luzEstado = "nuevo"; // nuevo, mal, bien o fin

function pintarLuz() {
  const actual = frasesLuz[idioma][luz];
  const acertada = luzEstado === "bien" || luzEstado === "fin";
  $("pregunta-luz").textContent = `🔎 ${actual.pregunta}`;
  const botones = actual.palabras.map((palabra, i) => {
    const boton = crear("button", palabra, acertada && i === actual.c ? "alumbrada" : "");
    boton.disabled = acertada;
    boton.addEventListener("click", () => {
      if (i !== actual.c) luzEstado = "mal";
      else luzEstado = luz === frasesLuz[idioma].length - 1 ? "fin" : "bien";
      pintarLuz();
      if (luzEstado === "fin") ganarEstrella("linterna");
    });
    return boton;
  });
  if (luzEstado === "bien") {
    const siguiente = crear("button", t("Otra frase ➡️", "Next sentence ➡️"));
    siguiente.addEventListener("click", () => { luz++; luzEstado = "nuevo"; pintarLuz(); });
    botones.push(siguiente);
  }
  $("palabras-luz").replaceChildren(...botones);
  $("respuesta-luz").textContent = {
    nuevo: "",
    mal: t("🌑 Ahí no está la pista. ¡Alumbra otra!", "🌑 The clue isn't there. Shine on another!"),
    bien: t("💡 ¡Iluminado!", "💡 You lit it up!"),
    fin: t("🔦 ¡Prestas atención como un transformer!", "🔦 You pay attention like a transformer!")
  }[luzEstado];
}

// ---------- 4. Entrenador de modales ----------
const modales = [
  { c: 1, es: ["¿Cómo hago un sándwich?", "¿Para toda la familia?", "Pon queso entre dos panes."], en: ["How do I make a sandwich?", "For the whole family?", "Put cheese between two slices of bread."] },
  { c: 1, es: ["Me salió mal el dibujo.", "Sí, está muy feo.", "¡Sigue practicando! ¿Qué parte quieres mejorar?"], en: ["My drawing came out wrong.", "Yes, it's very ugly.", "Keep practicing! Which part do you want to improve?"] },
  { c: 0, es: ["¿Cuánto es 2 + 2?", "Son 4.", "No me importa."], en: ["What is 2 + 2?", "It's 4.", "I don't care."] }
];
let modal = 0;
let modalEstado = "nuevo";

function pintarModales() {
  const [pregunta, ...respuestasPosibles] = modales[modal][idioma];
  $("pregunta-modales").textContent = `🙋 ${pregunta}`;
  const acertada = modalEstado === "bien" || modalEstado === "fin";
  const botones = respuestasPosibles.map((texto, i) => {
    const boton = crear("button", `🤖 ${texto}`, acertada && i === modales[modal].c ? "correcta" : "");
    boton.disabled = acertada;
    boton.addEventListener("click", () => {
      if (i !== modales[modal].c) modalEstado = "mal";
      else modalEstado = modal === modales.length - 1 ? "fin" : "bien";
      pintarModales();
      if (modalEstado === "fin") ganarEstrella("modales");
    });
    return boton;
  });
  if (modalEstado === "bien") {
    const siguiente = crear("button", t("Siguiente ➡️", "Next ➡️"));
    siguiente.addEventListener("click", () => { modal++; modalEstado = "nuevo"; pintarModales(); });
    botones.push(siguiente);
  }
  $("opciones-modales").replaceChildren(...botones);
  $("respuesta-modales").textContent = {
    nuevo: "",
    mal: t("🤔 ¿Seguro? Busca la más útil y amable.", "🤔 Sure? Find the most helpful and kind one."),
    bien: t("👏 ¡Buen entrenador!", "👏 Good coach!"),
    fin: t("🎓 ¡Tu robot ya tiene buenos modales!", "🎓 Your robot has good manners now!")
  }[modalEstado];
}

// ---------- 5. Termómetro de las palabras ----------
const colores = [
  { peso: 0.5, es: "verde", en: "green" },
  { peso: 0.3, es: "rojo", en: "red" },
  { peso: 0.15, es: "morado", en: "purple" },
  { peso: 0.05, es: "el de un lago en primavera", en: "that of a lake in spring" }
];
const probadas = new Set();
let colorElegido;

// Con temperatura T, cada probabilidad se eleva a 1/T y se vuelve a repartir
function probabilidades() {
  const T = Number($("temperatura").value);
  const ajustados = colores.map(c => c.peso ** (1 / T));
  const suma = ajustados.reduce((a, b) => a + b, 0);
  return ajustados.map(p => p / suma);
}

function pintarDado() {
  const T = Number($("temperatura").value);
  const carita = T <= 0.5 ? "🥶" : T >= 1.5 ? "🥵" : "🙂";
  $("grados").textContent = `${T.toFixed(1)} ${carita}`;
  $("color").textContent = `${t("Mi color favorito es", "My favorite color is")} ${colorElegido ? colorElegido[idioma] : "___"}`;
  $("barras").replaceChildren(...probabilidades().map((p, i) => {
    const fila = crear("div", "", "fila");
    const barra = crear("i", "");
    barra.style.width = `${p * 100}%`;
    const hueco = crear("span", "");
    hueco.append(barra);
    fila.append(crear("span", colores[i][idioma]), hueco, crear("span", `${Math.round(p * 100)}%`));
    return fila;
  }));
}

$("temperatura").addEventListener("input", pintarDado);
$("lanzar").addEventListener("click", () => {
  const probs = probabilidades();
  let azar = Math.random();
  const i = probs.findIndex(p => (azar -= p) < 0);
  colorElegido = colores[i < 0 ? colores.length - 1 : i];
  const T = Number($("temperatura").value);
  if (T <= 0.5) probadas.add("fria");
  if (T >= 1.5) probadas.add("caliente");
  pintarDado();
  if (probadas.size === 2) ganarEstrella("temperatura");
});

// ---------- 6. ¿Verdad o invento? ----------
const afirmaciones = [
  { verdad: true, es: "El Sol es una estrella.", en: "The Sun is a star." },
  { verdad: false, es: "La Luna está hecha de queso.", en: "The Moon is made of cheese." },
  { verdad: true, es: "Las abejas hacen miel.", en: "Bees make honey." },
  { verdad: false, es: "Los peces construyen cohetes.", en: "Fish build rockets." }
];
let caso = 0;
let casoEstado = "nuevo"; // nuevo, mal, bien o fin

function pintarDetective() {
  $("afirmacion").textContent = `🤖 «${afirmaciones[caso][idioma]}»`;
  let botones = [];
  if (casoEstado === "bien") {
    const siguiente = crear("button", t("Otro caso ➡️", "Next case ➡️"));
    siguiente.addEventListener("click", () => { caso++; casoEstado = "nuevo"; pintarDetective(); });
    botones = [siguiente];
  } else if (casoEstado !== "fin") {
    botones = [[true, t("✅ Verdad", "✅ True")], [false, t("🎈 Invento", "🎈 Made up")]].map(([valor, texto]) => {
      const boton = crear("button", texto);
      boton.addEventListener("click", () => {
        if (valor !== afirmaciones[caso].verdad) casoEstado = "mal";
        else casoEstado = caso === afirmaciones.length - 1 ? "fin" : "bien";
        pintarDetective();
        if (casoEstado === "fin") ganarEstrella("detective");
      });
      return boton;
    });
  }
  $("opciones-detective").replaceChildren(...botones);
  $("respuesta-detective").textContent = {
    nuevo: "",
    mal: t("🔍 Investiga otra vez…", "🔍 Investigate again…"),
    bien: t("🕵️ ¡Caso resuelto!", "🕵️ Case solved!"),
    fin: t("🏅 ¡Gran detective! Comprueba siempre lo que diga una IA.", "🏅 Great detective! Always check what an AI says.")
  }[casoEstado];
}

// ---------- Arranque ----------
iniciarPagina({
  id: "02",
  titulo: ["Por dentro de un supermodelo · Capítulo 2", "Inside a super model · Chapter 2"],
  saludo: ["¡Hola! Soy Lulo. Hoy miramos por dentro de un supermodelo 🔧", "Hi! I'm Lulo. Today we look inside a super model 🔧"],
  datos: [
    ["El idioma que más aparece en internet es el inglés: casi la mitad de una gran colección de páginas 🌐", "English is the most common language online: almost half of one huge collection of web pages 🌐"],
    ["El primer GPT tenía 117 millones de parámetros; GPT-3, 175 mil millones 🤯", "The first GPT had 117 million parameters; GPT-3 had 175 billion 🤯"],
    ["El «transformer» de la IA no es un robot que se transforma: es la forma en que está construido el modelo 🏗️", "The AI \"transformer\" isn't a shape-shifting robot: it's the way the model is built 🏗️"],
    ["Con temperatura 0, el modelo elige siempre lo más probable 🥶", "At temperature 0, the model always picks the most likely word 🥶"]
  ],
  preguntas: [
    { es: ["¿De qué aprende un modelo?", ["De sus datos de entrenamiento", "De sus sueños", "De las nubes"]], en: ["What does a model learn from?", ["Its training data", "Its dreams", "The clouds"]], c: 0 },
    { es: ["¿Qué ayuda al modelo a fijarse en las palabras importantes?", ["El recreo", "La atención", "El volumen"]], en: ["What helps a model focus on important words?", ["Recess", "Attention", "Volume"]], c: 1 },
    { es: ["Si subes la temperatura, las respuestas son…", ["Siempre iguales", "Más cortas", "Más variadas"]], en: ["If you raise the temperature, answers get…", ["Always the same", "Shorter", "More varied"]], c: 2 },
    { es: ["¿Qué es una alucinación de la IA?", ["Cuando duerme", "Cuando inventa algo que no es verdad", "Cuando se apaga"]], en: ["What is an AI hallucination?", ["When it sleeps", "When it makes up something untrue", "When it turns off"]], c: 1 }
  ],
  pintar: [pintarComida, pintarLuz, pintarModales, pintarDado, pintarDetective],
  ingles: {
    ".enlaces a": ["🏠 Chapters", "📚 Food", "🔦 Flashlight", "📏 Size", "🎓 Manners", "🌡️ Luck", "🕵️ Made up", "🏆 Challenge"],
    "#libro h3": ["The End!", "What's inside?", "Its food", "Paying attention", "Very, very big", "Good manners", "A bit of luck", "Watch out!"],
    "#libro p": [
      "Now it's your turn to play.",
      "A super model isn't magic. Let's look inside!",
      "It learns from piles of text. What it never reads, it doesn't learn well.",
      "The <b>transformer</b> looks more carefully at important words.",
      "It has billions of little knobs called <b>parameters</b>.",
      "Then people teach it to answer in a helpful, kind way.",
      "It picks each word by its <b>probability</b>. That's why answers can change.",
      "Sometimes it makes things up. That's called a <b>hallucination</b>."
    ],
    "#libro a": ["Let's play! 🚀"],
    ".etiqueta": ["Chapter 2 of the book <em>AI Engineering</em>, by Chip Huyen, explained for explorers"],
    "h1": ["Inside a <span>super model</span>"],
    "header a.grande": ["Start! 🚀"],

    "#comida h2": ["📚 Stop 1: What does a model eat?"],
    "#comida > p": [
      "A model learns from its <strong>training data</strong>. Choose which books to give the robot, then ask it questions.",
      "Careful: instead of saying \"I don't know\", a real AI sometimes makes up the answer."
    ],
    "#preguntar": ["❓ Ask the robot"],
    "#linterna h2": ["🔦 Stop 2: The attention flashlight"],
    "#linterna > p:not([id])": ["To understand a sentence, the model shines a light on the most important words. This is called <strong>attention</strong>. Tap the right word!"],
    "#tamano h2": ["📏 Stop 3: How big is it?"],
    "#tamano > p": ["There are three numbers to measure a model. <strong>Tap the three cards.</strong>"],
    ".cara b": ["Parameters", "Tokens read", "FLOPs"],
    ".dorso": [
      "Little knobs adjusted while learning. They tell how much it can learn.",
      "How many pieces of text it studied. It can be trillions!",
      "How many calculations the computer did to train it. They cost money and electricity."
    ],
    "#entrenador h2": ["🎓 Stop 4: You are the coach"],
    "#entrenador > p:not([id])": ["After reading a lot, the model learns <strong>manners</strong>: people compare answers and pick the best one. Your turn!"],
    "#dado h2": ["🌡️ Stop 5: The word thermometer"],
    "#dado > p:not([id])": ["<strong>Temperature</strong> changes the surprises. Cold: almost always the most common. Hot: more variety! Try very cold and very hot."],
    "#dado > label": ["Temperature: <strong id=\"grados\"></strong>"],
    "#lanzar": ["🎲 Pick a word"],
    "#detective h2": ["🕵️ Stop 6: True or made up?"],
    "#detective > p:not([id])": ["An AI can say false things while sounding very sure. Be a detective!"],
    "#quiz h2": ["🏆 The big final challenge"],
    "#reiniciar": ["🔁 Play again"],
    "footer": ["Notes to play with, based on chapter 2 of <em>AI Engineering</em> (Chip Huyen)."]
  }
});
