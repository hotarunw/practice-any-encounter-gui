import { useLocale } from 'vuetify'
import { encounters, type EncounterName } from './encounters'

const encounterNamesEN = Object.fromEntries(encounters.map(({ name }) => [name, name])) as Record<
  EncounterName,
  string
>

const encounterNamesJP = {
  bella0: 'ベラ0',
  bella1: 'ベラ1',
  bella2: 'ベラ2',
  sohko0: 'ソーコ0',
  sohko1: 'ソーコ1',
  sohko2: 'ソーコ2',
  pinelta0: 'ピン&エルタ0',
  pinelta1: 'ピン&エルタ1',
  pinelta2: 'ピン&エルタ2',
  rem0: 'レム0',
  rem1: 'レム1',
  rem2: 'レム2',
  maxi0: 'マクシィ0',
  maxi1: 'マクシィ1',
  maxi2: 'マクシィ2',
  menna0: 'メナ0',
  menna1: 'メナ1',
  azel0: 'エイゼル0',
  azel1: 'エイゼル1',
  saya0: 'サーヤ',
  twili0: 'トゥイリ0',
  twili1: 'トゥイリ1',
  mink0: 'ミンク0',
  mink1: 'ミンク1',
  ranxin0: 'ラン&シン0',
  ranxin1: 'ラン&シン1',
  tassha0: 'タッシャ',
  merran0: 'メラン0',
  merran1: 'メラン1',
  kuupi0: 'ピィ&クゥ0',
  kuupi1: 'ピィ&クゥ1',
  illie0: 'イリィ0',
  illie1: 'イリィ1',
  karsi0: 'カーシィ',
  ranalie0: 'ラナリィ0',
  ranalie1: 'ラナリィ1',
  nimiaus0: 'ニミ&アス0',
  nimiaus1: 'ニミ&アス1',
  orn0: 'オルン0',
  orn1: 'オルン1',
  megvaro0: 'メグ&ヴァロ0',
  matti0: 'マッティ0',
  matti1: 'マッティ1',
  mav0: 'マヴ0',
  mav1: 'マヴ1',
  jaylette0: 'ジェイ&レット0',
  jaylette1: 'ジェイ&レット1',
  blush0: 'ブラッシュ',
  avy0: 'エイヴィ0',
  avy1: 'エイヴィ1',
  staff0: '杖',
  knives0: 'ナイフ',
  axe0: '斧',
  spearshield0: '槍&盾',
  harp0: 'ハープ',
  shira0: 'シラ0',
  shira1: 'シラ1',
  plee0: 'プリー0',
  plee1: 'プリー1',
  plee2: 'プリー2',
  whit0: 'ウイット0',
  whit1: 'ウイット1',
  whit2: 'ウイット2',
  tap0: 'タップ0',
  tap1: 'タップ1',
  tap2: 'タップ2',
  laiza0: 'ライザ0',
  laiza1: 'ライザ1',
  taurus0: 'トーラス0',
  taurus1: 'トーラス1',
  arinae0: 'アリナエ',
  farrah0: 'ファラ0',
  farrah1: 'ファラ1',
  capricorn0: 'カプリコーン0',
  capricorn1: 'カプリコーン1',
  rih0: 'リー0',
  rih1: 'リー1',
  bloom0: '悠久の開花',
  mell0: 'メル0',
  mell1: 'メル1',
  stella0: 'ステラ0',
  stella1: 'ステラ1',
  scorpio0: 'スコーピオ0',
  scorpio1: 'スコーピオ1',
  spell0: '呪文の顕れ',
  asha0: 'アーシャ0',
  asha1: 'アーシャ1',
  tetrahedron0: '四面体',
  hexahedron0: '六面体',
  octahedron0: '八面体',
  dodecahedron0: '十二面体',
  icosahedron0: '二十面体',
  witch0: '魔女0',
  witch1: '魔女1',
} satisfies Record<EncounterName, string>

type AppTranslations = {
  encounterNames: Record<EncounterName, string>
  encounter: string
  notSelected: string
  random: string
  repeatRandom: string
  selectFile: string
  clear: string
}

export type AppTranslationKey = Exclude<keyof AppTranslations, 'encounterNames'>

export const appMessages = {
  ja: {
    app: {
      encounter: 'エンカウンター',
      notSelected: '未選択',
      random: 'ランダム',
      repeatRandom: '繰り返しランダム',
      selectFile: 'SheetList.csvを選択',
      clear: 'クリア',
      encounterNames: encounterNamesJP,
    },
  },
  en: {
    app: {
      encounter: 'Encounter',
      notSelected: 'Not selected',
      random: 'Random',
      repeatRandom: 'Repeat random',
      selectFile: 'Select SheetList.csv',
      clear: 'Clear',
      encounterNames: encounterNamesEN,
    },
  },
} satisfies Record<'ja' | 'en', { app: AppTranslations }>

/** アプリ翻訳のキーをVuetify用の形式に変換する関数 */
export const appTranslationKey = <K extends AppTranslationKey>(key: K): `$vuetify.app.${K}` =>
  `$vuetify.app.${key}`

export const useAppT = () => {
  const { t } = useLocale()
  return (key: AppTranslationKey) => t(appTranslationKey(key))
}

export const useEncounterNameT = () => {
  const { t } = useLocale()
  return (name: EncounterName) => t(`$vuetify.app.encounterNames.${name}`)
}
