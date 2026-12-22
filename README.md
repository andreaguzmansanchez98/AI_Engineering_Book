# AI_Engineering_Book

El libro *AI Engineering*, de Chip Huyen, explicado para niños, capítulo a capítulo (español e inglés).

## Cómo verlo
Abre `index.html` en el navegador. No hay que instalar nada.

El progreso (estrellas e idioma) se guarda en el navegador. Algunos navegadores, como Firefox,
pueden no compartirlo entre páginas abiertas como archivo.

## Estructura
```
index.html, portada.js, portada.css   portada con el mapa de capítulos
comun/capitulos.js                    lista de capítulos
comun/base.js, base.css               búho, estrellas, idioma, libro, cartas y reto final
capitulos/NN-nombre/                  index.html, capitulo.js y capitulo.css de cada capítulo
img/                                  imágenes
```

## Añadir un capítulo (un pull request por capítulo)
1. Crea la rama `feature/capitulo-NN` a partir de `dev`.
2. Crea `capitulos/NN-nombre/`, tomando como modelo `capitulos/01-introduccion/`.
3. En `capitulo.js`, escribe los juegos propios y termina con `iniciarPagina({...})`.
4. En `comun/capitulos.js`, pon `listo: true` y el número de `estrellas`.
5. Pruébalo y abre el pull request hacia `dev`.
