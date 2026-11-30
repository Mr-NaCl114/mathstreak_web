<script setup lang="ts">
import type { QuestionView } from '@/types/game'
import {
  DIFFICULTY_LABEL,
  EDUCATION_STAGE_LABEL,
  QUESTION_TYPE_LABEL,
  labelOf,
} from '@/constants/dict'

defineProps<{
  question: QuestionView | null
  loading: boolean
}>()
</script>

<template>
  <section class="ms-card stage">
    <div class="ms-card-head">
      <div class="ms-row">
        <h2 class="ms-card-title">{{ question ? `第 ${question.code} 题` : '当前题目' }}</h2>
        <span v-if="question" class="ms-badge">
          {{ labelOf(QUESTION_TYPE_LABEL, question.type) }}
        </span>
      </div>
      <div v-if="question" class="ms-row">
        <span class="ms-badge">{{ labelOf(EDUCATION_STAGE_LABEL, question.educationStage) }}</span>
        <span class="ms-badge ms-badge-warning">
          {{ labelOf(DIFFICULTY_LABEL, question.difficulty) }}
        </span>
      </div>
    </div>

    <div class="ms-card-body">
      <div v-if="loading" class="ms-empty">
        <span class="ms-empty-title">加载中</span>
      </div>

      <div v-else-if="!question" class="ms-empty">
        <span class="ms-empty-title">暂无题目</span>
      </div>

      <template v-else>
        <p class="stem">{{ question.stem }}</p>

        <ul v-if="question.type === 'CHOICE'" class="options">
          <li v-for="option in question.options" :key="option.id" class="option">
            <span class="option-key">{{ option.optionKey }}</span>
            <span class="option-text">{{ option.content }}</span>
          </li>
        </ul>

        <input v-else class="ms-input answer-input" disabled placeholder="填写答案" />
      </template>
    </div>

    <footer v-if="question" class="stage-foot">
      <button class="ms-btn ms-btn-primary" disabled>提交</button>
    </footer>
  </section>
</template>

<style scoped>
.stage {
  min-height: 360px;
  display: flex;
  flex-direction: column;
}

.stage .ms-card-body {
  flex: 1;
}

.stem {
  font-size: 16px;
  line-height: 1.7;
  white-space: pre-wrap;
}

.options {
  list-style: none;
  margin: var(--ms-gap) 0 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.option {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--ms-border);
  border-radius: var(--ms-radius-sm);
  background: var(--ms-surface-muted);
}

.option-key {
  flex: none;
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--ms-surface);
  border: 1px solid var(--ms-border-strong);
  font-size: 12px;
  font-weight: 600;
}

.option-text {
  line-height: 1.6;
}

.answer-input {
  margin-top: var(--ms-gap);
  width: 100%;
}

.stage-foot {
  display: flex;
  justify-content: flex-end;
  padding: 12px 16px;
  border-top: 1px solid var(--ms-border);
}
</style>
