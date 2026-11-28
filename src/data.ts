export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

export const art = (name: string) => asset(`art/${name}.svg`)

export interface Picture {
  src: string
  srcSet: string
  width: number
  height: number
}

/** `widths` ascend; the browser picks one from `sizes`, and the smallest is the fallback. */
const picture = (path: string, widths: number[], ratio: number): Picture => {
  const largest = widths[widths.length - 1]
  return {
    src: asset(`work/${path}-${widths[0]}.webp`),
    srcSet: widths.map((w) => `${asset(`work/${path}-${w}.webp`)} ${w}w`).join(', '),
    width: largest,
    height: Math.round(largest * ratio),
  }
}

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
    ['rot', 'ROT', 'Grindcore', 'Organic'],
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
  image: picture(`covers/${slug}`, [360, 540, 800, 1280], 1),
  alt: title ? `Album cover redesign for ${band}, ${title}` : `Album cover redesign for ${band}`,
}))

export type Cover = (typeof COVERS)[number]

export const findCover = (slug: string) => COVERS.find((cover) => cover.slug === slug)!

export const POSTER = {
  image: picture('metal-punk/poster', [360, 540, 720, 1080, 1440], 4961 / 3508),
  alt: 'Poster for Central Underground – Metal Punk Madness Vol. 4: free show on 26 January at 3 pm with Rot, Vazio, Infamous Glory, Ódio Social and Agravo',
}

export const INSTAGRAM = {
  image: picture('metal-punk/instagram', [540, 1080], 1350 / 1080),
  alt: 'The Metal Punk Madness Vol. 4 poster adapted to the Instagram 4:5 format',
}

export interface Shot {
  image: Picture
  caption: string
  alt: string
}

export interface Merch {
  slug: string
  title: string
  piece: string
  meta: [string, string][]
  /** the designer's English description, as supplied */
  text: string[]
  /** the first shot leads the page and the gallery */
  shots: [Shot, ...Shot[]]
}

export const MERCH: Merch[] = [
  {
    slug: 'garage-fuzz',
    title: 'Garage Fuzz',
    piece: 'T-shirt',
    meta: [
      ['Area', 'Merch'],
      ['Piece', 'Commemorative t-shirt'],
      ['Album', 'The Morning Walk (2005)'],
    ],
    text: [
      'This commemorative t-shirt celebrates the 20th anniversary of the album The Morning Walk, released in 2005 by the band Garage Fuzz, featuring a classic retro cartoon aesthetic to capture the spirit of the record.',
      'The piece pays tribute to one of the greatest pillars of Brazilian melodic hardcore and independent rock. Formed in Santos in 1991, Garage Fuzz achieved massive national and international relevance for their authentic sound and live stage energy, becoming an absolute benchmark and major influence for generations of bands in the underground scene.',
    ],
    shots: [
      { image: picture('merch/garage-fuzz-back', [480, 858], 1146 / 858), caption: 'Back print', alt: 'Back of a cream t-shirt with a walking cartoon character, “Garage Fuzz” and “The Morning Walk”' },
      { image: picture('merch/garage-fuzz-front', [360, 512], 598 / 512), caption: 'Front print', alt: 'Front of the cream t-shirt with a small version of the artwork on the chest' },
      { image: picture('merch/garage-fuzz-worn', [360, 480], 601 / 481), caption: 'Worn', alt: 'A person wearing the t-shirt, seen from behind' },
    ],
  },
  {
    slug: 'guarda-florestal',
    title: 'Guarda Florestal',
    piece: 'T-shirt',
    meta: [
      ['Area', 'Merch'],
      ['Piece', 'T-shirt'],
      ['Show', 'Comedy video podcast'],
    ],
    text: [
      'Guarda Florestal was a comedy video podcast created by Yuri Moraes in the final stretch of the former Ben-Yur channel, using a park ranger theme to riff on pop culture and trivia through heavy improv.',
      'The show stood out for bringing together already influential figures in Brazilian entertainment: Yuri himself, a veteran writer for shows like Comédia MTV and Hermes e Renato; Peixe Aquático, the successful animator and comic artist behind the Rabisco channel; Cris Értel, a prominent communicator in the independent podcast scene; and Douglas Batata, an actor and impressionist with notable appearances on TV and major comedy podcasts.',
    ],
    shots: [
      { image: picture('merch/guarda-florestal-shirt', [480, 720, 1080, 1600], 4797 / 4024), caption: 'T-shirt', alt: 'Black t-shirt printed with a photo collage of the Guarda Florestal hosts in ranger hats' },
      { image: picture('merch/guarda-florestal-detail', [540, 1080], 1350 / 1080), caption: 'Print detail', alt: 'Close view of the Guarda Florestal print' },
    ],
  },
]

export const AREAS = [
  { slug: 'album-covers', label: 'Album covers' },
  { slug: 'event-posters', label: 'Event posters' },
  { slug: 'merch', label: 'Merch' },
] as const

/** In "next project" order. */
export const PROJECTS: { slug: string; title: string; image: Picture }[] = [
  { slug: 'album-covers', title: 'Album Covers', image: findCover('facada').image },
  { slug: 'metal-punk-madness-4', title: 'Metal Punk Madness Vol.\u00a04', image: POSTER.image },
  ...MERCH.map((item) => ({ slug: item.slug, title: item.title, image: item.shots[0].image })),
]

export const HANDLE = '@insta.danilo'
export const INSTAGRAM_URL = 'https://www.instagram.com/insta.danilo/'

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
