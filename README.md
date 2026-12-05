# Cirius School

Sala de escape de terror en 3D que se juega en el navegador (PC, tablet o celular).
Te quedaste dormido en el aula de 6°C de una escuela abandonada: para salir hay que
resolver acertijos sala por sala mientras te persiguen una zombi, una maestra zombi,
una estatua en el hall que camina hacia vos si no la iluminás con la linterna y, al final, un monstruo gigante.

## Jugar

- **En el navegador o en el celular:** abrí `index.html` desde la página de GitHub Pages de este repositorio.
  En el celular se puede instalar con un ícono ("Agregar a pantalla de inicio") y se abre a pantalla completa.
- **En la PC sin internet:** bajá `Cirius_School.html` y abrilo con doble clic.

Tareas especiales:

- **Spray:** al resolver un cuarto aparece el spray, pero está trabado. Hay que pasar por encima y destrabarlo con la tarea de la lupa (apretar «¡Ahora!» en la zona verde).
- **Bomba:** en el laboratorio hay dos tareas, la mesa de química (separar tres líquidos en tres frascos) y la caja de repuestos (poner cada pieza en su lugar). Sin la bomba armada no se abre la puerta de salida; al escapar, la bomba hace volar la escuela.

Antes de empezar se elige:

- **Modo:** *Valiente* (con screamers) o *Tranqui* (sin screamers).
- **Duración:** *Completa* (todas las salas, 1 a 2 horas) o *Rápida* (3 salas menos y 2 acertijos por sala, menos de 1 hora).
- **Gráficos:** *Livianos* (celulares) o *Altos* (PC).

### Controles

| Acción | PC | Celular / tablet |
|---|---|---|
| Caminar | W A S D o flechas | joystick de abajo a la izquierda |
| Mirar | mover el mouse | deslizar el dedo |
| Correr | SHIFT (en la persecución final corrés solo) | botón CORRER |
| Saltar (persecución final) | barra espaciadora | botón SALTAR |
| Revisar / esconderse | clic | botón Revisar |
| Spray espanta-zombis | F | botón SPRAY |
| Linterna | L | botón Linterna |
| Mapa | M | botón Mapa |

## Cómo está armado

```
index.html              juego listo para la web (lo arma herramientas/construir.py)
Cirius_School.html      juego listo para la PC (mismo contenido, un solo archivo)
manifest.json, icono-*  ícono y datos para instalarlo en el celular
fuente/
  juego/plantilla.html  todo el código del juego (Three.js r128, sin frameworks)
  juego/banco.js        banco de preguntas (geografía, historia, lengua, ciencias, inglés, cultura, acertijos)
  modelos/              personajes 3D ya optimizados (.glb) y animaciones (anim.json)
  sonidos/              efectos de sonido (.mp3)
herramientas/
  construir.py          arma index.html y Cirius_School.html a partir de fuente/
  togltf2.js            convierte personajes FBX de Mixamo a .glb livianos
  extract3.js           agrega una animación de Mixamo (FBX) a anim.json
pruebas/                pruebas automáticas con Playwright
```

Los modelos, las animaciones, los sonidos y las preguntas se meten **adentro** del HTML final,
así el juego funciona como un solo archivo (solo la librería Three.js se baja de internet).

### Armar el juego después de un cambio

```
python3 herramientas/construir.py
```

No hace falta instalar nada. Si `salida/escuela.html` pasa los 16 MB, avisa: es el límite del artefacto de claude.ai.

### Correr las pruebas

Necesitan Node.js y Playwright con Chromium:

```
cd pruebas
npm install three@0.128.0 playwright
node salas.js "$(pwd)/../salida/escuela.html"
```

## Créditos

- Personajes y animaciones de **Mixamo** (Adobe): la zombi Girl Scout, la maestra zombi, Remy y las animaciones.
- Monstruo gigante generado con **Tripo3D** y aportado por el autor.
- Espectro encapuchado, zombi estatua, ventana, pupitre, piano, silla, muro con rejas del patio, puerta de las aulas, puerta de metal de la salida, pizarrón, computadoras, aro y pelota de básquet: modelos aportados por el autor.
- Foto del menú principal: hecha con IA por el autor.
- Gráficos 3D con **Three.js**.
- Resto del juego (escuela, acertijos, puzzles, música de persecución, texturas) hecho con código.
