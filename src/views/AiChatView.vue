<script setup lang="ts">
import { computed } from 'vue'
import { useAiChatStore } from '@/stores/aiChat'
import ChatMessageList from '@/components/ai/ChatMessageList.vue'
import ChatComposer from '@/components/ai/ChatComposer.vue'

const chat = useAiChatStore()

const statusText = computed(() => {
  switch (chat.runState) {
    case 'ACCEPTED':
      return '已接纳'
    case 'PREPARING':
      return '准备中'
    case 'RUNNING_MODEL':
      return '模型思考中'
    case 'RUNNING_TOOLS':
      return '工具调用中'
    case 'COMPLETED':
      return '已完成'
    case 'FAILED':
      return '运行失败'
    case 'CANCELLED':
      return '已取消'
    case 'INTERRUPTED':
      return '已中断'
    default:
      return '等待输入'
  }
})

const statusBadgeClass = computed(() => {
  if (chat.runState === 'COMPLETED') return 'ms-badge-success'
  if (chat.runState === 'FAILED' || chat.runState === 'INTERRUPTED') {
    return 'ms-badge-danger'
  }
  if (chat.streaming) return 'ms-badge-accent'
  return ''
})

const sessionLabel = computed(() =>
  chat.sessionId ? chat.sessionId.slice(0, 8) : '尚未创建',
)

const suggestions = [
  '请分步骤解释一元二次方程的求根公式。',
  '请调用工具回显“hello”，再总结工具结果。',
  '帮我设计一个适合初中生的分数运算练习。',
]

function sendSuggestion(content: string): void {
  void chat.sendMessage(content)
}
</script>

<template>
  <section class="ms-page ai-page">
    <header class="ai-header">
      <div>
        <h1 class="ms-page-title">AI 数学对话</h1>
        <p class="ai-subtitle">
          基于 Spring AI Session Memory 与 Responses API，支持多轮上下文和只读工具调用。
        </p>
      </div>
      <button class="ms-btn" type="button" @click="chat.resetConversation">
        新会话
      </button>
    </header>

    <div v-if="chat.error" class="ms-alert ai-alert" role="alert">
      <span>{{ chat.error }}</span>
      <button
        v-if="chat.hasPendingRetry"
        class="ms-btn ms-btn-sm"
        type="button"
        @click="chat.retryPendingTurn"
      >
        使用原幂等键重试
      </button>
    </div>

    <div class="ai-layout">
      <section class="ms-card chat-card">
        <div class="ms-card-head">
          <div class="chat-heading">
            <span class="ms-card-title">对话</span>
            <span class="ms-badge" :class="statusBadgeClass">{{ statusText }}</span>
          </div>
          <span class="chat-hint">窗口内事件可断线续放</span>
        </div>

        <ChatMessageList :messages="chat.messages">
          <template #empty>
            <div class="chat-empty">
              <div class="empty-mark">∑</div>
              <h2 class="ms-empty-title">从一个数学问题开始</h2>
              <p class="empty-copy">
                当前会话会保存用户消息、工具调用与模型回答；刷新页面不会自动补回未展示的历史消息。
              </p>
              <div class="suggestion-list">
                <button
                  v-for="suggestion in suggestions"
                  :key="suggestion"
                  class="suggestion"
                  type="button"
                  :disabled="chat.streaming"
                  @click="sendSuggestion(suggestion)"
                >
                  {{ suggestion }}
                </button>
              </div>
            </div>
          </template>
        </ChatMessageList>

        <ChatComposer
          :disabled="!chat.canSend"
          :streaming="chat.streaming"
          @submit="chat.sendMessage"
        />
      </section>

      <aside class="ms-card session-card">
        <div class="ms-card-head">
          <span class="ms-card-title">当前会话</span>
        </div>
        <div class="ms-card-body session-body">
          <dl class="session-meta">
            <div>
              <dt>会话</dt>
              <dd class="ms-mono">{{ sessionLabel }}</dd>
            </div>
            <div>
              <dt>运行</dt>
              <dd class="ms-mono">{{ chat.runId ? chat.runId.slice(0, 8) : '—' }}</dd>
            </div>
            <div>
              <dt>状态</dt>
              <dd>{{ statusText }}</dd>
            </div>
            <div>
              <dt>已接收序号</dt>
              <dd class="ms-mono">{{ chat.lastSeq }}</dd>
            </div>
          </dl>

          <div class="ms-divider" />

          <div class="capability">
            <h3>当前能力</h3>
            <ul>
              <li>单会话串行运行与幂等提交</li>
              <li>SSE 增量文本与事件回放</li>
              <li>默认 ToolCallingAdvisor 工具自循环</li>
              <li>Session Memory 持久化多轮上下文</li>
            </ul>
          </div>

          <div class="capability capability-muted">
            <h3>下一阶段</h3>
            <p>上下文压缩、审批暂停恢复、路由与多代理能力将在后续阶段接入。</p>
          </div>
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.ai-page {
  min-height: calc(100vh - 56px);
}

.ai-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--ms-gap);
}

.ai-subtitle {
  margin-top: 5px;
  color: var(--ms-text-secondary);
  font-size: 13px;
}

.ai-alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ms-gap-sm);
}

.ai-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: var(--ms-gap);
  min-height: 620px;
}

.chat-card {
  display: flex;
  flex-direction: column;
  min-height: 620px;
  max-height: calc(100vh - 190px);
  overflow: hidden;
}

.chat-heading {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chat-hint {
  color: var(--ms-text-muted);
  font-size: 12px;
}

.chat-empty {
  margin: auto;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
}

.empty-mark {
  width: 42px;
  height: 42px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: var(--ms-accent-soft);
  color: var(--ms-accent);
  font-size: 22px;
  font-weight: 600;
}

.empty-copy {
  color: var(--ms-text-muted);
  font-size: 13px;
}

.suggestion-list {
  width: 100%;
  display: grid;
  gap: 8px;
  margin-top: 8px;
}

.suggestion {
  padding: 9px 12px;
  border: 1px solid var(--ms-border);
  border-radius: var(--ms-radius-sm);
  background: var(--ms-surface);
  color: var(--ms-text-secondary);
  text-align: left;
  font-size: 13px;
  transition: border-color 0.15s, color 0.15s, background 0.15s;
}

.suggestion:hover:not(:disabled) {
  border-color: var(--ms-accent);
  background: var(--ms-accent-soft);
  color: var(--ms-accent);
}

.suggestion:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.session-card {
  align-self: start;
}

.session-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.session-meta {
  display: grid;
  gap: 10px;
  margin: 0;
}

.session-meta > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.session-meta dt {
  color: var(--ms-text-muted);
  font-size: 12px;
}

.session-meta dd {
  margin: 0;
  color: var(--ms-text-secondary);
  font-size: 13px;
}

.capability h3 {
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
}

.capability ul {
  margin: 0;
  padding-left: 18px;
  color: var(--ms-text-secondary);
  font-size: 13px;
  display: grid;
  gap: 5px;
}

.capability-muted {
  padding: 10px 12px;
  border-radius: var(--ms-radius-sm);
  background: var(--ms-surface-muted);
}

.capability-muted p {
  color: var(--ms-text-muted);
  font-size: 12px;
  line-height: 1.6;
}

@media (max-width: 1100px) {
  .ai-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .chat-card {
    max-height: none;
    min-height: 560px;
  }
}
</style>
