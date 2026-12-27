<template>
  <aside class="left-nav">
    <a :class="{ active: $route.name === 'Home' }" @click="navigateTo('Home')">
      <img :src="home" class="icon"  alt=""/>
      首页
    </a>
    <router-link to="/echo" active-class="active" style="text-decoration: none">
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4"/>
      </svg>
      Echo
    </router-link>
    <a :class="{ active: $route.name === 'Publish' }" @click="navigateTo('Publish')">
      <img :src="publish" class="icon"  alt=""/>
      发布
    </a>
    <a :class="{ active: $route.name === 'Inform' }" @click="navigateTo('Inform')">
      <img :src="inform" class="icon"  alt=""/>
      通知
    </a>
    <a :class="{ active: $route.name === 'Profile' }" @click="goProfile">
      个人中心
    </a>

    <div class="nav-bottom" v-if="isLogin" ref="bottomRef">
      <div class="more-menu" v-show="showMore">
        <div class="more-menu-item" @click="goLogout">退出登录</div>
      </div>
      <div class="more-btn" @click="showMore = !showMore">
        <span class="more-icon"><i></i><i></i><i></i></span>
        更多
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessage } from 'element-plus'
import axios from '@/service/api'
import home from '@/assets/icons/home.svg'
import inform from '@/assets/icons/inform.svg'
import publish from '@/assets/icons/publish.svg'

const router = useRouter()
const route = useRoute()
const store = useStore()

const showMore = ref(false)
const isLogin = computed(() => store.getters.isLogin)
const bottomRef = ref(null)

const handleClickOutside = (e) => {
  if (showMore.value && bottomRef.value && !bottomRef.value.contains(e.target)) {
    showMore.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

const navigateTo = (name) => {
  // 如果点击当前页，刷新页面
  if (route.name === name) {
    router.go(0)
  } else {
    router.push({ name })
  }
}

const goProfile = () => {
  const userID = store.getters.userID
  if (!userID) {
    router.push({ name: 'Login' })
    return
  }
  router.push({ name: 'Profile', params: { id: userID } })
}

const goLogout = async () => {
  try {
    // 通知后端撤销 Redis 中的登录令牌（尽力而为，失败也照常本地登出）
    await axios.post('/logout')
  } catch (e) {
    // 忽略
  }
  store.commit('logout')
  showMore.value = false
  ElMessage.info('退出登录。')
  router.push({ name: 'Login' })
}
</script>

<style scoped lang="less">
.left-nav {
  width: 200px;
  position: fixed;
  top: 48px;
  bottom: 0;
  background: #fff;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding-top: 16px;

  a {
    display: flex;
    align-items: flex-start;
    justify-content: flex-start;
    gap: 12px;
    margin: 10px 20px;
    border-radius: 20px;
    font-weight: bold;
    font-size: 16px;
    transition: all 0.2s ease;
    padding: 16px;
    width: calc(100% - 30px);
    text-align: center;
    cursor: pointer;
    color: #333333;

    &.active {
      background-color: #efefef;
    }

    &:hover {
      background-color: #efefef;
    }

    .icon {
      width: 22px;
      height: 22px;
    }
  }

  .nav-bottom {
    margin-top: auto;
    position: relative;
    width: 100%;
    padding: 0 20px 24px;
    box-sizing: border-box;

    .more-menu {
      position: absolute;
      bottom: 58px;
      left: 20px;
      right: 20px;
      background: #fff;
      border: 1px solid #edeff1;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
      overflow: hidden;

      .more-menu-item {
        padding: 12px 16px;
        font-size: 14px;
        color: #333;
        cursor: pointer;

        &:hover {
          background: #f6f7f8;
          color: #1e88e5;
        }
      }
    }

    .more-btn {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 20px;
      font-weight: bold;
      font-size: 16px;
      color: #333;
      cursor: pointer;
      transition: background-color 0.2s;

      &:hover {
        background-color: #efefef;
      }

      .more-icon {
        width: 22px;
        height: 22px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 4px;

        i {
          display: block;
          height: 2px;
          border-radius: 1px;
          background: #333;
        }
      }
    }
  }
}
</style>
