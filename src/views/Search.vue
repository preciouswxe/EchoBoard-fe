<template>
  <div class="content">
    <div class="left">
      <div class="search-header">
        <span class="result-hint">「{{ keyword }}」的搜索结果，共 {{ searchTotal }} 条</span>
      </div>

      <div v-if="postList.length === 0 && !loading" class="empty">
        没有找到相关内容
      </div>

      <div class="grid" v-if="postList.length > 0">
        <PostCard
            v-for="post in postList"
            :key="post.id"
            :post="post"
            @detail="goDetail"
        />
      </div>

      <!-- 推荐区域 -->
      <div v-if="recommendList.length > 0" class="recommend-section">
        <div class="divider">
          <span class="divider-text">相关推荐</span>
        </div>

        <div class="grid">
          <PostCard
              v-for="post in recommendList"
              :key="post.id"
              :post="post"
              @detail="goDetail"
          />
        </div>
      </div>
    </div>
  </div>

  <PostModal v-if="showModal" :post="currentPost" @close="closeModal" />
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import PostCard from '@/components/PostCard.vue'
import PostModal from '@/components/PostModal.vue'
import axios from '@/service/api'
import '@/assets/css/modal.css';
import '@/assets/css/postCard.less'

const route = useRoute()

const keyword = ref('')
const postList = ref([])
const recommendList = ref([])
const searchTotal = ref(0)
const loading = ref(false)

const search = async () => {
  keyword.value = route.query.key_word || ''
  if (!keyword.value) return

  loading.value = true
  try {
    const res = await axios.get('/posts/search', {
      params: { key_word: keyword.value }
    })

    console.log('搜索返回数据:', res.data) // 调试用

    if (res.code === 1000) {
      postList.value = res.data.search?.list || []
      searchTotal.value = res.data.search?.total || 0
      recommendList.value = res.data.recommend?.list || []

      console.log('搜索结果数量:', postList.value.length) // 调试用
      console.log('推荐结果数量:', recommendList.value.length) // 调试用
    }
  } catch (err) {
    console.log(err)
  } finally {
    loading.value = false
  }
}

const showModal = ref(false)
const currentPost = ref({})

const getPostDetail = async (id) => {
  try {
    const res = await axios.get('/post/' + id)
    if (res.code === 1000) {
      currentPost.value = res.data
    }
  } catch (err) {
    console.log(err)
  }
}

const goDetail = async (id) => {
  await getPostDetail(id)
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  currentPost.value = {}
}

onMounted(() => search())
watch(() => route.query.key_word, () => search())

</script>

<style lang="less" scoped>
.content {
  max-width: 100%;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  margin: 0 auto;
  padding: 20px 24px;
  margin-top: 48px;

  .left {
    flex-grow: 1;
    max-width: 1200px;
    margin: 32px;

    .search-header {
      margin-bottom: 16px;
      .result-hint {
        font-size: 14px;
        color: #7c7c7c;
      }
    }

    .empty {
      text-align: center;
      color: #7c7c7c;
      font-size: 14px;
      margin-top: 60px;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }

    // 推荐区域样式
    .recommend-section {
      margin-top: 60px;

      .divider {
        display: flex;
        align-items: center;
        margin: 40px 0 24px 0;

        &::before,
        &::after {
          content: '';
          flex: 1;
          height: 1px;
          background: linear-gradient(to right, transparent, #e0e0e0, transparent);
        }

        .divider-text {
          padding: 0 20px;
          font-size: 14px;
          color: #999;
          font-weight: 500;
          white-space: nowrap;
        }
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 20px;
      }
    }
  }
}
</style>