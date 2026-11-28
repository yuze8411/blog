<template>
  <div class="admin-data-page">
    <div class="data-page-grid" aria-hidden="true"></div>
    <span class="data-page-orb is-blue" aria-hidden="true"></span>
    <span class="data-page-orb is-violet" aria-hidden="true"></span>

    <div class="data-page-inner">
      <header class="data-page-head">
        <div class="min-w-0">
          <p class="data-page-eyebrow">
            <span class="data-page-dot"></span>
            {{ eyebrow }}
          </p>
          <h1 class="data-page-title">{{ title }}</h1>
          <p class="data-page-desc">{{ description }}</p>
        </div>

        <div class="data-page-actions">
          <slot name="actions" />
          <button
            type="button"
            class="data-refresh"
            :disabled="refreshing"
            :aria-label="refreshing ? '数据刷新中' : '刷新数据'"
            @click="emit('refresh')"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
              :class="{ 'is-spinning': refreshing }"
              aria-hidden="true"
            >
              <path
                d="M16.5 9.4A6.6 6.6 0 1 0 15 14.2M16.5 4.6v4.8h-4.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <span>{{ refreshing ? '刷新中…' : '刷新数据' }}</span>
          </button>
        </div>
      </header>

      <div class="data-page-body">
        <slot />
      </div>

      <p v-if="note" class="data-page-note">{{ note }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    eyebrow: string
    description: string
    note?: string
    refreshing?: boolean
  }>(),
  {
    note: '',
    refreshing: false,
  },
)

const emit = defineEmits<{
  refresh: []
}>()
</script>

<style scoped>
.admin-data-page {
  position: relative;
  min-height: 100%;
  overflow: hidden;
  border: 1px solid #e9eef6;
  border-radius: 22px;
  padding: 22px;
  background: #ffffff;
  color: #334155;
  box-shadow: 0 24px 60px -52px rgba(15, 23, 42, 0.35);
}

.data-page-grid {
  position: absolute;
  inset: 0;
  opacity: 0.4;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(120, 150, 195, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(120, 150, 195, 0.045) 1px, transparent 1px);
  background-size: 36px 36px;
  mask-image: linear-gradient(180deg, #000 0%, transparent 80%);
}

.data-page-orb {
  position: absolute;
  border-radius: 999px;
  filter: blur(72px);
  pointer-events: none;
  opacity: 0.45;
}

.data-page-orb.is-blue {
  top: -130px;
  right: 4%;
  height: 280px;
  width: 280px;
  background: rgba(191, 219, 254, 0.4);
}

.data-page-orb.is-violet {
  bottom: -120px;
  left: -90px;
  height: 240px;
  width: 240px;
  background: rgba(221, 214, 254, 0.28);
}

.data-page-inner {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1420px;
  margin: 0 auto;
  animation: data-page-rise 0.55s cubic-bezier(0.22, 0.61, 0.36, 1) both;
}

.data-page-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 16px;
}

.data-page-eyebrow {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #8ba3ba;
  font-family: 'huoxie', sans-serif;
  font-size: 9.5px;
  letter-spacing: 0.24em;
}

.data-page-dot {
  height: 6px;
  width: 6px;
  border-radius: 999px;
  background: #3b82f6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
}

.data-page-title {
  margin-top: 6px;
  color: #2b3f55;
  font-family: 'huoxie', sans-serif;
  font-size: clamp(25px, 2.2vw, 32px);
  font-weight: normal;
  letter-spacing: 0.05em;
}

.data-page-desc {
  margin-top: 4px;
  color: #95a4b4;
  font-size: 11.5px;
  line-height: 1.7;
}

.data-page-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.data-refresh {
  display: inline-flex;
  height: 32px;
  align-items: center;
  gap: 5px;
  border: 1px solid #e3ebf4;
  border-radius: 9px;
  padding: 0 10px;
  background: #fbfdff;
  color: #708196;
  font-size: 10.5px;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    color 0.2s ease;
}

.data-refresh svg {
  height: 13px;
  width: 13px;
}

.data-refresh:hover:not(:disabled) {
  border-color: #bfdbfe;
  background: #f2f9ff;
  color: #2563eb;
}

.data-refresh:disabled {
  cursor: default;
  opacity: 0.65;
}

.data-refresh svg.is-spinning {
  animation: data-refresh-spin 0.8s linear infinite;
}

.data-page-body {
  min-width: 0;
}

.data-page-note {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px dashed #edf2f8;
  color: #aab6c3;
  font-size: 9.5px;
  line-height: 1.7;
}

.dark .admin-data-page {
  border-color: #1e293b;
  background: #0b1220;
  color: #cbd5e1;
  box-shadow: 0 24px 60px -52px rgba(0, 0, 0, 0.9);
}

.dark .data-page-grid {
  opacity: 0.5;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.045) 1px, transparent 1px);
}

.dark .data-page-orb {
  opacity: 0.28;
}

.dark .data-page-eyebrow {
  color: #70859c;
}

.dark .data-page-title {
  color: #e0e8f2;
}

.dark .data-page-desc {
  color: #7c8da3;
}

.dark .data-refresh {
  border-color: #26384f;
  background: rgba(17, 28, 44, 0.65);
  color: #8398ae;
}

.dark .data-refresh:hover:not(:disabled) {
  border-color: #3b82f6;
  background: rgba(37, 99, 235, 0.16);
  color: #93c5fd;
}

.dark .data-page-note {
  border-color: #1c2a3d;
  color: #64748b;
}

@keyframes data-page-rise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes data-refresh-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 640px) {
  .admin-data-page {
    padding: 15px;
    border-radius: 17px;
  }

  .data-page-actions {
    width: 100%;
  }

  .data-refresh span {
    display: none;
  }

  .data-refresh {
    width: 32px;
    justify-content: center;
    padding: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .data-page-inner,
  .data-refresh svg.is-spinning {
    animation: none;
  }
}
</style>
