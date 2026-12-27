<template>
  <main class="echo">
    <section ref="history" class="history" aria-label="问答记录">
      <div v-if="!turns.length" class="welcome">
        <img :src="avatar" alt="" width="78" height="78">
        <h1>你好，我是 Echo</h1>
        <p>想找什么帖子？我可以帮你搜社区、整理讨论要点。</p>
        <div class="choices">
          <button v-for="item in examples" :key="item" @click="send(item)">
            <el-icon><Search /></el-icon>{{ item }}
          </button>
        </div>
      </div>
      <article v-for="(turn, index) in turns" :key="index">
        <div class="question">{{ turn.message }}</div>
        <h2><img :src="avatar" alt="" width="28" height="28">Echo</h2>
        <div aria-live="polite" aria-atomic="true">
          <EchoMarkdown v-if="turn.answer" :text="turn.answer" />
          <div v-else-if="turn.error" class="notice">
            {{ turn.error }}
            <button :disabled="busy" @click="ask(turn, index)">重试</button>
          </div>
          <div v-else class="notice"><el-icon class="is-loading"><Loading /></el-icon>正在整理回答…</div>
        </div>
        <button v-if="turn.answer" class="copy" @click="copyAnswer(turn.answer)">
          <el-icon><CopyDocument /></el-icon>复制回答
        </button>
      </article>
    </section>
    <footer>
      <div v-if="turns.length" class="choices">
        <button class="clear" :disabled="busy" @click="turns = []">清空记录</button>
      </div>
      <form @submit.prevent="send(input)">
        <textarea v-model="input" ref="editor" rows="1" maxlength="3000" aria-label="向 Echo 提问"
          placeholder="问问 Echo，按 Shift + Enter 换行" @keydown.enter="onEnter" />
        <button v-if="busy" type="button" aria-label="停止等待" title="停止等待" @click="stop">
          <span class="stop"></span>
        </button>
        <button v-else type="submit" aria-label="发送" :disabled="!input.trim()"><el-icon><Top /></el-icon></button>
      </form>
      <small>每次只发送当前问题，离开页面后记录清空</small>
    </footer>
  </main>
</template>

<script setup>
import { ref, nextTick, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import avatar from '@/assets/images/EchoBoard_min_log.png'
import { askEcho } from '@/service/echo'
import EchoMarkdown from '@/components/EchoMarkdown.vue'

const examples = ['找几篇 Redis 相关的帖子', '总结社区里关于 Go 并发的讨论', '搜搜 Vue 入门经验']
const history = ref(null)
const editor = ref(null)
const turns = ref([])
const input = ref('')
const busy = ref(false)
let active

function stop() {
  active?.abort()
}
onBeforeUnmount(stop)

function onEnter(event) {
  if (event.isComposing || event.keyCode === 229 || event.shiftKey) return
  event.preventDefault()
  if (!event.repeat) send(input.value)
}

function send(text) {
  const message = text.trim()
  if (!message || busy.value) return
  if (input.value === text) input.value = ''
  const index = turns.value.push({ message, answer: '', error: '' }) - 1
  ask(turns.value[index], index)
}

async function ask(turn, index) {
  if (busy.value) return
  busy.value = true
  turn.error = ''
  active = new AbortController()
  const { signal } = active
  nextTick(() => {
    history.value?.querySelectorAll('article')[index]?.scrollIntoView({ block: 'start' })
    editor.value?.focus({ preventScroll: true })
  })
  try {
    const answer = await askEcho(turn.message, signal)
    if (signal.aborted) turn.error = '已停止等待。'
    else if (answer) turn.answer = answer
    else turn.error = 'Echo 没有返回文字，请重试。'
  } catch (error) {
    if (signal.aborted) turn.error = '已停止等待。'
    else if (error.code === 'ECONNABORTED') turn.error = '等待超时，请重试。'
    else turn.error = '暂时无法获取回答，请稍后重试。'
  } finally {
    active = null
    busy.value = false
  }
}

async function copyAnswer(answer) {
  try {
    await navigator.clipboard.writeText(answer)
    ElMessage.success('已复制回答')
  } catch {
    ElMessage.info('无法访问剪贴板，请选中文字手动复制')
  }
}
</script>
<style scoped>
.echo {
  height: 100dvh;
  padding: 68px 32px 20px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  color: #192d43;
  background: radial-gradient(ellipse at top, #eff8ff, transparent 65%);
  font: 15px/1.6 system-ui, sans-serif;
}
.history { flex: 1; overflow-y: auto; display: flex; flex-direction: column; }
article, footer, .welcome { width: min(100%, 740px); margin: 0 auto; flex: none; }
.welcome { text-align: center; margin: auto; padding: 32px 0; }

h1 { font-size: 32px; margin: 18px 0 4px; }
.welcome p { color: #65778b; font-size: 17px; }
.choices { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.welcome .choices { justify-content: center; margin-top: 32px; }
button {
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  background: white;
  color: #355572;
  border: 1px solid #dce6ee;
  border-radius: 24px;
  font: inherit;
  font-size: 14px;
}
button:hover, button:focus-visible { border-color: #0079d3; color: #0079d3; }
button:disabled { opacity: .5; cursor: default; }
.clear { margin-left: auto; }
article { padding: 28px 0; overflow-wrap: anywhere; }
.question { width: fit-content; max-width: 80%; margin: 0 0 20px auto; background: #e0f1ff; padding: 11px 18px; border-radius: 20px 20px 4px; }
h2 { font-size: 15px; color: #0079d3; margin-bottom: 6px; }
small { color: #687b8d; font-size: 12px; }
footer { padding-top: 12px; text-align: center; }
form { display: flex; align-items: flex-end; padding: 10px 12px 10px 22px; background: white; border: 1px solid #d6e2ef; border-radius: 24px; box-shadow: 0 6px 28px #12589212; margin-bottom: 8px; }
form:focus-within { border-color: #0079d3; }

form button, form button:hover { background: #0079d3; color: white; padding: 10px; font-size: 20px; }
h2, .notice { display: flex; align-items: center; gap: 8px; }
.notice { color: #526d85; }
.question { white-space: pre-wrap; }
.copy { border: 0; margin-top: 10px; padding: 4px 0; color: #62778d; font-size: 13px; }
textarea { flex: 1; min-width: 0; resize: none; outline: none; border: 0; padding: 8px 0; font: inherit; field-sizing: content; max-height: 144px; color: inherit; }
.stop { background: currentColor; width: 14px; height: 14px; border-radius: 3px; margin: 3px; }
form button:focus-visible { outline: 2px solid #04578d; outline-offset: 2px; }
</style>
