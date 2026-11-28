export const art = (name: string) => `${import.meta.env.BASE_URL}art/${name}.svg`

export const AREAS = [
  { slug: 'music', label: 'Music' },
  { slug: 'publishing', label: 'Publishing' },
  { slug: 'independent-business', label: 'Independent business' },
  { slug: 'visual-communication', label: 'Visual communication' },
] as const

export type AreaSlug = (typeof AREAS)[number]['slug']

export const PROJECTS = Array.from({ length: 8 }, (_, index) => {
  const area = AREAS[index % AREAS.length]
  const number = String(index + 1).padStart(2, '0')
  return { id: index + 1, number, title: `Project ${number}`, area: area.slug, areaLabel: area.label }
})

export type Project = (typeof PROJECTS)[number]

export const cover = (project: Project, format: 'w' | 'p') => ({
  src: art(`cover-${project.number}-${format}`),
  width: format === 'w' ? 640 : 440,
  height: format === 'w' ? 400 : 560,
})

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
