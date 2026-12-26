<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import type { ChatMessage } from '@/types/ai'

const props = defineProps<{
  messages: ChatMessage[]
}>()

const scroller = ref<HTMLElement | null>(null)

function scrollToBottom(): void {
  void nextTick(() => {
    if (scroller.value) {
      scroller.value.scrollTop = scroller.value.scrollHeight
    }
  })
}

watch(() => props.messages, scrollToBottom, { deep: true })
onMounted(scrollToBottom)
</script>

<template>
  <div ref="scroller" class="chat-messages">
    <slot v-if="messages.length === 0" name="empty" />
    <article
      v-for="message in messages"
      :key="message.id"
      class="message-row"
      :class="`message-${message.role}`"
    >
      <div class="message-avatar" aria-hidden="true">
        {{ message.role === 'user' ? '我' : 'AI' }}
      </div>
      <div class="message-main">
        <div class="message-meta">
          <span>{{ message.role === 'user' ? '你' : 'MathStreak Agent' }}</span>
          <span v-if="message.status === 'error'" class="ms-badge ms-badge-danger">失败</span>
          <span v-else-if="message.status === 'streaming'" class="ms-badge ms-badge-accent">
            生成中
          </span>
        </div>

        <div v-if="message.tools.length" class="tool-list">
          <span
            v-for="tool in message.tools"
            :key="tool.callId"
            class="ms-badge tool-chip"
            :class="tool.status === 'done' ? 'ms-badge-success' : 'ms-badge-warning'"
          >
            {{ tool.status === 'done' ? '已完成' : '调用中' }} · {{ tool.name }}
          </span>
        </div>

        <div class="message-bubble" :class="`bubble-${message.status}`">
          <span v-if="message.content" class="message-text">{{ message.content }}</span>
          <span v-else-if="message.status === 'streaming'" class="message-placeholder">
            正在思考并组织回答
            <span class="typing-dots" aria-hidden="true">...</span>
          </span>
          <span v-if="message.status === 'streaming' && message.content" class="cursor" />
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.chat-messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 20px;
  scroll-behavior: smooth;
}

.message-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  max-width: 92%;
}

.message-user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.message-avatar {
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 9px;
  background: var(--ms-surface-muted);
  border: 1px solid var(--ms-border);
  color: var(--ms-text-secondary);
  font-size: 12px;
  font-weight: 600;
}

.message-assistant .message-avatar {
  background: var(--ms-accent);
  border-color: var(--ms-accent);
  color: #fff;
}

.message-main {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.message-user .message-main {
  align-items: flex-end;
}

.message-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--ms-text-muted);
  font-size: 12px;
}

.tool-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tool-chip {
  height: 21px;
}

.message-bubble {
  padding: 10px 13px;
  border-radius: 12px;
  border: 1px solid var(--ms-border);
  background: var(--ms-surface-muted);
  color: var(--ms-text);
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.message-user .message-bubble {
  background: var(--ms-accent);
  border-color: var(--ms-accent);
  color: #fff;
}

.bubble-error {
  border-color: rgba(214, 69, 69, 0.35);
  background: var(--ms-danger-soft);
}

.message-text {
  white-space: pre-wrap;
}

.message-placeholder {
  color: var(--ms-text-muted);
}

.typing-dots {
  display: inline-block;
  width: 18px;
  overflow: hidden;
  vertical-align: bottom;
  animation: typing 1.4s steps(4, end) infinite;
}

.cursor {
  display: inline-block;
  width: 2px;
  height: 1em;
  margin-left: 3px;
  vertical-align: -2px;
  background: var(--ms-accent);
  animation: blink 0.9s step-end infinite;
}

@keyframes typing {
  from {
    width: 0;
  }
  to {
    width: 18px;
  }
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>
