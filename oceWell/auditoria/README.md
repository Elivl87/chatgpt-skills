# Auditoría matemática (1.18)

Recalcula cada módulo con fórmulas escritas aparte (sin usar el código de la app) y compara con las funciones de la app en pozos generados al azar: profundidad 800 a 12 000 ft, huecos de 6 1/8" a 17 1/2", con y sin liner, broca en fondo y fuera de fondo, sarta recortada, bomba triplex o duplex, MW 8.4 a 16 ppg.

    node aud.js  /ruta/index.html 4000   # Volúmenes, Tamaño de hueco, Píldora, Hoja de viaje, píldora pesada, Boyancia, Cortes, Lodo, MAASP, mud cap
    node aud2.js /ruta/index.html        # Bomba (varias bombas, HHP, carga en vástago), mezcla de lodos, Bajada de casing, strokes a una profundidad, prueba negativa

Necesita Node y Playwright. Resultado de la 1.19: todas las comparaciones iguales, incluida la caída de nivel con el modelo corregido (la de la 1.18 usaba el mismo modelo equivocado que la app y por eso no detectó el error) (diferencia relativa < 1e-14). La única excepción es la carga en el vástago: 0.0002 %, porque la app usa 0.7854 en vez de π/4.

Profundidades: lo que es volumen, longitud o strokes va en MD; lo que es presión hidrostática (MAASP, mud cap, prueba negativa) va en TVD. La caída de nivel de la hoja de viaje y la píldora pesada usan pies cerca de superficie, donde el pozo normalmente es vertical (MD = TVD).
