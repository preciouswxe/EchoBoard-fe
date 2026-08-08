import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import axios from './service/api'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

const app = createApp(App)

// 全局挂载 axios
app.config.globalProperties.$axios = axios

// 路由守卫
router.beforeEach((to, from, next) => {
  const isLogin = localStorage.getItem("loginResult")

  // 已登录访问登录页 → 回首页
  if (to.path === '/login' && isLogin) {
    return next('/')
  }

  // 访问需要权限页面但未登录
  if (to.meta.requireAuth && !isLogin) {
    return next('/login')
  }

  // 其他情况正常放行
  next()
})

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(router)
app.use(store)
app.use(ElementPlus)
app.mount('#app')
