import packageJson from '../package.json'

const STORAGE_KEY_PREFIX = `${packageJson.name}_`
/** アプリ名付きのローカルストレージキーを生成する */
export const getStorageKey = (key: string) => `${STORAGE_KEY_PREFIX}${key}`
