#!/usr/bin/env python3
"""Reemplaza los PDF de las ediciones por versiones de mejor calidad y regenera lo que sale de ellos.

Uso:  python3 migracion/reemplazar_pdf.py CARPETA   (CARPETA contiene 1.pdf … 11.pdf; requiere pymupdf y Pillow)

Por edición: PDF completo, portada, PDF de cada pieza y obras de La Galería (ver migracion/galeria.py).
No toca los textos de las demás fichas (resúmenes, poemas, palabras clave): solo su número de «orden».
"""
import csv, glob, io, json, os, re, shutil, subprocess, sys, tempfile
import pymupdf
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from galeria import OBRAS, REEMPLAZADAS, FANTASMAS

ORIGEN, SALIDA = sys.argv[1], 'src/content/ediciones'
MAX_PDF, MAX_IMG = 20 * 1024 * 1024, 2 * 1024 * 1024
TMP = os.path.join(tempfile.mkdtemp(), 'edicion.pdf')
desf = [(int(r['numero']), int(r['desfase']), int(r['desde_pagina'] or 0)) for r in csv.DictReader(open('migracion/desfases.csv', encoding='utf-8-sig'))]
def hoja(e, p):
    """Índice (desde 0) de la página impresa p dentro del PDF."""
    t = [(d, x) for n, x, d in desf if n == e and d <= p]
    return p - 1 + (max(t)[1] if t else 0)
q = lambda s: json.dumps(s, ensure_ascii=False)

def jpg(im, ruta):
    im = im.convert('RGB')
    for cal in (92, 88, 84, 78, 70):
        b = io.BytesIO(); im.save(b, 'JPEG', quality=cal, optimize=True, progressive=True)
        if b.tell() < MAX_IMG * 0.95: break
    open(ruta, 'wb').write(b.getvalue())

def guardar(doc, ruta):
    doc.set_metadata({}); doc.del_xml_metadata()
    doc.save(ruta, garbage=4, deflate=True, use_objstms=1)

def aliviar(doc):
    """Pasa a JPEG (calidad 92) las imágenes y máscaras guardadas sin pérdida que pesan más de 150 KB."""
    for x in range(1, doc.xref_length()):
        k = lambda c: doc.xref_get_key(x, c)[1]
        if k('Subtype') != '/Image' or k('Filter') != '/FlateDecode' or k('BitsPerComponent') != '8': continue
        if k('ColorSpace') not in ('/DeviceGray', '/DeviceRGB') or len(doc.xref_stream_raw(x)) < 150_000: continue
        modo = 'L' if k('ColorSpace') == '/DeviceGray' else 'RGB'
        b = io.BytesIO()
        Image.frombytes(modo, (int(k('Width')), int(k('Height'))), doc.xref_stream(x)).save(b, 'JPEG', quality=92)
        if b.tell() < len(doc.xref_stream_raw(x)):
            doc.update_stream(x, b.getvalue(), new=False, compress=False)
            doc.xref_set_key(x, 'Filter', '/DCTDecode'); doc.xref_set_key(x, 'DecodeParms', 'null')

def podar(doc):
    """Quita de cada formulario interno las imágenes que no usa (Scribus le cuelga todas las de la edición)."""
    for x in range(1, doc.xref_length()):
        if doc.xref_get_key(x, 'Subtype')[1] != '/Form': continue
        usadas = set(re.findall(rb'/(\S+)\s+Do\b', doc.xref_stream(x) or b''))
        tipo, val = doc.xref_get_key(x, 'Resources/XObject')
        if tipo != 'dict': continue
        pares = re.findall(r'/(\S+)\s+(\d+ 0 R)', val)
        doc.xref_set_key(x, 'Resources/XObject', '<<' + ''.join(f'/{n} {r}' for n, r in pares if n.encode() in usadas) + '>>')

def recortar(src, e, ini, fin, ruta, cortes=None):
    # qpdf descarta los recursos que la hoja no usa (en la edición 10 todas comparten un mismo índice).
    subprocess.run(['qpdf', TMP, '--remove-unreferenced-resources=yes', '--pages', '.', f'{hoja(e, ini) + 1}-{hoja(e, fin) + 1}', '--', TMP + '.corte'], check=True)
    d = pymupdf.open(stream=open(TMP + '.corte', 'rb').read(), filetype='pdf')
    for p, (a, b) in (cortes or {}).items():
        pg = d[hoja(e, p) - hoja(e, ini)]; m = pg.mediabox; h = m.height
        pg.set_cropbox(pymupdf.Rect(m.x0, a * h, m.x1, b * h))
    podar(d); guardar(d, ruta)

def imagen(src, e, p, k):
    """Imagen k de la página, en su resolución original, limitada a lo que se ve en la hoja impresa."""
    pg = src[hoja(e, p)]; R = pg.rect
    infos = [i for i in pg.get_image_info(xrefs=True) if pymupdf.Rect(i['bbox']).get_area() > R.width * R.height * 0.012]
    i = infos[k]; pix = pymupdf.Pixmap(src, i['xref'])
    if pix.n - pix.alpha not in (1, 3): pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
    if pix.alpha: pix = pymupdf.Pixmap(pix, 0)
    im = Image.frombytes('L' if pix.n == 1 else 'RGB', (pix.width, pix.height), pix.samples)
    x0, y0, x1, y1 = i['bbox']; fx, fy = im.width / (x1 - x0), im.height / (y1 - y0)
    return im.crop((round((max(x0, 0) - x0) * fx), round((max(y0, 0) - y0) * fy), round((min(x1, R.width) - x0) * fx), round((min(y1, R.height) - y0) * fy)))

def campo(t, k):
    m = re.search(rf'^{k}: (.*)$', t, re.M); return m.group(1) if m else None

for e in range(1, 12):
    src = pymupdf.open(f'{ORIGEN}/{e}.pdf'); dir_ = f'{SALIDA}/{e}'; art = f'{dir_}/articulos'
    if os.path.getsize(f'{ORIGEN}/{e}.pdf') > MAX_PDF: aliviar(src)
    guardar(src, TMP); src = pymupdf.open(TMP)
    pm = src[0].get_pixmap(dpi=200); jpg(Image.frombytes('RGB', (pm.width, pm.height), pm.samples), f'{dir_}/portada.jpg')
    viejas = {}
    for f in glob.glob(f'{art}/*.md'):
        t = open(f, encoding='utf-8').read(); viejas[os.path.basename(f)[:-3]] = t
    # Piezas de texto: se vuelve a cortar el PDF.
    secuencia = []
    for s, t in viejas.items():
        ini, fin = map(int, re.search(r'inicio: (\d+), fin: (\d+)', t).groups())
        if campo(t, 'seccion') != 'la-galeria':
            if campo(t, 'pdf'): recortar(src, e, ini, fin, f"{art}/{campo(t, 'pdf')}")
            secuencia.append((int(campo(t, 'orden')), 0, s))
    gal = [o for o in OBRAS if o[0] == e]
    base = min([int(campo(t, 'orden')) for t in viejas.values() if campo(t, 'seccion') == 'la-galeria'] or [0])
    for s in REEMPLAZADAS.get(e, []):
        for f in glob.glob(f'{art}/{s}.*') + glob.glob(f'{art}/{s}-[0-9].jpg'): os.remove(f)
    for n, (_, slug, titulo, autores, ini, fin, cortes, imgs, cuerpo) in enumerate(gal):
        t = viejas.get(slug)
        tit = q(titulo) if titulo else campo(t, 'titulo')
        for f in glob.glob(f'{art}/{slug}.jpg') + glob.glob(f'{art}/{slug}-[0-9].jpg'): os.remove(f)
        for j, (p, k, _, _) in enumerate(imgs): jpg(imagen(src, e, p, k), f"{art}/{slug}{f'-{j + 1}' if j else ''}.jpg")
        recortar(src, e, ini, fin, f'{art}/{slug}.pdf', cortes)
        fm = f"titulo: {tit}\nslug: {slug}\nautores: [{', '.join(autores)}]\nseccion: la-galeria\norden: 0\npaginas: {{ inicio: {ini}, fin: {fin} }}\npdf: {slug}.pdf\nimagen: ./{slug}.jpg\nimagen_alt: {q(imgs[0][3])}\n"
        if imgs[0][2]: fm += f'imagen_leyenda: {q(imgs[0][2])}\n'
        if len(imgs) > 1:
            fm += 'imagenes_extra:\n' + ''.join(f"  - imagen: ./{slug}-{j}.jpg\n    alt: {q(a)}\n" + (f'    leyenda: {q(l)}\n' if l else '') for j, (_, _, l, a) in enumerate(imgs[1:], 2))
        open(f'{art}/{slug}.md', 'w', encoding='utf-8').write(f'---\n{fm}estado: publicado\n---\n' + (f'\n{cuerpo}\n' if cuerpo else ''))
        secuencia.append((base, n, slug))
    for s in FANTASMAS.get(e, []):
        f = f'{art}/{s}.md'; t = re.sub(r'^estado: .*$', 'estado: borrador', open(f, encoding='utf-8').read(), flags=re.M)
        open(f, 'w', encoding='utf-8').write(t); secuencia.append((999, 0, s))
    for n, (_, _, s) in enumerate(sorted(secuencia), 1):
        f = f'{art}/{s}.md'; t = open(f, encoding='utf-8').read(); nt = re.sub(r'^orden: \d+$', f'orden: {n}', t, flags=re.M)
        if nt != t: open(f, 'w', encoding='utf-8').write(nt)
    shutil.copyfile(TMP, f'{dir_}/humanitas-{e:02d}.pdf')
    mb = os.path.getsize(f'{dir_}/humanitas-{e:02d}.pdf') / 1048576
    print(f'Edición {e}: {len(secuencia)} fichas, {len(gal)} de La Galería, PDF {mb:.1f} MiB')
