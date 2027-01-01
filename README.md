# Pulso Lab

Plataforma gratuita de 36 pruebas y retos. Incluye una versión instalable como aplicación web y una publicación automática en GitHub Pages.

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub y sube los archivos de esta carpeta, incluida la carpeta oculta `.github`.
2. En el repositorio, abre **Settings → Pages → Build and deployment**.
3. En **Source**, selecciona **GitHub Actions**.
4. Abre **Actions → Publicar Pulso Lab en Pages** y ejecuta el flujo si no se ha iniciado con el primer envío.
5. Cuando termine, abre la dirección que aparece en **Settings → Pages**. Tendrá una forma parecida a `https://usuario.github.io/nombre-del-repositorio/`.

Cada envío a `main` o `master` vuelve a generar y publicar la web. El flujo también se puede iniciar manualmente. El sitio funciona bajo la ruta del repositorio y en un dominio propio.

GitHub Pages está disponible con GitHub Free para repositorios públicos. La disponibilidad para repositorios privados depende del plan.

## Instalar en el móvil

Abre la dirección HTTPS de Pages en el teléfono.

- **Android** — En Chrome o un navegador compatible, pulsa **Instalar app** o abre el menú y selecciona **Instalar aplicación**.
- **iPhone o iPad** — Abre la web en Safari, pulsa **Compartir → Añadir a pantalla de inicio** y confirma.

La aplicación tiene icono propio, se abre en una ventana independiente y conserva las pruebas disponibles sin conexión después de la primera carga completa. Los rankings necesitan conexión y un servicio de resultados. Si el navegador ofrece una actualización, Pulso Lab mostrará un botón para aplicarla.

El navegador y la aplicación instalada pueden utilizar espacios de almacenamiento distintos, especialmente en dispositivos Apple. Guarda o exporta tu historial desde el entorno donde lo hayas creado.

## Rankings globales

GitHub Pages sirve archivos estáticos. Por sí solo no ejecuta `server.js` ni almacena resultados compartidos. La edición de Pages funciona de forma local de manera predeterminada y lo indica en la pantalla de rankings.

La aplicación completa incluye un servidor Node.js que guarda las publicaciones voluntarias. Para disponer de rankings globales, puedes alojar la aplicación completa en un servidor público con HTTPS y almacenamiento persistente. El comando de inicio es `npm start`. Usa las variables `PORT`, `HOST=0.0.0.0` y `DATA_DIR` según las opciones del alojamiento. Esta versión guarda los rankings en un archivo para una sola instancia del servidor.

También puedes conectar la edición de Pages a un servicio de resultados compatible. En **Settings → Secrets and variables → Actions → Variables**, crea `PULSO_API_BASE` con la URL HTTPS base de su API, por ejemplo `https://servicio.example/api/`. El servicio debe aceptar solicitudes desde la web de Pages y ofrecer `rankings` mediante GET y POST e `iq-reference` mediante GET. El servidor incluido sirve la API desde el mismo sitio que la aplicación completa.

No incluyas datos privados en variables que se incorporan a la web. Si no defines `PULSO_API_BASE`, la compilación genera la edición local.

## Ejecutar en el ordenador

Necesitas Node.js 20 o posterior. No hay paquetes que instalar.

```sh
npm start
```

Abre http://localhost:3000 para usar la aplicación con su servidor de rankings.

Para generar los archivos estáticos:

```sh
npm run build
```

El resultado aparece en `dist/`. Para abrir una vista previa de la edición de Pages bajo una ruta de proyecto:

```sh
npm run preview
```

Abre http://localhost:4173/pulso-lab/. La instalación PWA requiere HTTPS o localhost. Una dirección local de red abierta desde el móvil puede mostrar la web, pero normalmente no permite instalarla como PWA. Pages proporciona una dirección HTTPS.

## Datos y privacidad

- El historial guardado y las respuestas detalladas permanecen en el navegador.
- El progreso de las pruebas de CI se conserva durante siete días. El registro local de preguntas evita repeticiones entre sesiones.
- Al publicar voluntariamente se envían el alias, la prueba, la puntuación y el tipo de dispositivo. El servidor añade la fecha.
- El historial local puede exportarse a JSON o borrarse desde **Mi espacio**. Borrarlo no retira publicaciones del ranking.
- El servidor completo guarda los rankings en `data/rankings.json` salvo que se indique otro `DATA_DIR`. Ese directorio se excluye de Git.

## Pruebas de razonamiento

Hay una modalidad de 49 preguntas y otra de 119. La rápida puede continuarse hasta completar 119 preguntas. Las áreas son patrones, razonamiento espacial, razonamiento numérico, lógica, memoria de trabajo, planificación y atención.

El banco genera variantes originales de varias familias. Solo las ecuaciones lineales admiten 7.656 enunciados diferentes. El navegador recuerda los identificadores de las preguntas generadas. El registro puede reiniciarse desde la pantalla de la prueba.

Los informes muestran aciertos por área y permiten revisar las respuestas. Cuando hay al menos 100 alias con resultados publicados y variación suficiente en una modalidad, la aplicación puede mostrar un índice comparativo con media 100 y desviación 15 en esa muestra. La muestra es voluntaria y las variantes aún no están equiparadas. El índice no representa un CI estandarizado.

## Organización

- `public/` contiene la web, el manifiesto, los iconos y el trabajador de servicio.
- `public/iq-bank.js` genera las preguntas y `public/iq-game.js` gestiona las sesiones.
- `server.js` sirve la aplicación completa y conserva los rankings.
- `scripts/build-pages.mjs` prepara la edición estática y versiona la caché sin conexión.
- `.github/workflows/pages.yml` publica `dist/` en GitHub Pages.

Los iconos PNG ya están incluidos. Para regenerarlos de forma opcional, ejecuta `python3 scripts/generate-icons.py` con Pillow instalado.
