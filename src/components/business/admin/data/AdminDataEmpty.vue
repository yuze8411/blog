<template>
  <div class="data-empty">
    <span class="data-empty-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4">
        <path d="M4 18V7.5L12 3l8 4.5V18l-8 3-8-3Z" stroke-linejoin="round" />
        <path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12.1V21" stroke-linejoin="round" />
      </svg>
    </span>
    <p class="data-empty-title">{{ title }}</p>
    <p v-if="description" class="data-empty-desc">{{ description }}</p>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    description?: string
  }>(),
  { description: '' },
)
</script>

<style scoped>
.data-empty {
  display: flex;
  min-height: 190px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 1px dashed #e3ebf4;
  border-radius: 13px;
  padding: 24px 18px;
  background: #fbfdff;
  text-align: center;
}

.data-empty-icon {
  display: grid;
  height: 40px;
  width: 40px;
  place-items: center;
  border-radius: 12px;
  background: linear-gradient(135deg, #eff6ff, #f5f3ff);
  color: #8fa8bf;
}

.data-empty-icon svg {
  height: 21px;
  width: 21px;
}

.data-empty-title {
  margin-top: 4px;
  color: #64748b;
  font-family: 'huoxie', sans-serif;
  font-size: 14px;
}

.data-empty-desc {
  max-width: 340px;
  color: #a0adbb;
  font-size: 10.5px;
  line-height: 1.7;
}

.dark .data-empty {
  border-color: #223047;
  background: rgba(17, 28, 44, 0.5);
}

.dark .data-empty-icon {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.14), rgba(139, 92, 246, 0.12));
  color: #7189a2;
}

.dark .data-empty-title {
  color: #9eafc1;
}

.dark .data-empty-desc {
  color: #66798e;
}
</style>
