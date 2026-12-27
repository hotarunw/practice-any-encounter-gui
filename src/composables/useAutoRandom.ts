import { ref, watch } from 'vue'

const INTERVAL = 10_000
const DURATION = 24 * 60 * 60 * 1000

/** 有効な間、一定間隔で処理を繰り返す。24時間経過すると自動で無効になる */
export const useAutoRandom = (selectRandom: () => void, canSelect: () => boolean) => {
  const autoRandom = ref(false)

  watch(autoRandom, (enabled, _previous, onCleanup) => {
    if (!enabled) return

    const stopAt = Date.now() + DURATION
    const interval = setInterval(() => {
      if (Date.now() >= stopAt) {
        autoRandom.value = false
      } else if (canSelect()) {
        selectRandom()
      }
    }, INTERVAL)
    const timeout = setTimeout(() => {
      autoRandom.value = false
    }, DURATION)

    onCleanup(() => {
      clearInterval(interval)
      clearTimeout(timeout)
    })
  })

  return autoRandom
}
