export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

export const art = (name: string) => asset(`art/${name}.svg`)

export interface Picture {
  src: string
  srcSet: string
  /** the same picture as AVIF, for browsers that read it: much lighter than the WebP */
  avifSet?: string
  width: number
  height: number
}

/** `widths` ascend; the browser picks one from `sizes`, and the smallest is the fallback. */
const picture = (path: string, widths: number[], ratio: number, avif: number[] = []): Picture => {
  const largest = widths[widths.length - 1]
  const made: Picture = {
    src: asset(`work/${path}-${widths[0]}.webp`),
    srcSet: widths.map((w) => `${asset(`work/${path}-${w}.webp`)} ${w}w`).join(', '),
    width: largest,
    height: Math.round(largest * ratio),
  }
  // not enumerable, so `<img {...picture}>` elsewhere never hands it to the DOM
  if (avif.length) Object.defineProperty(made, 'avifSet', { value: avif.map((w) => `${asset(`work/${path}-${w}.avif`)} ${w}w`).join(', ') })
  return made
}

const POSTER_WIDTHS = [360, 540, 720, 1080]
const COVER_WIDTHS = [360, 540, 800, 1280]
const SMALL_WIDTHS = [360, 540, 800]
const WIDE_WIDTHS = [540, 900, 1400]

/** the 4:5 social format most posters come in */
const flyer = (path: string, ratio = 5 / 4) => picture(path, POSTER_WIDTHS, ratio)

/**
 * Band names and genres as written in the designer's AlbumCovers.pdf.
 * Album titles were read from the artwork and approved; empty when none could be identified.
 */
export const COVERS = (
  [
    ['aurora-rules', 'Aurora Rules', 'Metalcore', 'Pilares'],
    ['bayside-kings', 'Bayside Kings', 'NYHC', 'Existência'],
    ['chuva-negra', 'Chuva Negra', 'Melodic Hardcore', 'Meio Termo'],
    ['desalmado', 'Desalmado', 'Death Grind', 'Estado Escravo'],
    ['escombro', 'Escombro', 'NYHC', 'Eutanásia Social'],
    ['facada', 'Facada', 'Grindcore', 'Indigesto'],
    ['garage-fuzz', 'Garage Fuzz', 'Melodic Hardcore', 'The Morning Walk'],
    ['huey', 'HUEY', 'Instrumental Stoner', 'Ma'],
    ['institution', 'Institution', 'Hardcore / Metal OldSchool', 'Ruptura do Visível'],
    ['john-wayne', 'John Wayne', 'Deathcore', 'Tempestade'],
    ['kryour', 'Kryour', 'Melodic Death Metal', 'Where Treasures Are Nothing'],
    ['laboratori', 'Laboratori', 'Groove Metal', 'Dívidas, tretas, muita perseverança e pouco dom'],
    ['manger-cadavre', 'Manger Cadavre?', 'Crust / Grind', 'Imperialismo'],
    ['nevare', 'Nevare', 'Melodic Hardcore', 'Tudo que eu queria te dizer'],
    ['o-inimigo', 'O Inimigo', 'Hardcore / Punk', 'Contrariedade'],
    ['plastic-fire', 'Plastic Fire', 'Melodic Hardcore', 'Cidade Veloz Cidade'],
    ['questions', 'Questions', 'NYHC', 'Pushed Out... of Society'],
    ['surra', 'Surra', 'Thrashcore', 'Ninho de Rato'],
    ['triunfe', 'Triunfe', 'Melodic Hardcore', 'Instantes no Tempo'],
    ['undostais', 'Undostais', 'Post - Hardcore', ''],
    ['violator', 'Violator', 'Thrashmetal', 'Scenarios of Brutality'],
    ['wiseman', 'Wiseman', 'Industrial / Grunge', 'Mind Blown'],
    ['xico-picadinho', 'Xico Picadinho', 'Death / Grind', 'Ode ao Apodrecimento'],
    ['yu', 'Yu', 'Experimental Rap', 'Hyena'],
    ['zander', 'Zander', 'Melodic Hardcore', 'Flamboyant'],
  ] as const
).map(([slug, band, genre, title]) => ({
  slug: slug as string,
  band: band as string,
  genre: genre as string,
  title: title as string,
  image: picture(`covers/${slug}`, COVER_WIDTHS, 1),
  alt: title ? `Album cover redesign for ${band}, ${title}` : `Album cover redesign for ${band}`,
}))

export type Cover = (typeof COVERS)[number]

export const findCover = (slug: string) => COVERS.find((cover) => cover.slug === slug)!

export interface Shot {
  image: Picture
  caption: string
  alt: string
}

/** a shot on a project page, `span` columns of twelve */
export interface Plate extends Shot {
  span: 3 | 4 | 6 | 8 | 12
  /** the black and white version of the same artwork: the plate then shows both, side by side under a slider */
  mono?: Shot
}

const shot = (image: Picture, caption: string, alt: string): Shot => ({ image, caption, alt })
const plate = (span: Plate['span'], of: Shot): Plate => ({ ...of, span })
const pair = (colour: Shot, mono: Shot): Plate => ({ ...colour, span: 6, mono })

/* ---------- posters ---------- */

const POSTER = shot(
  picture('metal-punk/poster', [360, 540, 720, 1080, 1440], 4961 / 3508),
  'Poster',
  'Poster for Central Underground – Metal Punk Madness Vol. 4: free show on 26 January at 3 pm with Rot, Vazio, Infamous Glory, Ódio Social and Agravo',
)
export const METAL_PUNK = {
  poster: POSTER,
  social: shot(picture('metal-punk/instagram', [540, 1080], 5 / 4), 'Instagram format (4:5)', 'The Metal Punk Madness Vol. 4 poster adapted to the Instagram 4:5 format'),
}

const VALHALLA = shot(
  picture('posters/valhalla', [360, 540, 720, 1080, 1440], 5 / 4),
  'Poster',
  'Poster for the release show of Valhalla’s album In Immensity of Chaos, with Device, at Infinu on 13 December',
)
const RIFFS = [
  shot(flyer('posters/riffs-2'), '2nd edition, 30 November 2025', 'Riffs de Resistência second edition poster with Eskröta, Neuro Ruptura and Punkzilla!, an illustrated guitarist over an orange street protest'),
  shot(flyer('posters/riffs-3'), '3rd edition, 8 March', 'Riffs de Resistência third edition poster with Manger Cadavre? and two more bands, purple background framed in yellow barbed wire'),
  shot(flyer('posters/riffs-4'), '4th edition, 29 November', 'Riffs de Resistência fourth edition poster in dark red, with the title running up the side and the bands Uganga and Golpe among the line-up'),
] as const
const POHJASAKKA = shot(flyer('posters/pohjasakka'), 'Flyer', 'Flyer for Pohjasakka, Ulster and F.D.S. at Rising Power, 3 June 2026, cut-out lettering over a collage')
const IMUNDO = {
  teaser: shot(flyer('posters/imundo-teaser'), 'Teaser post', 'Imundo teaser post announcing new material on 26 November, a masked figure in red and black'),
  release: shot(flyer('posters/imundo-ep'), 'Release post', 'Imundo release post for the THC/CBD EP, band photo behind a chain-link fence'),
  presale: shot(flyer('imundo/presale'), 'Pre-sale post', 'Post announcing the pre-sale of limited Imundo merch'),
  thc: shot(flyer('imundo/shirt-thc'), 'THC back print', 'Black Imundo t-shirt: THC back print of a masked protester, and the front print'),
  cbd: shot(flyer('imundo/shirt-cbd'), 'CBD back print', 'Black Imundo t-shirt: CBD back print of the band playing live, and the front print'),
}

/* ---------- merch ---------- */

const GARAGE = {
  back: shot(picture('merch/garage-fuzz-back', [480, 858], 1146 / 858), 'Back print', 'Back of a cream t-shirt with a walking cartoon character, “Garage Fuzz” and “The Morning Walk”'),
  front: shot(picture('merch/garage-fuzz-front', [360, 512], 598 / 512), 'Front print', 'Front of the cream t-shirt with a small version of the artwork on the chest'),
  worn: shot(picture('merch/garage-fuzz-photo', [360, 540, 1080], 5 / 4), 'Worn', 'A person wearing the t-shirt, seen from behind'),
}
const GUARDA = {
  shirt: shot(picture('merch/guarda-florestal-shirt', [480, 720, 1080, 1600], 4797 / 4024), 'T-shirt', 'Black t-shirt printed with a photo collage of the Guarda Florestal hosts in ranger hats'),
  detail: shot(picture('merch/guarda-florestal-detail', [540, 1080], 5 / 4), 'Print detail', 'Close view of the Guarda Florestal print'),
}
const BLUNT = {
  cream: shot(picture('blunt/cream', [360, 540, 678], 791 / 678), 'Cream', 'Cream t-shirt with a red retro cartoon print, “Worries? Blunt the World”, back and front'),
  black: shot(picture('blunt/black', [360, 540, 647], 844 / 647), 'Black', 'Black t-shirt with the same cartoon print in purple, back and front'),
  foldedCream: shot(picture('blunt/folded-cream', [360, 452], 577 / 452), 'Folded, cream', 'Folded cream t-shirt in a clear bag, small Blunt print on the chest'),
  foldedBlack: shot(picture('blunt/folded-black', [360, 368], 456 / 368), 'Folded, black', 'Folded black t-shirt in a clear bag, small purple Blunt print on the chest'),
}

/* ---------- Pavio ---------- */

const PAVIO = {
  soberania: shot(picture('pavio/soberania-popular', COVER_WIDTHS, 1), 'Soberania Popular', 'Cover of Pavio’s Soberania Popular: an engraving of an uprising on red'),
  anistia: shot(picture('pavio/sem-anistia', COVER_WIDTHS, 1), 'Sem Anistia', 'Cover of Pavio’s Sem Anistia: a gloved hand holding a burning bottle'),
  poster: shot(flyer('pavio/poster', 1964 / 1385), 'Poster', 'Pavio poster reading “Poder ao povo, representar & ocupar o seu lugar!”, raised fist behind a fence'),
  held: shot(picture('pavio/poster-held', SMALL_WIDTHS, 1513 / 1011), 'A5 print', 'The Pavio poster held in two hands'),
  shore: shot(picture('pavio/poster-shore', SMALL_WIDTHS, 1509 / 1132), 'A4 print', 'The Pavio poster resting on rocks by the water'),
  badge: shot(picture('pavio/sticker-logo', SMALL_WIDTHS, 1), 'Round sticker', 'Round Pavio sticker: a yellow P inside a ring of barbed wire'),
  hand: shot(picture('pavio/sticker-hand', SMALL_WIDTHS, 935 / 1097), 'Round sticker', 'A hand holding the round Pavio sticker'),
  slogan: shot(picture('pavio/sticker-slogan', SMALL_WIDTHS, 1), 'Slogan sticker', 'White Pavio sticker with the slogan in black capitals'),
  pole: shot(picture('pavio/sticker-pole', SMALL_WIDTHS, 1516 / 1290), 'On the street', 'The slogan sticker on a metal post beside a fence'),
}

/* ---------- Rot, Organic: the special vinyl edition ---------- */

const COVER_WIDTHS_ROT = [360, 540, 800, 960]
const ROT = {
  front: shot(picture('rot/capa', COVER_WIDTHS, 1), 'Cover', 'Alternate cover of Rot’s Organic: a figure whose neck turns into tree roots, over the Rot logo, on dark red'),
  back: shot(picture('rot/contra-capa', COVER_WIDTHS, 1), 'Back cover', 'Back cover of Rot’s Organic: an engraving of a long table with a face on it, above the track list for sides A and B and the Läjä Records logo'),
  insertFront: shot(picture('rot/encarte-frente', COVER_WIDTHS, 1), 'Insert, front', 'Insert front: workers pouring liquid into a drain above a tree of roots, with the lines “Sign a contract to sell your workforce” and “Your time is bought, it doesn’t belong to you anymore”'),
  shirt: shot(picture('rot/camiseta', COVER_WIDTHS_ROT, 886 / 961), 'T-shirt', 'Black t-shirt printed with the Rot logo in orange and the Organic artwork: a head whose neck turns into roots, inside a white frame'),
  capSlouch: shot(picture('rot/bone-desestruturado', COVER_WIDTHS_ROT, 1280 / 960), 'Unstructured cap', 'Hand holding a black unstructured cap with a rope band, printed with the Rot logo and the Organic artwork'),
  capFlex: shot(picture('rot/bone-flexivel', COVER_WIDTHS_ROT, 1280 / 960), 'Flexible cap', 'Hand holding a black lightweight five-panel cap with the Rot logo and the Organic artwork on the front'),
  insertBack: shot(picture('rot/encarte-verso', COVER_WIDTHS, 1), 'Insert, back', 'Insert back: a halftone photo of the four band members over the lyrics of all 25 tracks'),
}

/* ---------- Carceral, Descending Reprisal ---------- */

const POST_WIDTHS = [360, 540, 720, 1080]
const PAIR_AVIF = [540, 800, 1280]
const CARCERAL = {
  album: shot(picture('carceral/album', COVER_WIDTHS, 1), 'Album cover, art by Artem Demura', 'Cover of Carceral’s Descending Reprisal: an armoured rider on a monstrous beast above a burning red landscape'),
  disobedience: shot(picture('carceral/disobedience-cor', COVER_WIDTHS, 1, PAIR_AVIF), 'Disobedience', 'Disobedience artwork in colour: giant stone hands closing on a bound figure, with the Carceral logo and the title on a typewritten tag'),
  disobedienceMono: shot(picture('carceral/disobedience-pb', COVER_WIDTHS, 1, PAIR_AVIF), 'Disobedience, black and white', 'The Disobedience artwork in black and white'),
  hypnomachia: shot(picture('carceral/hypnomachia-cor', COVER_WIDTHS, 1, PAIR_AVIF), 'Hypnomachia', 'Hypnomachia artwork in colour: a huge eye above a stone wall, over a crowd of engraved figures'),
  hypnomachiaMono: shot(picture('carceral/hypnomachia-pb', COVER_WIDTHS, 1, PAIR_AVIF), 'Hypnomachia, black and white', 'The Hypnomachia artwork in black and white'),
  lockup: shot(picture('carceral/lockup-cor', COVER_WIDTHS, 1, PAIR_AVIF), 'Lockup Synarchy', 'Lockup Synarchy artwork in colour: a man in a top hat at a chessboard table, a body lying on the floor, grotesque faces around'),
  lockupMono: shot(picture('carceral/lockup-pb', COVER_WIDTHS, 1, PAIR_AVIF), 'Lockup Synarchy, black and white', 'The Lockup Synarchy artwork in black and white'),
  searing: shot(picture('carceral/searing-cor', COVER_WIDTHS, 1, PAIR_AVIF), 'Of searing and perilous abidance', 'Of searing and perilous abidance artwork in colour: an old man lying before a gothic structure, in green and ochre'),
  searingMono: shot(picture('carceral/searing-pb', COVER_WIDTHS, 1, PAIR_AVIF), 'Of searing and perilous abidance, black and white', 'The Of searing and perilous abidance artwork in black and white'),
  penance: shot(picture('carceral/penance-cor', COVER_WIDTHS, 1, PAIR_AVIF), 'Penance Derision', 'Penance Derision artwork in colour: a bleeding goblet and a red devil over a crowd'),
  penanceMono: shot(picture('carceral/penance-pb', COVER_WIDTHS, 1, PAIR_AVIF), 'Penance Derision, black and white', 'The Penance Derision artwork in black and white'),
  orchestral: shot(picture('carceral/orchestral-pb', COVER_WIDTHS, 1), 'Disobedience, Orchestral Version', 'Disobedience, Orchestral Version, artwork in black and white'),
  cd: shot(picture('carceral/post-physical-cd', POST_WIDTHS, 1.25), 'Physical CD post', 'Post announcing the physical CD edition by I, Voidhanger Records, with the CD and jewel case over the album art'),
  premiere: shot(picture('carceral/post-premiere', POST_WIDTHS, 1.25), 'Premiere post', 'Post announcing the exclusive premiere of the album on Toilet ov Hell, over the album art'),
  info: shot(picture('carceral/post-info', POST_WIDTHS, 1.25), 'Release post', 'Release post with the tracklist, line-up, credits and the date, July 15, 2026'),
  ad: shot(picture('carceral/post-ad', POST_WIDTHS, 1789 / 1276), 'Magazine ad', 'Full-page ad with the album cover and the line “A sonic vision of collapse and reprisal”'),
}

/* ---------- brand and interface ---------- */

export interface Colour {
  hex: string
  name: string
}

const francasLogo = (number: number) => picture(`francas/logo-${number}`, [540, 1080], 1)

/** the seven colour versions of the Francas logo, in the designer's file order */
export const FRANCAS_VARIANTS = (
  [
    ['#1F6E68', 'Teal'],
    ['#7995A3', 'Grey blue'],
    ['#74AF4E', 'Green'],
    ['#FBA01C', 'Orange'],
    ['#747146', 'Olive'],
    ['#000000', 'Black'],
    ['#FFFFFF', 'White'],
  ] as const
).map(([hex, name], index) => ({ hex: hex as string, name: name as string, image: francasLogo(index + 1) }))

const FRANCAS = {
  shirt: shot(picture('francas/shirt', [360, 378], 566 / 378), 'Uniform', 'A therapist seen from behind in a white Francas t-shirt'),
  mockup: shot(picture('francas/mockup', [469], 1), 'Applications', 'The Francas logo on a laptop screen and on social posts'),
}
const IMPERIO = {
  logo: shot(picture('imperio/logo', [540, 1080], 567 / 1769), 'Logo', 'Império Produtos de limpeza logo on a blue brush stroke'),
  posts: [
    shot(picture('imperio/post-sponge', [360, 514], 434 / 514), 'Product post', 'Império product post for a scouring sponge'),
    shot(picture('imperio/post-broom', [360, 514], 434 / 514), 'Product post', 'Império product post for a broom'),
    shot(picture('imperio/post-mop', [360, 514], 434 / 514), 'Product post', 'Império product post for a mini mop'),
  ] as const,
}
const MUDIAPP = {
  home: shot(picture('mudiapp/home', [540, 900, 1284], 717 / 1284), 'Entry screen', 'MUDIAPP entry screen with sign-in options beside a portrait of someone wearing headphones'),
  signup: shot(picture('mudiapp/signup', [540, 979], 782 / 979), 'Sign-up', 'MUDIAPP sign-up form with favourite music styles as chips'),
  matches: shot(picture('mudiapp/matches', WIDE_WIDTHS, 1067 / 1907), 'People with the same taste', 'MUDIAPP list of people who like the same genres, grouped under Rock and Rap'),
}
const story = (number: number, alt: string) => shot(picture(`silvinho/story-${number}`, [360, 540], 1647 / 762), 'Story background', alt)
export const SILVINHO = {
  cover: shot(picture('silvinho/cover', WIDE_WIDTHS, 1697 / 2400), 'Identity', 'Silvinho Discos lettering in rounded white shapes over a purple record shop, with the mascot'),
  logo: shot(picture('silvinho/logo', [540, 900, 1200], 1795 / 1570), 'Logo and mascot', 'Silvinho Discos lettering, round portrait mark and full-length mascot on dark purple'),
  stories: [
    story(1, 'Story background with three vinyl records on a pink and violet gradient'),
    story(2, 'Story background with a violet and cream wave pattern'),
    story(3, 'Story background with a yellow and purple spiral'),
  ] as const,
  post: shot(flyer('silvinho/post', 1462 / 1172), 'Product post', 'Silvinho Discos product post for Metallica’s Ride the Lightning on vinyl'),
  postPhone: shot(flyer('silvinho/post-phone', 2260 / 1560), 'Post in the feed', 'The product post shown in a social feed'),
  carouselPhone: shot(flyer('silvinho/carousel-phone', 1872 / 1275), 'Carousel, first slide', 'First slide of a product carousel in a social feed'),
  carousel: shot(picture('silvinho/carousel-slides', WIDE_WIDTHS, 1505 / 2005), 'Carousel, details and call', 'Carousel slides with the record details and a “Curtiu? Chama na DM!” closing slide'),
  sweatshirts: shot(picture('silvinho/sweatshirts', [540, 900, 1400, 1800], 1085 / 2875), 'Sweatshirts', 'Orange and black sweatshirts on hangers, front and back'),
  cards: shot(picture('silvinho/cards', WIDE_WIDTHS, 1555 / 1805), 'Welcome and record care cards', 'Two black cards: a welcome note and instructions for looking after a record'),
}

/* ---------- projects ---------- */

export interface Project {
  slug: string
  title: string
  /** longer heading for the page, when the title is short for a list */
  heading?: string
  meta: [string, string][]
  /** the designer's English description, as supplied; empty when none was */
  text: string[]
  /** stands for the project in lists */
  card: Picture
  /** pages with the standard sheet of plates */
  plates?: Plate[]
  /** colours as written on the designer's own presentation */
  palette?: Colour[]
}

/** In "next project" order: music, posters, merch, brand and interface. */
export const PROJECTS: Project[] = [
  {
    slug: 'album-covers',
    title: 'Album Covers',
    meta: [
      ['Area', 'Album covers'],
      ['Pieces', String(COVERS.length)],
    ],
    text: ['Redesign of album cover arts for Brazilian underground bands'],
    card: findCover('facada').image,
  },
  {
    slug: 'pavio',
    title: 'Pavio',
    meta: [
      ['Area', 'Cover art, merch'],
      ['Band', 'Pavio, Rio de Janeiro'],
      ['Releases', 'Soberania Popular (2026), Sem Anistia'],
      ['Merch', 'Poster and stickers (proposal)'],
    ],
    text: [
      'Cover art and single artwork created for “Soberania Popular” (2026) and “Sem Anistia” by the Rio de Janeiro hardcore band Pavio. The visual project translates the band’s heavy sound and uncompromising, democracy-defending manifesto into a raw, protest-driven aesthetic.',
    ],
    card: PAVIO.soberania.image,
    plates: [
      plate(6, PAVIO.soberania),
      plate(6, PAVIO.anistia),
      plate(4, PAVIO.poster),
      plate(4, PAVIO.held),
      plate(4, PAVIO.shore),
      plate(3, PAVIO.badge),
      plate(3, PAVIO.hand),
      plate(3, PAVIO.slogan),
      plate(3, PAVIO.pole),
    ],
  },
  {
    slug: 'rot-organic',
    title: 'ROT – Organic',
    meta: [
      ['Area', 'Cover art, insert, merch'],
      ['Band', 'Rot, Brazil'],
      ['Release', 'Organic (2021), special vinyl edition'],
      ['Label', 'Läjä Records, limited to 200 copies'],
    ],
    text: [
      'Organic (2021) is the sixth studio album by Brazilian band Rot, bringing together 25 short, heavy grindcore tracks with touches of crust and death metal as a posthumous tribute to bassist and vocalist Alexandre "Bucho" Strambio. In its special vinyl edition limited to 200 copies via Läjä Records, the record features an alternate cover designed by Danilo Ferreira.',
    ],
    card: ROT.front.image,
    plates: [plate(6, ROT.front), plate(6, ROT.back), plate(6, ROT.insertFront), plate(6, ROT.insertBack), plate(4, ROT.shirt), plate(4, ROT.capSlouch), plate(4, ROT.capFlex)],
  },
  {
    slug: 'carceral',
    title: 'Carceral',
    heading: 'Carceral – Descending Reprisal',
    meta: [
      ['Area', 'Layout, booklets, artwork, posts'],
      ['Band', 'Carceral, instrumental extreme metal'],
      ['Release', 'Descending Reprisal, debut album (2026)'],
      ['Label', 'I, Voidhanger Records'],
      ['Cover art', 'Artem Demura'],
      ['Logo', 'Visual Defect'],
    ],
    text: [
      'Instrumental extreme metal band Carceral has released its debut album, "Descending Reprisal," on streaming platforms—alongside a physical edition via I, Voidhanger Records—featuring 24 tracks that blend death/thrash metal and grindcore. Formed in December 2024 and inspired by the poet Augusto dos Anjos, the group spent over a year crafting the record, combining the brutal technicality of acts like Death, Slayer, and Krisiun with vocal-free expressive freedom. The visual side of the project stands out with cover art by Russian illustrator Artem Demura and both physical and digital booklets designed by Danilo Ferreira.',
    ],
    card: CARCERAL.album.image,
    plates: [
      plate(6, CARCERAL.album),
      pair(CARCERAL.disobedience, CARCERAL.disobedienceMono),
      pair(CARCERAL.hypnomachia, CARCERAL.hypnomachiaMono),
      pair(CARCERAL.lockup, CARCERAL.lockupMono),
      pair(CARCERAL.searing, CARCERAL.searingMono),
      pair(CARCERAL.penance, CARCERAL.penanceMono),
      plate(6, CARCERAL.orchestral),
      plate(6, CARCERAL.ad),
      plate(4, CARCERAL.cd),
      plate(4, CARCERAL.premiere),
      plate(4, CARCERAL.info),
    ],
  },
  {
    slug: 'valhalla',
    title: 'Valhalla',
    heading: 'Valhalla – In Immensity of Chaos',
    meta: [
      ['Area', 'Event poster'],
      ['Event date', 'December 13'],
      ['Venue', 'Infinu Comunidade Criativa, Brasília'],
      ['Lineup', 'Valhalla, Device'],
    ],
    text: [
      'Artwork developed for the historic gathering of two generations of Brasília’s Death Metal scene at Infinu, celebrating the release of “In Immensity of Chaos”, the first album in 24 years by the legendary Valhalla — a pioneer of the genre in Brazil and a benchmark for female leadership in extreme metal since the 90s — alongside Device, one of the main pillars of the local scene since the 2000s, who debuted a new lineup that night.',
      'To capture the weight of the event, the project embraced a classic, dark aesthetic true to the genre, combining traditional engravings and extreme typography with a clear visual hierarchy designed for fast conversion on social media.',
    ],
    card: VALHALLA.image,
    plates: [plate(6, VALHALLA)],
  },
  {
    slug: 'riffs-de-resistencia',
    title: 'Riffs de Resistência',
    meta: [
      ['Area', 'Event posters'],
      ['Editions shown', '2nd, 3rd and 4th'],
      ['Venue, 3rd and 4th', 'Bar Ocidente'],
    ],
    text: [
      'Created to bring heavy music and inclusion agendas closer together, Riffs de Resistência champions Black artists, women, LGBTQIAPN+ individuals, and people from peripheral communities, offering a space where extreme sound engages with urgent social issues.',
      'Each edition aims to strengthen networks, amplify historically marginalized voices, and celebrate the transformative power of the underground, fostering connections across different backgrounds, sounds, and perspectives. More than just bringing bands together, Riffs de Resistência is committed to occupying cultural spaces and building a more diverse, inclusive music scene dedicated to social change.',
    ],
    card: RIFFS[2].image,
    plates: RIFFS.map((item) => plate(4, item)),
  },
  {
    slug: 'pohjasakka',
    title: 'Pohjasakka',
    heading: 'Pohjasakka in Brazil',
    meta: [
      ['Area', 'Event poster'],
      ['Event date', 'June 3, 2026'],
      ['Venue', 'Rising Power Estúdios, Santo André'],
      ['Lineup', 'Pohjasakka, Ulster, F.D.S.'],
    ],
    text: [
      'This flyer promotes the first-ever performance of the Finnish band Pohjasakka in Brazil, held at Rising Power Estúdios in Santo André (ABC Paulista) on June 3, 2026. Featuring a fanzine-inspired DIY punk aesthetic, the artwork combines collages, distressed textures, and cutout typography to reflect the raw sound of the event.',
      'The lineup brought together historic underground acts: Finnish veterans Pohjasakka (a benchmark of Scandinavian hardcore since 1983), alongside two major pillars from the ABC Paulista scene: Ulster (pioneers of Brazilian hardcore since 1979) and F.D.S. (a classic name in national crust/hardcore since 1990).',
    ],
    card: POHJASAKKA.image,
    plates: [plate(6, POHJASAKKA)],
  },
  {
    slug: 'imundo',
    title: 'Imundo',
    heading: 'Imundo – THC/CBD',
    meta: [
      ['Area', 'Posters, merch'],
      ['Band', 'Imundo, Lajeado'],
      ['Release', 'THC/CBD (EP)'],
    ],
    text: [
      'T-shirt collection developed for the release of the THC/CBD EP by Brazilian thrashcore band Imundo HC. The project visually translates the record’s two title tracks and its core themes—fighting police brutality and advocating for cannabis legalization—through a high-contrast underground aesthetic in black, white, and red. Sharing a minimalist front design, the line splits into two distinct back prints: the THC version portrays protest and confrontation on the streets, while the CBD version channels the band’s visceral energy and identity on stage.',
      'Formed in 2020 in Lajeado, Rio Grande do Sul, Imundo is a high-energy thrashcore band that blends hardcore punk, thrash metal, and crossover with rap influences. Known for energetic live performances, the group’s discography includes their 2023 self-titled debut album and the EPs Charlie Grind Jr. (2025) and THC/CBD, making them a prominent force in the underground music scene of southern Brazil.',
    ],
    card: IMUNDO.release.image,
    plates: [plate(6, IMUNDO.teaser), plate(6, IMUNDO.release), plate(4, IMUNDO.presale), plate(4, IMUNDO.thc), plate(4, IMUNDO.cbd)],
  },
  {
    slug: 'metal-punk-madness-4',
    title: 'Metal Punk Madness Vol. 4',
    heading: 'Central Underground – Metal Punk Madness Vol. 4',
    meta: [
      ['Area', 'Event poster'],
      ['Event date', 'January 26, 2025'],
      ['Venue', 'Centro Cultural da Juventude (CCJ), São Paulo'],
      ['Lineup', 'Rot, Vazio, Infamous Glory, Ódio Social, Agravo'],
    ],
    text: [
      'The Central Underground – Metal Punk Madness Vol. 4 was a free extreme metal and punk event held on January 26, 2025, bringing together the bands Rot, Vazio, Infamous Glory, Ódio Social, and Agravo. The gathering took place at the Centro Cultural da Juventude (CCJ), an essential public venue in São Paulo’s Zona Norte that decentralizes access to art beyond the city’s traditional cultural hub.',
    ],
    card: POSTER.image,
  },
  {
    slug: 'garage-fuzz',
    title: 'Garage Fuzz',
    meta: [
      ['Area', 'Merch'],
      ['Piece', 'Commemorative t-shirt'],
      ['Album', 'The Morning Walk (2005)'],
    ],
    text: [
      'This commemorative t-shirt celebrates the 20th anniversary of the album The Morning Walk, released in 2005 by the band Garage Fuzz, featuring a classic retro cartoon aesthetic to capture the spirit of the record.',
      'The piece pays tribute to one of the greatest pillars of Brazilian melodic hardcore and independent rock. Formed in Santos in 1991, Garage Fuzz achieved massive national and international relevance for their authentic sound and live stage energy, becoming an absolute benchmark and major influence for generations of bands in the underground scene.',
    ],
    card: GARAGE.back.image,
    plates: [plate(6, GARAGE.back), plate(6, GARAGE.worn), plate(4, GARAGE.front)],
  },
  {
    slug: 'guarda-florestal',
    title: 'Guarda Florestal',
    meta: [
      ['Area', 'Merch'],
      ['Piece', 'T-shirt'],
      ['Show', 'Comedy video podcast'],
    ],
    text: [
      'Guarda Florestal was a comedy video podcast created by Yuri Moraes in the final stretch of the former Ben-Yur channel, using a park ranger theme to riff on pop culture and trivia through heavy improv.',
      'The show stood out for bringing together already influential figures in Brazilian entertainment: Yuri himself, a veteran writer for shows like Comédia MTV and Hermes e Renato; Peixe Aquático, the successful animator and comic artist behind the Rabisco channel; Cris Értel, a prominent communicator in the independent podcast scene; and Douglas Batata, an actor and impressionist with notable appearances on TV and major comedy podcasts.',
    ],
    card: GUARDA.shirt.image,
    plates: [plate(8, GUARDA.shirt), plate(4, GUARDA.detail)],
  },
  {
    slug: 'blunt',
    title: 'Blunt',
    heading: 'Blunt – Burn the World',
    meta: [
      ['Area', 'Merch'],
      ['Piece', 'T-shirt print'],
      ['Brief', 'Blunt Artist Challenge'],
      ['Tools', 'Photoshop, Illustrator'],
    ],
    text: [
      'Created for the Blunt Artist Challenge — an initiative by Blunt Brasil that spotlights independent artists and gives them a platform to turn their work into official streetwear prints — this piece draws inspiration from retro cartoons and vintage mascots. It taps into an aesthetic that’s really having a moment right now, popping up everywhere from street fashion to local storefront branding around the city.',
    ],
    card: BLUNT.cream.image,
    plates: [plate(6, BLUNT.cream), plate(6, BLUNT.black), plate(4, BLUNT.foldedCream), plate(4, BLUNT.foldedBlack)],
  },
  {
    slug: 'silvinho-discos',
    title: 'Silvinho Discos',
    meta: [
      ['Area', 'Brand identity'],
      ['Pieces', 'Logo, stories, posts, merch, cards'],
      ['Typefaces', 'Old English Five, Special Gothic Expanded One'],
      ['Support type', 'IBM Plex Mono, Garage Gothic'],
    ],
    text: [],
    card: SILVINHO.cover.image,
    palette: [
      { hex: '#7C4EA4', name: 'Roxo ametista' },
      { hex: '#E9B83B', name: 'Dourado âmbar' },
      { hex: '#F2F2F2', name: 'Branco gelo' },
      { hex: '#181818', name: 'Grafite escuro' },
    ],
    plates: [
      plate(12, SILVINHO.cover),
      plate(6, SILVINHO.logo),
      plate(6, SILVINHO.post),
      ...SILVINHO.stories.map((item) => plate(4, item)),
      plate(4, SILVINHO.carouselPhone),
      plate(8, SILVINHO.carousel),
      plate(12, SILVINHO.sweatshirts),
      plate(8, SILVINHO.cards),
      plate(4, SILVINHO.postPhone),
    ],
  },
  {
    slug: 'francas',
    title: 'Francas',
    meta: [
      ['Area', 'Brand identity'],
      ['Work', 'Logo rebrand'],
      ['Typefaces', 'Fashion Fetish, Quicksand'],
    ],
    text: [
      'Francas brings well-being and immediate relief to the corporate environment through massage therapy specialized in corporate events. With personalized service focused on reducing everyday stress and tension, it transforms routine breaks into essential moments of care, renewal, and quality of life for employees and attendees.',
    ],
    card: FRANCAS_VARIANTS[0].image,
    palette: [
      { hex: '#F4EACE', name: 'Cream' },
      { hex: '#ACE9FF', name: 'Light blue' },
      { hex: '#1F6E68', name: 'Teal' },
    ],
    plates: [plate(4, FRANCAS.shirt), plate(4, FRANCAS.mockup)],
  },
  {
    slug: 'imperio',
    title: 'Império',
    heading: 'Império – Produtos de limpeza',
    meta: [
      ['Area', 'Brand identity, social media'],
      ['Pieces', 'Logo and product posts'],
    ],
    text: [
      'Império offers complete solutions in cleaning products, hygiene, disposables, and PPE to keep any environment clean, safe, and well-stocked. With specialized lines for kitchens, bathrooms, glass, and furniture, the company ensures convenience and agility through online sales and delivery services.',
    ],
    card: IMPERIO.logo.image,
    plates: [plate(12, IMPERIO.logo), ...IMPERIO.posts.map((item) => plate(4, item))],
  },
  {
    slug: 'mudiapp',
    title: 'MUDIAPP',
    heading: 'MUDIAPP – Music Directed to People',
    meta: [
      ['Area', 'UX/UI'],
      ['Platforms', 'Desktop and mobile'],
      ['Typeface', 'Poppins'],
      ['Tools', 'Figma, Illustrator, Photoshop'],
    ],
    text: [
      'The project was born from a clear challenge: connecting social media users through their musical tastes. In partnership with a full-stack (front and back-end) developer, MUDIAPP (Music Directed to People) was conceived. To ensure a fully responsive experience, the platform was designed with dedicated versions for both desktop and mobile devices.',
    ],
    card: MUDIAPP.home.image,
    palette: [
      { hex: '#D8C0FF', name: 'Lilac' },
      { hex: '#C4C4C4', name: 'Grey' },
      { hex: '#FAF6FF', name: 'Off white' },
      { hex: '#313132', name: 'Charcoal' },
    ],
    plates: [plate(12, MUDIAPP.home), plate(4, MUDIAPP.signup), plate(8, MUDIAPP.matches)],
  },
]

export const findProject = (slug: string) => PROJECTS.find((project) => project.slug === slug)!

/** the poster wall: one spot per project, the first image on top */
export const WALL: { slug: string; detail: string; sheets: [Shot, ...Shot[]] }[] = [
  { slug: 'valhalla', detail: 'Event poster', sheets: [VALHALLA] },
  { slug: 'riffs-de-resistencia', detail: 'Three editions', sheets: [RIFFS[0], RIFFS[1], RIFFS[2]] },
  { slug: 'pohjasakka', detail: 'Event flyer', sheets: [POHJASAKKA] },
  { slug: 'imundo', detail: 'Release posts', sheets: [IMUNDO.release, IMUNDO.teaser] },
  { slug: 'metal-punk-madness-4', detail: 'Event poster', sheets: [POSTER] },
]

/** the merch rack: two views of each piece */
export const RACK: { slug: string; detail: string; views: [Shot, Shot] }[] = [
  { slug: 'garage-fuzz', detail: 'Commemorative t-shirt', views: [GARAGE.back, GARAGE.worn] },
  { slug: 'blunt', detail: 'T-shirt print', views: [BLUNT.cream, BLUNT.black] },
  { slug: 'imundo', detail: 'T-shirt collection', views: [IMUNDO.thc, IMUNDO.cbd] },
  { slug: 'guarda-florestal', detail: 'T-shirt', views: [GUARDA.shirt, GUARDA.detail] },
  { slug: 'pavio', detail: 'Poster and stickers', views: [PAVIO.poster, PAVIO.held] },
  { slug: 'rot-organic', detail: 'T-shirt and caps', views: [ROT.shirt, ROT.capSlouch] },
]

export const IMPERIO_SET = IMPERIO

/** covers the designer created (not the redesigns): the ones that spin as records */
export const CREATED = [
  // Carceral comes first
  { slug: 'carceral', band: 'Carceral', genre: 'Extreme metal', vinyl: 'red', audio: asset('audio/carceral.mp3') as string | undefined, title: 'Descending Reprisal', image: CARCERAL.album.image, to: '/work/carceral' },
  ...[
    { slug: 'sem-anistia', band: 'Pavio', genre: 'Hardcore', shot: PAVIO.anistia, vinyl: 'red', audio: asset('audio/sem-anistia.mp3') as string | undefined },
    { slug: 'soberania-popular', band: 'Pavio', genre: 'Hardcore', shot: PAVIO.soberania, vinyl: 'black', audio: asset('audio/soberania-popular.mp3') as string | undefined },
  ].map(({ shot: cover, ...album }) => ({ ...album, title: cover.caption, image: cover.image, to: '/work/pavio' })),
  // the special vinyl edition of Rot's Organic carries his cover
  { slug: 'rot-organic', band: 'ROT', genre: 'Grindcore', vinyl: 'black', audio: asset('audio/rot-organic.mp3') as string | undefined, title: 'Organic', image: ROT.front.image, to: '/work/rot-organic' },
]

export const MUDIAPP_SCREENS = [MUDIAPP.home, MUDIAPP.signup, MUDIAPP.matches] as const

/** Personal projects and studies. No titles were supplied: each is described by what it shows. */
export const PERSONAL: { slug: string; image: Picture; alt: string }[] = (
  [
    ['uniformizado', 5 / 4, 'Collage poster: wigged figures with animal heads over rows of uniformed workers and factory smoke, with the line “Pobre que eu gosto é pobre uniformizado”'],
    ['seremos-historia', 4 / 3, 'Poster in flame orange: a figure in a flowing red dress ringed by the words “Pra sempre, seremos história”'],
    ['breath-in-out', 4 / 3, 'Orange and black poster reading “Breath in” above and “Breath out” upside down below'],
    ['pago-meu-preco', 4 / 3, 'Cream and red poster reading “Pago meu preço por não ser igual” over a photo collage'],
    ['algoritmo', 5 / 4, 'Black and white glitched face with the cut-out words “O algoritmo está morto”'],
    ['menos-flores', 5 / 4, 'Poster reading “Menos flores, mais reconhecimento” over a collage of portraits of women'],
    ['escala', 5 / 4, 'Poster over an archive crowd photo calling for the end of the 6x1 work schedule'],
    ['fremito', 4961 / 3508, 'Poster for Institution: silhouettes hanging from strings held by large hands'],
    ['ainda-estou-aqui', 5 / 4, 'Film poster study for Ainda Estou Aqui in grainy orange and green'],
    ['mickey-17', 5 / 4, 'Film poster study for Mickey 17 in dark green with a column of frames'],
    ['capitao-america', 5 / 4, 'Brown and orange comic-style poster about Captain America'],
    ['trilionarios', 5 / 4, 'Yellow poster with a lightning bolt striking a head and the words “Fck trillionaires”'],
    ['preto-no-metal-camisetas', 5 / 4, 'Preto no Metal t-shirts in white and black laid over a wooden surface'],
    ['preto-no-metal-cupom', 5 / 4, 'Preto no Metal discount coupon post with a retro portrait'],
  ] as const
).map(([slug, ratio, alt]) => ({ slug, image: flyer(`personal/${slug}`, ratio), alt }))

/* ---------- folders: how the client organises the work ---------- */

export interface Item {
  image: Picture
  name: string
  alt: string
  to?: string
}

export interface Folder {
  id: string
  name: string
  /** the English line under the Portuguese name */
  en: string
  /** one subfolder per project */
  subs: { slug: string; name: string; items: Item[] }[]
  /** loose pieces, for folders without subfolders */
  items: Item[]
}

const sub = (slug: string, shots: readonly Shot[]) => ({
  slug,
  name: findProject(slug).title,
  items: shots.map(({ image, caption, alt }): Item => ({ image, alt, name: caption })),
})
const folder = (id: string, name: string, en: string, subs: Folder['subs'], items: Item[] = []): Folder => ({ id, name, en, subs, items })

export const FOLDERS: Folder[] = [
  folder('albuns', 'Design de Álbuns', 'artwork cover design', [sub('pavio', [PAVIO.anistia, PAVIO.soberania]), sub('rot-organic', [ROT.front, ROT.back, ROT.insertFront, ROT.insertBack]), sub('carceral', [CARCERAL.album, CARCERAL.disobedience, CARCERAL.disobedienceMono, CARCERAL.hypnomachia, CARCERAL.hypnomachiaMono, CARCERAL.lockup, CARCERAL.lockupMono, CARCERAL.searing, CARCERAL.searingMono, CARCERAL.penance, CARCERAL.penanceMono, CARCERAL.orchestral])]),
  folder('identidade', 'Identidade Visual', 'visual identity', [
    sub('francas', [...FRANCAS_VARIANTS.map((variant) => shot(variant.image, variant.name, `Francas logo, ${variant.name.toLowerCase()} version`)), FRANCAS.shirt, FRANCAS.mockup]),
    sub('silvinho-discos', [SILVINHO.cover, SILVINHO.logo, ...SILVINHO.stories, SILVINHO.post, SILVINHO.postPhone, SILVINHO.carouselPhone, SILVINHO.carousel, SILVINHO.sweatshirts, SILVINHO.cards]),
  ]),
  folder(
    'redesign',
    'Redesign de Capas',
    'artwork cover redesign',
    [],
    COVERS.map((cover) => ({ image: cover.image, name: cover.band, alt: cover.alt, to: `/work/album-covers?piece=${cover.slug}` })),
  ),
  folder('cartazes', 'Cartazes de Shows', 'show posters & events', [
    sub('valhalla', [VALHALLA]),
    sub('riffs-de-resistencia', RIFFS),
    sub('pohjasakka', [POHJASAKKA]),
    sub('imundo', [IMUNDO.teaser, IMUNDO.release]),
    sub('metal-punk-madness-4', [METAL_PUNK.poster, METAL_PUNK.social]),
  ]),
  folder('merch', 'Merch e Estampas', 'merch & prints', [
    sub('garage-fuzz', [GARAGE.back, GARAGE.worn, GARAGE.front]),
    sub('guarda-florestal', [GUARDA.shirt, GUARDA.detail]),
    sub('blunt', [BLUNT.cream, BLUNT.black, BLUNT.foldedCream, BLUNT.foldedBlack]),
    sub('imundo', [IMUNDO.presale, IMUNDO.thc, IMUNDO.cbd]),
    sub('pavio', [PAVIO.poster, PAVIO.held, PAVIO.shore, PAVIO.badge, PAVIO.hand, PAVIO.slogan, PAVIO.pole]),
    sub('rot-organic', [ROT.shirt, ROT.capSlouch, ROT.capFlex]),
  ]),
  folder('ux', 'UX/UI', 'interface design', [sub('mudiapp', [MUDIAPP.home, MUDIAPP.signup, MUDIAPP.matches])]),
  folder('estudos', 'Estudos e Projetos Pessoais', 'study cases & personal projects', [], PERSONAL.map(({ image, alt }) => ({ image, alt, name: '' }))),
]
/** a piece of one project, for the galleries on the Home */
export interface GalleryPiece {
  image: Picture
  title: string
  detail: string
  alt: string
  to: string
}

const part = (slug: string, from: Shot): GalleryPiece => ({ image: from.image, title: findProject(slug).title, detail: from.caption, alt: from.alt, to: `/work/${slug}` })

/** identity work, each piece leading to its project */
export const IDENTITY_PIECES: GalleryPiece[] = [
  part('francas', shot(FRANCAS_VARIANTS[0].image, 'Logo, teal', 'Francas logo, teal version')),
  part('silvinho-discos', SILVINHO.logo),
]

export const REDESIGN_PIECES: GalleryPiece[] = ['facada', 'huey', 'zander', 'desalmado', 'surra', 'manger-cadavre', 'nevare', 'violator', 'escombro', 'questions', 'triunfe', 'yu'].map((slug) => {
  const cover = findCover(slug)
  return { image: cover.image, title: cover.band, detail: cover.title, alt: cover.alt, to: `/work/album-covers?piece=${slug}` }
})

/** the studies pile on the Home: the personal pieces, with the interface screens among them */
export const STUDIES: { slug: string; image: Picture; alt: string }[] = (() => {
  const list = [...PERSONAL]
  const screens = [MUDIAPP.matches, MUDIAPP.signup, MUDIAPP.home]
  ;[12, 8, 3].forEach((at, i) => list.splice(at, 0, { slug: `mudiapp-${i}`, image: screens[i].image, alt: screens[i].alt }))
  return list
})()

export const PORTRAIT = picture('about/portrait', [360, 540, 800, 1080], 4 / 3)

export const HANDLE = '@insta.danilo'
export const INSTAGRAM_URL = 'https://www.instagram.com/insta.danilo/'
export const WHATSAPP = { label: '(11) 96368-8189', url: 'https://wa.me/5511963688189' }
export const EMAIL = 'contatoacima.co@gmail.com'

export const BIO_EN = [
  'I’m a graphic designer based in São Paulo, Brazil, and I’ve been working professionally since 2023. My work spans different areas, with a strong focus on music, publishing, independent businesses, and visual communication.',
  'My practice is shaped by references that naturally became part of my visual language through life in a big city: hardcore, punk, zines, photocopy aesthetics, graffiti, photography, and urban culture.',
  'I like to understand each project and what it needs before developing a solution. Concept, clarity, and strategy guide my process. The goal is to create work that communicates clearly while still having personality, texture, and a human touch.',
]

export const BIO_PT = [
  'Sou designer gráfico, residente em São Paulo, Brasil, e atuo profissionalmente desde 2023. Meu trabalho transita por diferentes áreas, com destaque para música, mercado editorial, negócios independentes e comunicação visual.',
  'Minha prática reúne referências que fazem parte do meu repertório, absorvidas naturalmente pela vivência em uma cidade que não para: hardcore, punk, zines, grafite, fotografia e cultura urbana. Gosto de combinar processos analógicos (como texturas e elementos feitos à mão) à precisão que exige o design digital.',
  'Estudo cada projeto e suas necessidades antes de desenvolver uma solução, pois conceito alinhado com estratégia garantem a qualidade do serviço. Assim, o resultado final deve proporcionar uma comunicação de forma direta, mas também ter personalidade e presença humana.',
]
