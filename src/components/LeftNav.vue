<template>
  <aside class="left-nav">
    <a :class="{ active: $route.name === 'Home' }" @click="navigateTo('Home')">
      <img :src="home" class="icon"  alt=""/>
      首页
    </a>
    <a :class="{ active: $route.name === 'Publish' }" @click="navigateTo('Publish')">
      <img :src="publish" class="icon"  alt=""/>
      发布
    </a>
    <a :class="{ active: $route.name === 'Inform' }" @click="navigateTo('Inform')">
      <img :src="inform" class="icon"  alt=""/>
      通知
    </a>
    <a :class="{ active: $route.name === 'Profile' }" @click="navigateTo('Profile')">
      个人中心
    </a>
  </aside>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'
import home from '@/assets/icons/home.svg'
import inform from '@/assets/icons/inform.svg'
import publish from '@/assets/icons/publish.svg'

const router = useRouter()
const route = useRoute()

const navigateTo = (name) => {
  // 如果点击当前页，刷新页面
  if (route.name === name) {
    router.go(0)
  } else {
    router.push({ name })
  }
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
}
</style>