import type { ThemeColor } from './theme.js'

type EncounterEntry = {
  name: string
  color: ThemeColor
}

// エリアの順番はロビーの表示順、エンカウンターの順番はTitles_Enemy.csv順
export const encounters = [
  { name: 'bella0', color: 'nest' },
  { name: 'bella1', color: 'nest' },
  { name: 'bella2', color: 'nest' },
  { name: 'sohko0', color: 'darkhouse' },
  { name: 'sohko1', color: 'darkhouse' },
  { name: 'sohko2', color: 'darkhouse' },
  { name: 'pinelta0', color: 'streets' },
  { name: 'pinelta1', color: 'streets' },
  { name: 'pinelta2', color: 'streets' },
  { name: 'rem0', color: 'arsenal' },
  { name: 'rem1', color: 'arsenal' },
  { name: 'rem2', color: 'arsenal' },
  { name: 'maxi0', color: 'lakeside' },
  { name: 'maxi1', color: 'lakeside' },
  { name: 'maxi2', color: 'lakeside' },
  { name: 'menna0', color: 'nest' },
  { name: 'menna1', color: 'nest' },
  { name: 'azel0', color: 'nest' },
  { name: 'azel1', color: 'nest' },
  { name: 'saya0', color: 'nest' },
  { name: 'twili0', color: 'nest' },
  { name: 'twili1', color: 'nest' },
  { name: 'mink0', color: 'arsenal' },
  { name: 'mink1', color: 'arsenal' },
  { name: 'ranxin0', color: 'arsenal' },
  { name: 'ranxin1', color: 'arsenal' },
  { name: 'tassha0', color: 'arsenal' },
  { name: 'merran0', color: 'arsenal' },
  { name: 'merran1', color: 'arsenal' },
  { name: 'kuupi0', color: 'darkhouse' },
  { name: 'kuupi1', color: 'darkhouse' },
  { name: 'illie0', color: 'darkhouse' },
  { name: 'illie1', color: 'darkhouse' },
  { name: 'karsi0', color: 'darkhouse' },
  { name: 'ranalie0', color: 'darkhouse' },
  { name: 'ranalie1', color: 'darkhouse' },
  { name: 'nimiaus0', color: 'streets' },
  { name: 'nimiaus1', color: 'streets' },
  { name: 'orn0', color: 'streets' },
  { name: 'orn1', color: 'streets' },
  { name: 'megvaro0', color: 'streets' },
  { name: 'matti0', color: 'streets' },
  { name: 'matti1', color: 'streets' },
  { name: 'mav0', color: 'lakeside' },
  { name: 'mav1', color: 'lakeside' },
  { name: 'jaylette0', color: 'lakeside' },
  { name: 'jaylette1', color: 'lakeside' },
  { name: 'blush0', color: 'lakeside' },
  { name: 'avy0', color: 'lakeside' },
  { name: 'avy1', color: 'lakeside' },
  { name: 'staff0', color: 'pale' },
  { name: 'knives0', color: 'pale' },
  { name: 'axe0', color: 'pale' },
  { name: 'spearshield0', color: 'pale' },
  { name: 'harp0', color: 'pale' },
  { name: 'shira0', color: 'moonlit' },
  { name: 'shira1', color: 'moonlit' },
  { name: 'plee0', color: 'depth' },
  { name: 'plee1', color: 'depth' },
  { name: 'plee2', color: 'depth' },
  { name: 'whit0', color: 'sanctum' },
  { name: 'whit1', color: 'sanctum' },
  { name: 'whit2', color: 'sanctum' },
  { name: 'tap0', color: 'aurum' },
  { name: 'tap1', color: 'aurum' },
  { name: 'tap2', color: 'aurum' },
  { name: 'laiza0', color: 'depth' },
  { name: 'laiza1', color: 'depth' },
  { name: 'taurus0', color: 'depth' },
  { name: 'taurus1', color: 'depth' },
  { name: 'arinae0', color: 'depth' },
  { name: 'farrah0', color: 'depth' },
  { name: 'farrah1', color: 'depth' },
  { name: 'capricorn0', color: 'sanctum' },
  { name: 'capricorn1', color: 'sanctum' },
  { name: 'rih0', color: 'sanctum' },
  { name: 'rih1', color: 'sanctum' },
  { name: 'bloom0', color: 'sanctum' },
  { name: 'mell0', color: 'sanctum' },
  { name: 'mell1', color: 'sanctum' },
  { name: 'stella0', color: 'aurum' },
  { name: 'stella1', color: 'aurum' },
  { name: 'scorpio0', color: 'aurum' },
  { name: 'scorpio1', color: 'aurum' },
  { name: 'spell0', color: 'aurum' },
  { name: 'asha0', color: 'aurum' },
  { name: 'asha1', color: 'aurum' },
  { name: 'tetrahedron0', color: 'hallway' },
  { name: 'hexahedron0', color: 'hallway' },
  { name: 'octahedron0', color: 'hallway' },
  { name: 'dodecahedron0', color: 'hallway' },
  { name: 'icosahedron0', color: 'hallway' },
  { name: 'witch0', color: 'reflecting' },
  { name: 'witch1', color: 'reflecting' },
] as const satisfies readonly EncounterEntry[]

export type EncounterName = (typeof encounters)[number]['name']

/** 指定したエンカウンター名からスプレッドシートテキストを生成する */
export const getSheetListText = (name: EncounterName) => {
  return `Sheet Type,filename
HallwaySheet,encounters/${name}`
}

const format = /^Sheet Type,filename\r?\nHallwaySheet,encounters\/(.+)\r?\n?$/

export const validateSheetListText = (text: string) => {
  if (!format.test(text)) {
    throw new Error(`Invalid file format ${text}`)
  }
}

export const getEncounterName = (text: string) => {
  const match = text.match(format)
  if (!match) throw new Error(`Invalid file format ${text}`)
  const name = match[1]
  if (!encounters.some((e) => e.name === name)) throw new Error(`Unknown encounter name ${name}`)

  return name as EncounterName
}
