# Aidera — web provisional EN/ES

Implementación estática provisional del diseño aprobado en WEB-02. **WEB-03 autoriza su publicación en GitHub Pages como vista previa de diseño, manteniendo `noindex`.** Repositorio independiente de Aidera MVP, sin conexiones con sus servicios. Las evidencias locales de publicación y validación se guardan en `qa/web03/`.

## Retrato aprobado — WEB-02

El original aprobado está conservado sin modificaciones en la copia local `src/assets/assistant-approved-original.png`, excluido de Git y de la distribución pública. El build excluye el PNG fuente de `dist/`; conserva el original únicamente como recurso local. La página carga `src/assets/assistant-approved.webp`, optimizado en formato WebP sin redimensionar, retocar, regenerar ni cambiar el contenido. La referencia, dimensiones y encuadre siguen configurados en `brand.json`. El rostro y el pin se muestran únicamente dentro de esa imagen: el pin no se convierte en el logo ni en el favicon del sitio.

Los bordes se integran mediante degradados CSS. En móvil se reserva la proporción original 1229:1280 para mostrar la imagen completa; en escritorio se usa `object-fit: cover` con el encuadre revisado. Los cuatro archivos de captura principales están actualizados; se conservan también capturas de tableta para la revisión del encuadre. Resultados y pesos: `qa/web02-verification.json`.

Para sustituir el recurso en una entrega futura autorizada, colocar el nuevo archivo aprobado en `src/assets/`, actualizar `portrait.src`, las dimensiones reales y `position` en `brand.json`, ejecutar build y repetir la revisión del rostro/pin a 390, 768 y 1440 px. No utilizar imágenes alternativas sin aprobación.

## Vista previa y validación

Requiere Node.js 20 o superior. **No hay dependencias que instalar.**

```sh
npm run build
npm run check
npm run preview -- --port 8088
```

Abrir:

- EN: http://127.0.0.1:8088/
- ES: http://127.0.0.1:8088/es/
- Simulación de Pages: http://127.0.0.1:8088/aidera-website/
- ES bajo Pages: http://127.0.0.1:8088/aidera-website/es/

Detener el servidor propio con Ctrl+C. Si el puerto está ocupado, elegir otro. El servidor de revisión solo escucha en localhost y no forma parte del sitio publicado. Sirve **únicamente `dist/`**. No servir ni publicar la raíz del repositorio.

`npm run check` valida textos, idiomas iniciales, H1, anclas, recursos, metadatos, ausencia de formularios/enlaces externos, foco y movimiento reducido. Los resultados del navegador están en `qa/browser-results.json`. Las cuatro capturas completas están en `qa/screenshots/`. La comprobación visual usa Chrome headless aislado y CDP nativo de Node, sin Playwright ni instalaciones. Se bloquearon solicitudes ajenas al servidor local.

Comando reproducible de navegador (solo QA local; no utiliza la sesión habitual de Chrome):

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir=/private/tmp/aidera-website-chrome-web02 --remote-debugging-port=0 --remote-debugging-address=127.0.0.1 --no-first-run --disable-background-networking --disable-sync --disable-extensions about:blank
CHROME_PROFILE=/private/tmp/aidera-website-chrome-web02 node qa/browser-check.mjs
```

El script espera el preview en 8088 y el perfil temporal anterior. Para validar el despliegue se puede indicar `PREVIEW_URL=https://jsebas8.github.io/aidera-website` y otro `CHROME_PROFILE`; en ese modo solo navega el subdirectorio público aprobado. Cerrar únicamente ese Chrome temporal al terminar. No incluir perfiles de navegador en Git.

## Fuentes editables y salida

| Archivo | Qué se cambia |
|---|---|
| `brand.json` | Nombre, rotulación tipográfica AiDERA, paleta, recurso y encuadre del retrato, favicon, imagen social, títulos/descripciones EN/ES y URL de vista previa para metadatos |
| `content.json` | Textos EN/ES aprobados, incluidos el diálogo y la propiedad ficticios |
| `src/template.mjs` | HTML semántico compartido, iconos de línea y estructura de ambas páginas |
| `src/styles.css` | Distribución, responsive, foco, contraste y movimiento reducido |
| `src/app.js` | Mejora progresiva: conservar el ancla al cambiar idioma y cerrar el menú con Escape |
| `src/assets/` | Recursos de marca locales: favicon tipográfico, vista previa social y futuro retrato aprobado |
| `scripts/build.mjs` | Genera `dist/index.html`, `dist/es/index.html`, variables CSS y recursos compartidos |
| `.github/workflows/pages.yml` | Publicación futura, exclusivamente manual y tras autorización; sube solo `dist/` |

No editar `dist/` como fuente: está generado y se entrega para inspección. Cada idioma y sus metadatos están en el HTML inicial. El contenido, los enlaces y el menú nativo `<details>` funcionan sin JavaScript; conservar el ancla al cambiar idioma es una mejora progresiva con JavaScript. No hay cookies, almacenamiento local, formularios, analítica, fuentes remotas, llamadas de red de aplicación ni datos reales.

La marca del favicon es tipográfica «Ai». `src/assets/social-preview.svg` es el original editable de la tarjeta social, y su PNG local se rasteriza durante QA. Al cambiar la marca, actualizar ambos recursos gráficos; las rutas y los textos de metadatos se administran en `brand.json`. No se utiliza la silueta ámbar ni el triángulo como logo.

## Publicación provisional en GitHub Pages — WEB-03

Destino previsto: `jsebas8/aidera-website`, https://jsebas8.github.io/aidera-website/.

1. Revisar el retrato integrado, EN/ES y las capturas. Obtener autorización expresa de publicación.
2. Revisar el diff del repositorio **independiente**. Excluir `.local-backup/`, capturas, perfiles, credenciales y cualquier archivo del MVP. No ejecutar comandos de publicación desde `jsebas8/Aidera`.
3. Solo tras autorización, preparar el commit/push al repositorio previsto. WEB-03 autoriza esos pasos únicamente para esta versión provisional; no autoriza el lanzamiento comercial.
4. En Settings → Pages seleccionar **GitHub Actions**, también solo tras autorización. El workflow preparado no se ejecuta con push: usa `workflow_dispatch` y una confirmación manual `publication_approved`.
5. Ejecutar ese workflow autorizado. Reconstruye y verifica el sitio sin instalar paquetes, usa `actions/upload-pages-artifact` y publica **solo `dist/`**. No publicar la raíz ni la copia histórica local.
6. Comprobar idioma, recursos, anclas, `noindex`, URL final y HTTPS. No presentar la URL prevista como despliegue verificado hasta entonces.

Referencia oficial consultada el 6 de diciembre de 2026: [GitHub — workflows personalizados para Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). Las versiones del workflow se contrastaron con el [starter oficial estático](https://github.com/actions/starter-workflows/blob/main/pages/static.yml).

## Migración al dominio y alojamiento oficiales

Modificar `previewUrl` en `brand.json` (solo metadatos Open Graph; los enlaces y recursos del sitio son relativos), revisar marca, favicon y tarjeta social, regenerar y transferir **el contenido de `dist/`** al nuevo alojamiento. Mantener la ruta `es/` y las anclas existentes. No es necesario cambiar la navegación ni el código para alojar en raíz o subdirectorio.

Todas las páginas provisionales contienen `<meta name="robots" content="noindex">`. No existe `robots.txt` que bloquee su rastreo. **Retirar `noindex` requiere una decisión expresa del lanzamiento oficial**, no debe hacerse automáticamente al cambiar de dominio. Si se requiere un dominio personalizado en Pages, preparar `CNAME` y DNS en una entrega posterior autorizada; no se han creado ni modificado aquí.

## Conservación

La versión previa del sitio y el README que ya tenía cambios locales se conservan íntegros en `.local-backup/approved-preview-20261206/` (ignorado por Git, fuera de `dist/`). El MVP, sus bases, servicios y configuración no se utilizan ni modifican para este sitio.
