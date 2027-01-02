"""Portadas de los artículos de las ediciones 1 a 10 e ilustraciones de autores (2027-01-02, uso único).

Cada portada es la imagen principal de la primera hoja, en su resolución original y sin los textos encimados.
  PORTADAS: por orden de edición y de sumario, (rango entre las imágenes más visibles | recorte de la hoja, descripción)
  ILUSTRACIONES: autor → (pieza, hoja, n.º de imagen); las dibujó Micaela De Iacovo (sumarios 8 y 9)
"""
import glob, json, re
import pymupdf
from PIL import Image, ImageChops
q = lambda s: json.dumps(s, ensure_ascii=False)
CREMA = (255, 252, 229)
PORTADAS = [
 (0,'Un músico con guitarra eléctrica delante de una bandera de Estados Unidos.'),
 (0,'Manos que levantan libros con letras escritas sobre las tapas.'),
 (0,'Dos bomberos de espaldas frente a un incendio forestal.'),
 (0,'Donald Trump de perfil, hablando ante un micrófono.'),
 (0,'Un hombre encapuchado, con pipa, conversa con otro de anteojos.'),
 (0,'Retrato en blanco y negro de una mujer de pelo corto que sostiene un gato.'),
 (0,'Detalle de una pintura: dos cuerpos desnudos y una fruta dorada que pasa de mano en mano.'),
 (0,'Pintura de una calle al atardecer bajo una lluvia de papeles de colores.'),
 (0,'Dibujo animado: un cerdo aviador saluda desde la cabina de un avión rojo.'),
 (0,'Imagen satelital de Australia y las islas que la rodean.'),
 (0,'Grabado antiguo de dos mujeres piratas armadas, con barcos detrás.'),
 (0,'Un hombre de negro, de pie en un campo amarillo.'),
 (0,'Retrato de un hombre de anteojos junto a la tapa de un libro.'),
 (0,'Dibujo en tinta de un perro, con manchas celestes y rosadas.'),
 (0,'Margaritas en primer plano, en blanco y negro.'),
 (0,'Collage de un policía de espaldas y una ambulancia.'),
 (0,'Un gato blanco y negro sobre una roca, contra el cielo azul.'),
 (0,'Ilustración en tonos rojizos de pasajeros amontonados en un transporte público.'),
 (0,'Pintura de una mujer de negro que mira con binoculares desde un palco.'),
 (0,'Resplandor rojo intenso sobre siluetas oscuras.'),
 (0,'Pintura de una manifestación con banderas rojas.'),
 (0,'Páginas de un libro antiguo en chino, abierto.'),
 (0,'Persona de espaldas envuelta en la bandera de Myanmar, en la entrada de un edificio.'),
 (0,'Grabado antiguo de figuras encadenadas.'),
 (0,'Bandera de Myanmar sobre la silueta de un templo.'),
 (0,'Degradé de grises cortado por una franja negra vertical.'),
 (0,'Ejemplar gastado de «Crimen y castigo».'),
 ((.495,.24,.908,.645),'Collage con una planta de mandarinas.'),
 ((.55,.36,.93,.72),'Collage con el retrato antiguo de una mujer y papeles manuscritos.'),
 ((.085,.17,.55,.797),'Huellas en la arena de una playa.'),
 (0,'Collage con flores secas, papel envejecido y los ojos de una persona.'),
 (0,'Árboles de hojas anaranjadas contra el cielo.'),
 ((.555,.285,.93,.75),'Cielo nublado al atardecer sobre una avenida.'),
 (0,'Vajilla sucia apilada en una pileta de cocina.'),
 (0,'Collage con una niña que lee y los ojos de una mujer.'),
 (0,'Collage con una escultura de dos amantes, un semáforo y un corazón que dice «Error».'),
 (0,'Ilustración de una chica sentada frente a una pantalla, en tonos violetas.'),
 (0,'Una actriz sentada en escena, rodeada de libros.'),
 (0,'Una mujer celebra al aire libre con un marco violeta decorado.'),
 (0,'Bandera de Ucrania sobre una ciudad abandonada, con una central nuclear al fondo.'),
 (0,'Collage con una mariposa, un ojo y textos manuscritos.'),
 (0,'Grabado antiguo de un laboratorio de química, con una mujer que toma notas.'),
 (0,'Foto antigua de mujeres con sombrero y cananas, a caballo.'),
 (0,'Collage con el dibujo de un colectivo y la foto de un atardecer.'),
 (0,'Pintura oscura de una figura de espaldas.'),
 (0,'Marco de papel envejecido cubierto de letras sueltas.'),
 (1,'Grabado azul y blanco de dos caballos con estrellas.'),
 (1,'Tapa del libro «Los tres piqueteros».'),
 ((0,.31,1,.565),'Ilustración de un aula vacía cubierta de vegetación, en tonos verdes.'),
 (0,'Ornamento antiguo con una figura femenina entre hojas.'),
 (0,'La escritora Han Kang rodeada de tapas de sus libros.'),
 (0,'Una mujer sonríe dentro de un marco que dice «Me recibí de historiadora».'),
 (0,'Músicos en vivo sobre un escenario con luces violetas.'),
 ((0,.31,1,.705),'Columna de humo sobre una cadena de montañas.'),
 (0,'Dos mujeres acarician a un caballo.'),
 (0,'Collage de titulares de diarios, en tonos oscuros.'),
 (1,'Ilustración en sepia de una figura sin rostro sentada a una mesa.'),
 (0,'Una llama ilumina en la oscuridad el pecho de una persona.'),
 (0,'Collage con una foto antigua, una mano y flores.'),
 (0,'Collage con los ojos de una mujer rodeados de flores.'),
 (0,'Collage de un colectivo de la línea 161 entre manos y edificios.'),
 (0,'Frente del edificio del CUSAM, con una puerta azul.'),
 (0,'Escena de la película «Monsters, Inc.», con Mike y Sulley.'),
 (0,'Una mano sostiene un cuaderno manuscrito.'),
 (0,'Soldados entre edificios destruidos.'),
 (0,'Pintura de Saturno devorando a su hijo.'),
 (0,'Pintura de un combate entre piratas en una playa.'),
 (0,'Collage de un hombre con un televisor antiguo en lugar de cabeza.'),
 (0,'Una niña frente a una torta de cumpleaños.'),
 (0,'Dos tazas de café con sombras largas.'),
 (0,'Escultura de un ángel en blanco y negro.'),
 (1,'Collage de un rostro que grita.'),
 (0,'Collage de una persona que escribe con una hoja naranja en lugar de cabeza.'),
 (0,'Una persona con sombrero de tela camuflada entre la vegetación.'),
 (0,'Collage de una figura rodeada de ornamentos dorados y fotografías.'),
 (0,'Una mujer de negro entre telas y flores gigantes.'),
 (0,'Dos cocineras preparan comida en una cocina.'),
 (1,'Pintura de una figura roja dentro de un auto.'),
 (0,'Pintura de una mujer cubierta con un manto claro.'),
 (2,'Dibujo colonial de Guamán Poma de Ayala con personas que bailan.'),
 (0,'Pintura del interior de una fábrica con obreros junto a las máquinas.'),
 (0,'Escultura soviética y banderas rojas.'),
 ((.3,0,1,.33),'Dos ventanas en penumbra, con un reloj de bolsillo y un busto con sombrero.'),
 (1,'Multitud en una plaza con el Obelisco de fondo.'),
 (1,'Pintura de una pareja vestida de negro que se abraza.'),
 (0,'Una mujer mayor de espaldas, sentada junto a una ventana.'),
 (0,'Ilustración circular de un rostro rodeado de rosas, en gris y rojo.'),
 (0,'Una manzana en una rama, con una torre de petróleo detrás.'),
 (0,'Cartel amarillo que dice «Exit 8».'),
 (0,'Grupo de chicas, chicos y adultos en una biblioteca popular, con globos.'),
 (0,'Un títere iluminado por una luz cálida en la oscuridad.'),
 (0,'Grabado de personas esclavizadas en la cubierta de un barco.'),
 (0,'Detalle de una pintura de Klimt con telas doradas.'),
 (1,'Viñeta de historieta en blanco y negro con tres figuras bajo la nieve.'),
 (0,'Ilustración de tres cuerpos entrelazados, en amarillo, verde y rojo.'),
 (0,'Ilustración de un rostro en penumbra roja con un ojo brillante.'),
 (0,'Dos siluetas anaranjadas caminan bajo un cielo azul.'),
 (0,'Collage en blanco y negro de manos y un rostro cortado.'),
 (1,'Manifestación frente al Congreso con una bandera que dice «INTI hay industria nacional».'),
 (0,'Pintura barroca de mujeres que conversan.'),
 (0,'Afiche de la película «Obsession».'),
 (0,'Manifestación con banderas de Montoneros, en blanco y negro.'),
 (0,'Un joven sonríe frente a un micrófono, con una biblioteca detrás.'),
 (0,'Frente de un centro de salud comunitario con un mural de un ojo.'),
 (0,'Estatua de la Libertad con la ciudad de Nueva York detrás.'),
 (0,'Retratos en blanco y negro de Albert Camus y Hannah Arendt.'),
 (0,'Público en un recital, en blanco y negro.'),
 (0,'Ilustración de un grupo de amigos abrazados.'),
 (0,'Cardumen de peces violetas sobre fondo lila.'),
 (0,'Vereda arbolada con rejas.'),
 (0,'Flores desenfocadas en colores saturados.'),
 ((.5,.8,1,.93),'Ramo de peonías, en tonos rosados y violetas.'),
 (0,'Ilustración de un edificio en ruinas bajo un sol rojo, con siluetas de personas.'),
 (0,'Luces de colores en movimiento en la oscuridad.'),
 (0,'Pintura de dos siluetas oscuras de espaldas.'),
 (0,'Dos manos que están por tocarse, como en «La creación de Adán».'),
 (1,'Carteles de una protesta que dicen «Universidad de los trabajadores».'),
]
ILUSTRACIONES = {  # autor: (pieza, hoja desde 0, n.º de imagen en la hoja)
    'maria-carolina-lopez-benitez': ('src/content/ediciones/8/articulos/habitando-mensa-un-lugar-de-encuentro-de-diversidades', 1, 6),
    'camila-dell-aquila': ('src/content/ediciones/8/articulos/la-patologia-del-territorio-espacio-infancia-y-horror-en', 0, 4),
    'alejandra-suarez-leguizamon': ('src/content/ediciones/8/articulos/la-doble-trama-de-antigona-destino-tragico-y-conflicto', 0, 4),
    'luciana-castillo': ('src/content/ediciones/8/articulos/mujeres-en-el-mundo-andino-voz-cuerpo-y-representacion-en', 0, 6),
    'agustin-salariato': ('src/content/ediciones/8/articulos/de-grozni-a-kiev-las-guerras-de-putin-por-mantener-la', 0, 34),
    'micaela-de-iacovo': ('src/content/ediciones/8/articulos/desidia', 0, 6),
    'maite-sebastiani': ('src/content/ediciones/8/articulos/la-carta-de-la-abuela', 0, 5),
    'candelaria-corrales': ('src/content/ediciones/8/articulos/rewrite-de-en-el-desierto-de-stephen-crane', 0, 5),
    'lucero-descalzi': ('src/content/ediciones/8/articulos/exit-8-ignorar-la-anomalia-alerta-spoiler', 0, 17),
    'gaston-jerez': ('src/content/ediciones/9/articulos/una-biblioteca-en-el-corazon-del-barrio-la-catanga', 1, 2),
    'luciana-papazian': ('src/content/ediciones/9/articulos/la-maquina-despobladora-un-espectaculo-vivo-una-formacion', 1, 2),
    'carmen-figuera': ('src/content/ediciones/9/articulos/representacion-femenina-en-ruben-dario-naturaleza-erotismo', 0, 2),
    'josefina-casablanca': ('src/content/ediciones/9/articulos/potencialidad-narrativa-del-comic-para-transmitir-el-trauma', 0, 4),
    'gian-luca-steffanoli': ('src/content/ediciones/9/articulos/las-alas-del-fin-del-mundo', 0, 1),
    'olivia-marin': ('src/content/ediciones/9/articulos/soledad-post-vos', 0, 1),
    'micaela-coronel': ('src/content/ediciones/9/articulos/el-inti-se-defiende', 0, 9),
    'paloma-barroso': ('src/content/ediciones/9/articulos/habladurias-irresistibles', 0, 1),
}

def capa(d, info, fondo=CREMA):
    """Imagen original; si tiene transparencia, sobre papel crema (o con alfa si fondo es None)."""
    x = info['xref']; p = pymupdf.Pixmap(d, x)
    if p.n - p.alpha > 3: p = pymupdf.Pixmap(pymupdf.csRGB, p)
    if p.alpha: p = pymupdf.Pixmap(p, 0)
    im = Image.frombytes('L' if p.n == 1 else 'RGB', (p.width, p.height), p.samples).convert('RGB')
    sm = d.xref_get_key(x, 'SMask')
    if sm[0] == 'xref':
        m = pymupdf.Pixmap(d, int(sm[1].split()[0])); a = Image.frombytes('L', (m.width, m.height), m.samples if m.n == 1 else pymupdf.Pixmap(m, 0).samples).resize(im.size)
        if fondo is None: im.putalpha(a); return im
        b = Image.new('RGB', im.size, fondo); b.paste(im, (0, 0), a); im = b
    return im

def main():
    arts = []
    for f in glob.glob('src/content/ediciones/*/articulos/*.md'):
        t = open(f, encoding='utf-8').read(); e = int(f.split('/')[3])
        if 'la-galeria' in t or 'estado: borrador' in t or e == 11: continue
        arts.append((e, int(re.search(r'orden: (\d+)', t).group(1)), f[:-3]))
    arts.sort(); assert len(arts) == len(PORTADAS), (len(arts), len(PORTADAS))
    for (e, o, f), (r, alt) in zip(arts, PORTADAS):
        d = pymupdf.open(f + '.pdf'); pg = d[0]; R = pg.rect
        if isinstance(r, tuple):
            x = pg.get_pixmap(dpi=200, clip=pymupdf.Rect(r[0] * R.width, r[1] * R.height, r[2] * R.width, r[3] * R.height))
            im = Image.frombytes('RGB', (x.width, x.height), x.samples)
        else:
            inf = pg.get_image_info(xrefs=True)
            vis = lambda b: (pymupdf.Rect(b) & R).get_area() / R.get_area() if pymupdf.Rect(b).intersects(R) else 0
            i = inf[sorted([(vis(i['bbox']), k) for k, i in enumerate(inf) if i['width'] * i['height'] > 60000], reverse=True)[r][1]]
            b = i['bbox']
            if i['xref']:
                im = capa(d, i); fx, fy = im.width / (b[2] - b[0]), im.height / (b[3] - b[1])
                im = im.crop((round((max(b[0], 0) - b[0]) * fx), round((max(b[1], 0) - b[1]) * fy), round((min(b[2], R.width) - b[0]) * fx), round((min(b[3], R.height) - b[1]) * fy)))
            else:
                x = pg.get_pixmap(dpi=200, clip=pymupdf.Rect(b) & R); im = Image.frombytes('RGB', (x.width, x.height), x.samples)
        # Recorta los márgenes de papel vacío.
        cj = ImageChops.difference(im, Image.new('RGB', im.size, CREMA)).convert('L').point(lambda v: 255 if v > 40 else 0).getbbox()
        if cj: im = im.crop(cj)
        im.thumbnail((1400, 1400)); im.save(f + '-portada.jpg', quality=86, optimize=True, progressive=True)
        t = re.sub(r'\nportada: .*\nportada_alt: .*', '', open(f + '.md', encoding='utf-8').read())
        t = t.replace('\nestado:', f"\nportada: ./{f.split('/')[-1]}-portada.jpg\nportada_alt: {q(alt)}\nestado:", 1)
        open(f + '.md', 'w', encoding='utf-8').write(t)
    for aut, (f, hoja, k) in ILUSTRACIONES.items():
        d = pymupdf.open(f + '.pdf'); i = d[hoja].get_image_info(xrefs=True)[k]; im = capa(d, i, None)
        if aut == 'carmen-figuera': im = im.crop((0, round(im.height * .3), im.width, im.height))  # sin el usuario de Instagram
        im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()); im.thumbnail((400, 400))
        im.save(f'src/content/autores/{aut}.webp', quality=90)
        p = f'src/content/autores/{aut}.md'; t = open(p, encoding='utf-8').read(); n = re.search(r'nombre: "(.*)"', t).group(1)
        if 'ilustracion:' not in t:
            a, b, c = t.partition('\n---'); open(p, 'w', encoding='utf-8').write(f'{a}\nilustracion: ./{aut}.webp\nilustracion_alt: {q(f"Retrato ilustrado de {n}.")}{b}{c}')

if __name__ == '__main__': main()
