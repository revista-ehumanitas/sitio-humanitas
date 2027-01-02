"""Obras de La Galería: una ficha por obra o serie, con las imágenes sacadas del PDF en su resolución original.

Se corre desde migracion/reemplazar_pdf.py. Cada obra:
  (edición, slug, título, autores, pág. inicial, pág. final, recorte del PDF, imágenes, cuerpo)
  recorte   {página: (arriba, abajo)} en fracción de la hoja, cuando la hoja se comparte con otra obra
  imágenes  [(página, k, epígrafe, texto alternativo)]; k = orden de la imagen en la página (las que ocupan > 1,2 %)
"""
CLD, MMP, NFC = 'camila-lingua-dahan', 'merlina-miguez-peralta', 'naiara-fiuza-cominguez'
ESMA = 'Espacio Memoria y Derechos Humanos ex ESMA, 2019. Nikon D3400, lente 18-55 mm'
PM = 'Plaza de Mayo, 24 de marzo de 2026. Fotografía de prensa y documental'
TAL = 'Taller Inicial de Fotografía de la Municipalidad de San Martín, 2026'
PS = 'Pentax Spotmatic 35 mm, Kodak Vision 3 500T'
CA = 'Cámara Canon analógica'
CR = 'Cámara réflex Canon EOS 1200D'
U = 'UNSAM, 2026'

OBRAS = [
 # ── Edición 3
 (3,'sombras','Sombras',[CLD],47,47,{},[(47,0,'Pentax K1000, rollo Cine','Macetas de barro con plantas en un estante de madera; sus sombras se proyectan sobre una pared amarilla.')],''),
 (3,'angie','Angie',[CLD],48,48,{48:(0.04,0.56)},[(48,0,'Pentax K1000, rollo 35 mm blanco y negro','Una mujer con bufanda clara acaricia la cabeza de un caballo oscuro, en blanco y negro.')],''),
 (3,'pichincha','Pichincha',[CLD],48,48,{48:(0.57,0.95)},[(48,1,'Pentax K1000, rollo 35 mm Kodak color','Silueta de un edificio y de broches en una soga, contra un cielo de atardecer anaranjado.')],''),
 (3,'costanera','Costanera',[CLD],49,49,{49:(0.03,0.40)},[(49,0,'Pentax K1000, rollo Cine','Una persona pesca desde una costanera al atardecer, con un barco en el horizonte y el cielo violeta.')],''),
 (3,'plegaria','Plegaria',[CLD],49,49,{49:(0.40,0.90)},[(49,1,'Pentax K1000, rollo Cine','Escultura de una figura con las manos juntas y el rostro hacia arriba, rodeada de vegetación.')],''),
 (3,'rodriguez','Rodríguez',[CLD],50,50,{50:(0.03,0.51)},[(50,1,'Pentax K1000, rollo 35 mm blanco y negro','Interior en penumbra: una ventana iluminada, una planta y un matafuego en la pared.')],''),
 (3,'margaritas','Margaritas',[CLD],50,50,{50:(0.51,0.96)},[(50,0,'Pentax K1000, rollo 35 mm blanco y negro','Margaritas en primer plano, en blanco y negro.')],''),
 # ── Edición 4
 (4,'bocetos','Bocetos',['morena-escobar'],53,53,{},[
   (53,0,'','Boceto en tinta de una mujer mayor con pañuelo en la cabeza y una flor en la mano; dice «Mujer bonita es la que lucha».'),
   (53,2,'','Boceto en tinta del rostro de un hombre mayor sonriente, con boina.'),
   (53,1,'','Dibujo en tinta y color de una mujer de perfil que abraza un ramo de flores rojas.')],''),
 (4,'demonio','Demonio',['ian-rivas'],54,54,{},[(54,0,'','Pintura de una figura demoníaca femenina, de piel roja y con cuernos, entre llamas.')],''),
 (4,'miedo','Miedo',['ian-rivas'],54,54,{},[(54,2,'','Dibujo en tinta de una persona que se toma la cabeza mientras unas sombras con garras se alzan detrás.')],''),
 (4,'benteveo','Benteveo',['ian-rivas'],54,54,{},[(54,1,'','Pintura de un pájaro azul y rojo posado en una rama, sobre fondo verde.')],''),
 (4,'tangible','Tangible',[MMP,NFC],55,59,{59:(0.03,0.48)},[
   (55,0,f'Sin título. CABA, 2023. {CR}','Silueta de una persona de perfil a contraluz, con el sol detrás de la frente.'),
   (56,0,f'Sin título. Santa Cruz, 2022. {CR}','Paredón de roca con una grieta que deja ver el cielo nublado.'),
   (56,1,f'Astilla. Santa Cruz, 2022. {CR}','Piernas de una persona sentada, con un pie descalzo y otro calzado, junto a un perro que duerme.'),
   (57,0,f'Sin título. Santa Cruz, 2022. {CR}','Nubes blancas sobre el borde de una formación rocosa.'),
   (57,1,f'Sin título. Costa Atlántica argentina, 2024. {CR}','Rocas junto al mar bajo un cielo cubierto de nubes.'),
   (58,0,f'Caranguejo. Chubut, 2025. {CR}','Restos de un cangrejo sobre piedras redondeadas de colores.'),
   (58,1,f'Sin título. Chubut, 2022. {CR}','Nubes blancas y grises en un cielo azul.'),
   (59,0,f'Sin título. Chubut, 2025. {CR}','Una persona sentada sobre piedras grandes a la orilla del agua, con los pies descalzos.')],
  '''La montaña que en la lejanía parece pequeña, el sol que nos llega como un puntito de luz, y las nubes que parecen cercanas y palpables, adelantan una inmensidad inabarcable. Vemos un fragmento, imaginamos, nombramos, pero no alcanzamos a conocer.

Entonces nos anclamos en aquello que pisamos, tocamos y sentimos. Nos acercamos al mundo a través de los sentidos.

Con la fotografía, incluso lo que nos supera podemos tenerlo en las manos y contenerlo.

*Texto de Naiara Fiuza Cominguez. Fotografías de Merlina Miguez Peralta.*'''),
 (4,'primavera','Primavera',[CLD],59,59,{59:(0.48,0.96)},[(59,1,'','Cuatro flores, blanca, naranja, amarilla y fucsia, apoyadas sobre una tela cruda.')],''),
 # ── Edición 5
 (5,'fotografias-de-juan-laureano-barrios','Fotografías de Juan Laureano Barrios',['juan-laureano-barrios'],66,67,{67:(0,0.522)},[
   (66,0,PS,'Galería comercial de noche, con el piso mojado y luces verdes y rojas.'),
   (66,2,PS,'Frente del Cine York, con su cartel iluminado y una fila de gente en la vereda.'),
   (67,0,PS,'Calle con autos y una iglesia en obra, con andamios, bajo un cielo celeste.'),
   (67,2,PS,'Cartel publicitario en altura contra un cielo anaranjado de atardecer.')],''),
 (5,'fotografias-de-merlina-miguez-peralta','Fotografías de Merlina Miguez Peralta',[MMP],67,68,{67:(0.522,1)},[
   (67,1,CA,'Una mujer lee boca abajo sobre una manta en la playa, con sombrillas detrás.'),
   (68,3,CA,'Una persona empuja un carrito de helados por la playa, con una bandera rosa.'),
   (68,4,f'A mi abuelo. {CA}','Un hombre mayor, de camisa a cuadros, levanta los brazos contra un cielo oscuro.'),
   (68,1,CA,'Paisaje de llanura y montañas con una nube alargada y una franja de luz en la película.')],''),
 (5,'los-cinco-centinelas-de-ushuaia','Los cinco centinelas de Ushuaia',['julieta-pereira'],69,69,{69:(0,0.522)},[(69,1,'Ushuaia, Tierra del Fuego, 24 de noviembre de 2024','Cordón montañoso nevado con cinco picos, en blanco y negro, bajo nubes densas.')],''),
 (5,'el-solemne-de-la-patagonia-austral','El solemne de la Patagonia austral',['julieta-pereira'],69,69,{69:(0.522,1)},[(69,0,'Canal del Beagle, Tierra del Fuego, 26 de noviembre de 2024','Faro rojo y blanco sobre un islote rocoso, con el mar y montañas nevadas al fondo.')],''),
 # ── Edición 6
 (6,'isla-del-sol','Isla del Sol',['catalina-eva-igon'],64,64,{},[(64,1,'Bolivia, enero de 2025','Dos mujeres con sombrero y mantas de colores caminan entre casas de adobe, frente a un lago azul.')],''),
 (6,'dia-del-estado-plurinacional','Día del Estado Plurinacional',['catalina-eva-igon'],65,65,{},[(65,1,'La Paz, Bolivia, enero de 2025','Una mujer de pollera y sombrero, con un teléfono en la mano, junto a un policía con equipo antidisturbios detrás de una valla.')],''),
 (6,'fuente-a-contraluz','Fuente a contraluz',['jose-fechino'],66,66,{},[(66,1,'Fuente monumental ubicada en el descanso entre las avenidas 9 de Julio y Córdoba, CABA. Fotografía analógica, rollo blanco y negro 35 mm Fomapan 100, Pentax ME Super','Chorros de agua de una fuente iluminados a contraluz sobre un fondo negro.')],
  'Detrás de esta foto hay, sencillamente, una motivación técnica. La intención era que la propia estructura de la fuente quede indivisible visualmente del fondo, y que lo único perceptible sea el agua a contraluz, tomando la foto a la velocidad justa, con la apertura necesaria. Gracias a la noche, al rollo blanco y negro, y al farol que está detrás.'),
 (6,'17-17','17:17',['jose-fechino'],67,67,{67:(0,0.5235)},[(67,0,'Plaza San Martín, Ciudad Autónoma de Buenos Aires. Fotografía analógica, rollo color 35 mm Fuji 200, Pentax ME Super','Silueta de la estatua ecuestre de San Martín, que parece señalar la Luna, junto a un edificio iluminado por el atardecer.')],'La foto fue sacada en horas del atardecer, me di cuenta que si me tiraba en el piso, mirando desde un ángulo muy puntual, el San Martín de bronce parecía apuntar a la Luna. Me gustaba la idea de integrar el objeto con el entorno, y una imagen tan sci-fi como Don José señalando el camino hacia las estrellas era demasiado tentadora.'),
 (6,'reflejo-urbano','Reflejo urbano',['jose-fechino'],67,67,{67:(0.5235,1)},[(67,1,'Fachada de la torre Lex Tower, avenida Corrientes entre Uruguay y Paraná, CABA. Fotografía analógica, rollo blanco y negro 35 mm Fomapan 100, Pentax ME Super','Edificios antiguos reflejados y deformados en la fachada vidriada de una torre, en blanco y negro.')],'Es particular la impresión que se tiene al ver en una vidriada torre moderna el reflejo de sus vecinos añejos. ¿Qué efecto tiene el paso del tiempo sobre el pasado? ¿Le da más peso o lo distorsiona? ¿Usamos la nostalgia para resistir la vileza de la contemporaneidad o para refugiarnos en una nube de recuerdos selectivos?'),
 (6,'distancia-del-nucleo','Distancia del núcleo',['paloma-barroso'],68,68,{},[(68,2,'Colonia Suiza, provincia de Río Negro, 10 de marzo de 2022','Orilla de un río con piedras, árboles y montañas al fondo.')],'Caminar observando y capturando lo que se guarda en la memoria.'),
 (6,'perdida-con-vos','Perdida con vos',['paloma-barroso'],69,69,{69:(0,0.498)},[(69,1,'San Lorenzo, provincia de Salta, 11 de mayo de 2022','Pasarela de madera que baja por una ladera verde hacia un valle con nubes bajas.')],'A veces seguís un camino que no sabés dónde termina, pero con la mejor guía y en buena compañía, cada paso es de Fé.'),
 (6,'flores-amarillas','Flores amarillas',['paloma-barroso'],69,69,{69:(0.498,1)},[(69,2,'Provincia de Salta, 15 de mayo de 2022','Casa blanca entre árboles, con un campo de flores amarillas adelante.')],'No por plaga amarilla dejás de ser lindo, pasto cubano, tus flores pintan la ruta 34 y sos cultura de los que te conocen en el campo.'),
 (6,'ceci-n-est-pas-un-corps','ceci n\'est pas un corps',[CLD],70,70,{},[(70,1,'2025','Piernas de una persona sobre las que se proyecta un texto impreso, en blanco y negro.')],''),
 (6,'todo-suceso-es-politico','todo suceso es político',[CLD],71,71,{},[(71,1,'2026','Estepa anaranjada con montañas lejanas y un cielo cubierto de humo, vista desde un tren.')],''),
 (6,'cerca-de-la-revolucion','cerca de la revolución',[CLD],72,72,{72:(0,0.4715)},[(72,3,'2026','Grupo de guanacos que corre por una ladera con arbustos.')],''),
 (6,'me-tire-por-vos','me tiré por vos',[CLD],72,72,{72:(0.4715,1)},[(72,1,'2026','Lago azul entre montañas con bosque y un bote con dos personas.')],''),
 (6,'les-mots-et-les-choses','les mots et les choses',[CLD],73,73,{73:(0,0.5125)},[(73,1,'2025','Espalda desnuda de una persona sobre la que se proyecta un texto impreso, en blanco y negro.')],''),
 (6,'alto-en-la-torre','alto en la torre',[CLD],73,73,{73:(0.5125,1)},[(73,0,'2026','Atardecer sobre un lago, con techos de casas y edificios en primer plano.')],''),
 # ── Edición 7
 (7,'fauna-y-flora-de-la-comarca-serrana','Fauna y flora de la comarca serrana',['brenda-bogado'],68,69,{},[
   (68,0,'Zorro gris. Tornquist','Zorro gris echado sobre el pasto, mirando a un costado.'),
   (69,0,'Nopal (Opuntia lasiacantha). Sierra de la Ventana','Nopal con flores amarillas y anaranjadas.'),
   (69,1,'Benteveo. Sierra de la Ventana','Benteveo de pecho amarillo posado en una rama.')],
  'Me gustaría agradecer a los voluntarios del jardín botánico del Parque Provincial Tornquist por compartir su conocimiento, tiempo y pasión con quienes visitamos el parque. Como así también su entusiasmo por mostrar la importancia de cuidar y conocer las plantas nativas.'),
 (7,'boceto-del-24','Boceto del 24',['morena-escobar'],70,70,{70:(0,0.4795)},[(70,3,'2026','Dibujo en tinta de tres Madres de Plaza de Mayo con pañuelo, con la frase «50 años. Ni olvido ni perdón».')],
  '«A 50 años de la última dictadura cívico-militar es importante tener en cuenta que la memoria no es solo el recuerdo pasivo de los 30.000, sino un compromiso activo, una lucha que merece ser militada todos los días con la fuerza, la firmeza y la entereza que pusieron las madres y abuelas de plaza de mayo.»'),
 (7,'50-aniversario-del-golpe-de-estado-plaza-de-mayo','50° Aniversario del Golpe de Estado: Plaza de Mayo',['valentina-cerone'],70,71,{70:(0.4805,1)},[
   (70,1,PM,'Multitud en la Plaza de Mayo con banderas y globos, frente a los edificios del centro.'),
   (71,1,PM,'Manifestantes levantan carteles con retratos de personas desaparecidas.'),
   (71,0,PM,'Mural de retratos de personas desaparecidas atravesado por la luz del sol.')],''),
 (7,'50-aniversario-del-golpe-de-estado-espacio-memoria-ex-esma','50° Aniversario del Golpe de Estado: Espacio Memoria ex ESMA',['leila-wiedemann'],72,74,{},[
   (72,3,ESMA,'Frente de un edificio con columnas y la inscripción «Escuela de Mecánica de la Armada».'),
   (72,1,ESMA,'Ventanal con retratos de personas desaparecidas y un cartel que dice «30.000 compañeras y compañeros detenidos-desaparecidos ¡Presentes!».'),
   (73,1,ESMA,'Galpón amplio con techo vidriado y ventanales en arco, en blanco y negro.'),
   (73,0,ESMA,'Salón vacío de paredes descascaradas con una hilera de ventanas pequeñas.'),
   (74,2,ESMA,'Pasillo oscuro con una ventana iluminada al fondo.'),
   (74,0,ESMA,'Altillo en penumbra con vigas de madera a la vista.')],''),
 (7,'ritualitos','Ritualitos',[CLD],75,75,{},[(75,0,'2026','Hojas verdes de una planta en primer plano contra una pared clara.')],'Alusión a la canción de Marta Gómez, que recomiendo escuchar pues muy preciosa.'),
 (7,'el-lenguaje-de-las-flores-silvestres','El lenguaje de las flores silvestres',['julieta-pereira'],76,76,{},[(76,0,'Bahía Lapataia, Tierra del Fuego, noviembre de 2024. iPhone 15 Pro Max','Racimos colgantes de flores amarillas silvestres.')],''),
 (7,'guardia-de-las-cumbres','Guardia de las cumbres',['julieta-pereira'],77,77,{},[(77,0,'Canal de Beagle, Tierra del Fuego, noviembre de 2024. iPhone 15 Pro Max','Ave de alas abiertas posada sobre rocas, frente a montañas nevadas.')],''),
 # ── Edición 8
 (8,'fotografias-de-brenda-bogado','Fotografías de Brenda Bogado',['brenda-bogado'],73,75,{},[
   (73,8,'Villa Crespo, Buenos Aires, mayo de 2026','Edificios al anochecer vistos a través de dos ventanas oscuras.'),
   (73,7,TAL,'Silla roja contra una pared blanca con sombras de árboles.'),
   (73,6,TAL,'Estructura metálica de una pérgola vista desde abajo contra el cielo celeste.'),
   (74,3,TAL,'Escultura de una figura recostada entre árboles.'),
   (74,2,TAL,'Arco de ladrillo que da paso a un patio con personas.'),
   (75,1,'San Martín, provincia de Buenos Aires, abril de 2026','Flor de mburucuyá entre adoquines apilados.'),
   (75,0,'Epecuén, provincia de Buenos Aires, 2025','Árboles secos en una laguna durante el anochecer.')],''),
 # ── Edición 9
 (9,'ilustracion','Ilustración',['antonio-salamanco'],78,78,{78:(0,0.468)},[(78,4,'','Ilustración en blanco sobre negro de una figura con casco y túnica que lee un libro y sostiene una bandera, junto al logo de la UNSAM.')],''),
 (9,'malvinas-en-el-alma-cronicas-de-los-festejos-de-argentina','',['valentina-cerone'],78,79,{78:(0.475,1)},[
   (78,3,'15 de julio de 2026','Familia con camisetas de la Selección argentina en un festejo nocturno.'),
   (78,0,'15 de julio de 2026','Persona de espaldas, envuelta en una bandera argentina, entre la multitud.'),
   (79,1,'15 de julio de 2026','Multitud frente a un cartel que dice «Maradona, 1960 - infinito».'),
   (79,0,'15 de julio de 2026','Joven en alto agita una camiseta argentina entre banderas.')],
  'Argentina venció a Inglaterra y la noticia desbordó las calles. Miles de personas se reunieron en la mítica esquina de Segurola y Habana, en Villa Devoto, para festejar el pase a la final del Mundial. Entre banderas, cantos y abrazos, la celebración fue también una forma de memoria: no sólo se festejaba un partido de fútbol, sino una reivindicación histórica de la soberanía argentina sobre las Islas Malvinas.'),
 # ── Edición 10
 (10,'fotografias-de-la-unsam','Fotografías de la UNSAM',['brenda-bogado'],90,91,{},[
   (90,0,U,'Trabajadores en un andamio colgante sobre la fachada de un edificio con ventanas negras.'),
   (91,1,U,'Persona de espaldas, con mochila, camina hacia la entrada de un edificio.'),
   (91,0,U,'Edificio de chapa blanca con ventanas negras que sobresalen.'),
   (91,2,U,'Cartel en una puerta: «Cierre la puerta por favor, como nuestro sueldo».')],''),
 (10,'fotografia-en-rio-cuarto','Fotografía en Río Cuarto',['lucas-canteros'],92,92,{},[(92,0,'Río Cuarto, Córdoba, 2026','Escultura de una virgen con una corona de estrellas, contra el cielo celeste.')],''),
 (10,'fotografias','Fotografías',[CLD],93,93,{},[
   (93,2,'','Gato de pelo largo sentado al sol, mirando a un costado.'),
   (93,0,'','Mandarina y un trozo de cáscara con sombras marcadas sobre una mesa blanca.')],''),
 (10,'la-argentina-perdida','La Argentina perdida',['julieta-pereira','lucas-martin-sachetto'],94,97,{},[
   (94,2,'Hucal, La Pampa, julio de 2026','Cartel de la estación Hucal junto a las vías, en un campo abierto.'),
   (94,0,'Hucal, La Pampa, julio de 2026','Galpón ferroviario de ladrillo en ruinas, con fosas de vías cubiertas de pasto.'),
   (95,1,'','Interior en ruinas con una sucesión de puertas y paredes descascaradas.'),
   (96,0,'','Casa de ladrillo abandonada, sin ventanas, junto a árboles secos.'),
   (97,1,'','Pingüino entre arbustos y rocas rojizas, frente al mar y con gaviotas en vuelo.')],
  '''Hucal es una antigua colonia ferroviaria que hoy se considera un pueblo fantasma.

Llegó a tener más de 1000 habitantes para mediados del Siglo XX, pero el desmantelamiento del ramal entre 1976 y 1981 hizo desaparecer la principal fuente de empleo del lugar, forzando a los lugareños a emigrar.

Actualmente, los pocos vecinos y ex pobladores del lugar intentan revivir las ruinas del pueblo como un destino turístico y cultural.'''),
 # ── Edición 11
 (11,'no-hay-un-p-to-pincel-en-esta-casa','',['morena-escobar'],77,77,{},[(77,0,'','Pintura de una playa con pinceladas horizontales: cielo azul, mar verde, espuma blanca y arena ocre.')],
  '«Daría todo por volver a esas vacaciones, a esas caminatas de paso lento y firme sobre la arena; nunca imaginé que serían la últimas. Me honra haberte acompañado en cada uno de esos pasos. Ahora me toca caminar a mí, aferrada a tu cariño incondicional, eterno. Y con el dolor de tu ausencia, punzante, ardiendo, iluminando los caminos que me toque andar, sean cuales sean.»'),
 (11,'abuelo-en-oleo-pastel','Abuelo en Óleo Pastel',['morena-escobar'],78,78,{},[(78,0,'Óleo pastel','Retrato de un hombre mayor con boina y anteojos, en trazos amarillos, rojos y negros sobre fondo celeste.')],''),
 (11,'el-te','El té',['morena-escobar'],79,79,{},[(79,0,'','Dibujo en color de una mano que sostiene una taza de té rojo, vista desde arriba.')],''),
]
# Fichas que reemplaza la separación por obra: se redirigen a su edición.
REEMPLAZADAS = {4:['demonio-miedo-y-benteveo'],5:['fotografias-de-julieta-pereira'],6:['fotografias-de-catalina-igon','fotografias-de-jose-fechino','fotografias-de-paloma-barroso','fotografias-de-camila-lingua-dahan'],7:['el-lenguaje-de-las-flores-silvestres-y-guardia-de-las']}
# No están en el impreso: el texto quedó oculto al reutilizar la plantilla de la edición 7.
FANTASMAS = {8:['ritualitos'],9:['ritualitos']}
