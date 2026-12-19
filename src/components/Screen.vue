<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useStage } from '../state'
import Projector from './Projector.vue'
const { room, result, offline, ready } = useStage()
const route = useRoute()
const slide = ref<HTMLElement>()
const scale = ref(1)
function fit() {
  if (slide.value) scale.value = Math.min(1, window.innerHeight / slide.value.offsetHeight)
}
const observer = new ResizeObserver(fit)
watch(slide, (node) => {
  observer.disconnect()
  if (node) observer.observe(node)
})
window.addEventListener('resize', fit)
onUnmounted(() => {
  observer.disconnect()
  window.removeEventListener('resize', fit)
})
</script>
<template>
  <div class="screen">
    <div
      v-if="room && room.session === route.params.session"
      class="slide"
      ref="slide"
      :style="{ transform: 'translate(-50%, -50%) scale(' + scale + ')' }"
    >
      <Projector :room="room" :result="result" />
    </div>
    <h1 v-else-if="ready">Vielen Dank fürs Mitmachen!</h1>
    <div v-if="offline" role="status" class="connection">Verbindung unterbrochen</div>
  </div>
</template>
