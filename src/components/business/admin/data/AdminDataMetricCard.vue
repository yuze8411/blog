<template>
  <article class="data-metric" :class="`tone-${tone}`">
    <div class="data-metric-top">
      <span v-if="icon" class="data-metric-icon">
        <el-icon :size="18"><component :is="icon" /></el-icon>
      </span>
      <span class="data-metric-label">{{ label }}</span>
    </div>

    <p class="data-metric-value">
      {{ formattedValue }}
      <span>{{ unit }}</span>
    </p>
    <p v-if="hint" class="data-metric-hint">{{ hint }}</p>
    <span class="data-metric-line"></span>
  </article>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { Component } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    value: number
    unit: string
    hint?: string
    tone?: string
    icon?: Component
  }>(),
  {
    hint: '',
    tone: 'blue',
    icon: undefined,
  },
)

const displayValue = ref(0)
let raf = 0

const formattedValue = computed(() => displayValue.value.toLocaleString('zh-CN'))

function animateTo(value: number) {
  cancelAnimationFrame(raf)

  if (
    typeof window === 'undefined' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    displayValue.value = value
    return
  }

  const from = displayValue.value
  const start = performance.now()
  const duration = 680

  const tick = (timestamp: number) => {
    const progress = Math.min(1, (timestamp - start) / duration)
    const eased = 1 - Math.pow(1 - progress, 3)
    displayValue.value = Math.round(from + (value - from) * eased)
    if (progress < 1) raf = requestAnimationFrame(tick)
  }

  raf = requestAnimationFrame(tick)
}

watch(() => props.value, animateTo, { immediate: true })

onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<style scoped>
.data-metric {
  position: relative;
  overflow: hidden;
  border: 1px solid #e8eef7;
  border-radius: 17px;
  padding: 16px 16px 15px;
  background: #ffffff;
  transition:
    transform 0.24s ease,
    border-color 0.24s ease,
    box-shadow 0.24s ease;
}

.data-metric:hover {
  transform: translateY(-3px);
  border-color: var(--tone-line, #dbeafe);
  box-shadow: 0 18px 36px -30px rgba(15, 23, 42, 0.35);
}

.data-metric-top {
  display: flex;
  align-items: center;
  gap: 8px;
}

.data-metric-icon {
  display: grid;
  height: 33px;
  width: 33px;
  flex-shrink: 0;
  place-items: center;
  border-radius: 10px;
  background: var(--tone-soft, #eff6ff);
  color: var(--tone, #3b82f6);
  transition: transform 0.24s ease;
}

.data-metric:hover .data-metric-icon {
  transform: rotate(-5deg) scale(1.06);
}

.data-metric-label {
  color: #8494a6;
  font-size: 11px;
}

.data-metric-value {
  margin-top: 11px;
  color: #263a4e;
  font-family: 'huoxie', sans-serif;
  font-size: 29px;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.data-metric-value span {
  margin-left: 2px;
  color: #9aa8b7;
  font-family: sans-serif;
  font-size: 10.5px;
}

.data-metric-hint {
  margin-top: 3px;
  color: #a7b4c2;
  font-size: 10px;
}

.data-metric-line {
  position: absolute;
  right: 16px;
  bottom: 0;
  left: 16px;
  height: 2px;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--tone, #3b82f6), transparent 82%);
  opacity: 0.42;
  transform-origin: left;
  animation: data-metric-line 0.9s ease both;
}

.tone-blue {
  --tone: #3b82f6;
  --tone-soft: #eff6ff;
  --tone-line: #dbeafe;
}

.tone-violet {
  --tone: #8b5cf6;
  --tone-soft: #f5f3ff;
  --tone-line: #ede9fe;
}

.tone-amber {
  --tone: #d97706;
  --tone-soft: #fffbeb;
  --tone-line: #fef3c7;
}

.tone-rose {
  --tone: #e11d48;
  --tone-soft: #fff1f2;
  --tone-line: #ffe4e6;
}

.tone-teal {
  --tone: #0d9488;
  --tone-soft: #f0fdfa;
  --tone-line: #ccfbf1;
}

.tone-sky {
  --tone: #0284c7;
  --tone-soft: #f0f9ff;
  --tone-line: #e0f2fe;
}

.dark .data-metric {
  border-color: #1e2d42;
  background: #0f1a2a;
}

.dark .data-metric:hover {
  border-color: #2b405a;
}

.dark .data-metric-label,
.dark .data-metric-hint {
  color: #71849a;
}

.dark .data-metric-value {
  color: #dbe6f2;
}

.dark .data-metric-value span {
  color: #64748b;
}

.dark .tone-blue {
  --tone: #60a5fa;
  --tone-soft: rgba(59, 130, 246, 0.14);
  --tone-line: rgba(96, 165, 250, 0.22);
}

.dark .tone-violet {
  --tone: #a78bfa;
  --tone-soft: rgba(139, 92, 246, 0.14);
  --tone-line: rgba(167, 139, 250, 0.22);
}

.dark .tone-amber {
  --tone: #fbbf24;
  --tone-soft: rgba(217, 119, 6, 0.14);
  --tone-line: rgba(251, 191, 36, 0.2);
}

.dark .tone-rose {
  --tone: #fb7185;
  --tone-soft: rgba(225, 29, 72, 0.14);
  --tone-line: rgba(251, 113, 133, 0.2);
}

.dark .tone-teal {
  --tone: #2dd4bf;
  --tone-soft: rgba(13, 148, 136, 0.14);
  --tone-line: rgba(45, 212, 191, 0.2);
}

.dark .tone-sky {
  --tone: #38bdf8;
  --tone-soft: rgba(2, 132, 199, 0.14);
  --tone-line: rgba(56, 189, 248, 0.2);
}

@keyframes data-metric-line {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .data-metric,
  .data-metric-icon {
    transition: none;
  }

  .data-metric:hover,
  .data-metric:hover .data-metric-icon {
    transform: none;
  }

  .data-metric-line {
    animation: none;
  }
}
</style>
