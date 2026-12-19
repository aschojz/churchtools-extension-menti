<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { defineChart, barX, text } from '@tanstack/charts'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { scaleBand } from '@tanstack/charts/scales/band'
import { Chart } from '@tanstack/charts/vue'
import type { Question, Result } from '../model'
const props = defineProps<{ question: Question; result: Result }>()
const colors = ['#ffa2d1', '#64efd7', '#ffe764', '#beb7ff', '#ffffff']
const host = ref<HTMLElement>()
const width = ref(360)
let frame = 0
const observer = new ResizeObserver(([entry]) => {
  if (!entry || entry.contentRect.width <= 0) return
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => {
    width.value = Math.floor(entry.contentRect.width)
  })
})
onMounted(() => observer.observe(host.value!))
onUnmounted(() => {
  observer.disconnect()
  cancelAnimationFrame(frame)
})
const height = computed(() => Math.max(98, Math.round(width.value * 0.28)))
const labels = computed(() =>
  props.question.type === 'scale' ? ['1', '2', '3', '4', '5'] : props.question.options,
)
const bars = computed(() =>
  labels.value.map((label, i) => {
    const n = props.result.counts[i] || 0
    const percent = props.result.count ? Math.round((n * 100) / props.result.count) : 0
    return {
      label,
      n,
      percent,
      chart: defineChart({
        margin: 0,
        guides: false,
        marks: [barX([{ label, n }], { x: 'n', y: 'label', fill: colors[i % 5], radius: 5 })],
        scales: {
          x: { scale: scaleLinear().domain([0, Math.max(1, props.result.count)]) },
          y: { scale: scaleBand },
        },
      }),
    }
  }),
)
const average = computed(
  () => props.result.counts.reduce((sum, n, i) => sum + n * (i + 1), 0) / props.result.count,
)
const cloud = computed(() => {
  const w = width.value,
    h = height.value
  const ctx = document.createElement('canvas').getContext('2d')!
  const sorted = [...props.result.words].sort((a, b) => b[1] - a[1]).slice(0, 40)
  type Box = { x: number; y: number; a: number; b: number; word: string; size: number }
  let boxes: Box[] = []
  for (const factor of [1, 0.82, 0.67, 0.55, 0.44]) {
    const attempt: Box[] = []
    for (const [word, n] of sorted) {
      let size = Math.max(
        12,
        Math.round(
          factor *
            Math.min(w * 0.11, h * 0.42) *
            Math.sqrt(n / sorted[0]![1]) *
            Math.min(1, 3 / Math.sqrt(sorted.length)),
        ),
      )
      ctx.font = '700 ' + size + 'px Arial'
      size = Math.max(
        10,
        Math.floor(Math.min(size, (size * (w - 16)) / Math.max(ctx.measureText(word).width, 1))),
      )
      ctx.font = '700 ' + size + 'px Arial'
      const a = ctx.measureText(word).width / 2 + 4,
        b = size * 0.58 + 2
      for (let k = 0; k < 2000; k++) {
        const x = w / 2 + (Math.cos(k * 0.24) * k * w) / 2900,
          y = h / 2 + (Math.sin(k * 0.24) * k * h) / 2900
        if (
          x < a ||
          y < b ||
          x > w - a ||
          y > h - b ||
          attempt.some((p) => Math.abs(p.x - x) < p.a + a && Math.abs(p.y - y) < p.b + b)
        )
          continue
        attempt.push({ x, y, a, b, size, word })
        break
      }
    }
    if (attempt.length > boxes.length) boxes = attempt
    if (boxes.length === sorted.length) break
  }
  return defineChart({
    margin: 0,
    guides: false,
    marks: boxes.map((p, i) =>
      text([p], {
        id: 'term' + i,
        x: 'x',
        y: 'y',
        text: 'word',
        fontSize: p.size,
        fontWeight: 700,
        fill: colors[(i + 2) % colors.length],
      }),
    ),
    scales: { x: { scale: scaleLinear().domain([0, w]) }, y: { scale: scaleLinear().domain([h, 0]) } },
  })
})
</script>
<template>
  <div ref="host" class="chart">
    <template v-if="question.type === 'cloud'">
      <Chart
        v-if="result.words.length"
        :definition="cloud"
        :width="width"
        :height="height"
        aria-label="Wortwolke"
      />
      <p v-else>{{ result.count ? 'Noch keine sichtbaren Begriffe' : 'Noch keine Antworten' }}</p>
    </template>
    <template v-else>
      <div v-for="(bar, index) in bars" :key="index" class="bar">
        <div class="between">
          <strong>{{ bar.label }}</strong
          ><span>{{ bar.n }} · {{ bar.percent }} %</span>
        </div>
        <Chart
          :definition="bar.chart"
          :width="width"
          :height="Math.max(7, Math.round(width * 0.013))"
          :aria-label="bar.label + ' ' + bar.percent + ' Prozent'"
        />
      </div>
      <p v-if="question.type === 'scale' && result.count">
        Durchschnitt {{ average.toLocaleString('de-DE', { maximumFractionDigits: 2 }) }} von 5
      </p>
    </template>
  </div>
</template>
