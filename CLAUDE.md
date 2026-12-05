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
- Los modelos 3D van como archivos aparte en `fuente/modelos/` para la web (`index.html`) y el artefacto (`salida/escuela.html`): esas páginas los bajan al entrar, así que no hay límite de 16 MB y las texturas pueden quedar en 1024 px. Cada archivo tiene que pesar menos de 15 MB. `Cirius_School.html` lleva todo adentro (un solo archivo, para la PC).
- El artefacto no sirve `.glb`: `construir.py` deja los modelos en base64 en `salida/modelos/*.txt`. Publicá `salida/escuela.html` con `root` = `salida` y `files` = cada `modelos/x.txt` (copiá la carpeta `salida` al scratchpad si hace falta).
  (gltf-transform: weld, simplify, resize de texturas, quantize) o separá los modelos en archivos aparte.

## Detalles técnicos que costó descubrir
- Animaciones: `anim.json` tiene clips muestreados a 20 fps para 27 huesos de Mixamo (`hr` = altura de cadera del esqueleto de origen).
  `makeClips(rest)` escala la cadera al personaje; `fitClip` saca las pistas de huesos que el modelo no tiene
  (si no, three.js mueve el cuerpo entero: la Girl Scout no tiene huesos de ojos).
- Los huesos se renombran `zb_<nombre>`. Algunos GLB traen un esqueleto por malla: se re-vinculan al primero.
- El monstruo gigante (`giant.glb`) tiene un esqueleto armado a mano en Blender con la animación Zombie Walk (de Mixamo, pasada por dirección de huesos y pesos geodésicos). `updGiant` avanza el clip según lo que se mueve.
- La reacción al spray usa cinemática inversa de dos huesos por brazo (`coverEyes`).
- iOS: no usar regex con lookbehind.
- Pruebas: Playwright con swiftshader es muy lento (2–8 fps); para capturar escenas con tiempo, usar cámara lenta (ver historial).

## Dónde está publicado
- El juego vive solo en este repositorio, con GitHub Pages (rama `main`, carpeta raíz):
  https://drsebastianmaldonado.github.io/Cirius-School-game/
- En el repositorio `practicas-arritmias-pediatricas` quedó solo `cirius/index.html`, un aviso de mudanza que redirige acá
  (para que no se rompa la app que se había instalado desde ese link). No vuelvas a poner el juego ahí.
- También hay un artefacto de claude.ai (publicar `salida/escuela.html`).
- Para publicar un cambio: armá con `herramientas/construir.py`, hacé commit en una rama, abrí un PR y mergealo vos mismo:
  el dueño quiere los cambios publicados.
