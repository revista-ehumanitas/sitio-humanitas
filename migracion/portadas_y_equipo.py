"""Uso único (2027-01-02): portadas de los artículos de la edición 11, sacadas de la primera hoja de cada PDF."""
import io, json, re
import pymupdf
from PIL import Image
q = lambda s: json.dumps(s, ensure_ascii=False)
A = 'src/content/ediciones/11/articulos/'
P = {
 'dos-hombres-mismo-proposito-el-caso-de-hermocrates-y-el-rey': (0, 'Dos bustos de mármol enfrentados de perfil, muy cerca uno del otro.'),
 'mas-alla-del-humanismo-el-biocosmismo-y-el-proyecto-de-la': (0, 'Afiche soviético con una figura dorada que vuela por el espacio sosteniendo una estrella.'),
 'la-estetica-del-poder-cuerpo-imagen-y-representacion-en-la': (0, 'Ilustración de un hombre de campera de cuero con un brazo en alto, delante de un león que ruge y una bandera argentina.'),
 'ver-lo-que-ya-estaba-ahi-efemerides-y-memoria-en-la-escuela': (0, 'Retratos en blanco y negro de una mujer joven y de un hombre con anteojos.'),
 'poeticas-e-insumisas-las-escrituras-de-sor-juana-y-gabriela': (0, 'Collage con un grabado antiguo de un rostro, hojas y fondos rojos y amarillos.'),
 'valle-inquietante': (0, 'Máscara de madera rojiza con rasgos humanos sobre fondo negro.'),
 'prohibido-contradecir-al-senorito': (0, 'Muchas huellas digitales en tinta negra y una sola en rojo.'),
 'la-fisica-de-tu-abrazo': (0, 'Pintura de dos antebrazos que se envuelven sin tocarse, sobre fondo negro.'),
 'me-ve-me-conoce': (0, 'Ilustración de una calle de noche bajo la lluvia: una persona de espaldas frente a un puesto iluminado.'),
 'vine-por-ti-y-no-te-encontre': (0, 'Fachada en penumbra con ventanas iluminadas; en una se recorta la silueta de una persona.'),
 'una-escena-triste-pero-real': (0, 'Pasillo oscuro y vacío, con una hilera de ventanas.'),
 'sobre-bibliotecas-heredadas-y-la-creacion-de-vinculos': (0, 'Hilera de libros de lomos violetas, turquesas y rojizos en un estante.'),
 'la-servidumbre-de-la-inteligencia-artificial-la-formacion': (0, 'Ilustración de robots en fila y una mano mecánica en primer plano.'),
 'xi-simposio-iberoamericano-de-historia-de-la-cartografia': (0, 'Grupo numeroso de personas que posa en un salón.'),
 'habitar-la-universidad-redes-academicas-sociabilidades-y': (0, 'Afiche de la película «El estudiante», con el rostro de un joven en tonos rojos.'),
 'dos-dias-una-noche': (0, 'Afiche de la película «Dos días, una noche»: una mujer de remera rosa delante de un grupo de trabajadores.'),
}
# Imágenes que la hoja muestra cortadas: se usa el original, encuadrado a mano (izquierda, arriba, derecha, abajo).
ENTERAS = {'la-fisica-de-tu-abrazo': (0, .22, 1, .8), 'me-ve-me-conoce': (0, .62, 1, .98), 'una-escena-triste-pero-real': (0, .22, 1, .62), 'vine-por-ti-y-no-te-encontre': (.15, .25, 1, .95)}
for s, (k, alt) in P.items():
    d = pymupdf.open(f'{A}{s}.pdf'); pg = d[0]; R = pg.rect
    i = [i for i in pg.get_image_info(xrefs=True) if pymupdf.Rect(i['bbox']).get_area() > R.get_area() * .05][k]
    pix = pymupdf.Pixmap(d, i['xref'])
    if pix.n - pix.alpha > 3: pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
    if pix.alpha: pix = pymupdf.Pixmap(pix, 0)
    im = Image.frombytes('L' if pix.n == 1 else 'RGB', (pix.width, pix.height), pix.samples).convert('RGB')
    x0, y0, x1, y1 = i['bbox']; fx, fy = im.width / (x1 - x0), im.height / (y1 - y0)
    im = im.crop([round(v * (im.width if n % 2 == 0 else im.height)) for n, v in enumerate(ENTERAS[s])]) if s in ENTERAS else im.crop((round((max(x0, 0) - x0) * fx), round((max(y0, 0) - y0) * fy), round((min(x1, R.width) - x0) * fx), round((min(y1, R.height) - y0) * fy)))
    im.thumbnail((1400, 1400)); im.save(f'{A}{s}-portada.jpg', quality=88, optimize=True)
    f = f'{A}{s}.md'; t = open(f, encoding='utf-8').read()
    t = re.sub(r'\nportada: .*\nportada_alt: .*', '', t)
    if '\nportada:' not in t: t = t.replace('\nestado:', f'\nportada: ./{s}-portada.jpg\nportada_alt: {q(alt)}\nestado:', 1)
    open(f, 'w', encoding='utf-8').write(t)
