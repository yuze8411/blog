<template>
  <article class="data-panel">
    <header class="data-panel-head">
      <div class="min-w-0">
        <p class="data-panel-eyebrow">{{ eyebrow }}</p>
        <h2 class="data-panel-title">{{ title }}</h2>
        <p v-if="description" class="data-panel-desc">{{ description }}</p>
      </div>
      <div v-if="$slots.aside" class="data-panel-aside">
        <slot name="aside" />
      </div>
    </header>

    <div class="data-panel-body">
      <slot />
    </div>
  </article>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    eyebrow?: string
    description?: string
  }>(),
  {
    eyebrow: 'DATA',
    description: '',
  },
)
</script>

<style scoped>
.data-panel {
  position: relative;
  overflow: hidden;
  border: 1px solid #e8eef7;
  border-radius: 19px;
  padding: 18px;
  background: #ffffff;
  transition:
    border-color 0.24s ease,
    box-shadow 0.24s ease;
}

.data-panel:hover {
  border-color: #dbe7f4;
  box-shadow: 0 22px 46px -42px rgba(15, 23, 42, 0.4);
}

.data-panel-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.data-panel-eyebrow {
  color: #8ba3ba;
  font-family: 'huoxie', sans-serif;
  font-size: 9.5px;
  letter-spacing: 0.26em;
}

.data-panel-title {
  margin-top: 4px;
  color: #30455b;
  font-family: 'huoxie', sans-serif;
  font-size: 19px;
  font-weight: normal;
  letter-spacing: 0.04em;
}

.data-panel-desc {
  margin-top: 2px;
  color: #9aa8b7;
  font-size: 10.5px;
}

.data-panel-aside {
  flex-shrink: 0;
}

.data-panel-body {
  margin-top: 12px;
}

.dark .data-panel {
  border-color: #1e2d42;
  background: #0f1a2a;
}

.dark .data-panel:hover {
  border-color: #2b405a;
}

.dark .data-panel-eyebrow {
  color: #70859c;
}

.dark .data-panel-title {
  color: #dbe6f2;
}

.dark .data-panel-desc {
  color: #7c8da3;
}
</style>
