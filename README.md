# Marquesina

Recomendador de películas y series para ver **solo** o **en pareja**. Con ruleta, maratones y búsqueda con fotos y descripciones. Sin dependencias, sin build y sin servidor: son archivos estáticos.

## Qué hace

- **Solo / En pareja.** Cada persona marca géneros que le gustan (💚) o que no quiere ver (🚫), y su estado de ánimo del día. En pareja, el match combina a los dos con media armónica: gana lo que deja contentos a ambos, no lo que solo uno adora.
- **Filtro en forma de frase.** “Esta noche quiero ver *una película* que dure *algo corto*, con ganas de…”: eliges formato, duración y ánimo sin menús escondidos.
- **No me interesa.** La X en un póster saca el título de tus recomendaciones (con “Deshacer” y una lista de ocultas en la Biblioteca).
- **Categorías y géneros.** Películas, series, anime y documentales; 17 géneros; 8 estados de ánimo (reír, adrenalina, pensar, romántico, miedo, emotivo, relax, aventura); filtro de duración.
- **Búsqueda con fotos, descripción y año.** Escribe cualquier título: busca en el catálogo y en internet (Wikipedia en español para películas, TVMaze para series). Con una API key gratuita de TMDB, los resultados son más precisos y en español.
- **Ruleta.** Elige de dónde salen los títulos (recomendadas, guardadas, tu maratón o todo con tus filtros), cuántas opciones, quita las que no quieras y gira.
- **Maratón (playlist).** Arma listas con nombre, reordénalas, define hora de inicio y descansos, y ve a qué hora empieza y termina cada título. Las series tienen contador de episodios. “Armar por tiempo” llena la lista según las horas que tengas. Checklist de preparativos y botón para copiar o compartir el plan.
- **Biblioteca.** Guardadas, vistas y las que te gustaron (cada 👍 afina tus recomendaciones).
- **Móvil.** Diseño adaptable con navegación inferior y hojas deslizables. Se puede instalar como app (PWA) y funciona sin conexión para lo ya cargado.

Todo se guarda en el navegador (`localStorage`). No hay cuentas ni datos que salgan de tu dispositivo, salvo las búsquedas de fotos a Wikipedia, TVMaze y (opcional) TMDB.

## Usarla

Abre `index.html` en un navegador, o sírvela con cualquier servidor estático:

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

### En el teléfono

Publícala (por ejemplo con GitHub Pages: *Settings → Pages → Deploy from a branch → `main` / root*) y ábrela desde el teléfono:

- **iPhone (Safari):** Compartir → *Añadir a pantalla de inicio*.
- **Android (Chrome):** menú ⋮ → *Instalar aplicación*.

## Estructura

| Archivo | Para qué |
| --- | --- |
| `index.html` | Estructura de la página |
| `styles.css` | Estilos y diseño adaptable |
| `app.js` | Lógica: puntuación, búsqueda, ruleta, maratón |
| `catalog.js` | Catálogo base (~93 títulos), géneros y estados de ánimo |
| `sw.js`, `manifest.webmanifest`, `icon*` | App instalable y modo sin conexión |

### Añadir títulos al catálogo

En `catalog.js`, agrega una línea al bloque `RAW`:

```
Título|P o S|Año|Géneros separados por coma|Rating|Minutos (peli) o temporadas (serie)|Flags (A=anime, M=miniserie)|Sinopsis
```

Si el título está en español, añade su nombre original en `ORIG` para encontrar mejor la foto.

## Notas

- Las valoraciones del catálogo base son aproximadas.
- Algunos pósters no se pueden obtener de Wikipedia (imágenes con copyright); en ese caso se muestra una tarjeta con degradado. Con una clave de TMDB (*Mis gustos → Ajustes*) casi todos aparecen.
- Fotos y textos pertenecen a sus fuentes (Wikipedia, TVMaze, TMDB). TMDB pide mostrar este crédito: *This product uses the TMDB API but is not endorsed or certified by TMDB.*
