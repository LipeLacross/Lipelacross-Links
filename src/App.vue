<template>
  <div id="app">
    <LoadingScreen />
    <BackgroundEffect />
    <SocialLinks />
    <CustomCursor />
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import SocialLinks from './components/SocialLinks.vue'
import LoadingScreen from './components/LoadingScreen.vue'
import BackgroundEffect from './components/BackgroundEffect.vue'
import CustomCursor from './components/CustomCursor.vue'
import { useLoadingStore, LOADING_DURATION_MS } from './modules/loading'

const loadingStore = useLoadingStore()
let loadingTimer = null

onMounted(() => {
  loadingTimer = setTimeout(() => {
    loadingStore.stopLoading()
  }, LOADING_DURATION_MS)
})

onUnmounted(() => {
  if (loadingTimer) clearTimeout(loadingTimer)
})
</script>
