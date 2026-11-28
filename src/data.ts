export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

export const art = (name: string) => asset(`art/${name}.svg`)

export interface Picture {
  src: string
  srcSet: string
  width: number
  height: number
}

const picture = (path: string, widths: [number, number], ratio: number): Picture => ({
  src: asset(`work/${path}-${widths[0]}.webp`),
  srcSet: widths.map((w) => `${asset(`work/${path}-${w}.webp`)} ${w}w`).join(', '),
  width: widths[1],
  height: Math.round(widths[1] * ratio),
})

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
  image: picture(`covers/${slug}`, [640, 1280], 1),
  alt: title ? `Album cover redesign for ${band}, ${title}` : `Album cover redesign for ${band}`,
}))

export type Cover = (typeof COVERS)[number]

export const findCover = (slug: string) => COVERS.find((cover) => cover.slug === slug)!

export const POSTER = {
  image: picture('metal-punk/poster', [720, 1440], 4961 / 3508),
  alt: 'Poster for Central Underground – Metal Punk Madness Vol. 4: free show on 26 January at 3 pm with Rot, Vazio, Infamous Glory, Ódio Social and Agravo',
}

export const INSTAGRAM = {
  image: picture('metal-punk/instagram', [640, 1080], 1350 / 1080),
  alt: 'The Metal Punk Madness Vol. 4 poster adapted to the Instagram 4:5 format',
}

export const AREAS = [
  { slug: 'album-covers', label: 'Album covers' },
  { slug: 'event-posters', label: 'Event posters' },
] as const

export const PROJECTS = [
  { slug: 'album-covers', title: 'Album Covers' },
  { slug: 'metal-punk-madness-4', title: 'Metal Punk Madness Vol. 4' },
] as const

export const HANDLE = '@insta.danilo'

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
