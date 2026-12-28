export type Lang = 'es' | 'en';
export const idiomas: Lang[] = ['es', 'en'];

// Rutas de cada página en cada idioma. La portada del ES es la raíz.
export const rutas = {
  inicio: { es: '/', en: '/en/' },
  herramientas: { es: '/#herramientas', en: '/en/#tools' },
  exploraciones: { es: '/#exploraciones', en: '/en/#explorations' },
  sobreMi: { es: '/#sobre-mi', en: '/en/#about' },
} as const;

export const ui = {
  es: {
    nav: { inicio: 'Inicio', herramientas: 'Herramientas', exploraciones: 'Exploraciones', sobreMi: 'Sobre mí' },
    cambiarIdioma: 'English',
    saltar: 'Saltar al contenido',
    etiqueta: { live: 'LIVE', repo: 'REPO', privado: 'PRIVADO' },
    leyenda: { live: 'enlaza al producto', repo: 'enlaza al código', privado: 'se enseña en conversación', titulo: 'Qué significa cada etiqueta' },
    cv: 'CV (PDF)',
    figurasCredito: 'Figuras con ISO-GLOW ↗',
    portada: {
      descripcion: 'Gobernanza y validación de IA en sanidad. Por mi cuenta, productos de datos geoespaciales. Portfolio de proyectos.',
      lema: 'Buscando mantener la inteligencia artificial al servicio de las personas.',
      // Descripción de la portada: una idea por línea
      subtitulo: [
        'Vengo de la biología, crecí trabajando con datos clínicos y hoy me dedico a la gobernanza de modelos de IA.',
        'Por mi cuenta exploro ideas, y algunas acaban convertidas en herramientas o proyectos. Te invito a conocerlas.',
      ],
      herramientasEntradilla: 'Herramientas',
      herramientasTitulo: 'Para vigilar la IA y aprender a hacerlo.',
      descargar: 'Descargar',
      abrirCurso: 'Abrir el curso',
      proximamente: 'Se publica pronto.',
      repo: 'Repo',
      marcos: 'Marcos de referencia',
      naturalezaEntradilla: 'Naturaleza y territorio',
      naturalezaTitulo: 'Montes, prados, ríos y mar.',
      exploracionesEntradilla: 'Otras exploraciones',
      exploracionesTitulo: 'Proyectos con datos abiertos.',
      exploracionesTexto: 'Cada uno empezó con una pregunta.',
      sobreMiEntradilla: 'Sobre mí',
      sobreMiTitulo: 'Biología → datos → IA.',
      // El camino de «Sobre mí»: [[id]] inserta la miniatura de fotos[id]
      camino: [
        { etiqueta: 'Me presento', texto: 'Soy Miguel [[retrato]]. Trabajo desde Santiago de Compostela en la vigilancia y supervisión de modelos de inteligencia artificial.' },
        { etiqueta: 'Con un pie dentro y otro fuera', texto: 'Mis intereses siempre han estado muy ligados a la naturaleza, y siempre he disfrutado aprendiendo sobre ella. Eso me llevó a estudiar Biología, y fue ahí donde de verdad me enamoré de ese mundo, desde las moléculas [[easimap]] hasta los ecosistemas [[pajaro]]. Seguí formándome en bioingeniería, y ahí me di cuenta de que mi sitio no estaba en el laboratorio, sino repartido entre la montaña y el ordenador.' },
        { etiqueta: 'Entender la sanidad digital desde la biología', texto: 'Tras ese primer contacto con la informática seguí formándome en bioinformática y bioestadística, online y compaginándolo con mi entrada en el mundo laboral. Crecí y aprendí mucho trabajando con datos clínicos de organizaciones de varios países europeos, armonizándolos y cuidando su calidad, y fui aplicando lo que había aprendido en biología. El siguiente paso fue el análisis de los datos geoespaciales y One Health, que une la salud humana [[hexhumana]], la animal [[hexanimal]] y la ambiental [[hexambiental]], y ahí empezaron a tomar forma los proyectos que vinieron posteriormente.' },
        { etiqueta: 'Primeros pasos en el mapa', texto: 'En los años siguientes fui dando forma a esas ideas, a la vez que avanzaba en el trabajo y aprendía nuevas herramientas y formas de llevar proyectos. Empecé a analizar datos de ciudades y a aprender GIS y tecnologías geoespaciales. Mis primeros proyectos fueron mapas de lo que me rodeaba [[ria]], o de los recuerdos de mis viajes [[paisaje]] vistos desde otros ángulos [[lindis]].' },
        { etiqueta: 'Una puerta nueva', texto: 'Con la llegada de los modelos de IA cambió lo que podía hacer por mi cuenta. Me interesó desde el primer momento, porque ideas que antes se quedaban en el cajón, por falta de tiempo o porque no sabía por dónde empezar, pasaron a estar a mi alcance. De ahí salieron [las exploraciones con datos abiertos](#exploraciones) de esta página, y también proyectos como una aplicación que cruza mis rutas de senderismo con las observaciones de iNaturalist para saber qué especies me puedo encontrar [[wikinatu]] [[cuadro]].' },
        { etiqueta: 'Vigilamos al modelo, pero quien decide es el usuario', texto: 'La IA ya participa en decisiones que afectan a personas, y quiero que mi trabajo sirva para que esas decisiones sean seguras y justas. La gobernanza es la forma de conseguirlo, que esta herramienta siga al servicio de la gente y no se use de forma perjudicial. Valido y vigilo modelos de IA en sanidad, en distintos sistemas y organizaciones, y me encargo de conocer el contexto de cada modelo y a las personas que lo van a usar, para diseñar la estrategia de gobernanza que mejor le encaja. Ahí vi un hueco que el mercado no cubría, medir la capa humana. Un modelo no es un sistema aislado, lo usa una persona y cambia su forma de trabajar y de decidir. Para que la gobernanza sea completa también hay que medir esa interacción entre el usuario y el modelo. De esa idea salió [Vigía](#herramientas) [[vigia]].' },
        { etiqueta: 'Hablemos', texto: 'Cada día sigo aprendiendo y explorando ideas nuevas, y ahora ya puedo dejar a mis agentes investigando de vez en cuando mientras aprovecho para salir a la montaña [[bosque]]. Si te interesa algo de lo que cuento aquí, escríbeme y estaré encantado de conectar.' },
      ],
      fotos: {
        retrato: { src: '/sobre-mi/retrato.webp', alt: 'Retrato de Miguel Ferreiro', pos: '50% 18%' },
        pajaro: { src: '/sobre-mi/pajaro.webp', alt: 'Pájaro de plumaje pardo, alas azuladas y cola dorada, posado en una barandilla de madera en un bosque' },
        easimap: { src: '/sobre-mi/easimap.webp', alt: 'EASiMap: los dos hemisferios del «cielo» de la familia GH1, con cada aminoácido dibujado como una estrella alrededor del azúcar' },
        hexhumana: { src: '/sobre-mi/hex-edad.webp', alt: 'Galicia en hexágonos, en relieve 3D, con la lente «Edad media»: de 45 años o menos a 63 o más' },
        hexanimal: { src: '/sobre-mi/hex-prado.webp', alt: 'Galicia en hexágonos, en relieve 3D, con la lente «Cultivo y prado»: del 3 % o menos al 91 % o más' },
        hexambiental: { src: '/sobre-mi/hex-incendios.webp', alt: 'Galicia en hexágonos, en relieve 3D, con la lente «Superficie quemada»: del 0 % al 99 % o más' },
        wikinatu: { src: '/sobre-mi/wikinatu.webp', alt: 'WikiNatu en el móvil, con la ruta completa de los lagos de Tristaina, en Andorra, y la tarjeta del lución europeo, una de las 121 especies vistas junto al camino. Foto de iNaturalist de royc614 (CC BY-NC)' },
        cuadro: { src: '/sobre-mi/wikinatu-cuadro.webp', alt: 'El cuadro de la naturaleza de WikiNatu en el móvil, con el perfil de altitud de la ruta de los lagos de Tristaina y cada especie a su altura' },
        vigia: { src: '/sobre-mi/vigia.webp', alt: 'Vigía: cuadro de mando con las alertas de equidad, calidad y deriva lote a lote, y el panel con las acciones de un agente de IA, sobre datos sintéticos', pos: '75% 15%' },
        bosque: { src: '/sobre-mi/bosque.webp', alt: 'Miguel en un bosque de árboles altos, con mochila', pos: '50% 55%' },
        paisaje: { src: '/sobre-mi/paisaje.webp', alt: 'Valle con un río y montañas nevadas' },
        ria: { src: '/sobre-mi/mapa-ria.webp', alt: 'Mapa de relieve de una ría gallega sobre una carta náutica antigua' },
        lindis: { src: '/sobre-mi/lindis.webp', alt: 'Modelo de elevación relativa del río Ahuriri, en Nueva Zelanda, en amarillo, granate y azul' },
      },
      perfilLinkedIn: 'Perfil completo en LinkedIn',
      // Fondo animado de la portada: se ven fragmentos de estas palabras
      claves: [
        'gobernanza', 'IA', 'sanidad', 'validación', 'datos', 'geoespacial',
        'bioinformática', 'bioestadística', 'biología', 'ISO 42001',
        'EU AI Act', 'NIST AI RMF', 'confianza', 'producto', 'modelos', 'personas',
        'human in the loop', 'capa humana', 'supervisión humana',
        'deriva', 'calidad', 'explicabilidad', 'equidad',
      ],
    },
    // Rótulos de las tres líneas por pieza; «y» une los rótulos en el plegable de la tarjeta compacta
    lineas: { decision: 'Para qué sirve', comprobacion: 'Cómo lo comprobé', papel: 'Qué hice yo', y: 'y' },
    exploracion: {
      abrir: 'Abrir',
      repo: 'Repo',
    },
  },
  en: {
    nav: { inicio: 'Home', herramientas: 'Tools', exploraciones: 'Explorations', sobreMi: 'About' },
    cambiarIdioma: 'Español',
    saltar: 'Skip to content',
    etiqueta: { live: 'LIVE', repo: 'REPO', privado: 'PRIVATE' },
    leyenda: { live: 'links to the product', repo: 'links to the code', privado: 'shown in conversation', titulo: 'What each label means' },
    cv: 'CV (PDF)',
    figurasCredito: 'Figures made with ISO-GLOW ↗',
    portada: {
      descripcion: 'AI governance and validation in healthcare. On my own time, geospatial data products. Project portfolio.',
      lema: 'Working to keep artificial intelligence at the service of people.',
      subtitulo: [
        'I come from biology, grew up professionally working with clinical data, and today I work on the governance of AI models.',
        'On my own, I explore ideas, and some end up as tools or projects. You are welcome to take a look.',
      ],
      herramientasEntradilla: 'Tools',
      herramientasTitulo: 'To monitor AI, and to learn how.',
      descargar: 'Download',
      abrirCurso: 'Open the course',
      proximamente: 'Coming soon.',
      repo: 'Repo',
      marcos: 'Reference frameworks',
      naturalezaEntradilla: 'Nature and territory',
      naturalezaTitulo: 'Hills, meadows, rivers and sea.',
      exploracionesEntradilla: 'Other explorations',
      exploracionesTitulo: 'Open-data projects.',
      exploracionesTexto: 'Each one started with a question.',
      sobreMiEntradilla: 'About',
      sobreMiTitulo: 'Biology → data → AI.',
      camino: [
        { etiqueta: 'Introducing myself', texto: 'I am Miguel [[retrato]]. I work from Santiago de Compostela, Spain, on monitoring and overseeing artificial intelligence models.' },
        { etiqueta: 'One foot in, one foot out', texto: 'My interests have always been closely tied to nature, and I have always enjoyed learning about it. That led me to study Biology, and that is where I truly fell in love with that world, from molecules [[easimap]] to ecosystems [[pajaro]]. I went on to study bioengineering, and there I realised my place was not in the lab, but split between the mountains and the computer.' },
        { etiqueta: 'Understanding digital health through biology', texto: 'After that first contact with computing I kept studying bioinformatics and biostatistics, online and alongside my first steps into the working world. I grew and learned a lot working with clinical data from organisations in several European countries, harmonising it and looking after its quality, and I kept applying what I had learned in biology. The next step was geospatial data analysis and One Health, which links human [[hexhumana]], animal [[hexanimal]] and environmental [[hexambiental]] health, and that is where the projects that came later started to take shape.' },
        { etiqueta: 'First steps on the map', texto: 'Over the next years I gave shape to those ideas, while I moved forward at work and learned new tools and ways of running projects. I started analysing data about cities and learning GIS and geospatial technologies. My first projects were maps of what was around me [[ria]], or of memories of my travels [[paisaje]] seen from other angles [[lindis]].' },
        { etiqueta: 'A new door', texto: 'When AI models arrived, what I could do on my own changed. It interested me from the first moment, because ideas that used to stay in a drawer, for lack of time or because I did not know where to start, came within reach. That led to [the open-data explorations](#explorations) on this page, and also to projects such as an app that crosses my hiking routes with iNaturalist observations to know which species I can find [[wikinatu]] [[cuadro]].' },
        { etiqueta: 'We watch the model, but the user decides', texto: 'AI already takes part in decisions that affect people, and I want my work to help make those decisions safe and fair. Governance is how I get there, keeping this tool at the service of people and not used to cause harm. I validate and monitor AI models in healthcare, across different systems and organisations, and I take care of understanding each model’s context and the people who will use it, to design the governance strategy that suits it best. That is where I saw a gap the market was not covering, measuring the human layer. A model is not an isolated system, a person uses it and it changes how that person works and decides. For governance to be complete, the interaction between the user and the model has to be measured too. That idea gave rise to [Vigía](#tools) [[vigia]].' },
        { etiqueta: 'Let’s talk', texto: 'Every day I keep learning and exploring new ideas, and now I can leave my agents researching every now and then while I head out to the mountains [[bosque]]. If anything here interests you, write to me and I will be happy to connect.' },
      ],
      fotos: {
        retrato: { src: '/sobre-mi/retrato.webp', alt: 'Portrait of Miguel Ferreiro', pos: '50% 18%' },
        pajaro: { src: '/sobre-mi/pajaro.webp', alt: 'Brown bird with bluish wings and a golden tail, perched on a wooden railing in a forest' },
        easimap: { src: '/sobre-mi/easimap.webp', alt: 'EASiMap: the two hemispheres of the GH1 family “sky”, with each amino acid drawn as a star around the sugar' },
        hexhumana: { src: '/sobre-mi/hex-edad.webp', alt: 'Galicia in hexagons, in 3D relief, with the “Mean age” lens: from 45 years or less to 63 or more' },
        hexanimal: { src: '/sobre-mi/hex-prado.webp', alt: 'Galicia in hexagons, in 3D relief, with the “Cropland and pasture” lens: from 3% or less to 91% or more' },
        hexambiental: { src: '/sobre-mi/hex-incendios.webp', alt: 'Galicia in hexagons, in 3D relief, with the “Burned area” lens: from 0% to 99% or more' },
        wikinatu: { src: '/sobre-mi/wikinatu.webp', alt: 'WikiNatu on a phone, with the full Tristaina lakes route, in Andorra, and the card of the slow worm, one of the 121 species seen along the path. iNaturalist photo by royc614 (CC BY-NC)' },
        cuadro: { src: '/sobre-mi/wikinatu-cuadro.webp', alt: 'The WikiNatu tableau of nature on a phone, with the elevation profile of the Tristaina lakes route and each species at its altitude' },
        vigia: { src: '/sobre-mi/vigia.webp', alt: 'Vigía: dashboard with fairness, quality and drift alerts batch by batch, and the panel listing the actions of an AI agent, on synthetic data', pos: '75% 15%' },
        bosque: { src: '/sobre-mi/bosque.webp', alt: 'Miguel in a forest of tall trees, wearing a backpack', pos: '50% 55%' },
        paisaje: { src: '/sobre-mi/paisaje.webp', alt: 'Valley with a river and snowy mountains' },
        ria: { src: '/sobre-mi/mapa-ria.webp', alt: 'Relief map of a Galician estuary over an old nautical chart' },
        lindis: { src: '/sobre-mi/lindis.webp', alt: 'Relative elevation model of the Ahuriri River, New Zealand, in yellow, maroon and blue' },
      },
      perfilLinkedIn: 'Full profile on LinkedIn',
      claves: [
        'governance', 'AI', 'healthcare', 'validation', 'data', 'geospatial',
        'bioinformatics', 'biostatistics', 'biology', 'ISO 42001',
        'EU AI Act', 'NIST AI RMF', 'trust', 'product', 'models', 'people',
        'human in the loop', 'human layer', 'human oversight',
        'drift', 'quality', 'explainability', 'fairness',
      ],
    },
    lineas: { decision: 'What it is for', comprobacion: 'How I checked it', papel: 'What I did', y: 'and' },
    exploracion: {
      abrir: 'Open',
      repo: 'Repo',
    },
  },
} as const;

// Las cifras se escriben en formato español en proyectos.yaml; en inglés cambian separadores
export function cifra(valor: string, lang: Lang) {
  if (lang === 'es') return valor;
  return valor.replace(/(\d)\.(\d{3})/g, '$1,$2').replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2').replace(/(\d) %/g, '$1%');
}

// Las líneas de una pieza que tienen texto, con su rótulo, en orden fijo
export function lineasDe(d: { decision?: Record<Lang, string>; comprobacion?: Record<Lang, string>; papel?: Record<Lang, string> }, lang: Lang) {
  const r = ui[lang].lineas;
  return ([['decision', r.decision], ['comprobacion', r.comprobacion], ['papel', r.papel]] as const)
    .filter(([campo]) => d[campo])
    .map(([campo, rotulo]) => ({ rotulo, texto: d[campo]![lang] }));
}

// «Para qué sirve, cómo lo comprobé y qué hice yo»: el rótulo del plegable, con los rótulos que haya
export function resumenLineas(rotulos: string[], lang: Lang) {
  const min = rotulos.map((x, i) => (i === 0 ? x : x.charAt(0).toLowerCase() + x.slice(1)));
  if (min.length < 2) return min.join('');
  return `${min.slice(0, -1).join(', ')} ${ui[lang].lineas.y} ${min[min.length - 1]}`;
}

export function t(lang: Lang) {
  return ui[lang];
}
