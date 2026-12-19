# OceWell

Calculadora de perforación: volúmenes, strokes, píldora, cortes, viajes, casing, lodo, boyancia, presiones (mud cap, MAASP) y tamaño de hueco.

- `index.html`: la app completa en un solo archivo (versión 1.20.1). Se abre en cualquier navegador.
- `android/`: el proyecto del APK (una WebView que carga `index.html` sin conexión, con sus fuentes). Se arma con `android/build.sh`.
- `pc/OceWell-1.20.1-PC.html`: la versión para computador. Es la misma app con las fuentes adentro, así funciona sin internet. Se abre con doble clic en Chrome o Edge.
- `apk/OceWell-1.20.1.apk`: el APK listo para instalar (paquete `co.pozo.volumenes`, versionCode 28).

La firma del APK (`firma.jks`) no se guarda aquí. Sin ella no se puede publicar una versión que se instale encima de la actual.

## Guardar y abrir un pozo

En la página **Pozo y sarta**, al final, la tarjeta «Guardar o abrir un pozo» guarda los datos de todas las páginas en un archivo `.json` y lo vuelve a abrir. Ese archivo sirve en cualquier carpeta, navegador, PC o teléfono. En el APK, Android pregunta dónde guardar el archivo y cuál abrir.

## Tipo de pozo

En **Pozo y sarta**, «Tipo de pozo» (Inyector / Productor / Otro) y «Sección» (Superficie / Producción) llenan los diámetros de hueco, broca y casing con los valores de las hojas «Claves» y «Datos técnicos» del Excel. No cambian profundidades ni sarta, y se puede deshacer.

## Hoja de viaje (1.15)

El resultado responde tres preguntas: cuánto llenar (o cuánto debe retornar) cada N paradas, herramienta por herramienta; qué pasa si no se llena (psi que se pierden y cuántas paradas se pueden sacar antes del límite); y el llenado de todo el viaje. El esquema muestra lo que sale, lo que pone el tanque de viaje, cuánto baja el nivel si no se llena y dónde está el límite.

## Broca fuera de fondo (1.16)

Volúmenes tiene arriba «¿Dónde está la broca?»: la profundidad de la broca (el mismo dato de Pozo y sarta) y dos botones, «En fondo» y «En la zapata». Superficie a broca, fondo arriba y circulación completa se calculan hasta la broca. «Ver strokes a otra profundidad» (antes «Profundidad de consulta») no mueve la broca: solo agrega un renglón a la lista.

## Sarta recortada al sacar (1.17)

Si la broca está fuera de fondo y la sarta no cabe hasta esa profundidad, la app la recorta por arriba, como sale en un viaje: primero el drill pipe, después el HWDP, y así hacia la broca. Todos los volúmenes, strokes, boyancia y la hoja de viaje usan lo que queda en el pozo, y Volúmenes dice qué salió y qué queda. Con la broca en fondo, una sarta más larga que el pozo sigue siendo un error de datos. El detalle «Volumen interno de la sarta» muestra cada herramienta con sus profundidades (de dónde a dónde), longitud × capacidad, bbl y stk.

## Auditoría y rótulos MD/TVD (1.18)

Todas las profundidades dicen si son MD o TVD. Los scripts de la auditoría matemática están en `auditoria/`.

## Hoja de viaje: tres correcciones (1.19)

1. Caída de nivel: al sacar, la sarta sube, así que el volumen que sale se reparte en el espacio que deja la herramienta que queda arriba (casing − su desplazamiento), no la que salió. Se calcula para cada vez que se llena y se muestra la peor. Las paradas sin llenar se calculan desde cada parada del viaje y vale el punto más exigente.
2. Integridad: los llenados reales guardan si la tubería iba seca o mojada (abierta o con flotador) y el teórico total. Si cambia, no se calculan diferencias y la app avisa por qué.
3. Alertas: avisa si la diferencia acumulada, o la de un renglón, pasa de una tolerancia en bbl (1 bbl si no se cambia), sin porcentaje.

## Revisión de los demás módulos (1.20)

1. Meter con flotador (cálculo): el llenado de la tubería cada N paradas usaba la capacidad de la herramienta de arriba (drill pipe) por N paradas. Las primeras que entran son broca, DC y HWDP, con mucho menos ID. Ahora se calcula con lo que entra en cada tramo y se muestra por herramienta.
2. Tamaño de hueco y tamaño de hueco con el casing (integridad): los strokes reales guardan la profundidad de la broca (o de la zapata del casing) y los pies de hueco abierto con que se contaron. Si cambian, no se calcula el hueco y la app avisa, con botones para confirmar los strokes o borrarlos. Corregir datos de bomba o de sarta no los invalida.
3. MAASP (alertas): con menos de 0.5 ppg entre la prueba y el lodo actual, la ficha dice «Margen pequeño» y hay un aviso, igual que el esquema. Antes la ficha quedaba en verde.

Bomba, Volúmenes, Píldora, Cortes, Bajada de casing, Lodo, Boyancia, Mud cap y Prueba negativa se revisaron sin hallazgos. `auditoria/aud.js` ahora también comprueba el llenado al meter con flotador.

## Aviso de strokes más claro (1.20.1)

El aviso de strokes de otra posición muestra una tabla corta (al anotarlos / ahora) en vez de un párrafo largo. «Son de ahora» y «Borrar strokes» quedan lado a lado; borrar va en rojo y pide «Sí, borrar». La ficha del hueco dice que los strokes son de otra posición.
