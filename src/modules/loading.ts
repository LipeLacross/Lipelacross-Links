import { defineStore } from 'pinia'
import { ref } from 'vue'

// Duração usada tanto pela simulação da barra quanto pelo App.vue
export const LOADING_DURATION_MS = 2000

export const useLoadingStore = defineStore('loading', () => {
  const isLoading = ref(true)

  const messages = [
    'Dica: Clique na foto de perfil para uma surpresa!',
    'Sabia? A criatividade é o combustível da inovação.',
    'Seu networking começa aqui. Aproveite!',
    'Carregando conexões poderosas...',
    'Inspirando novas ideias para você.'
  ]

  const randomMessage = ref(messages[Math.floor(Math.random() * messages.length)])
  const progress = ref(0)

  let progressTimer: ReturnType<typeof setInterval> | null = null

  const clearProgressTimer = () => {
    if (progressTimer !== null) {
      clearInterval(progressTimer)
      progressTimer = null
    }
  }

  const startLoading = () => {
    clearProgressTimer()
    isLoading.value = true
    progress.value = 0
    randomMessage.value = messages[Math.floor(Math.random() * messages.length)]
  }

  const stopLoading = () => {
    clearProgressTimer()
    progress.value = 100
    isLoading.value = false
  }

  // Progresso baseado em tempo real: chega a 100% exatamente em `duration` ms
  const simulateProgress = (duration = LOADING_DURATION_MS) => {
    clearProgressTimer()
    const startedAt = performance.now()

    progressTimer = setInterval(() => {
      const ratio = Math.min((performance.now() - startedAt) / duration, 1)
      progress.value = Math.round(ratio * 100)

      if (ratio >= 1) {
        clearProgressTimer()
      }
    }, 60)
  }

  return {
    isLoading,
    progress,
    randomMessage,
    startLoading,
    stopLoading,
    simulateProgress
  }
})
