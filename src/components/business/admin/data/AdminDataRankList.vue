<template>
  <div v-if="items.length" class="data-rank-list">
    <component
      :is="item.to ? RouterLink : 'div'"
      v-for="(item, index) in items"
      :key="item.id"
      :to="item.to"
      class="data-rank-item"
    >
      <span class="data-rank-index">{{ String(index + 1).padStart(2, '0') }}</span>

      <div class="min-w-0 flex-1">
        <div class="data-rank-head">
          <span class="data-rank-label" :title="item.label">{{ item.label }}</span>
          <b>{{ item.value.toLocaleString('zh-CN') }} {{ unit }}</b>
        </div>
        <p v-if="item.meta" class="data-rank-meta">{{ item.meta }}</p>
        <div class="data-rank-track">
          <span
            class="data-rank-bar"
            :style="{ width: `${percent(item.value)}%`, animationDelay: `${index * 45}ms` }"
          ></span>
        </div>
      </div>
    </component>
  </div>

  <div v-else class="data-rank-empty">{{ emptyText }}</div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

export interface DataRankItem {
  id: string
  label: string
  value: number
  meta?: string
  to?: string
}

const props = withDefaults(
  defineProps<{
    items: DataRankItem[]
    unit?: string
    emptyText?: string
  }>(),
  {
    unit: '',
    emptyText: '还没有可展示的数据',
  },
)

const maxValue = computed(() => Math.max(1, ...props.items.map((item) => Number(item.value) || 0)))

function percent(value: number) {
  return Math.max(value > 0 ? 4 : 0, Math.round((Number(value) / maxValue.value) * 100))
}
</script>

<style scoped>
.data-rank-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.data-rank-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  border-radius: 10px;
  padding: 8px 6px;
  transition:
    background-color 0.2s ease,
    transform 0.2s ease;
}

a.data-rank-item:hover {
  background: #f8fbff;
  transform: translateX(2px);
}

.data-rank-index {
  width: 20px;
  flex-shrink: 0;
  padding-top: 1px;
  color: #b3c0cc;
  font-size: 9.5px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.06em;
}

.data-rank-item:nth-child(-n + 3) .data-rank-index {
  color: #3b82f6;
  font-weight: 600;
}

.data-rank-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.data-rank-label {
  min-width: 0;
  overflow: hidden;
  color: #4d6175;
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.data-rank-head b {
  flex-shrink: 0;
  color: #6d8094;
  font-size: 10px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.data-rank-meta {
  margin-top: 2px;
  overflow: hidden;
  color: #a0adbb;
  font-size: 9.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.data-rank-track {
  height: 4px;
  margin-top: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: #eef3f9;
}

.data-rank-bar {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #60a5fa, #8b5cf6);
  animation: data-rank-grow 0.8s cubic-bezier(0.22, 0.61, 0.36, 1) both;
}

.data-rank-empty {
  display: grid;
  min-height: 150px;
  place-items: center;
  border: 1px dashed #e4ecf5;
  border-radius: 12px;
  background: #fbfdff;
  color: #9ba9b7;
  font-size: 11px;
}

.dark .data-rank-index {
  color: #53677d;
}

.dark .data-rank-item:nth-child(-n + 3) .data-rank-index {
  color: #60a5fa;
}

.dark a.data-rank-item:hover {
  background: rgba(30, 48, 70, 0.45);
}

.dark .data-rank-label {
  color: #b6c4d4;
}

.dark .data-rank-head b,
.dark .data-rank-meta {
  color: #71849a;
}

.dark .data-rank-track {
  background: #162337;
}

.dark .data-rank-empty {
  border-color: #223047;
  background: rgba(17, 28, 44, 0.5);
  color: #6b7e93;
}

@keyframes data-rank-grow {
  from {
    transform: scaleX(0);
    transform-origin: left;
  }
  to {
    transform: scaleX(1);
    transform-origin: left;
  }
}

@media (prefers-reduced-motion: reduce) {
  .data-rank-item {
    transition: none;
  }

  a.data-rank-item:hover {
    transform: none;
  }

  .data-rank-bar {
    animation: none;
  }
}
</style>
