/* Catálogo base de Marquesina. Formato de cada línea:
   Título|P=Película S=Serie|Año|Géneros|Rating|Minutos (peli) o Temporadas (serie)|Flags (A=anime, M=miniserie)|Sinopsis */
const RAW = `
El padrino|P|1972|Drama,Crimen|9.2|175||La saga de una familia mafiosa y el precio del poder.
Origen|P|2010|Ciencia ficción,Acción,Suspenso|8.8|148||Ladrones que roban secretos entrando en los sueños.
Interestelar|P|2014|Ciencia ficción,Drama,Aventura|8.7|169||Un viaje por el espacio para salvar a la humanidad.
Parásitos|P|2019|Suspenso,Drama,Comedia|8.5|132||Una familia pobre se infiltra en la vida de una familia rica.
El gran hotel Budapest|P|2014|Comedia,Aventura|8.1|99||Las locuras de un conserje legendario y su joven protegido.
Amélie|P|2001|Romance,Comedia|8.3|122||Una tímida parisina decide mejorar en secreto la vida de los demás.
Antes del amanecer|P|1995|Romance,Drama|8.1|101||Dos desconocidos pasan una noche paseando y hablando por Viena.
La La Land|P|2016|Romance,Musical,Drama|8.0|128||Un pianista y una actriz persiguen sus sueños en Los Ángeles.
El diario de Noa|P|2004|Romance,Drama|7.8|123||Un amor de verano que desafía las diferencias de clase y el tiempo.
Olvídate de mí|P|2004|Romance,Ciencia ficción,Drama|8.3|108||Una pareja borra sus recuerdos el uno del otro.
Coco|P|2017|Animación,Familiar,Aventura,Musical|8.4|105||Un niño viaja a la Tierra de los Muertos buscando a su familia.
Spider-Man: Un nuevo universo|P|2018|Animación,Acción,Aventura|8.4|117||Miles Morales se une a otros Spider-Man del multiverso.
Mad Max: Furia en el camino|P|2015|Acción,Aventura,Ciencia ficción|8.1|120||Una persecución brutal por el desierto postapocalíptico.
John Wick|P|2014|Acción,Suspenso|7.4|101||Un ex sicario busca venganza por su perro.
El caballero de la noche|P|2008|Acción,Crimen,Suspenso|9.0|152||Batman enfrenta al caos del Joker.
Hereditary|P|2018|Terror|7.3|127||Una familia descubre oscuros secretos tras la muerte de la abuela.
Déjame salir|P|2017|Terror,Suspenso|7.7|104||Un joven visita a la familia de su novia y algo no cuadra.
Un lugar en silencio|P|2018|Terror,Ciencia ficción|7.5|90||Una familia sobrevive en silencio ante criaturas que cazan por sonido.
Superbad|P|2007|Comedia|7.6|113||Dos amigos buscan la fiesta definitiva antes de graduarse.
¿Qué pasó ayer?|P|2009|Comedia|7.7|100||Una despedida de soltero en Las Vegas sin recuerdos.
Entre navajas y secretos|P|2019|Misterio,Comedia,Crimen|7.9|130||Un detective investiga la muerte de un patriarca millonario.
Seven|P|1995|Crimen,Misterio,Suspenso|8.6|127||Dos detectives persiguen a un asesino que sigue los pecados capitales.
La isla siniestra|P|2010|Suspenso,Misterio|8.2|138||Un agente investiga una desaparición en un hospital psiquiátrico.
Gladiador|P|2000|Acción,Drama,Historia|8.5|155||Un general romano traicionado busca venganza en la arena.
Forrest Gump|P|1994|Drama,Romance,Comedia|8.8|142||La vida extraordinaria de un hombre sencillo.
Matrix|P|1999|Ciencia ficción,Acción|8.7|136||Un hacker descubre que la realidad es una simulación.
Blade Runner 2049|P|2017|Ciencia ficción,Drama,Misterio|8.0|164||Un replicante descubre un secreto que puede romper la sociedad.
Dune|P|2021|Ciencia ficción,Aventura|8.0|155||Un joven heredero viaja al planeta desértico más peligroso.
El señor de los anillos: La comunidad del anillo|P|2001|Fantasía,Aventura|8.9|178||Nueve compañeros emprenden el viaje para destruir el Anillo Único.
El laberinto del fauno|P|2006|Fantasía,Drama,Guerra|8.2|118||Una niña escapa de la posguerra hacia un mundo mágico y oscuro.
Your Name|P|2016|Animación,Romance,Fantasía|8.4|106|A|Dos adolescentes intercambian cuerpos y se enamoran sin conocerse.
El viaje de Chihiro|P|2001|Animación,Fantasía,Familiar|8.6|125|A|Una niña queda atrapada en un mundo de espíritus.
Intensamente|P|2015|Animación,Comedia,Familiar|8.1|95||Las emociones de una niña toman el control en una mudanza difícil.
Her|P|2013|Romance,Ciencia ficción,Drama|8.0|126||Un hombre solitario se enamora de su asistente virtual.
Pulp Fiction|P|1994|Crimen,Drama,Comedia|8.9|154||Historias cruzadas de criminales en Los Ángeles.
Titanic|P|1997|Romance,Drama|7.9|194||Un romance imposible a bordo del famoso transatlántico.
Mamma Mia!|P|2008|Musical,Comedia,Romance|6.5|108||Una boda en una isla griega y tres posibles padres, al ritmo de ABBA.
500 días con ella|P|2009|Romance,Comedia,Drama|7.7|95||Un chico se enamora de una chica que no cree en el amor.
Top Gun: Maverick|P|2022|Acción,Drama|8.2|130||Maverick regresa para entrenar a una nueva generación de pilotos.
Oppenheimer|P|2023|Drama,Historia,Suspenso|8.3|180||El físico detrás de la bomba atómica y sus consecuencias.
Todo a la vez en todas partes|P|2022|Ciencia ficción,Comedia,Acción|7.8|139||Una mujer salta entre universos para salvar a su familia.
Harry Potter y la piedra filosofal|P|2001|Fantasía,Familiar,Aventura|7.6|152||Un niño descubre que es mago y entra a Hogwarts.
Atrápame si puedes|P|2002|Crimen,Comedia,Drama|8.1|141||Un joven estafador y el agente del FBI que lo persigue.
El club de la pelea|P|1999|Drama,Suspenso|8.8|139||Un oficinista insomne funda un club clandestino de peleas.
Relatos salvajes|P|2014|Comedia,Suspenso,Drama|8.1|122||Seis historias sobre la venganza y el límite de la paciencia.
El secreto de sus ojos|P|2009|Misterio,Drama,Romance|8.2|129||Un exfuncionario judicial revive un caso que nunca pudo cerrar.
Amores perros|P|2000|Drama,Crimen|8.0|154||Un accidente en Ciudad de México cruza tres historias.
Free Solo|P|2018|Documental,Aventura|8.1|100||Alex Honnold intenta escalar El Capitán sin cuerdas.
Mi maestro el pulpo|P|2020|Documental|8.1|85||Un cineasta crea un vínculo inesperado con un pulpo salvaje.
Breaking Bad|S|2008|Crimen,Drama,Suspenso|9.5|5||Un profesor de química se convierte en fabricante de metanfetamina.
Better Call Saul|S|2015|Crimen,Drama,Comedia|8.9|6||La caída moral del abogado Jimmy McGill.
The Last of Us|S|2023|Drama,Terror,Aventura|8.7|2||Un contrabandista escolta a una adolescente por un mundo infectado.
Stranger Things|S|2016|Ciencia ficción,Terror,Misterio|8.7|5||Un grupo de niños enfrenta fuerzas sobrenaturales en Hawkins.
Dark|S|2017|Ciencia ficción,Misterio,Suspenso|8.7|3||Desapariciones en un pueblo alemán revelan viajes en el tiempo.
Black Mirror|S|2011|Ciencia ficción,Suspenso,Drama|8.7|6||Historias sobre el lado oscuro de la tecnología.
The Office (EE. UU.)|S|2005|Comedia|9.0|9||La vida en una oficina de papel contada como falso documental.
Parks and Recreation|S|2009|Comedia|8.6|7||Una funcionaria optimista lucha por mejorar su pequeño pueblo.
Brooklyn Nine-Nine|S|2013|Comedia,Crimen|8.4|8||Detectives torpes y brillantes en una comisaría de Brooklyn.
Friends|S|1994|Comedia,Romance|8.9|10||Seis amigos, amores y cafés en Nueva York.
Cómo conocí a vuestra madre|S|2005|Comedia,Romance|8.3|9||Ted cuenta a sus hijos cómo conoció a su madre.
Fleabag|S|2016|Comedia,Drama|8.7|2||Una joven caótica en Londres que rompe la cuarta pared.
Ted Lasso|S|2020|Comedia,Drama|8.8|3||Un entrenador de fútbol americano dirige un club de fútbol inglés.
El oso|S|2022|Drama,Comedia|8.6|3||Un chef de alta cocina hereda el restaurante familiar en Chicago.
Succession|S|2018|Drama,Comedia|8.9|4||Los hijos de un magnate de medios luchan por el trono.
Juego de tronos|S|2011|Fantasía,Drama,Aventura|9.2|8||Casas nobles luchan por el Trono de Hierro.
The Witcher|S|2019|Fantasía,Acción,Aventura|8.0|3||Un cazador de monstruos en un mundo de magia y política.
Arcane|S|2021|Animación,Fantasía,Acción|9.0|2||Dos hermanas en bandos opuestos de un conflicto entre ciudades.
Avatar: La leyenda de Aang|S|2005|Animación,Aventura,Familiar|9.3|3||Un niño debe dominar los cuatro elementos para detener una guerra.
Rick y Morty|S|2013|Animación,Comedia,Ciencia ficción|9.1|7||Un científico loco y su nieto viajan por el multiverso.
Ataque a los titanes|S|2013|Animación,Acción,Fantasía|9.1|4|A|La humanidad vive tras muros para huir de gigantes devoradores.
Death Note|S|2006|Animación,Misterio,Suspenso|8.6|1|A|Un estudiante encuentra un cuaderno que mata a quien se escriba en él.
Sherlock|S|2010|Misterio,Crimen,Drama|9.1|4||El detective más famoso, en el Londres actual.
True Detective|S|2014|Crimen,Misterio,Drama|8.9|4||Detectives atrapados por casos oscuros que los marcan.
Mindhunter|S|2017|Crimen,Suspenso,Drama|8.6|2||Agentes del FBI entrevistan a asesinos en serie para entender sus mentes.
Chernobyl|S|2019|Drama,Historia|9.3|1|M|El desastre nuclear de 1986 y quienes intentaron contenerlo.
Narcos|S|2015|Crimen,Drama|8.8|3||El ascenso y la caída de Pablo Escobar.
La casa de papel|S|2017|Acción,Crimen,Suspenso|8.2|5||Un grupo de ladrones asalta la Fábrica de Moneda con un plan maestro.
El juego del calamar|S|2021|Suspenso,Drama|8.0|3||Personas endeudadas compiten en juegos infantiles mortales.
Peaky Blinders|S|2013|Crimen,Drama,Historia|8.8|6||Una banda de Birmingham se abre camino tras la Primera Guerra Mundial.
Bridgerton|S|2020|Romance,Drama|7.3|4||Amor, escándalos y alta sociedad en la Inglaterra de la Regencia.
Gente normal|S|2020|Romance,Drama|8.1|1|M|La relación compleja entre dos jóvenes irlandeses a lo largo de los años.
Las chicas Gilmore|S|2000|Comedia,Drama,Familiar|8.2|7||Una madre joven y su hija lo comparten todo en un pueblo encantador.
Heartstopper|S|2022|Romance,Drama,Comedia|8.4|3||Dos compañeros de colegio descubren que su amistad es algo más.
Outlander|S|2014|Romance,Fantasía,Drama|8.4|7||Una enfermera de 1945 viaja al siglo XVIII en Escocia.
Gambito de dama|S|2020|Drama|8.5|1|M|Una huérfana prodigio conquista el mundo del ajedrez.
La maldición de Hill House|S|2018|Terror,Drama|8.6|1||Hermanos marcados por la casa embrujada de su infancia.
Merlina|S|2022|Fantasía,Misterio,Comedia|8.1|2||Merlina Addams investiga misterios en un colegio para marginados.
The Mandalorian|S|2019|Ciencia ficción,Aventura,Acción|8.7|3||Un cazarrecompensas protege a un misterioso niño.
Separación (Severance)|S|2022|Ciencia ficción,Suspenso,Misterio|8.7|2||Empleados separan quirúrgicamente su memoria laboral de la personal.
Solo asesinatos en el edificio|S|2021|Comedia,Misterio|8.1|4||Tres vecinos obsesionados con el true crime investigan un asesinato.
Modern Family|S|2009|Comedia,Familiar|8.5|11||Tres familias muy distintas y una misma locura.
Schitt's Creek|S|2015|Comedia|8.5|6||Una familia rica lo pierde todo y se muda a un pueblo diminuto.
Planeta Tierra II|S|2016|Documental|9.5|1|M|La naturaleza salvaje como nunca la habías visto.
`;

// Título original / en inglés, para mejorar la búsqueda de pósters y datos
const ORIG = {
  'El padrino':'The Godfather','Origen':'Inception','Interestelar':'Interstellar','Parásitos':'Parasite',
  'El gran hotel Budapest':'The Grand Budapest Hotel','Amélie':'Amélie','Antes del amanecer':'Before Sunrise',
  'El diario de Noa':'The Notebook','Olvídate de mí':'Eternal Sunshine of the Spotless Mind','Spider-Man: Un nuevo universo':'Spider-Man: Into the Spider-Verse',
  'Mad Max: Furia en el camino':'Mad Max: Fury Road','El caballero de la noche':'The Dark Knight','Déjame salir':'Get Out',
  'Un lugar en silencio':'A Quiet Place','¿Qué pasó ayer?':'The Hangover','Entre navajas y secretos':'Knives Out','Seven':'Se7en',
  'La isla siniestra':'Shutter Island','Gladiador':'Gladiator','Blade Runner 2049':'Blade Runner 2049',
  'El señor de los anillos: La comunidad del anillo':'The Lord of the Rings: The Fellowship of the Ring','El laberinto del fauno':"Pan's Labyrinth",
  'El viaje de Chihiro':'Spirited Away','Intensamente':'Inside Out','500 días con ella':'(500) Days of Summer','Top Gun: Maverick':'Top Gun: Maverick',
  'Todo a la vez en todas partes':'Everything Everywhere All at Once','Harry Potter y la piedra filosofal':"Harry Potter and the Philosopher's Stone",
  'Atrápame si puedes':'Catch Me If You Can','El club de la pelea':'Fight Club','Relatos salvajes':'Wild Tales','El secreto de sus ojos':'The Secret in Their Eyes',
  'Mi maestro el pulpo':'My Octopus Teacher',
  'The Office (EE. UU.)':'The Office','Cómo conocí a vuestra madre':'How I Met Your Mother','El oso':'The Bear','Juego de tronos':'Game of Thrones',
  'Avatar: La leyenda de Aang':'Avatar: The Last Airbender','Rick y Morty':'Rick and Morty','Ataque a los titanes':'Attack on Titan','Narcos':'Narcos',
  'La casa de papel':'Money Heist','El juego del calamar':'Squid Game','Gente normal':'Normal People','Las chicas Gilmore':'Gilmore Girls',
  'Gambito de dama':"The Queen's Gambit",'La maldición de Hill House':'The Haunting of Hill House','Merlina':'Wednesday',
  'Separación (Severance)':'Severance','Solo asesinatos en el edificio':'Only Murders in the Building','Planeta Tierra II':'Planet Earth II'
};

const GENRES = {
  'Acción':['💥',15],'Aventura':['🧭',35],'Animación':['🎨',280],'Ciencia ficción':['🚀',215],'Comedia':['😂',45],
  'Crimen':['🕵️',0],'Documental':['🌍',140],'Drama':['🎭',330],'Familiar':['👨‍👩‍👧',100],'Fantasía':['🐉',265],
  'Guerra':['🪖',20],'Historia':['🏛️',30],'Misterio':['🔍',250],'Musical':['🎵',310],'Romance':['💕',345],
  'Suspenso':['😰',200],'Terror':['👻',355]
};

// Estados de ánimo: se derivan de los géneros
const MOODS = {
  'Reír':['Comedia'],
  'Adrenalina':['Acción','Suspenso','Crimen'],
  'Pensar':['Ciencia ficción','Misterio','Historia','Documental'],
  'Romántico':['Romance'],
  'Miedo':['Terror'],
  'Emotivo':['Drama','Musical'],
  'Relax':['Familiar','Animación','Fantasía'],
  'Aventura':['Aventura','Fantasía']
};

// Palabras (inglés/español) -> género, para títulos que vienen de internet
const GENRE_WORDS = [
  [/acci[oó]n|action/i,'Acción'],[/aventura|adventure/i,'Aventura'],[/animaci[oó]n|animad|animation|anime/i,'Animación'],
  [/ciencia ficci[oó]n|science.?fiction|sci-?fi/i,'Ciencia ficción'],[/comedi|comedy|humor/i,'Comedia'],[/crimen|polic[ií]a|criminal|crime/i,'Crimen'],
  [/documental|documentary/i,'Documental'],[/drama/i,'Drama'],[/familiar|infantil|family/i,'Familiar'],[/fantas[ií]a|fantasy/i,'Fantasía'],
  [/b[eé]lic|guerra|\bwar\b/i,'Guerra'],[/hist[oó]ri|history/i,'Historia'],[/misterio|mystery/i,'Misterio'],[/music|musical/i,'Musical'],
  [/rom[aá]ntic|romance/i,'Romance'],[/suspen|thriller|intriga/i,'Suspenso'],[/terror|horror|miedo/i,'Terror']
];
