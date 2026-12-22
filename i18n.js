// Idioma de la página: "es" o "en"
let idioma = "es";
try { if (localStorage.getItem("idioma") === "en") idioma = "en"; } catch {}

const t = (es, en) => (idioma === "en" ? en : es);

// Textos en inglés de la parte fija, en el mismo orden en que aparecen
const ingles = {
  ".enlaces a": ["🧩 Pieces", "🔮 Guess", "🦸 Powers", "🎨 Helpers", "🗺️ Plan", "🏰 Tower", "🏆 Challenge"],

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
  "a.grande": ["Start! 🚀"],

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
  "footer": ["Notes to play with, based on chapter 1 of <em>AI Engineering</em> (Chip Huyen)."]
};

const mochilaIngles = [
  " Why do I want to make it? 🤔",
  " What will AI do and what will people do? 🤝",
  " What makes it special? ✨",
  " How will I know it works well? 📏",
  " Who will look after it when things change? 🔧"
];

// Guardamos el español original antes de cambiar nada
const fijos = [];
for (const [selector, textos] of Object.entries(ingles)) {
  document.querySelectorAll(selector).forEach((el, i) => fijos.push({ el, es: el.innerHTML, en: textos[i] }));
}
const nodosMochila = [...document.querySelectorAll("#mochila label")].map((label, i) => ({
  nodo: label.lastChild, es: label.lastChild.textContent, en: mochilaIngles[i]
}));

function traducirFijo() {
  document.documentElement.lang = idioma;
  document.title = t("¡Aventura en el mundo de la IA! · Capítulo 1", "An AI adventure! · Chapter 1");
  fijos.forEach(f => (f.el.innerHTML = f[idioma]));
  nodosMochila.forEach(f => (f.nodo.textContent = f[idioma]));
  document.querySelector(".portada").alt = t(
    "Portada del libro AI Engineering, de Chip Huyen. Tócala para abrir el libro",
    "Cover of the book AI Engineering, by Chip Huyen. Tap to open the book");
  document.getElementById("lulo").setAttribute("aria-label", t("Pedir un dato curioso a Lulo", "Ask Lulo for a fun fact"));
  document.getElementById("atras").setAttribute("aria-label", t("Página anterior", "Previous page"));
  document.getElementById("idioma").textContent = t("🌎 English", "🌎 Español");
}

document.getElementById("idioma").addEventListener("click", () => {
  idioma = t("en", "es");
  try { localStorage.setItem("idioma", idioma); } catch {}
  traducirFijo();
  document.dispatchEvent(new Event("cambio-idioma")); // los juegos se repintan
});
