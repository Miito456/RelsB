import type { SonicMood } from '../utils/ambientAudio';

export type Lang = 'es' | 'en';

export interface LocalizedText {
  es: string;
  en: string;
}

export interface AlbumTheme {
  bg: string;
  surface: string;
  accent: string;
  secondary: string;
  inkOnAccent: string;
  glow: string;
  paletteName: LocalizedText;
}

export interface AlbumItem {
  id: string;
  title: string;
  year: number;
  releaseDate: LocalizedText;
  type: 'LP' | 'EP' | 'Mixtape' | 'Compilación';
  label: string;
  eraGroup: '2024–2026' | '2019–2023' | '2014–2018';
  accentVar: string;
  theme: AlbumTheme;
  mood: SonicMood;
  moodLabel: LocalizedText;
  coverImage: string;
  previewTrack?: string;
  previewUrl?: string;
  summary: LocalizedText;
  keyTracks: string[];
  collaborators: string[];
  spotifyQuery: string;
  youtubeQuery: string;
  youtubeUrl?: string;
  hideSpotify?: boolean;
}

export interface CareerEra {
  id: string;
  years: string;
  albumId: string;
  title: LocalizedText;
  headline: LocalizedText;
  story: LocalizedText;
  milestone: LocalizedText;
  keyReleases: string[];
  image: string;
  theme: AlbumTheme;
}

export interface SonicPillar {
  id: string;
  name: LocalizedText;
  mood: SonicMood;
  description: LocalizedText;
  signatureTracks: string[];
  intensity: number;
}

export interface EssentialTrack {
  id: string;
  title: string;
  year: number;
  project: string;
  featuring?: string;
  coverImage: string;
  previewUrl?: string;
  mood: SonicMood;
  accentColor: string;
  note: LocalizedText;
}

export interface CollaboratorItem {
  id: string;
  name: string;
  role: LocalizedText;
  category: 'Voces' | 'Producción';
  featuredTracks: string[];
  note: LocalizedText;
}

export interface TourMilestone {
  id: string;
  venue: string;
  city: string;
  country: string;
  region: 'España' | 'México' | 'Latinoamérica' | 'Internacional';
  dateLabel: LocalizedText;
  tourName: string;
  highlight: LocalizedText;
}

export interface ArtistQuote {
  id: string;
  text: LocalizedText;
  source: LocalizedText;
}

export interface AchievementItem {
  id: string;
  figure: LocalizedText;
  title: LocalizedText;
  location: LocalizedText;
  year: string;
  detail: LocalizedText;
}

export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  url: string;
}

export interface OfficialTourDate {
  id: string;
  eventDate: string;
  dateLabel: LocalizedText;
  year: string;
  city: string;
  country: string;
  region: 'México' | 'España' | 'Latinoamérica';
  venue: string;
  status: 'available' | 'festival' | 'sold_out' | 'coming_soon';
  ticketUrl?: string;
}

export interface OfficialShopItem {
  id: string;
  title: string;
  subtitle: LocalizedText;
  category: 'Vinilos' | 'Ropa';
  priceEur: number;
  image: string;
  albumId?: string;
  buyUrl: string;
  buyMexicoUrl?: string;
}

export const UI_COPY = {
  nav: {
    origins: { es: 'Biografía', en: 'Biography' },
    chronology: { es: 'Discografía', en: 'Discography' },
    achievements: { es: 'Hazañas', en: 'Milestones' },
    collaborators: { es: 'Colaboraciones', en: 'Collaborations' },
    tour: { es: 'Tour', en: 'Tour' },
    shop: { es: 'Tienda', en: 'Shop' },
    soundOn: { es: 'Sonando', en: 'Playing' },
    soundOff: { es: 'Escuchar', en: 'Listen' },
  },
  hero: {
    subtitle: {
      es: 'De Son Gotleu, Palma de Mallorca, a iluminar estadios frente a decenas de miles de voces.',
      en: 'From Son Gotleu, Palma de Mallorca, to illuminating stadiums before tens of thousands of voices.',
    },
    scrollHint: { es: 'Desliza para recorrer la historia', en: 'Scroll to enter the archive' },
    location: { es: 'Palma de Mallorca,\u00A01993', en: 'Palma de Mallorca,\u00A01993' },
  },
  biography: {
    heading: {
      es: 'Daniel Heredia Vidal',
      en: 'Daniel Heredia Vidal',
    },
    lead: {
      es: 'Nacido el 18 de octubre de 1993 en Palma de Mallorca, Daniel Heredia —Rels B, Skinny Flakk— creció en Son Gotleu, se independizó muy joven y trabajó como camarero y albañil mientras producía instrumentales bajo el alias de Rels Beats.',
      en: 'Born on October 18, 1993 in Palma de Mallorca, Daniel Heredia—Rels B, Skinny Flakk—grew up in Son Gotleu, left home young, and worked as a waiter and bricklayer while crafting beats as Rels Beats.',
    },
    body: {
      es: 'Sin renunciar nunca a la calma de su isla ni a su libertad creativa, construyó un universo propio junto a Itchy & Buco Sounds, recuperó las riendas bajo Flakk Team con Dale Play Records y superó los 14.500 millones de escuchas en Spotify, con más del 80% de su público fuera de España.',
      en: 'Never surrendering his island calm or creative autonomy, he built a singular sound with Itchy & Buco Sounds, reclaimed full independence under Flakk Team with Dale Play Records, and surpassed 14.5 billion Spotify streams—over 80% outside Spain.',
    },
    secondBody: {
      es: 'De sus primeras cintas boom bap al R&B aterciopelado, el afrobeat solar de AfroLOVA y la bossa nova íntima de «fill de la mar» (2026), su discografía es un diario vivo de evolución sin artificio.',
      en: 'From early boom-bap tapes to velvet R&B, the sunlit groove of AfroLOVA, and the intimate bossa nova of "fill de la mar" (2026), his catalog reads like an unguarded journal of relentless evolution.',
    },
  },
  chronology: {
    heading: {
      es: 'Cronología discográfica',
      en: 'Discography chronology',
    },
    intro: {
      es: 'Catorce obras entre 2014 y 2026. Al bajar, cada disco disuelve el anterior y transforma la colorimetría completa del espacio.',
      en: 'Fourteen works spanning 2014 to 2026. Scroll to dissolve seamlessly from record to record as each album shifts the entire colorimetry.',
    },
    listenPreview: { es: 'Escuchar preview oficial', en: 'Play official preview' },
    stopPreview: { es: 'Detener preview', en: 'Stop preview' },
    keyTracksLabel: { es: 'Canciones esenciales', en: 'Essential tracks' },
    openSpotify: { es: 'Spotify', en: 'Spotify' },
    openYoutube: { es: 'YouTube', en: 'YouTube' },
  },
  achievements: {
    heading: {
      es: 'Las grandes hazañas de Skinny Flakk',
      en: 'The defining milestones of Skinny Flakk',
    },
    intro: {
      es: 'De soñar con llenar una sola sala en Madrid a conquistar estadios emblemáticos en México, España y toda América Latina.',
      en: 'From dreaming of selling out one club in Madrid to commanding landmark stadiums across Mexico, Spain, and Latin America.',
    },
    tourLedgerHeading: {
      es: 'Mapa de noches memorables',
      en: 'Ledger of unforgettable nights',
    },
  },
  collaborators: {
    heading: {
      es: 'Colaboraciones y cómplices creativos',
      en: 'Collaborations and creative circle',
    },
    intro: {
      es: 'Productores que forjaron su lenguaje en Mallorca y artistas internacionales con los que cruzó géneros y fronteras.',
      en: 'Producers who shaped his language in Mallorca alongside international artists across genres and borders.',
    },
    essentialsHeading: {
      es: 'Himnos con escucha directa',
      en: 'Anthems with instant preview',
    },
  },
  tour: {
    heading: {
      es: 'Flakk Tour 2027',
      en: 'Flakk Tour 2027',
    },
    intro: {
      es: '30 fechas confirmadas entre España, México y Latinoamérica con enlace directo a boleteras oficiales.',
      en: '30 confirmed dates across Spain, Mexico, and Latin America linking directly to official ticket outlets.',
    },
    officialLink: {
      es: 'Ver calendario oficial en flakkteam.com',
      en: 'View official schedule on flakkteam.com',
    },
  },
  shop: {
    heading: {
      es: 'Tienda Oficial — Flakk Team',
      en: 'Official Store — Flakk Team',
    },
    intro: {
      es: 'Vinilos y prendas oficiales disponibles directamente en las tiendas autorizadas de Flakk Team.',
      en: 'Official vinyl editions and apparel available directly from authorized Flakk Team stores.',
    },
    officialLink: {
      es: 'Explorar la tienda oficial en flakkteam.com',
      en: 'Explore the official store on flakkteam.com',
    },
  },
  footer: {
    closingNote: {
      es: 'Monografía editorial interactiva dedicada a la música, historia y universo cromático de Daniel Heredia Vidal (Rels B).',
      en: 'Interactive editorial monograph dedicated to the music, story, and chromatic universe of Daniel Heredia Vidal (Rels B).',
    },
    channels: { es: 'Canales oficiales', en: 'Official channels' },
    navigate: { es: 'Capítulos', en: 'Chapters' },
    credits: {
      es: 'Archivo editorial y sonoro en homenaje a la trayectoria de Daniel Heredia Vidal — Palma de Mallorca (1993–2026).',
      en: 'Editorial and sonic tribute archive celebrating Daniel Heredia Vidal — Palma de Mallorca (1993–2026).',
    },
  },
};

export const MARQUEE_ITEMS: string[] = [
  'Palma de Mallorca',
  'Daniel Heredia Vidal',
  'fill de la mar (2026)',
  'love love FLAKK (2026)',
  "afroLOVA 25'",
  'a new star (1 9 9 3)',
  'Foro Sol CDMX',
  'Riyadh Air Metropolitano',
  'Skinny Flakk',
  'Estadi Mallorca Son Moix',
  'Flakk Team',
  "Boys Don't Cry",
];

export const ARTIST_QUOTES: ArtistQuote[] = [
  {
    id: 'quote-mama',
    text: {
      es: '«Mamá, lo conseguimos. Te quiero.»',
      en: '“Mom, we made it. I love you.”',
    },
    source: {
      es: 'Dedicatoria en vivo ante 65.000 personas en el Foro Sol (El País)',
      en: 'Live dedication before 65,000 fans at Foro Sol (El País)',
    },
  },
  {
    id: 'quote-dreams',
    text: {
      es: '«Todo esto supera mis sueños porque yo no quería nada de esto. Cuando empecé, solo soñaba con llenar una sala en Madrid. Todo lo que vino después es agregado y regalado por la vida.»',
      en: '“All of this goes beyond my dreams because I never asked for this scale. When I started, I only dreamed of selling out one venue in Madrid. Everything after that has been a gift from life.”',
    },
    source: {
      es: 'Entrevista en El País',
      en: 'Interview in El País',
    },
  },
  {
    id: 'quote-freedom',
    text: {
      es: '«Estoy en un punto de mi carrera donde quiero hacer solo lo que me guste sin pensar en resultados.»',
      en: '“I am at a point in my career where I only want to make what moves me without thinking about numbers.”',
    },
    source: {
      es: 'Entrevista en Forbes España',
      en: 'Interview in Forbes España',
    },
  },
];

export const SONIC_PILLARS: SonicPillar[] = [
  {
    id: 'rnb',
    name: { es: 'R&B y Neo-Soul melódico', en: 'Melodic R&B and Neo-Soul' },
    mood: 'romantic',
    description: {
      es: 'Timbre cálido, cadencia relajada y escritura honesta sobre deseo, calma y desamor. El eje de clásicos como «A Mí» (más de 1.100M de escuchas) y «cómo dormiste?».',
      en: 'Warm timbre, unhurried cadence, and candid writing on longing and calm—the core behind anthems like "A Mí" (over 1.1B streams) and "cómo dormiste?".',
    },
    signatureTracks: ['A Mí', 'cómo dormiste?', 'lo que hay x aquí', 'EL CIELO'],
    intensity: 96,
  },
  {
    id: 'afro',
    name: { es: 'Afrobeats, Amapiano y pulso caribeño', en: 'Afrobeats, Amapiano, and Caribbean groove' },
    mood: 'afro',
    description: {
      es: 'Percusión orgánica, bajos solares y sensualidad nocturna que dio origen al sello «AfroLOVA», consolidado en 2023 y expandido en «afroLOVA 25\'».',
      en: 'Organic percussion, sunlit basslines, and coastal warmth that birthed the "AfroLOVA" sound in 2023 and expanded it across "afroLOVA 25\'".',
    },
    signatureTracks: ['TU VAS SIN (fav)', 'Carita Angelikal', 'Un rodeoooo', 'Sin gato (MIAU!)'],
    intensity: 92,
  },
  {
    id: 'boombap',
    name: { es: 'Hip-Hop 90s y escuela de beatmaker', en: '90s Hip-Hop and beatmaker craft' },
    mood: 'boomBap',
    description: {
      es: 'Su origen como productor (Rels Beats) y su alianza fundacional con Itchy & Buco Sounds: cajas secas, samples cálidos y barras limpias sin artificio.',
      en: 'His origin behind the boards as Rels Beats and foundational partnership with Itchy & Buco Sounds—crisp drums, warm chops, and effortless bars.',
    },
    signatureTracks: ['Tienes el Don', 'Buenos Genes', 'Mary Jane', 'CLASE G'],
    intensity: 85,
  },
  {
    id: 'bossa',
    name: { es: 'Bossa Nova, Lo-Fi y calma balear', en: 'Bossa Nova, Lo-Fi, and Balearic calm' },
    mood: 'bossa',
    description: {
      es: 'La vertiente más orgánica e insular, nacida en «LA ISLA LP» y culminada en «fill de la mar» (septiembre de 2026) con guitarras acústicas y armonías brasileñas.',
      en: 'His most organic island voice, seeded on "LA ISLA LP" and fulfilled on "fill de la mar" (September 2026) with acoustic guitars and Brazilian harmony.',
    },
    signatureTracks: ['un poema de mar', 'esperanza', 'Un Verano en Mallorca', '4 julio madrid'],
    intensity: 90,
  },
];

export const DISCOGRAPHY: AlbumItem[] = [
  {
    id: 'fill-de-la-mar',
    title: 'fill de la mar',
    year: 2026,
    releaseDate: { es: '15 de septiembre de 2026', en: 'September 15, 2026' },
    type: 'LP',
    label: 'Dale Play Records / Flakk Team',
    eraGroup: '2024–2026',
    accentVar: 'var(--era-accent)',
    theme: {
      bg: '#091922',
      surface: '#112733',
      accent: '#68BDD9',
      secondary: '#D9945E',
      inkOnAccent: '#07141C',
      glow: 'rgba(104, 189, 217, 0.28)',
      paletteName: { es: 'Brisa Balear y Cielo Claro', en: 'Balearic Breeze & Sky' },
    },
    mood: 'bossa',
    moodLabel: { es: 'Bossa nova mediterránea y lo-fi marino', en: 'Mediterranean bossa nova and coastal lo-fi' },
    coverImage: '/images/albums/fill-de-la-mar.jpg',
    previewTrack: 'un poema de mar',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/cc/77/0f/cc770fb6-dee4-6403-3a3a-c49e75a635f0/mzaf_15610348304797861386.plus.aac.p.m4a',
    summary: {
      es: 'Su título en mallorquín significa «hijo del mar». Publicado por sorpresa apenas cuatro meses después de «love love FLAKK», abraza texturas orgánicas, acústicas, bossa nova y calma balear, cerrando con un tributo a su noche en Madrid.',
      en: 'Meaning "son of the sea" in Mallorcan and surprise-released just four months after "love love FLAKK", it trades arena urgency for acoustic warmth, bossa nova, and coastal stillness.',
    },
    keyTracks: ['un poema de mar', 'esperanza (ft. Amynata)', 'bonita isleña', 'gaviotas de cristal', '4 julio madrid'],
    collaborators: ['Amynata'],
    spotifyQuery: 'Rels B fill de la mar',
    youtubeQuery: 'Rels B fill de la mar',
  },
  {
    id: 'love-love-flakk',
    title: 'love love FLAKK',
    year: 2026,
    releaseDate: { es: '8 de mayo de 2026', en: 'May 8, 2026' },
    type: 'LP',
    label: 'Dale Play Records / Flakk Team',
    eraGroup: '2024–2026',
    accentVar: 'var(--era-accent)',
    theme: {
      bg: '#0E0E0E',
      surface: '#1A1A19',
      accent: '#EDEAE2',
      secondary: '#B5B1A7',
      inkOnAccent: '#0E0E0E',
      glow: 'rgba(237, 234, 226, 0.22)',
      paletteName: { es: 'Monocromo Editorial 35mm', en: 'Editorial 35mm Monochrome' },
    },
    mood: 'romantic',
    moodLabel: { es: 'R&B sedoso, jazz-rap y romanticismo urbano', en: 'Silky R&B, jazz-rap, and romantic soul' },
    coverImage: '/images/albums/love-love-flakk.jpg',
    previewTrack: 'EL MUNDO X TI',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/67/f0/fc/67f0fcda-3ef2-2ec4-9dd7-67abf542f7b9/mzaf_5114674010803310547.plus.aac.p.m4a',
    summary: {
      es: 'Once cortes que suponen un reencuentro maduro con la esencia romántica del Skinny Flakk clásico, entrelazando R&B, afrobeat, destellos de jazz y bossa nova junto a Kali Uchis y DJ Swet.',
      en: 'Eleven tracks reuniting with classic Skinny Flakk romance across velvety R&B, afrobeat, jazz touches, and bossa nova alongside Kali Uchis and DJ Swet.',
    },
    keyTracks: ['EL CIELO (ft. Kali Uchis)', 'UN PLACER CONOCERTE (ft. DJ Swet)', 'EL MUNDO X TI', 'LLEVA AL SOL', 'A 2000 PIES'],
    collaborators: ['Kali Uchis', 'DJ Swet'],
    spotifyQuery: 'Rels B love love FLAKK',
    youtubeQuery: 'Rels B love love FLAKK',
  },
  {
    id: 'afrolova-25',
    title: "afroLOVA 25'",
    year: 2025,
    releaseDate: { es: '20 de junio de 2025', en: 'June 20, 2025' },
    type: 'LP',
    label: 'Dale Play Records / Flakk Team',
    eraGroup: '2024–2026',
    accentVar: 'var(--era-accent)',
    theme: {
      bg: '#08192E',
      surface: '#0F2744',
      accent: '#F56552',
      secondary: '#42C274',
      inkOnAccent: '#140A09',
      glow: 'rgba(245, 101, 82, 0.28)',
      paletteName: { es: 'Cobalto Caribeño y Coral', en: 'Caribbean Cobalt & Coral' },
    },
    mood: 'afro',
    moodLabel: { es: 'Afropop solar, reggae y groove caribeño', en: 'Sunlit afropop, reggae, and Caribbean groove' },
    coverImage: '/images/albums/afrolova-25.jpg',
    previewTrack: 'UYUNI',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/13/2a/df/132adffe-5756-7a81-10a6-1acafb5d3d4b/mzaf_3717734842618503683.plus.aac.p.m4a',
    summary: {
      es: 'Concebido por el propio Rels B como un estado de ánimo de nueve canciones. Expande la saga AfroLOVA integrando afrobeat, reggae y bachata con sencillos virales como «TU VAS SIN (fav)» y «Carita Angelikal».',
      en: 'Conceived by Rels B as a nine-track summer mood, expanding the AfroLOVA saga with afrobeat, reggae, and bachata led by "TU VAS SIN (fav)" and "Carita Angelikal".',
    },
    keyTracks: ['TU VAS SIN (fav)', 'Carita Angelikal (ft. Kapo)', 'LA PROPUESTA (ft. Los Sufridos)', 'UYUNI', 'LovioLOVIO (ft. ThisizLondon)'],
    collaborators: ['Kapo', 'Los Sufridos', 'ThisizLondon'],
    spotifyQuery: 'Rels B afroLOVA 25',
    youtubeQuery: 'Rels B afroLOVA 25',
  },
  {
    id: 'nostalgia-ep',
    title: 'nostalgia EP',
    year: 2024,
    releaseDate: { es: '13 de diciembre de 2024', en: 'December 13, 2024' },
    type: 'EP',
    label: 'Dale Play Records / Flakk Team',
    eraGroup: '2024–2026',
    accentVar: 'var(--era-accent)',
    theme: {
      bg: '#14100E',
      surface: '#211A16',
      accent: '#E6A259',
      secondary: '#D44D3E',
      inkOnAccent: '#14100E',
      glow: 'rgba(230, 162, 89, 0.28)',
      paletteName: { es: 'Cuarto Oscuro y Polaroid', en: 'Darkroom & Polaroid Amber' },
    },
    mood: 'romantic',
    moodLabel: { es: 'Nostalgia acústica y R&B otoñal', en: 'Acoustic nostalgia and autumn R&B' },
    coverImage: '/images/albums/nostalgia-ep.jpg',
    previewTrack: 'intro nostalgia',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/51/84/88/5184882d-1257-6478-2300-c13f602f9e13/mzaf_479616479920278410.plus.aac.p.m4a',
    summary: {
      es: 'Cinco cortes íntimos lanzados para cerrar un 2024 histórico, evocando el invierno balear y regalando guiños directos a sus seguidores más fieles.',
      en: 'Five intimate cuts closing out a historic 2024, evoking Balearic winter reflection and rewarding longtime fans.',
    },
    keyTracks: ['baleárico', 'Te Regalo (ft. J Abecia)', '1000 Millones', 'shortyquetevayabnRMX'],
    collaborators: ['J Abecia'],
    spotifyQuery: 'Rels B nostalgia EP',
    youtubeQuery: 'Rels B nostalgia EP',
  },
  {
    id: 'a-new-star-1993',
    title: 'a new star (1 9 9 3)',
    year: 2024,
    releaseDate: { es: '26 de abril de 2024', en: 'April 26, 2024' },
    type: 'LP',
    label: 'Dale Play Records / Flakk Team',
    eraGroup: '2024–2026',
    accentVar: 'var(--era-accent)',
    theme: {
      bg: '#0B0D18',
      surface: '#141729',
      accent: '#F46C22',
      secondary: '#FFB067',
      inkOnAccent: '#120C08',
      glow: 'rgba(244, 108, 34, 0.32)',
      paletteName: { es: 'Horizonte Mandarina e Índigo', en: 'Tangerine Sunset & Indigo' },
    },
    mood: 'starlight',
    moodLabel: { es: 'R&B cinematográfico y épica de estadio', en: 'Cinematic R&B and stadium scale' },
    coverImage: '/images/albums/a-new-star-1993.jpg',
    previewTrack: '1 de Enero, Puntacana',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/8f/4b/9f/8f4b9fab-29e8-e395-8fa8-ca0570aa2cd5/mzaf_16013868366930933574.plus.aac.p.m4a',
    summary: {
      es: 'Debutó en el #1 global de Spotify. Su obra más ambiciosa y autobiográfica, bautizada con su año de nacimiento, viajando del R&B y el afrobeat a los corridos tumbados y la memoria viva de «FORO SOL».',
      en: 'Debuted at #1 Global on Spotify. His most ambitious autobiographical album, named for his birth year, spanning R&B, afrobeat, corridos tumbados, and the tribute "FORO SOL".',
    },
    keyTracks: ['La Vida Sin Ti (ft. Lia Kali)', 'Un Desperdicio (ft. Junior H)', 'caída del cielo <3', 'Pretty GIRL (ft. Tempoe)', 'FORO SOL', '1 de Enero, Puntacana'],
    collaborators: ['Lia Kali', 'Junior H', 'Tempoe'],
    spotifyQuery: 'Rels B a new star 1993',
    youtubeQuery: 'Rels B a new star 1993',
  },
  {
    id: 'afrolova-23',
    title: "AfroLOVA' 23",
    year: 2023,
    releaseDate: { es: '21 de julio de 2023', en: 'July 21, 2023' },
    type: 'LP',
    label: 'Dale Play Records / Flakk Team',
    eraGroup: '2019–2023',
    accentVar: 'var(--era-accent)',
    theme: {
      bg: '#081D3D',
      surface: '#0F2E5C',
      accent: '#FF6B2B',
      secondary: '#4CC3FF',
      inkOnAccent: '#130D08',
      glow: 'rgba(255, 107, 43, 0.34)',
      paletteName: { es: 'Azul Eléctrico y Naranja Retro', en: 'Electric Azure & Flame Orange' },
    },
    mood: 'afro',
    moodLabel: { es: 'Afrobeat sensual, amapiano y dancehall', en: 'Sensual afrobeat, amapiano, and dancehall' },
    coverImage: '/images/albums/afrolova-23.jpg',
    previewTrack: "AfroLOVA'",
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/49/c9/e5/49c9e5c0-4765-d019-9f14-d1595c9b4c80/mzaf_6738538233035646880.plus.aac.p.m4a',
    summary: {
      es: 'Nueve canciones con las que consolidó un vocabulario rítmico propio bautizado como AfroLOVA, dominando el verano de 2023 justo tras su gesta en Ciudad de México.',
      en: 'Nine summer tracks cementing his own rhythmic dialect—AfroLOVA—immediately following his landmark Mexico City stadium night.',
    },
    keyTracks: ["AfroLOVA'", 'Un rodeoooo', 'Sin gato (MIAU!)', '"Un tiempo" jajajajja (ft. Tempoe)', 'SONRÍE <3'],
    collaborators: ['Tempoe'],
    spotifyQuery: 'Rels B AfroLOVA 23',
    youtubeQuery: 'Rels B AfroLOVA 23',
  },
  {
    id: 'smile-bix',
    title: 'SMILE BIX :)',
    year: 2022,
    releaseDate: { es: '25 de marzo de 2022', en: 'March 25, 2022' },
    type: 'Mixtape',
    label: 'Flakk Team / Independiente',
    eraGroup: '2019–2023',
    accentVar: 'var(--era-accent)',
    theme: {
      bg: '#08181D',
      surface: '#10272E',
      accent: '#B8E84E',
      secondary: '#8FE3EE',
      inkOnAccent: '#081519',
      glow: 'rgba(184, 232, 78, 0.28)',
      paletteName: { es: 'Cromo Líquido y Lima Ácida', en: 'Liquid Chrome & Acid Lime' },
    },
    mood: 'boomBap',
    moodLabel: { es: 'Trap enérgico, barras y espíritu libre', en: 'Energetic trap, sharp bars, and free spirit' },
    coverImage: '/images/albums/smile-bix.jpg',
    previewTrack: 'CLASE G',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d9/19/ae/d919ae8a-1b94-2b42-c5f8-7279c19d7322/mzaf_18288837080771878142.plus.aac.p.m4a',
    summary: {
      es: 'Mixtape sin filtros que celebró su regreso a la independencia creativa tras salir de Sony Music, reuniendo colaboraciones de alto calibre con Eladio Carrión, KHEA, Alemán y Polimá Westcoast.',
      en: 'An unfiltered mixtape celebrating his return to creative independence after Sony Music, featuring Eladio Carrión, KHEA, Alemán, and Polimá Westcoast.',
    },
    keyTracks: ['CLASE G', 'FLEXXX (ft. Eladio Carrión)', 'RICO CUANDO MUERA (ft. KHEA)', 'PEGAO (ft. Snow Tha Product & Alemán)', 'NO ES AMOR (ft. Polimá Westcoast)'],
    collaborators: ['Eladio Carrión', 'KHEA', 'Alemán', 'Snow Tha Product', 'Polimá Westcoast'],
    spotifyQuery: 'Rels B SMILE BIX',
    youtubeQuery: 'Rels B SMILE BIX',
  },
  {
    id: 'la-isla-lp',
    title: 'LA ISLA LP',
    year: 2020,
    releaseDate: { es: '28 de diciembre de 2020', en: 'December 28, 2020' },
    type: 'LP',
    label: 'Sony Music España',
    eraGroup: '2019–2023',
    accentVar: 'var(--era-accent)',
    theme: {
      bg: '#0C1A10',
      surface: '#152B1B',
      accent: '#82C963',
      secondary: '#82BAE6',
      inkOnAccent: '#0B170E',
      glow: 'rgba(130, 201, 99, 0.28)',
      paletteName: { es: 'Sierra de Tramuntana y Paloma', en: 'Tramuntana Meadow & Dove' },
    },
    mood: 'bossa',
    moodLabel: { es: 'Chill mediterráneo y melancolía insular', en: 'Balearic chill and island melancholy' },
    coverImage: '/images/albums/la-isla-lp.jpg',
    previewTrack: 'La Prisión',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/39/25/56/392556e7-bf30-c30d-9c05-97c9ae54644a/mzaf_5270959300092691911.plus.aac.p.m4a',
    summary: {
      es: 'Lanzado por sorpresa a finales de diciembre de 2020, cierra su etapa multinacional con una postal introspectiva de Mallorca que anticipó su giro hacia sonidos tropicales y afrobeat.',
      en: 'Surprise-released in late December 2020, closing his major-label tenure with an introspective Mallorca postcard that foreshadowed his tropical and afrobeat evolution.',
    },
    keyTracks: ['Un Verano en Mallorca', 'La Última Canción', 'Yo Tengo Un Ángel', 'No Te Imaginas (ft. Morad)', 'Me Olvidé de Los 2'],
    collaborators: ['Morad', 'Itchy & Buco Sounds'],
    spotifyQuery: 'Rels B LA ISLA LP',
    youtubeQuery: 'Rels B LA ISLA LP',
  },
  {
    id: 'happy-birthday-flakko',
    title: 'Happy Birthday Flakko',
    year: 2019,
    releaseDate: { es: '18 de octubre de 2019', en: 'October 18, 2019' },
    type: 'LP',
    label: 'Sony Music España',
    eraGroup: '2019–2023',
    accentVar: 'var(--era-accent)',
    theme: {
      bg: '#091D3A',
      surface: '#112E57',
      accent: '#63C5FF',
      secondary: '#E8F6FF',
      inkOnAccent: '#07182E',
      glow: 'rgba(99, 197, 255, 0.30)',
      paletteName: { es: 'Cielo Cerúleo y Nube Blanca', en: 'Cerulean Sky & Cloud White' },
    },
    mood: 'romantic',
    moodLabel: { es: 'Pop urbano y R&B melódico', en: 'Urban pop and melodic R&B' },
    coverImage: '/images/albums/happy-birthday-flakko.jpg',
    previewTrack: 'Happy Birthday Flakko',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/85/ba/69/85ba696d-1bc6-c35e-f4d0-dea60928f817/mzaf_17241928053821778680.plus.aac.p.m4a',
    summary: {
      es: 'Publicado en su 26.º cumpleaños como regalo para sus fans, inaugurando su etapa más romántica y bailable junto a invitados como Don Patricio y Duki.',
      en: 'Released on his 26th birthday as a gift to fans, opening his most melodic and danceable chapter alongside Don Patricio and Duki.',
    },
    keyTracks: ['¿Cómo Te Va, Querida? (ft. Don Patricio)', 'La Latina', 'Otro Cheke (ft. Duki & The Rudeboyz)', 'Quédate, Te Quiero', 'Sin Mirar Las Señales'],
    collaborators: ['Don Patricio', 'Duki', 'The Rudeboyz'],
    spotifyQuery: 'Rels B Happy Birthday Flakko',
    youtubeQuery: 'Rels B Happy Birthday Flakko',
  },
  {
    id: 'flakk-daniels-lp',
    title: "Flakk Daniel's LP",
    year: 2018,
    releaseDate: { es: '6 de abril de 2018', en: 'April 6, 2018' },
    type: 'LP',
    label: 'Independiente',
    eraGroup: '2014–2018',
    accentVar: 'var(--era-accent)',
    theme: {
      bg: '#15110E',
      surface: '#221C17',
      accent: '#E0B86C',
      secondary: '#C7B6A4',
      inkOnAccent: '#14100D',
      glow: 'rgba(224, 184, 108, 0.28)',
      paletteName: { es: 'Piedra Estudio y Oro Suave', en: 'Studio Taupe & Soft Gold' },
    },
    mood: 'romantic',
    moodLabel: { es: 'R&B atmosférico y rap elegante', en: 'Atmospheric R&B and refined rap' },
    coverImage: '/images/albums/flakk-daniels-lp.jpg',
    previewTrack: 'Open Your Eyes',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/36/5b/b9/365bb936-e24e-bfa6-4d7e-ff7aa3665f42/mzaf_10809976882971269117.plus.aac.p.m4a',
    summary: {
      es: 'Su consagración independiente antes del salto a las grandes arenas. Equilibra sofisticación R&B con himnos transatlánticos como «Lejos de Ti» y «Buenos Genes».',
      en: 'His independent breakthrough before arena scale, balancing sleek R&B craft with transatlantic staples like "Lejos de Ti" and "Buenos Genes".',
    },
    keyTracks: ['Buenos Genes (con Dellafuente)', 'Lejos de Ti', 'Love It', 'Es Mejor', 'Diles'],
    collaborators: ['Dellafuente', 'Itchy & Buco Sounds', 'Lex Luthorz'],
    spotifyQuery: "Rels B Flakk Daniel's LP",
    youtubeQuery: "Rels B Flakk Daniel's LP",
  },
  {
    id: 'ineditos',
    title: 'Inéditos',
    year: 2017,
    releaseDate: { es: '9 de marzo de 2017', en: 'March 9, 2017' },
    type: 'Compilación',
    label: 'Independiente',
    eraGroup: '2014–2018',
    accentVar: 'var(--era-accent)',
    theme: {
      bg: '#0E1A14',
      surface: '#172920',
      accent: '#E8BC4A',
      secondary: '#62B87F',
      inkOnAccent: '#0D1711',
      glow: 'rgba(232, 188, 74, 0.28)',
      paletteName: { es: 'Palma Nocturna y Sol Dorado', en: 'Night Palm & Golden Sun' },
    },
    mood: 'boomBap',
    moodLabel: { es: 'Hip-hop soleado y sencillos de culto', en: 'Sunlit hip-hop and cult singles' },
    coverImage: '/images/albums/ineditos.jpg',
    previewTrack: 'Borracho en el Salón',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/4e/de/9f/4ede9f77-7a33-6eb5-c256-6eceb749dba2/mzaf_416585496499545736.plus.aac.p.m4a',
    summary: {
      es: 'Recopilación de los sencillos sueltos de YouTube que dispararon el fenómeno Skinny Flakk entre 2016 y 2017, reuniendo joyas como «Tienes el Don» y «Low Cost».',
      en: 'A compilation of loose YouTube singles that ignited the Skinny Flakk phenomenon between 2016 and 2017, gathering gems like "Tienes el Don" and "Low Cost".',
    },
    keyTracks: ['Tienes el Don', 'Low Cost', 'Palm Tree', 'Skinnyflakkkkkkk', 'Really On (con Recycled J)'],
    collaborators: ['Recycled J', 'Itchy & Buco Sounds'],
    spotifyQuery: 'Rels B Ineditos',
    youtubeQuery: 'Rels B Ineditos',
  },
  {
    id: 'boys-dont-cry',
    title: "Boys Don't Cry",
    year: 2016,
    releaseDate: { es: '25 de septiembre de 2016', en: 'September 25, 2016' },
    type: 'LP',
    label: 'Independiente',
    eraGroup: '2014–2018',
    accentVar: 'var(--era-accent)',
    theme: {
      bg: '#11100E',
      surface: '#1E1C19',
      accent: '#E6D9C2',
      secondary: '#C99655',
      inkOnAccent: '#11100E',
      glow: 'rgba(230, 217, 194, 0.24)',
      paletteName: { es: 'Grano Analógico y Tinta', en: 'Analog Grain & Raw Ink' },
    },
    mood: 'boomBap',
    moodLabel: { es: 'Rap melódico y neo-soul nostálgico', en: 'Melodic rap and nostalgic neo-soul' },
    coverImage: '/images/albums/boys-dont-cry.jpg',
    previewTrack: 'Mamá & Prometida',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/0a/5a/69/0a5a69ea-f04e-b1d5-40b3-6fdf1cbe745e/mzaf_9005080376305005601.plus.aac.p.m4a',
    summary: {
      es: 'El álbum que consolidó a Rels B como figura imprescindible del nuevo sonido urbano en España, mezclando confesiones personales, alma mallorquina y cadencia única.',
      en: 'The album that established Rels B as an essential Spanish urban voice, weaving personal confession, Mallorcan soul, and unmistakable cadence.',
    },
    keyTracks: ['Mamá & Prometida', 'Re-Member', 'Vamos a Mirarnos', 'Fiesta en Keli', 'Agassi (ft. Bejo)'],
    collaborators: ['Bejo', 'Itchy & Buco Sounds'],
    spotifyQuery: "Rels B Boys Don't Cry",
    youtubeQuery: "Rels B Boys Don't Cry",
  },
  {
    id: 'player-hater',
    title: 'Player Hater',
    year: 2015,
    releaseDate: { es: '17 de octubre de 2015', en: 'October 17, 2015' },
    type: 'EP',
    label: 'Independiente',
    eraGroup: '2014–2018',
    accentVar: 'var(--era-accent)',
    theme: {
      bg: '#0B1720',
      surface: '#142633',
      accent: '#E09250',
      secondary: '#6B9DB8',
      inkOnAccent: '#0B141C',
      glow: 'rgba(224, 146, 80, 0.28)',
      paletteName: { es: 'Azul Petróleo y Ámbar', en: 'Petrol Blue & Warm Amber' },
    },
    mood: 'boomBap',
    moodLabel: { es: 'Hip-hop nocturno y R&B minimalista', en: 'Nocturnal hip-hop and minimal R&B' },
    coverImage: '/images/albums/player-hater.jpg',
    previewTrack: 'Intro Player Hater',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/25/e4/f4/25e4f458-c8d0-34eb-83dc-0841b530f597/mzaf_17019842160646954251.plus.aac.p.m4a',
    summary: {
      es: 'Ocho cortes íntegramente producidos por Itchy & Buco Sounds que cristalizaron el primer sello estético de Rels B: elegancia relajada y actitud sobria.',
      en: 'Eight tracks produced entirely by Itchy & Buco Sounds that crystallized Rels B\'s first sonic signature: relaxed poise and understated groove.',
    },
    keyTracks: ['Mary Jane', 'Blue', 'Word Up', 'Stay', 'Big Plan$$$$'],
    collaborators: ['Itchy & Buco Sounds'],
    spotifyQuery: 'Rels B Player Hater',
    youtubeQuery: 'Rels B Player Hater',
  },
  {
    id: 'change-or-die',
    title: 'Change or Die',
    year: 2014,
    releaseDate: { es: '2014', en: '2014' },
    type: 'EP',
    label: 'Independiente (era Rels Beats)',
    eraGroup: '2014–2018',
    accentVar: 'var(--era-accent)',
    theme: {
      bg: '#121212',
      surface: '#1E1E1E',
      accent: '#D4A564',
      secondary: '#A6A6A6',
      inkOnAccent: '#121212',
      glow: 'rgba(212, 165, 100, 0.24)',
      paletteName: { es: 'Hormigón Underground', en: 'Underground Concrete' },
    },
    mood: 'boomBap',
    moodLabel: { es: 'Rap lo-fi y boom bap noventero', en: 'Lo-fi rap and 90s boom bap' },
    coverImage: '/images/albums/change-or-die.jpg',
    previewTrack: 'Rock You',
    previewUrl: '/audio/change-or-die-02.m4a',
    summary: {
      es: 'Su carta de presentación formal al micrófono tras sus años iniciales como productor en Palma de Mallorca. Boom bap crudo que encendió su camino en la escena underground.',
      en: 'His formal debut behind the mic after early years producing in Palma de Mallorca—raw 90s boom bap that sparked his underground rise.',
    },
    keyTracks: [
      'Intro',
      'Rock You',
      '21 Gramos',
      'On Air (con DJ Flamb)',
      "C'mon Kid",
      'FishBowl (ft. Cráneo)',
      'Change or Die (ft. Nelo)',
    ],
    collaborators: ['Cráneo', 'Nelo', 'DJ Flamb'],
    spotifyQuery: 'Rels B Change or Die',
    youtubeQuery: 'Rels B Change or Die',
    youtubeUrl: 'https://www.youtube.com/watch?v=p4XzejKkCmE',
    hideSpotify: true,
  },
];

// Chronological order (2014 -> 2026) for the full-viewport scroll-dissolving discography cinema
export const CHRONOLOGICAL_DISCOGRAPHY: AlbumItem[] = [...DISCOGRAPHY].reverse();

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'foro-sol',
    figure: { es: '65.000', en: '65,000' },
    title: { es: 'Sold out histórico en el Foro Sol', en: 'Historic Foro Sol sellout' },
    location: { es: 'Ciudad de México', en: 'Mexico City' },
    year: '2023',
    detail: {
      es: 'El 6 de mayo de 2023 se convirtió en uno de los artistas españoles más jóvenes en llenar el mítico estadio mexicano, inmortalizado después en el tema «FORO SOL».',
      en: 'On May 6, 2023 he became one of the youngest Spanish artists to sell out the iconic Mexico City stadium, later immortalized on the track "FORO SOL".',
    },
  },
  {
    id: 'palacio-seis-noches',
    figure: { es: '6 noches', en: '6 nights' },
    title: { es: 'Residencia agotada en el Palacio de los Deportes', en: 'Sold-out Palacio de los Deportes run' },
    location: { es: 'Ciudad de México', en: 'Mexico City' },
    year: '2025',
    detail: {
      es: 'Seis fechas consecutivas con entradas agotadas en el Domo de Cobre durante septiembre de 2025, reuniendo a más de 100.000 asistentes.',
      en: 'Six consecutive sold-out dates at the Copper Dome in September 2025, gathering more than 100,000 fans.',
    },
  },
  {
    id: 'metropolitano-2026',
    figure: { es: '+60.000', en: '60,000+' },
    title: { es: 'Clausura mundial en el Riyadh Air Metropolitano', en: 'World tour finale at Riyadh Air Metropolitano' },
    location: { es: 'Madrid, España', en: 'Madrid, Spain' },
    year: '2026',
    detail: {
      es: 'El mayor concierto de su carrera en España el 4 de julio de 2026, despedido con emoción en el cierre «4 julio madrid» de «fill de la mar».',
      en: 'The biggest Spanish show of his career on July 4, 2026, captured on "4 julio madrid" closing "fill de la mar".',
    },
  },
  {
    id: 'spotify-global-no1',
    figure: { es: '#1 Global', en: '#1 Global' },
    title: { es: 'Debut mundial con «a new star (1 9 9 3)»', en: 'Global #1 debut with "a new star (1 9 9 3)"' },
    location: { es: 'Spotify Global Charts', en: 'Spotify Global Charts' },
    year: '2024',
    detail: {
      es: 'Su álbum más autobiográfico alcanzó el primer puesto global en Spotify en su semana de estreno, respaldado por himnos como «A Mí» (+1.100M de streams).',
      en: 'His most autobiographical album debuted at #1 Global on Spotify, joining catalog landmarks like "A Mí" (over 1.1B streams).',
    },
  },
  {
    id: 'exportacion-global',
    figure: { es: '>80%', en: '>80%' },
    title: { es: 'Artista español líder en exportación', en: 'Spain\'s leading global export voice' },
    location: { es: '+14.500M de reproducciones', en: '14.5B+ total streams' },
    year: '2019–2026',
    detail: {
      es: 'Más de cuatro quintas partes de sus oyentes globales escuchan desde fuera de España, liderados por México, Argentina, Colombia y Estados Unidos.',
      en: 'Over four-fifths of his global audience listens from outside Spain, led by Mexico, Argentina, Colombia, and the United States.',
    },
  },
  {
    id: 'mallorca-son-moix',
    figure: { es: 'Son Moix', en: 'Son Moix' },
    title: { es: 'Estadio en casa e Hijo Predilecto de Mallorca', en: 'Hometown stadium & Hijo Predilecto of Mallorca' },
    location: { es: 'Palma de Mallorca', en: 'Palma de Mallorca' },
    year: '2025–2026',
    detail: {
      es: 'Llenó el Estadi Mallorca Son Moix ante cerca de 20.000 personas en su isla natal y en 2026 recibió la máxima distinción cultural de Mallorca.',
      en: 'Filled Estadi Mallorca Son Moix before nearly 20,000 hometown fans and received Mallorca\'s highest civic cultural honor in 2026.',
    },
  },
];

// Curated 4 signature eras for clean single-row Hero switcher (<=4 working-memory ceiling)
export const HERO_ERA_IDS = [
  'a-new-star-1993',
  'fill-de-la-mar',
  'afrolova-25',
  'love-love-flakk',
] as const;

export const DOCK_CYCLE_ERA_IDS = [
  'a-new-star-1993',
  'fill-de-la-mar',
  'love-love-flakk',
  'afrolova-25',
  'afrolova-23',
  'smile-bix',
  'la-isla-lp',
  'happy-birthday-flakko',
] as const;

export const CAREER_ERAS: CareerEra[] = [
  {
    id: 'era-origins',
    years: '2014–2018',
    albumId: 'boys-dont-cry',
    title: { es: 'Raíces e independencia', en: 'Roots and independence' },
    headline: {
      es: 'De beatmaker en Son Gotleu a referente independiente',
      en: 'From Son Gotleu beatmaker to independent benchmark',
    },
    story: {
      es: 'Arrancó como productor (Rels Beats) antes de lanzar «Change or Die» (2014). Al unirse al dúo mallorquín Itchy & Buco Sounds dio forma a «Player Hater» (2015), «Boys Don\'t Cry» (2016), «Inéditos» (2017) y «Flakk Daniel\'s LP» (2018), construyendo una legión fiel desde YouTube en España y Latinoamérica de forma independiente.',
      en: 'Starting behind the boards as Rels Beats before releasing "Change or Die" (2014), he teamed up with Mallorcan duo Itchy & Buco Sounds for "Player Hater" (2015), "Boys Don\'t Cry" (2016), "Inéditos" (2017), and "Flakk Daniel\'s LP" (2018), building a transatlantic following on YouTube entirely independently.',
    },
    milestone: {
      es: '«Tienes el Don», «Lejos de Ti» y «Buenos Genes» junto a Dellafuente lo proyectan fuera de España.',
      en: '"Tienes el Don", "Lejos de Ti", and "Buenos Genes" with Dellafuente carry his voice across the Atlantic.',
    },
    keyReleases: ['Change or Die', 'Player Hater', "Boys Don't Cry", "Flakk Daniel's LP"],
    image: '/images/albums/boys-dont-cry.jpg',
    theme: DISCOGRAPHY.find((a) => a.id === 'boys-dont-cry')!.theme,
  },
  {
    id: 'era-expansion',
    years: '2019–2021',
    albumId: 'la-isla-lp',
    title: { es: 'Salto global y vuelta a la libertad', en: 'Global leap and reclaiming freedom' },
    headline: {
      es: '«A Mí», Sony Music y el manifiesto independiente de «CLASE G»',
      en: '"A Mí", Sony Music, and the independent manifesto of "CLASE G"',
    },
    story: {
      es: 'En febrero de 2019 estrena «A Mí», su himno definitivo (hoy por encima de 1.100 millones de streams en Spotify). Durante su contrato con Sony Music publica «Happy Birthday Flakko» (2019) y «LA ISLA LP» (2020), hasta anunciar en abril de 2021 su salida de la multinacional con «CLASE G» para volver a dirigir su obra a su propio ritmo.',
      en: 'In February 2019 he released "A Mí", his defining anthem (now past 1.1 billion Spotify streams). During his Sony Music chapter he issued "Happy Birthday Flakko" (2019) and "LA ISLA LP" (2020), before leaving the major label in April 2021 with "CLASE G" to regain creative freedom.',
    },
    milestone: {
      es: 'Más del 80% de sus oyentes globales pasan a concentrarse fuera de España, liderados por México y Argentina.',
      en: 'Over 80% of his global listenership expands outside Spain, led by Mexico and Argentina.',
    },
    keyReleases: ['Happy Birthday Flakko', 'LA ISLA LP', 'A Mí', 'CLASE G'],
    image: '/images/albums/la-isla-lp.jpg',
    theme: DISCOGRAPHY.find((a) => a.id === 'la-isla-lp')!.theme,
  },
  {
    id: 'era-stadiums',
    years: '2022–2025',
    albumId: 'a-new-star-1993',
    title: { es: 'Estadios, AfroLOVA y #1 global', en: 'Stadiums, AfroLOVA, and Global #1' },
    headline: {
      es: '65.000 voces en el Foro Sol y la conquista mundial',
      en: '65,000 voices at Foro Sol and a worldwide arena tour',
    },
    story: {
      es: 'Bajo Flakk Team y en alianza estratégica con Dale Play Records, encadena «SMILE BIX :)» (2022), el histórico sold out en el Foro Sol de CDMX (6 de mayo de 2023), el giro afrocaribeño de «AfroLOVA\' 23», el debut #1 global en Spotify con «a new star (1 9 9 3)» (2024), «nostalgia EP» y «afroLOVA 25\'» (2025).',
      en: 'Operating under Flakk Team with Dale Play Records, he stacked "SMILE BIX :)" (2022), a historic 65,000-fan Foro Sol sellout (May 6, 2023), the afro-fusion wave of "AfroLOVA\' 23", a Spotify Global #1 debut with "a new star (1 9 9 3)" (2024), "nostalgia EP", and "afroLOVA 25\'" (2025).',
    },
    milestone: {
      es: 'Seis fechas consecutivas agotadas en el Palacio de los Deportes de CDMX (+100.000 asistentes) y estadio lleno en Mallorca.',
      en: 'Six consecutive sold-out nights at Mexico City\'s Palacio de los Deportes (100,000+ fans) plus a hometown stadium in Mallorca.',
    },
    keyReleases: ['SMILE BIX :)', "AfroLOVA' 23", 'a new star (1 9 9 3)', "afroLOVA 25'"],
    image: '/images/albums/a-new-star-1993.jpg',
    theme: DISCOGRAPHY.find((a) => a.id === 'a-new-star-1993')!.theme,
  },
  {
    id: 'era-plenitude',
    years: '2026',
    albumId: 'fill-de-la-mar',
    title: { es: 'Plenitud y vuelta al mar', en: 'Mastery and return to the sea' },
    headline: {
      es: 'El Metropolitano, Kali Uchis y «fill de la mar»',
      en: 'The Metropolitano, Kali Uchis, and "fill de la mar"',
    },
    story: {
      es: '2026 concentra la cima creativa de Daniel Heredia: en mayo publica «love love FLAKK» junto a invitados como Kali Uchis («EL CIELO») y DJ Swet; el 4 de julio cierra el «A New Star World Tour» ante más de 60.000 personas en el Estadio Riyadh Air Metropolitano de Madrid; y el 15 de septiembre entrega «fill de la mar», un abrazo acústico y bossa nova a sus raíces.',
      en: '2026 marks Daniel Heredia\'s creative peak: May brings "love love FLAKK" featuring Kali Uchis ("EL CIELO") and DJ Swet; July 4 closes the "A New Star World Tour" before 60,000+ at Madrid\'s Riyadh Air Metropolitano Stadium; and September 15 unveils "fill de la mar", an acoustic bossa-nova embrace of home.',
    },
    milestone: {
      es: 'Clausura multitudinaria en el Estadio Riyadh Air Metropolitano inmortalizada en la canción «4 julio madrid».',
      en: 'Monumental finale at Riyadh Air Metropolitano Stadium immortalized on the closing track "4 julio madrid".',
    },
    keyReleases: ['love love FLAKK', 'fill de la mar'],
    image: '/images/albums/fill-de-la-mar.jpg',
    theme: DISCOGRAPHY.find((a) => a.id === 'fill-de-la-mar')!.theme,
  },
];

export const ESSENTIAL_TRACKS: EssentialTrack[] = [
  {
    id: 'a-mi',
    title: 'A Mí',
    year: 2019,
    project: 'Sencillo',
    coverImage: '/images/albums/single-a-mi.jpg',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/81/cd/40/81cd40db-7314-e0b8-4e6b-7e53bfda805c/mzaf_15297679322029862848.plus.aac.p.m4a',
    mood: 'romantic',
    accentColor: '#E85D2F',
    note: {
      es: 'Su himno universal definitivo; supera los 1.100 millones de reproducciones en Spotify.',
      en: 'His defining universal anthem, surpassing 1.1 billion Spotify streams.',
    },
  },
  {
    id: 'como-dormiste',
    title: 'cómo dormiste?',
    year: 2022,
    project: 'Sencillo',
    coverImage: '/images/albums/single-como-dormiste.jpg',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/11/05/0c/11050c8e-8853-22bc-9a5f-18455de3387d/mzaf_11802607841404745876.plus.aac.p.m4a',
    mood: 'romantic',
    accentColor: '#E09250',
    note: {
      es: 'Fenómeno hispanoamericano (~766M de streams) cuyo videoclip contó con Lali Espósito como protagonista.',
      en: 'Transatlantic phenomenon (~766M streams) featuring Lali Espósito in its video.',
    },
  },
  {
    id: 'lo-que-hay-x-aqui',
    title: 'lo que hay x aquí',
    year: 2023,
    project: 'Sencillo',
    coverImage: '/images/albums/single-lo-que-hay.jpg',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/0b/ea/af/0beaaf56-1f6b-5e58-2f6b-bc9dc819abb1/mzaf_5764756160873555847.plus.aac.p.m4a',
    mood: 'afro',
    accentColor: '#FF6B2B',
    note: {
      es: 'Puente perfecto (~495M de streams) entre su R&B confesional y el pulso afrobeat.',
      en: 'Seamless bridge (~495M streams) between confessional R&B and afrobeat pulse.',
    },
  },
  {
    id: 'pa-quererte',
    title: 'pa quererte',
    year: 2022,
    project: 'Sencillo',
    coverImage: '/images/albums/single-pa-quererte.jpg',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b2/02/f7/b202f7d1-e0e3-4b95-e1e7-f4d5acf3d3bf/mzaf_384939521269811195.plus.aac.p.m4a',
    mood: 'romantic',
    accentColor: '#E6A259',
    note: {
      es: 'Romanticismo urbano producido junto a Edgar Barrera y Harto Rodríguez (~282M de streams).',
      en: 'Urban romance produced with Edgar Barrera and Harto Rodríguez (~282M streams).',
    },
  },
  {
    id: 'tu-vas-sin',
    title: 'TU VAS SIN (fav)',
    year: 2025,
    project: "afroLOVA 25'",
    coverImage: '/images/albums/afrolova-25.jpg',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/60/3e/3c/603e3c3c-b982-0a45-58b8-b6922a398b69/mzaf_11823264082215429507.plus.aac.p.m4a',
    mood: 'afro',
    accentColor: '#F05340',
    note: {
      es: 'Pilar bailable de la saga AfroLOVA y uno de los momentos cumbre de su gira mundial.',
      en: 'Dancefloor cornerstone of the AfroLOVA saga and a peak moment of his world tour.',
    },
  },
  {
    id: 'el-cielo',
    title: 'EL MUNDO X TI',
    year: 2026,
    project: 'love love FLAKK',
    featuring: 'Era love love FLAKK (junto a «EL CIELO» ft. Kali Uchis)',
    coverImage: '/images/albums/love-love-flakk.jpg',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/67/f0/fc/67f0fcda-3ef2-2ec4-9dd7-67abf542f7b9/mzaf_5114674010803310547.plus.aac.p.m4a',
    mood: 'romantic',
    accentColor: '#EDEAE2',
    note: {
      es: 'Sonido R&B sedoso de su álbum de mayo de 2026 que llevó su propuesta a una nueva órbita global.',
      en: 'Velvety R&B from his May 2026 album elevating his sound to a new global orbit.',
    },
  },
];

export const COLLABORATORS: CollaboratorItem[] = [
  {
    id: 'itchy-buco',
    name: 'Itchy & Buco Sounds',
    role: { es: 'Arquitectos del sonido Flakk', en: 'Architects of the Flakk sound' },
    category: 'Producción',
    featuredTracks: ['A Mí', 'La Latina', 'lo que hay x aquí', 'No Se Perdona'],
    note: {
      es: 'Dúo mallorquín inseparable desde «Player Hater» y «Boys Don\'t Cry»; co-creadores de su identidad cálida entre boom bap y R&B.',
      en: 'Inseparable Mallorcan duo since "Player Hater" and "Boys Don\'t Cry", co-creators of his warm boom-bap and R&B signature.',
    },
  },
  {
    id: 'lex-luthorz',
    name: 'Lex Luthorz & Tempoe',
    role: { es: 'Producción y salto internacional', en: 'Production and global expansion' },
    category: 'Producción',
    featuredTracks: ['A Mí', 'SHORTY QUE TE VAYA BN <3', 'Pretty GIRL', '"Un tiempo" jajajajja'],
    note: {
      es: 'Lex Luthorz en la ingeniería de sus clásicos R&B y Tempoe en la expansión afrobeat y pop de estadio.',
      en: 'Lex Luthorz shaping classic R&B staples and Tempoe fueling his afrobeat and stadium-pop evolution.',
    },
  },
  {
    id: 'kali-uchis',
    name: 'Kali Uchis',
    role: { es: 'Encuentro soul global', en: 'Global soul pairing' },
    category: 'Voces',
    featuredTracks: ['EL CIELO (love love FLAKK, 2026)'],
    note: {
      es: 'Unión celebrada de 2026 que entrelaza el neo-soul bilingüe de Kali Uchis con la cadencia balear de Rels B.',
      en: 'Celebrated 2026 collaboration weaving Kali Uchis\'s bilingual neo-soul with Rels B\'s Balearic cadence.',
    },
  },
  {
    id: 'nathy-peluso',
    name: 'Nathy Peluso',
    role: { es: 'Química R&B dosmilera', en: 'Y2K R&B chemistry' },
    category: 'Voces',
    featuredTracks: ['No Se Perdona (2020)'],
    note: {
      es: 'Clásico moderno que contrastó la sobriedad aterciopelada de Flakk con la fuerza teatral de Nathy Peluso.',
      en: 'A modern classic contrasting Flakk\'s velvet restraint with Nathy Peluso\'s theatrical fire.',
    },
  },
  {
    id: 'nicki-duki',
    name: 'Nicki Nicole & Duki',
    role: { es: 'Puente España–Argentina', en: 'Spain–Argentina bridge' },
    category: 'Voces',
    featuredTracks: ['Qué Le Pasa Conmigo?', 'Otro Cheke', 'Yin Yan'],
    note: {
      es: 'Colaboraciones clave que sellaron la hermandad artística entre Mallorca y la escena urbana argentina.',
      en: 'Landmark tracks cementing the artistic brotherhood between Mallorca and Argentina\'s urban movement.',
    },
  },
  {
    id: 'lia-kali',
    name: 'Lia Kali',
    role: { es: 'Soul y emoción cruda', en: 'Soul and raw emotion' },
    category: 'Voces',
    featuredTracks: ['La Vida Sin Ti (a new star, 2024)'],
    note: {
      es: 'Uno de los momentos vocales más intensos de «a new star (1 9 9 3)», fundiendo soul español y lirismo urbano.',
      en: 'One of the emotional peaks of "a new star (1 9 9 3)", merging Spanish soul with urban lyricism.',
    },
  },
  {
    id: 'mexico-circle',
    name: 'Junior H, Gera MX & Alemán',
    role: { es: 'Vínculo creativo con México', en: 'Creative bond with Mexico' },
    category: 'Voces',
    featuredTracks: ['Un Desperdicio', 'Se Me Olvidó', 'Mírame Ma', 'PEGAO'],
    note: {
      es: 'Del hip-hop mexicano a los corridos tumbados, reflejando la devoción recíproca entre Rels B y México.',
      en: 'From Mexican hip-hop to corridos tumbados, reflecting the mutual devotion between Rels B and Mexico.',
    },
  },
  {
    id: 'spain-vanguard',
    name: 'Dellafuente, Morad, Quevedo & Aitana',
    role: { es: 'Vanguardia española', en: 'Spanish vanguard' },
    category: 'Voces',
    featuredTracks: ['Buenos Genes', 'No Te Imaginas', 'Los Días Contados', 'miamor'],
    note: {
      es: 'Diálogo constante con las voces más influyentes de España, del underground granadino al pop de masas.',
      en: 'Ongoing creative dialogue with Spain\'s defining voices, from Granada underground roots to mainstream pop.',
    },
  },
  {
    id: 'kapo-eladio',
    name: 'Kapo & Eladio Carrión',
    role: { es: 'Afrobeat y trap latino', en: 'Afrobeat and Latin trap' },
    category: 'Voces',
    featuredTracks: ['Carita Angelikal (ft. Kapo)', 'FLEXXX (ft. Eladio Carrión)'],
    note: {
      es: 'Dos polos complementarios de su versatilidad: el pulso afrobeat de 2025 y las barras afiladas de «SMILE BIX :)».',
      en: 'Two poles of his versatility: 2025 afrobeat warmth alongside the razor-sharp bars of "SMILE BIX :)".',
    },
  },
];

export const TOUR_MILESTONES: TourMilestone[] = [
  {
    id: 'madrid-metropolitano-2026',
    venue: 'Estadio Riyadh Air Metropolitano',
    city: 'Madrid',
    country: 'España',
    region: 'España',
    dateLabel: { es: '4 de julio de 2026', en: 'July 4, 2026' },
    tourName: 'A New Star World Tour — Clausura',
    highlight: {
      es: 'El mayor concierto de su carrera en España ante más de 60.000 personas, inmortalizado en «4 julio madrid».',
      en: 'The largest Spanish show of his career before 60,000+ fans, immortalized on "4 julio madrid".',
    },
  },
  {
    id: 'mallorca-son-moix-2025',
    venue: 'Estadi Mallorca Son Moix',
    city: 'Palma de Mallorca',
    country: 'España',
    region: 'España',
    dateLabel: { es: '28 de junio de 2025', en: 'June 28, 2025' },
    tourName: 'A New Star World Tour',
    highlight: {
      es: 'Regreso apoteósico a casa llenando el estadio de su isla natal ante cerca de 20.000 seguidores.',
      en: 'Homecoming stadium triumph in his native Palma de Mallorca before nearly 20,000 fans.',
    },
  },
  {
    id: 'madrid-movistar-2025',
    venue: 'Movistar Arena (WiZink Center)',
    city: 'Madrid',
    country: 'España',
    region: 'España',
    dateLabel: { es: '1 y 2 de marzo de 2025', en: 'March 1–2, 2025' },
    tourName: 'A New Star World Tour — Inicio',
    highlight: {
      es: 'Doble sold out consecutivo ante más de 15.000 personas por noche celebrando sus diez años de trayectoria.',
      en: 'Back-to-back sold-out nights for 15,000+ each, kicking off his tenth-anniversary world tour.',
    },
  },
  {
    id: 'barcelona-sant-jordi-2025',
    venue: 'Palau Sant Jordi',
    city: 'Barcelona',
    country: 'España',
    region: 'España',
    dateLabel: { es: '8 de marzo de 2025', en: 'March 8, 2025' },
    tourName: 'A New Star World Tour',
    highlight: {
      es: 'Lleno absoluto en el Palau Sant Jordi dentro del arranque español del «A New Star World Tour».',
      en: 'Sold-out night at Palau Sant Jordi during the Spanish kickoff leg of the tour.',
    },
  },
  {
    id: 'cdmx-palacio-2025',
    venue: 'Palacio de los Deportes',
    city: 'Ciudad de México',
    country: 'México',
    region: 'México',
    dateLabel: { es: 'Septiembre de 2025', en: 'September 2025' },
    tourName: 'A New Star World Tour',
    highlight: {
      es: 'Seis fechas consecutivas agotadas en el Domo de Cobre congregando a más de 100.000 asistentes.',
      en: 'Six consecutive sold-out nights in the Copper Dome gathering over 100,000 attendees.',
    },
  },
  {
    id: 'cdmx-foro-sol-2023',
    venue: 'Foro Sol (Estadio GNP Seguros)',
    city: 'Ciudad de México',
    country: 'México',
    region: 'México',
    dateLabel: { es: '6 de mayo de 2023', en: 'May 6, 2023' },
    tourName: 'Flakk Tour — Hito histórico',
    highlight: {
      es: '65.000 personas con entradas agotadas; uno de los artistas españoles más jóvenes en llenar el legendario estadio.',
      en: '65,000 fans sold out—one of the youngest Spanish artists ever to fill the iconic Mexico City stadium.',
    },
  },
  {
    id: 'sudamerica-2025',
    venue: 'Movistar Arena Buenos Aires, Santiago y Bogotá',
    city: 'Sudamérica',
    country: 'Argentina, Chile y Colombia',
    region: 'Latinoamérica',
    dateLabel: { es: '2025', en: '2025' },
    tourName: 'A New Star World Tour',
    highlight: {
      es: 'Arenas agotadas en Argentina, Chile, Colombia, Perú, Ecuador y Centroamérica con banda en directo.',
      en: 'Sold-out arenas across Argentina, Chile, Colombia, Peru, Ecuador, and Central America with full live band.',
    },
  },
  {
    id: 'internacional-2025-2026',
    venue: 'Monterrey, Guadalajara, Lima, Quito y EE. UU.',
    city: 'América y Europa',
    country: 'Internacional',
    region: 'Internacional',
    dateLabel: { es: '2025–2026', en: '2025–2026' },
    tourName: 'A New Star World Tour',
    highlight: {
      es: 'Confirmación global como uno de los artistas españoles más escuchados fuera de España.',
      en: 'Global confirmation as one of Spain\'s most streamed music exports worldwide.',
    },
  },
];

export const OFFICIAL_LINKS: SocialLink[] = [
  {
    id: 'official-web',
    label: 'Flakk Team',
    handle: 'flakkteam.com',
    url: 'https://flakkteam.com/',
  },
  {
    id: 'spotify',
    label: 'Spotify',
    handle: 'Rels B',
    url: 'https://open.spotify.com/artist/2IMZYfNi21MGqxopj9fWx8',
  },
  {
    id: 'apple-music',
    label: 'Apple Music',
    handle: 'Rels B',
    url: 'https://music.apple.com/es/artist/rels-b/1132604153',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    handle: '@rels9',
    url: 'https://www.youtube.com/@rels9',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@skinnyflakk',
    url: 'https://www.instagram.com/skinnyflakk/',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    handle: '@skinnyflakk',
    url: 'https://www.tiktok.com/@skinnyflakk',
  },
  {
    id: 'x',
    label: 'X',
    handle: '@SkinnyFlakk',
    url: 'https://twitter.com/SkinnyFlakk',
  },
];

// Verified live 2027 schedule synced from https://flakkteam.com/tour/ (analytics/queue tokens stripped)
export const OFFICIAL_TOUR_DATES: OfficialTourDate[] = [
  {
    id: 'tour-2027-santiago',
    eventDate: '2027-05-05',
    dateLabel: { es: '05 May.', en: 'May 05' },
    year: '2027',
    city: 'Santiago de Chile',
    country: 'Chile',
    region: 'Latinoamérica',
    venue: 'Santander Arena',
    status: 'available',
    ticketUrl: 'https://www.puntoticket.com/rels-b',
  },
  {
    id: 'tour-2027-buenos-aires',
    eventDate: '2027-05-08',
    dateLabel: { es: '08 May.', en: 'May 08' },
    year: '2027',
    city: 'Buenos Aires',
    country: 'Argentina',
    region: 'Latinoamérica',
    venue: 'Movistar Arena',
    status: 'available',
    ticketUrl: 'https://www.movistararena.com.ar/show/3049e256-18c6-482e-8e07-522be6cdce27',
  },
  {
    id: 'tour-2027-bogota',
    eventDate: '2027-05-13',
    dateLabel: { es: '13 May.', en: 'May 13' },
    year: '2027',
    city: 'Bogotá',
    country: 'Colombia',
    region: 'Latinoamérica',
    venue: 'Movistar Arena',
    status: 'available',
    ticketUrl: 'https://tuboleta.com/es/eventos/rels-b-bogota-2027',
  },
  {
    id: 'tour-2027-medellin',
    eventDate: '2027-05-14',
    dateLabel: { es: '14 May.', en: 'May 14' },
    year: '2027',
    city: 'Medellín',
    country: 'Colombia',
    region: 'Latinoamérica',
    venue: 'Davi Arena',
    status: 'available',
    ticketUrl: 'https://tuboleta.com/es/eventos/rels-b-medellin-2027',
  },
  {
    id: 'tour-2027-lima',
    eventDate: '2027-05-16',
    dateLabel: { es: '16 May.', en: 'May 16' },
    year: '2027',
    city: 'Lima',
    country: 'Perú',
    region: 'Latinoamérica',
    venue: 'Costa 21',
    status: 'available',
    ticketUrl: 'https://www.teleticket.com.pe/artist/rels-b/',
  },
  {
    id: 'tour-2027-arequipa',
    eventDate: '2027-05-18',
    dateLabel: { es: '18 May.', en: 'May 18' },
    year: '2027',
    city: 'Arequipa',
    country: 'Perú',
    region: 'Latinoamérica',
    venue: 'Jardín de la Cerveza',
    status: 'coming_soon',
  },
  {
    id: 'tour-2027-coruna',
    eventDate: '2027-07-24',
    dateLabel: { es: '24 Jul.', en: 'Jul 24' },
    year: '2027',
    city: 'A Coruña',
    country: 'España',
    region: 'España',
    venue: 'Morriña Fest',
    status: 'festival',
    ticketUrl: 'https://www.morrinafestival.com/',
  },
  {
    id: 'tour-2027-castellon',
    eventDate: '2027-08-01',
    dateLabel: { es: '29 Jul — 01 Ago.', en: 'Jul 29 — Aug 01' },
    year: '2027',
    city: 'Castellón',
    country: 'España',
    region: 'España',
    venue: 'Arenal Sound',
    status: 'festival',
    ticketUrl: 'https://arenalsound.com/',
  },
  {
    id: 'tour-2027-cadiz',
    eventDate: '2027-08-06',
    dateLabel: { es: '06 Ago.', en: 'Aug 06' },
    year: '2027',
    city: 'Cádiz',
    country: 'España',
    region: 'España',
    venue: 'Concert Music Festival',
    status: 'festival',
    ticketUrl: 'https://www.ticketmaster.es/event/rels-b-concert-music-festival-entradas/368089165',
  },
  {
    id: 'tour-2027-marbella',
    eventDate: '2027-08-07',
    dateLabel: { es: '07 Ago.', en: 'Aug 07' },
    year: '2027',
    city: 'Marbella',
    country: 'España',
    region: 'España',
    venue: 'Starlite Festival',
    status: 'festival',
    ticketUrl: 'https://starlitefestival.com/es/entradas/rels-b',
  },
  {
    id: 'tour-2027-cdmx-1',
    eventDate: '2027-09-07',
    dateLabel: { es: '07 Sep.', en: 'Sep 07' },
    year: '2027',
    city: 'Ciudad de México',
    country: 'México',
    region: 'México',
    venue: 'Palacio de los Deportes',
    status: 'sold_out',
  },
  {
    id: 'tour-2027-cdmx-2',
    eventDate: '2027-09-08',
    dateLabel: { es: '08 Sep.', en: 'Sep 08' },
    year: '2027',
    city: 'Ciudad de México',
    country: 'México',
    region: 'México',
    venue: 'Palacio de los Deportes',
    status: 'sold_out',
  },
  {
    id: 'tour-2027-cdmx-3',
    eventDate: '2027-09-10',
    dateLabel: { es: '10 Sep.', en: 'Sep 10' },
    year: '2027',
    city: 'Ciudad de México',
    country: 'México',
    region: 'México',
    venue: 'Palacio de los Deportes',
    status: 'sold_out',
  },
  {
    id: 'tour-2027-cdmx-4',
    eventDate: '2027-09-11',
    dateLabel: { es: '11 Sep.', en: 'Sep 11' },
    year: '2027',
    city: 'Ciudad de México',
    country: 'México',
    region: 'México',
    venue: 'Palacio de los Deportes',
    status: 'sold_out',
  },
  {
    id: 'tour-2027-cdmx-5',
    eventDate: '2027-09-12',
    dateLabel: { es: '12 Sep.', en: 'Sep 12' },
    year: '2027',
    city: 'Ciudad de México',
    country: 'México',
    region: 'México',
    venue: 'Palacio de los Deportes',
    status: 'sold_out',
  },
  {
    id: 'tour-2027-cdmx-6',
    eventDate: '2027-09-14',
    dateLabel: { es: '14 Sep.', en: 'Sep 14' },
    year: '2027',
    city: 'Ciudad de México',
    country: 'México',
    region: 'México',
    venue: 'Palacio de los Deportes',
    status: 'sold_out',
  },
  {
    id: 'tour-2027-gdl',
    eventDate: '2027-09-18',
    dateLabel: { es: '18 Sep.', en: 'Sep 18' },
    year: '2027',
    city: 'Guadalajara',
    country: 'México',
    region: 'México',
    venue: 'Arena VFG',
    status: 'available',
    ticketUrl: 'https://www.ticketmaster.com.mx/rels-b-flakk-tour-2027-tlajomulco-de-zuniga-18-09-2027/event/3D00658185FB1D2F',
  },
  {
    id: 'tour-2027-mty',
    eventDate: '2027-09-23',
    dateLabel: { es: '23 Sep.', en: 'Sep 23' },
    year: '2027',
    city: 'Monterrey',
    country: 'México',
    region: 'México',
    venue: 'Arena MTY',
    status: 'available',
    ticketUrl: 'https://www.superboletos.com/landing-evento/WabM4H8Ll-XChkca_zhlxw',
  },
  {
    id: 'tour-2027-puebla',
    eventDate: '2027-09-25',
    dateLabel: { es: '25 Sep.', en: 'Sep 25' },
    year: '2027',
    city: 'Puebla',
    country: 'México',
    region: 'México',
    venue: 'Auditorio GNP',
    status: 'available',
    ticketUrl: 'https://www.eticket.mx/masinformacion.aspx?idevento=36466',
  },
  {
    id: 'tour-2027-quito-1',
    eventDate: '2027-09-29',
    dateLabel: { es: '29 Sep.', en: 'Sep 29' },
    year: '2027',
    city: 'Quito',
    country: 'Ecuador',
    region: 'Latinoamérica',
    venue: 'Coliseo Rumiñahui',
    status: 'available',
    ticketUrl: 'https://www.ticketshow.com.ec/evento/RELS-B-SEGUNDA-FUNCION-QUITO-2027',
  },
  {
    id: 'tour-2027-quito-2',
    eventDate: '2027-09-30',
    dateLabel: { es: '30 Sep.', en: 'Sep 30' },
    year: '2027',
    city: 'Quito',
    country: 'Ecuador',
    region: 'Latinoamérica',
    venue: 'Coliseo Rumiñahui',
    status: 'sold_out',
  },
  {
    id: 'tour-2027-guayaquil',
    eventDate: '2027-10-02',
    dateLabel: { es: '02 Oct.', en: 'Oct 02' },
    year: '2027',
    city: 'Guayaquil',
    country: 'Ecuador',
    region: 'Latinoamérica',
    venue: 'Coliseo Voltaire',
    status: 'available',
    ticketUrl: 'https://www.ticketshow.com.ec/evento/Rels-B-Guayaquil-2027',
  },
  {
    id: 'tour-2027-guatemala',
    eventDate: '2027-10-07',
    dateLabel: { es: '07 Oct.', en: 'Oct 07' },
    year: '2027',
    city: 'Ciudad de Guatemala',
    country: 'Guatemala',
    region: 'Latinoamérica',
    venue: 'Futeca Cayalá',
    status: 'available',
    ticketUrl: 'https://ticketasa.gt/events/rels_b/',
  },
  {
    id: 'tour-2027-sanjose',
    eventDate: '2027-10-09',
    dateLabel: { es: '09 Oct.', en: 'Oct 09' },
    year: '2027',
    city: 'San José',
    country: 'Costa Rica',
    region: 'Latinoamérica',
    venue: 'Parque Viva',
    status: 'coming_soon',
  },
  {
    id: 'tour-2027-cdmx-7',
    eventDate: '2027-10-12',
    dateLabel: { es: '12 Oct.', en: 'Oct 12' },
    year: '2027',
    city: 'Ciudad de México',
    country: 'México',
    region: 'México',
    venue: 'Palacio de los Deportes',
    status: 'sold_out',
  },
  {
    id: 'tour-2027-cdmx-8',
    eventDate: '2027-10-13',
    dateLabel: { es: '13 Oct.', en: 'Oct 13' },
    year: '2027',
    city: 'Ciudad de México',
    country: 'México',
    region: 'México',
    venue: 'Palacio de los Deportes',
    status: 'sold_out',
  },
  {
    id: 'tour-2027-cdmx-9',
    eventDate: '2027-10-15',
    dateLabel: { es: '15 Oct.', en: 'Oct 15' },
    year: '2027',
    city: 'Ciudad de México',
    country: 'México',
    region: 'México',
    venue: 'Palacio de los Deportes',
    status: 'available',
    ticketUrl: 'https://www.ticketmaster.com.mx/rels-b-flakk-tour-2027-ciudad-de-mexico-15-10-2027/event/14006573851339A0',
  },
  {
    id: 'tour-2027-valencia',
    eventDate: '2027-11-19',
    dateLabel: { es: '19 Nov.', en: 'Nov 19' },
    year: '2027',
    city: 'Valencia',
    country: 'España',
    region: 'España',
    venue: 'Roig Arena',
    status: 'available',
    ticketUrl: 'https://www.ticketmaster.es/event/59865883?subchannel_id=12124&brand=es_giraslatinas',
  },
  {
    id: 'tour-2027-barcelona',
    eventDate: '2027-12-02',
    dateLabel: { es: '02 Dic.', en: 'Dec 02' },
    year: '2027',
    city: 'Barcelona',
    country: 'España',
    region: 'España',
    venue: 'Palau Sant Jordi',
    status: 'available',
    ticketUrl: 'https://www.ticketmaster.es/event/601978792?subchannel_id=12124&brand=es_giraslatinas',
  },
  {
    id: 'tour-2027-madrid',
    eventDate: '2027-12-08',
    dateLabel: { es: '08 Dic.', en: 'Dec 08' },
    year: '2027',
    city: 'Madrid',
    country: 'España',
    region: 'España',
    venue: 'Movistar Arena',
    status: 'available',
    ticketUrl: 'https://www.ticketmaster.es/event/1734617834?subchannel_id=12124&brand=es_giraslatinas',
  },
];

// Verified live official merch catalog synced from https://flakkteam.com/shop/
export const OFFICIAL_SHOP_ITEMS: OfficialShopItem[] = [
  {
    id: 'shop-love-love-flakk-vinyl',
    title: 'Love Love Flakk',
    subtitle: { es: 'Edición Vinilo', en: 'Vinyl Edition' },
    category: 'Vinilos',
    priceEur: 29.95,
    image: '/images/shop/love-love-flakk-vinyl.webp',
    albumId: 'love-love-flakk',
    buyUrl: 'https://apparell.com/products/love-love-flakk-vinyl',
  },
  {
    id: 'shop-a-new-star-vinyl',
    title: 'A New Star (1 9 9 3)',
    subtitle: { es: 'Edición Vinilo', en: 'Vinyl Edition' },
    category: 'Vinilos',
    priceEur: 24.95,
    image: '/images/shop/a-new-star-vinyl.webp',
    albumId: 'a-new-star-1993',
    buyUrl: 'https://apparell.com/collections/rels-b/products/a-new-star-1-9-9-3-vinyl',
    buyMexicoUrl: 'https://reyvinilo.com/tienda/a-new-star-1993-rels-b/',
  },
  {
    id: 'shop-boys-dont-cry-vinyl',
    title: "Boys Don't Cry",
    subtitle: { es: 'Edición Vinilo', en: 'Vinyl Edition' },
    category: 'Vinilos',
    priceEur: 24.95,
    image: '/images/shop/boys-dont-cry-vinyl.webp',
    albumId: 'boys-dont-cry',
    buyUrl: 'https://apparell.com/collections/rels-b/products/boys-dont-cry-vinyl',
    buyMexicoUrl: 'https://reyvinilo.com/tienda/preventa-boys-dont-cry-rels-b/',
  },
  {
    id: 'shop-player-hater-vinyl',
    title: 'Player Hater',
    subtitle: { es: 'Edición Vinilo', en: 'Vinyl Edition' },
    category: 'Vinilos',
    priceEur: 29.95,
    image: '/images/shop/player-hater-vinyl.webp',
    albumId: 'player-hater',
    buyUrl: 'https://apparell.com/collections/rels-b/products/player-hater-vinyl',
    buyMexicoUrl: 'https://reyvinilo.com/tienda/preventa-player-hater-rels-b/',
  },
  {
    id: 'shop-llf-selfie-black',
    title: 'Love Love Flakk Selfie',
    subtitle: { es: 'Camiseta Negra', en: 'Black T-shirt' },
    category: 'Ropa',
    priceEur: 34.95,
    image: '/images/shop/love-love-flakk-selfie-black.webp',
    buyUrl: 'https://apparell.com/collections/rels-b/products/love-love-flakk-lovelovelove-t-shirt-black',
  },
  {
    id: 'shop-llf-lyrics-white',
    title: 'Love Love Flakk Lyrics',
    subtitle: { es: 'Camiseta Blanca', en: 'White T-shirt' },
    category: 'Ropa',
    priceEur: 34.95,
    image: '/images/shop/love-love-flakk-lyrics-white.webp',
    buyUrl: 'https://apparell.com/collections/rels-b/products/love-love-flakk-lyrics-t-shirt-white',
  },
  {
    id: 'shop-llf-cabrones-black',
    title: 'Love Love Flakk C*brones',
    subtitle: { es: 'Camiseta Negra', en: 'Black T-shirt' },
    category: 'Ropa',
    priceEur: 34.95,
    image: '/images/shop/love-love-flakk-cabrones-black.webp',
    buyUrl: 'https://apparell.com/collections/rels-b/products/love-love-flakk-c-brones-t-shirt-black',
  },
];
