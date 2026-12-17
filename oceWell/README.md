# OceWell

Calculadora de perforación: volúmenes, strokes, píldora, cortes, viajes, casing, lodo, boyancia, presiones (mud cap, MAASP) y tamaño de hueco.

- `index.html`: la app completa en un solo archivo (versión 1.14). Se abre en cualquier navegador.
- `android/`: el proyecto del APK (una WebView que carga `index.html` sin conexión, con sus fuentes). Se arma con `android/build.sh`.
- `pc/OceWell-1.14-PC.html`: la versión para computador. Es la misma app con las fuentes adentro, así funciona sin internet. Se abre con doble clic en Chrome o Edge.
- `apk/OceWell-1.14.apk`: el APK listo para instalar (paquete `co.pozo.volumenes`, versionCode 21).

La firma del APK (`firma.jks`) no se guarda aquí. Sin ella no se puede publicar una versión que se instale encima de la actual.

## Guardar y abrir un pozo

En la página **Pozo y sarta**, al final, la tarjeta «Guardar o abrir un pozo» guarda los datos de todas las páginas en un archivo `.json` y lo vuelve a abrir. Ese archivo sirve en cualquier carpeta, navegador, PC o teléfono. En el APK, Android pregunta dónde guardar el archivo y cuál abrir.

## Tipo de pozo

En **Pozo y sarta**, «Tipo de pozo» (Inyector / Productor / Otro) y «Sección» (Superficie / Producción) llenan los diámetros de hueco, broca y casing con los valores de las hojas «Claves» y «Datos técnicos» del Excel. No cambian profundidades ni sarta, y se puede deshacer.
