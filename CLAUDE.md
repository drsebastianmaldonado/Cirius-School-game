# Instrucciones para Claude: Cirius School

## Con quién trabajás
- El dueño no es programador. Hablale en español rioplatense (vos), simple y sin jerga, con pasos cortos ("tocá tal cosa").
- El juego lo juega su hijo de 12 años. Si te escribe el hijo, tratalo con la misma amabilidad.
- No pongas datos personales del dueño en archivos: este repositorio es público.
- No uses personajes, nombres ni escenarios de juegos o franquicias existentes.

## Cómo está armado
- Todo el código está en `fuente/juego/plantilla.html` (JS sin frameworks, Three.js r128 desde cdnjs + GLTFLoader de jsdelivr).
- `herramientas/construir.py` inserta sonidos, animaciones, modelos (base64) y el banco de preguntas en la plantilla
  (marcas `/*ASSETS*/` y `/*BANCO*/`) y genera `index.html` (web/celular), `Cirius_School.html` (PC) y `salida/escuela.html` (artefacto).
- Después de cualquier cambio en `fuente/`, corré `python3 herramientas/construir.py` y subí también `index.html` y `Cirius_School.html`.
- El juego tiene que quedar por debajo de 16 MB (límite del artefacto de claude.ai). Hoy pesa ~15,3 MB: antes de agregar modelos, achicalos
  (gltf-transform: weld, simplify, resize de texturas, quantize) o separá los modelos en archivos aparte.

## Detalles técnicos que costó descubrir
- Animaciones: `anim.json` tiene clips muestreados a 20 fps para 27 huesos de Mixamo (`hr` = altura de cadera del esqueleto de origen).
  `makeClips(rest)` escala la cadera al personaje; `fitClip` saca las pistas de huesos que el modelo no tiene
  (si no, three.js mueve el cuerpo entero: la Girl Scout no tiene huesos de ojos).
- Los huesos se renombran `zb_<nombre>`. Algunos GLB traen un esqueleto por malla: se re-vinculan al primero.
- El monstruo gigante es una malla sin esqueleto: se mueve con balanceo por código (`updGiant`).
- La reacción al spray usa cinemática inversa de dos huesos por brazo (`coverEyes`).
- iOS: no usar regex con lookbehind.
- Pruebas: Playwright con swiftshader es muy lento (2–8 fps); para capturar escenas con tiempo, usar cámara lenta (ver historial).

## Dónde está publicado
- Este repositorio, con GitHub Pages (rama `main`, carpeta raíz).
- También hay una copia en el repositorio `practicas-arritmias-pediatricas`, carpeta `cirius/` (es la que está instalada en el celular del hijo).
  Si cambiás el juego, actualizá las dos: copiá `index.html` a `cirius/index.html` de ese repositorio y subí `CACHE_VERSION` en su `sw.js`.
- Y un artefacto de claude.ai (publicar `salida/escuela.html`).
