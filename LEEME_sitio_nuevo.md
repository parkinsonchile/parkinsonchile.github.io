# Parkinson Chile: rediseño del sitio (propuesta, noviembre 2026)

## Qué hay en esta carpeta

| Carpeta / archivo | Qué es |
|---|---|
| `sitio-nuevo/` | **El sitio nuevo, listo para ver o publicar.** Abrir `sitio-nuevo/index.html` en el navegador. |
| `sitio-nuevo/descargas/` | Los 11 PDF descargables (se generan solos). |
| `generador/contenido.mjs` | **Todos los textos del sitio y de los PDF.** Para cambiar un texto se edita aquí. |
| `generador/` (resto) | Plantillas que arman las páginas y los PDF. |
| `_fuente_original/` | El código del sitio actual (descomprimido del zip 09). No se modificó. |
| Archivos 01–09 | El paquete de traspaso original. No se modificaron. |

## Cómo actualizar un texto

1. Editar `generador/contenido.mjs`.
2. En una terminal, dentro de la carpeta `Parkinson Web`, ejecutar: `node generador/build.mjs`
3. Se regeneran las 10 páginas y los 11 PDF (los PDF usan Edge o Chrome instalado en el equipo).
4. Para verlo en el computador: `node generador/servidor.mjs` y abrir http://localhost:8080

## Dónde está publicado

- Código: organización de GitHub **parkinsonchile** (separada de cualquier otro proyecto),
  repositorio https://github.com/parkinsonchile/parkinsonchile.github.io
- Sitio de revisión: **https://parkinsonchile.github.io** (marcado para que Google no lo indexe mientras es prototipo).
- Cada vez que se sube un cambio a la rama `main`, GitHub publica solo la carpeta `sitio-nuevo/`
  (`.github/workflows/pages.yml`). Tarda 1–2 minutos.
- Solo se suben `sitio-nuevo/`, `generador/` y este archivo. Los documentos de traspaso, `_fuente_original/` y los
  zip quedan fuera a propósito (`.gitignore`).

Para publicar un cambio: regenerar (paso 2 de arriba), luego `git add -A`, `git commit -m "qué cambió"` y `git push`.

## El dominio parkinsonchile.org (todavía no se ha cambiado)

Hoy parkinsonchile.org sigue apuntando al sitio antiguo en ChatGPT Sites. El DNS lo administra DonWeb/Hostmar, que
**también aloja el correo** (registros MX `mail` y `mx1`, SPF y DMARC): esos registros no se tocan nunca.

Cuando el dueño apruebe el cambio:
1. Poner `PROTOTIPO = false` en `generador/contenido.mjs` y regenerar (si no, Google dejaría de mostrar la página).
2. En GitHub → repositorio → Settings → Pages → Custom domain: `parkinsonchile.org`.
3. En DonWeb cambiar solo dos cosas: el registro A de `parkinsonchile.org` (hoy 162.159.143.30 y 172.66.3.26) por las
   4 IP de GitHub (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153), y el CNAME de `www`
   (hoy custom-domains.chatgpt.site) por `parkinsonchile.github.io`.
4. Activar "Enforce HTTPS" en GitHub cuando aparezca disponible, y probar el correo de contacto@.
5. No borrar el sitio de ChatGPT hasta un mes después, por si hay que volver atrás.

Google Analytics (G-S5HH39X5H3) y Tag Manager (GTM-5TK657J4) ya están incluidos y solo se activan en parkinsonchile.org.

## Fotos provisorias y enlaces pendientes

- Las fotos de la comunidad (portada del inicio y 3 fotos en Quiénes somos) son provisorias y se ven con la etiqueta
  "Foto provisoria". Para cambiarlas: copiar las fotos reales a `sitio-nuevo/assets/img/` y en
  `generador/contenido.mjs` (bloque `fotos`) cambiar el nombre del archivo y poner `provisoria: false`.
- El público nunca ve notas de trabajo ("Por validar", "Foto provisoria", avisos de prototipo): están apagadas con
  `NOTAS_INTERNAS = false` en `generador/contenido.mjs`. Lo pendiente se conversa fuera del sitio.
- Política de privacidad (`privacidad.html`): el formulario de inscripción de Google enlaza a ella. Textos en el bloque
  `privacidad` y datos de la Corporación (nombre, RUT, domicilio) en el bloque `corporacion` de `generador/contenido.mjs`;
  un dato vacío simplemente no se muestra.
- Eventos (Apoyos en Chile → Eventos): se editan en el bloque `eventos` de `generador/contenido.mjs`. Cada evento
  pasado con `id` tiene su propia página `evento-<id>.html` con resumen y galería (clic para ver en grande).
  Las fotos van achicadas (máx. 1600 px) en `sitio-nuevo/assets/img/eventos/<id>/`, cada una con su versión
  chica `-mini.jpg` (700 px) para la grilla. Los originales quedan en la carpeta `Fotos Evento` (no se suben).
- Secciones ocultas (no se publican, pero su contenido se conserva): "Parkinson en el mundo", la hoja de ruta
  interactiva y los PDF "Directorio en Chile", "Recursos internacionales" y "Mi hoja de ruta". Se reactivan quitando
  `oculta: true` en `generador/contenido.mjs`.
