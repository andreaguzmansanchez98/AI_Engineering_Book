// Portada: dibuja el mapa de capítulos a partir de comun/capitulos.js

function pintarMapa() {
  const progreso = leerProgreso();
  let ganadasTotal = 0;
  let posibles = 0;

  $("mapa").replaceChildren(...CAPITULOS.map(cap => {
    const parada = document.createElement("li");
    const tarjeta = document.createElement(cap.listo ? "a" : "div");
    tarjeta.className = cap.listo ? "parada" : "parada cerrada";
    if (cap.listo) tarjeta.href = `capitulos/${cap.carpeta}/index.html`;

    let estado = t("🔒 Próximamente", "🔒 Coming soon");
    if (cap.listo) {
      const ganadas = Math.min((progreso[cap.id] || []).length, cap.estrellas);
      ganadasTotal += ganadas;
      posibles += cap.estrellas;
      estado = `⭐ ${ganadas} / ${cap.estrellas}`;
    }

    tarjeta.append(
      crear("span", cap.icono, "icono"),
      crear("small", `${t("Capítulo", "Chapter")} ${Number(cap.id)}`),
      crear("strong", cap[idioma]),
      crear("em", cap.libro),
      crear("span", estado, "estado")
    );
    parada.append(tarjeta);
    return parada;
  }));

  $("estrellas-total").textContent = ganadasTotal;
  $("total-total").textContent = posibles;
}

$("borrar").addEventListener("click", () => {
  if (!confirm(t("¿Borrar todas las estrellas?", "Erase all the stars?"))) return;
  guardar("progreso", "{}");
  pintarMapa();
});

// Al volver con el botón "atrás" del navegador, refrescar las estrellas
window.addEventListener("pageshow", pintarMapa);

iniciarPagina({
  titulo: ["El gran viaje por la IA", "The great AI journey"],
  saludo: ["¡Hola! Soy Lulo. Elige un capítulo y empieza el viaje 🗺️", "Hi! I'm Lulo. Pick a chapter and start the journey 🗺️"],
  datos: [
    ["El viaje tiene 10 paradas, una por cada capítulo 🗺️", "The journey has 10 stops, one for each chapter 🗺️"],
    ["Los candados se irán abriendo poco a poco 🔓", "The locks will open little by little 🔓"]
  ],
  ingles: {
    "h1": ["The great journey through <span>Artificial Intelligence</span>"],
    ".intro": ["The book <em>AI Engineering</em>, by Chip Huyen, chapter by chapter. Pick your next stop!"],
    "#borrar": ["🧹 Erase progress"],
    "footer": ["Notes to play with, based on <em>AI Engineering</em> (Chip Huyen)."]
  },
  pintar: [pintarMapa]
});
