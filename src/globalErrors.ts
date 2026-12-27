import { readonly, ref } from 'vue'

const messages = ref<string[]>([])

export const errorMessages = readonly(messages)

/** コンソールにエラーを出力し、エラーメッセージをリアクティブに保持する */
export const reportError = (error: unknown) => {
  console.error(error)
  // messages.value.push(error instanceof Error ? error.message : String(error))
  messages.value.push(String(error))
}

export const dismissError = () => {
  messages.value = []
}
