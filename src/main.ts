import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import './styles/tokens.css'
import './styles/base.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

// 等首个导航完成（含身份初始化）再挂载，避免页面先渲染空身份
void router.isReady().then(() => app.mount('#app'))
