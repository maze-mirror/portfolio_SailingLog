<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { mountOcean } from '../scene/ocean/mount'
import { OCEAN_CIRCLES } from '../scene/ocean/settings'
import '../styles/character-ocean.css'

const layer = ref<HTMLElement | null>(null)
let dispose: (() => void) | undefined
onMounted(() => { if (layer.value) dispose = mountOcean(layer.value) })
onUnmounted(() => dispose?.())
</script>

<template>
  <div ref="layer" class="sl-character-ocean" data-ocean aria-hidden="true">
    <canvas data-fish></canvas>
    <div class="sl-ocean-circles">
      <div v-for="(circle, index) in OCEAN_CIRCLES" :key="index"
        class="sl-ocean-circle" :data-circle="index"
        :style="{ left: `${circle.x}%`, top: `${circle.y}%`, '--diameter': circle.diameter }">
      </div>
    </div>
  </div>
</template>
