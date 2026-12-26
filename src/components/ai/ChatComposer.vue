<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  disabled: boolean
  streaming: boolean
}>()

const emit = defineEmits<{
  submit: [content: string]
}>()

const draft = ref('')
const maxLength = 20000

function submit(): void {
  const content = draft.value.trim()
  if (!content || props.disabled) return
  emit('submit', content)
  draft.value = ''
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault()
    submit()
  }
}
</script>

<template>
  <div class="composer">
    <textarea
      v-model="draft"
      class="composer-input"
      :maxlength="maxLength"
      rows="3"
      placeholder="输入数学问题或任务，Enter 发送，Shift+Enter 换行"
      :disabled="disabled"
      @keydown="handleKeydown"
    />
    <div class="composer-footer">
      <span class="composer-count">{{ draft.length }} / {{ maxLength }}</span>
      <button
        class="ms-btn ms-btn-primary"
        :disabled="disabled || !draft.trim()"
        type="button"
        @click="submit"
      >
        {{ streaming ? '生成中…' : '发送' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.composer {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px 14px;
  border-top: 1px solid var(--ms-border);
  background: var(--ms-surface);
}

.composer-input {
  width: 100%;
  min-height: 76px;
  max-height: 180px;
  resize: vertical;
  padding: 10px 12px;
  border: 1px solid var(--ms-border-strong);
  border-radius: var(--ms-radius-sm);
  background: var(--ms-surface);
  color: var(--ms-text);
  font: inherit;
  line-height: 1.55;
  outline: none;
}

.composer-input:focus {
  border-color: var(--ms-accent);
  box-shadow: 0 0 0 3px var(--ms-accent-soft);
}

.composer-input:disabled {
  background: var(--ms-surface-muted);
  cursor: not-allowed;
}

.composer-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.composer-count {
  color: var(--ms-text-muted);
  font-size: 12px;
}
</style>
