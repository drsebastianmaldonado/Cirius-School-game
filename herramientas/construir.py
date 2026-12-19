"""Arma Cirius School a partir del código fuente.

Uso (desde la carpeta del repositorio):
    python3 herramientas/construir.py

Genera:
    index.html          versión web / celular (la que publica GitHub Pages).
                        Los modelos 3D NO van adentro: se bajan de fuente/modelos/ al entrar.
    Cirius_School.html  versión para abrir con doble clic en la PC (todo adentro, un solo archivo)
    salida/escuela.html versión para el artefacto de claude.ai (no se sube al repositorio);
                        se publica junto con salida/modelos/*.txt (los modelos en base64,
                        porque el artefacto no sirve archivos .glb)
"""
import base64
import hashlib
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
    ('PCGLB', 'computer.glb'), # computadora vieja sin teclado (sala de computación; el teclado es keyboard.glb)
    ('HGLB', 'hoop.glb'),     # aro de básquet con tablero (gimnasio)
    ('BBGLB', 'ball.glb'),    # pelota de básquet
    ('EXGLB', 'explosion.glb'),
    ('EPGLB', 'electrical_panel.glb'),  # panel eléctrico del patio (caja de luz)
    ('PWGLB', 'power_cable.glb'),  # cable de corriente (cables de colores del panel)  # explosión final (forma de hongo de fuego)
    ('SMGLB', 'sheet_music.glb'),  # partitura abierta (sala de música)
    ('VNGLB', 'violin.glb'),   # violín con arco, arriba del piano de música
    ('SNGLB', 'snare.glb'),    # tambor con palillos (sala de música)
    ('NKGLB', 'nuke.glb'),     # bomba del patio (la X roja)
    ('GTGLB', 'guitar.glb'),   # guitarra criolla colgada (sala de música)
    ('FRGLB', 'fridge.glb'),   # heladera abierta (comedor)
    ('SPGLB', 'spray.glb'),    # lata de spray espanta-zombis
    ('CFGLB', 'cafetera.glb'), # cafetera con taza (sala de profesores)
    ('KYGLB', 'key.glb'),      # llave de la sala de profesores
    ('FDGLB', 'folder.glb'),   # carpetas (sala de profesores), cada una de un color
    ('MRGLB', 'espejo.glb'),   # espejo con marco (baños)
    ('CMGLB', 'comedor.glb'),  # mesa con bancos (comedor)
    ('BQGLB', 'botiquin.glb'), # botiquín (enfermería)
    ('BLGLB', 'balanza_lab.glb'), # balanza de platillos (laboratorio)
    ('TRGLB', 'tray.glb'),     # bandeja del comedor
    ('MLGLB', 'meals.glb'),    # 12 viandas de comida (comedor)
    ('KBGLB', 'keyboard.glb'), # teclado negro (computación, uno por compu)
    ('PRGLB', 'printer.glb'),  # impresora (computación)
    ('PHGLB', 'phone.glb'),    # teléfono con cable (dirección)
    ('TVGLB', 'tv.glb'),       # tele vieja con antena (portería; la lluvia de la pantalla la pone el juego)
    ('LTGLB', 'ceil_light.glb'),  # luz cuadrada de techo (aulas y pasillos)
    ('BP1GLB', 'mochila1.glb'),  # mochila 1 (aparece al azar en las sillas)
    ('BP2GLB', 'mochila2.glb'),  # mochila 2 (aparece al azar en las sillas)
    ('BP3GLB', 'mochila3.glb'),  # mochila 3 (aparece al azar en las sillas)
    ('BP4GLB', 'mochila4.glb'),  # mochila 4 (aparece al azar en las sillas)
    ('LKGLB', 'lockers.glb'),      # casilleros del pasillo
    ('SHGLB', 'bookshelf.glb'),    # biblioteca de madera con libros
    ('CKGLB', 'wall_clock.glb'),   # reloj de pared del aula (la hora sigue siendo la del acertijo)
    ('BDGLB', 'hospital_bed.glb'), # camilla de la enfermería
    ('TCGLB', 'trash.glb'),        # tacho de basura (aula y pasillos)
    ('TDGLB', 'teacher_desk.glb'), # escritorio del profesor (aula)
    ('SBGLB', 'scoreboard.glb'),   # marcador del gimnasio
    ('GRGLB', 'bleachers.glb'),    # gradas de madera del gimnasio
    ('CNGLB', 'candle.glb'),# vela de la biblioteca
    ('EXTGLB', 'extinguisher.glb'),# matafuegos (pasillo y pasillo de la carrera)
    ('LRGLB', 'lab_room.glb'),     # laboratorio amueblado completo (mesadas, mesas, sillas tiradas)
    ('SKGLB', 'skeleton.glb'),     # esqueleto de biología
    ('PTGLB', 'potions.glb'),      # pociones de colores sobre la mesada del laboratorio
    ('JRGLB', 'jar.glb'),          # frasco de vidrio del laboratorio
    ('EYGLB', 'eye.glb'),          # el ojo que flota adentro del frasco
    ('MPGLB', 'world_map.glb'),    # mapamundi enrollado del aula
]


# Texturas (fotos) que usa el juego
TEXTURAS = [
    ('FLOORJPG', 'piso_gimnasio.jpg'),  # madera del piso del gimnasio
    ('MENUJPG', 'menu_fondo.jpg'),      # fondo del menú principal
    ('DIBUJOSJPG', 'dibujos_aula.jpg'), # dibujos de chicos con la figura negra (pared del aula, hecho con ForgeGUI)
    ('MANOSJPG', 'cartel_manos.jpg'),   # cartel viejo con manos de sangre (pasillo, al lado del aula, hecho con ForgeGUI)
]


def leer(*partes, binario=False):
    ruta = os.path.join(*partes)
    with open(ruta, 'rb' if binario else 'r', **({} if binario else {'encoding': 'utf-8'})) as f:
        return f.read()


def b64(*partes):
    return base64.b64encode(leer(*partes, binario=True)).decode()


def armar(modelos_aparte=False, como_texto=False):
    plantilla = leer(FUENTE, 'juego', 'plantilla.html')
    banco = leer(FUENTE, 'juego', 'banco.js')
    carpeta_sonidos = os.path.join(FUENTE, 'sonidos')
    sonidos = {f[:-4]: b64(carpeta_sonidos, f) for f in sorted(os.listdir(carpeta_sonidos)) if f.endswith('.mp3')}
    partes = ['var SOUNDS=' + json.dumps(sonidos) + ';',
              'var ANIM=' + leer(FUENTE, 'modelos', 'anim.json') + ';']
    if modelos_aparte:
        rutas = {}
        for var, archivo in MODELOS:
            h = hashlib.md5(leer(FUENTE, 'modelos', archivo, binario=True)).hexdigest()[:8]
            if como_texto:  # el artefacto de claude.ai no sirve .glb: van en base64 dentro de un .txt
                rutas[var] = 'modelos/%s.txt?v=%s' % (archivo[:-4], h)
            else:
                rutas[var] = 'fuente/modelos/%s?v=%s' % (archivo, h)
        partes.append('var MODEL_FILES=' + json.dumps(rutas) + ';')
    else:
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
    web = armar(modelos_aparte=True)
    artefacto = armar(modelos_aparte=True, como_texto=True)
    os.makedirs(os.path.join(RAIZ, 'salida', 'modelos'), exist_ok=True)
    for var, archivo in MODELOS:
        with open(os.path.join(RAIZ, 'salida', 'modelos', archivo[:-4] + '.txt'), 'w') as f:
            f.write(b64(FUENTE, 'modelos', archivo))
    os.makedirs(os.path.join(RAIZ, 'salida'), exist_ok=True)
    salidas = {
        os.path.join(RAIZ, 'index.html'): pagina(CABEZA_WEB, web),
        os.path.join(RAIZ, 'Cirius_School.html'): pagina(CABEZA_PC, juego),
        os.path.join(RAIZ, 'salida', 'escuela.html'): artefacto,
    }
    for ruta, texto in salidas.items():
        with open(ruta, 'w', encoding='utf-8') as f:
            f.write(texto)
        print('%-60s %.2f MB' % (os.path.relpath(ruta, RAIZ), len(texto.encode('utf-8')) / 1e6))
    if len(web.encode('utf-8')) > 16_000_000:
        print('ATENCIÓN: salida/escuela.html pasa los 16 MB: el artefacto de claude.ai no lo va a aceptar.')
    for var, archivo in MODELOS:
        if os.path.getsize(os.path.join(FUENTE, 'modelos', archivo)) > 15_000_000:
            print('ATENCIÓN: %s pasa los 15 MB: el artefacto no lo va a aceptar.' % archivo)


if __name__ == '__main__':
    main()
