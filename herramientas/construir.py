"""Arma Cirius School a partir del código fuente.

Uso (desde la carpeta del repositorio):
    python3 herramientas/construir.py

Genera:
    index.html          versión web / celular (la que publica GitHub Pages)
    Cirius_School.html  versión para abrir con doble clic en la PC
    salida/escuela.html versión para el artefacto de claude.ai (no se sube al repositorio)
"""
import base64
import json
import os

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FUENTE = os.path.join(RAIZ, 'fuente')

# Modelos 3D: nombre de la variable que usa el juego -> archivo
MODELOS = [
    ('ZGLB', 'girl.glb'),     # zombi Girl Scout
    ('TGLB', 'teacher.glb'),  # maestra zombi
    ('SGLB', 'statue.glb'),   # zombi estatua
    ('WGLB', 'wraith.glb'),   # espectro encapuchado (ventanas, espejos, sustos)
    ('GGLB', 'giant.glb'),    # monstruo gigante de la persecución final
    ('VGLB', 'remy.glb'),     # el jugador (escena del cerebro)
    ('PGLB', 'piano.glb'),    # piano de la sala de música
    ('DGLB', 'desk.glb'),     # pupitre con silla (pupitres y sillas sueltas)
    ('WINGLB', 'window.glb'), # ventana vieja con persianas (todas las ventanas)
    ('YGLB', 'yard.glb'),     # muro con rejas que cierra el patio
    ('MDGLB', 'metaldoor.glb'),  # puerta de metal doble (la salida, lleva a la carrera)
    ('ADGLB', 'aula_door.glb'),  # puerta de las aulas
    ('BGLB', 'board.glb'),    # pizarrón del aula
    ('PCGLB', 'computer.glb'), # computadora vieja con teclado (sala de computación)
    ('HGLB', 'hoop.glb'),     # aro de básquet con tablero (gimnasio)
    ('BBGLB', 'ball.glb'),    # pelota de básquet
    ('EXGLB', 'explosion.glb'),  # explosión final (forma de hongo de fuego)
    ('LTGLB', 'ceil_light.glb'),  # luz cuadrada de techo (aulas y pasillos)
]


# Texturas (fotos) que usa el juego
TEXTURAS = [
    ('FLOORJPG', 'piso_gimnasio.jpg'),  # madera del piso del gimnasio
    ('MENUJPG', 'menu_fondo.jpg'),      # fondo del menú principal
]


def leer(*partes, binario=False):
    ruta = os.path.join(*partes)
    with open(ruta, 'rb' if binario else 'r', **({} if binario else {'encoding': 'utf-8'})) as f:
        return f.read()


def b64(*partes):
    return base64.b64encode(leer(*partes, binario=True)).decode()


def armar():
    plantilla = leer(FUENTE, 'juego', 'plantilla.html')
    banco = leer(FUENTE, 'juego', 'banco.js')
    carpeta_sonidos = os.path.join(FUENTE, 'sonidos')
    sonidos = {f[:-4]: b64(carpeta_sonidos, f) for f in sorted(os.listdir(carpeta_sonidos)) if f.endswith('.mp3')}
    partes = ['var SOUNDS=' + json.dumps(sonidos) + ';',
              'var ANIM=' + leer(FUENTE, 'modelos', 'anim.json') + ';']
    for var, archivo in MODELOS:
        partes.append('var %s="%s";' % (var, b64(FUENTE, 'modelos', archivo)))
    for var, archivo in TEXTURAS:
        partes.append('var %s="%s";' % (var, b64(FUENTE, 'texturas', archivo)))
    return plantilla.replace('/*ASSETS*/', '\n'.join(partes)).replace('/*BANCO*/', banco)


INICIO_BODY = '<section id="start" class="screen">'

CABEZA_WEB = '''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#08090a">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Cirius School">
<link rel="manifest" href="manifest.json?v=2">
<link rel="icon" type="image/png" href="icono-192.png?v=2">
<link rel="apple-touch-icon" href="icono-apple.png?v=2">
'''

CABEZA_PC = '''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
'''


def pagina(cabeza, cuerpo):
    return cabeza + cuerpo.replace(INICIO_BODY, '</head><body>\n' + INICIO_BODY, 1) + '\n</body>\n</html>\n'


def main():
    juego = armar()
    os.makedirs(os.path.join(RAIZ, 'salida'), exist_ok=True)
    salidas = {
        os.path.join(RAIZ, 'index.html'): pagina(CABEZA_WEB, juego),
        os.path.join(RAIZ, 'Cirius_School.html'): pagina(CABEZA_PC, juego),
        os.path.join(RAIZ, 'salida', 'escuela.html'): juego,
    }
    for ruta, texto in salidas.items():
        with open(ruta, 'w', encoding='utf-8') as f:
            f.write(texto)
        print('%-60s %.2f MB' % (os.path.relpath(ruta, RAIZ), len(texto.encode('utf-8')) / 1e6))
    if len(juego.encode('utf-8')) > 16_000_000:
        print('ATENCIÓN: salida/escuela.html pasa los 16 MB: el artefacto de claude.ai no lo va a aceptar.')


if __name__ == '__main__':
    main()
