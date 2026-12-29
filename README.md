# Portafolio de Samuel Molina

Landing page estática (HTML, CSS y módulos de JavaScript, sin paso de build) que presenta los 8 proyectos principales.

## Estructura

```
index.html                 esqueleto de la página: secciones vacías que llenan los componentes
css/tokens.css             colores, tipografía y medidas (cambiar el look aquí)
css/base.css               elementos base, layout, botones, marcadores de "pendiente"
css/components.css         un bloque por componente
js/main.js                 punto de entrada: carga datos y monta cada sección
js/lib/data.js             carga data/*.json y calcula el uso de tecnologías
js/lib/dom.js              plantilla `html` que escapa todo lo que interpola
js/lib/format.js           números y fechas en es-CO
js/components/*.js         hero, mapa de tecnologías, tarjetas, detalle, stack, actividad, perfil
data/profile.json          datos personales; lo que falta está en `pending` y se muestra marcado
data/areas.json            áreas para los filtros
data/projects/index.json   orden de los proyectos
data/projects/<slug>.json  un archivo por proyecto (textos, stack, flujo, cifras, imágenes, enlaces)
data/meta.json             GENERADO por scripts/collect_meta.py (commits, CI, conteos); no editar a mano
assets/projects/<slug>/    capturas y GIFs tomados de cada repo
scripts/collect_meta.py    regenera data/meta.json desde GitHub y los clones
```

## Ver en local

Los módulos y los `fetch` de JSON necesitan un servidor:

```
python3 -m http.server 8000   # y abrir http://localhost:8000
```

## Completar el perfil

En `data/profile.json`, llenar `photo` (ruta a una imagen en assets/), `email`, `linkedin`, `cv` y `cvEn` (rutas a los PDF en español e inglés, sin teléfono), `courses`,
`languages` (lista), `experience` (lista de `{role, org, period}`) y `education[0].period`. Un campo vacío (`null` o lista vacía)
no se muestra en la página.

## Agregar o quitar un proyecto

1. Crear `data/projects/<slug>.json` con la misma forma que los demás.
2. Añadir el slug en `data/projects/index.json` (el orden importa).
3. Poner sus imágenes en `assets/projects/<slug>/`.
4. Correr `python3 scripts/collect_meta.py --clones <carpeta> --fetch`.
