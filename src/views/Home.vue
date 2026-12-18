<template>
  <div class="content">
    <div class="left">
      <div class="c-l-header">
        <div class="user btn-iconfont active">
          <i class="iconfont icon-polygonred"></i>用户区
        </div>
      </div>

      <div class="c-l-list">
        <!-- 按索引轮询分到 4 列：前 4 篇排在第一行，符合阅读顺序，且图片加载不重排 -->
        <div v-for="(col, ci) in columns" :key="ci" class="c-l-col">
          <PostCard
              v-for="post in col"
              :key="post.id"
              :post="post"
              @detail="goDetail"
              @like="like"
              @collect="collect"
          />
        </div>
      </div>

      <div class="load-zone">
        <span v-if="loading" class="spinner"></span>
      </div>
      <div v-if="!hasMore && postList.length > 0" class="load-tip">没有更多了</div>
    </div>
  </div>

  <PostModal
      v-if="showModal"
      :post="currentPost"
      @close="closeModal"
  />

</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import PostCard from '@/components/PostCard.vue'
import PostModal from '@/components/PostModal.vue'
import axios from '@/service/api'
import { ElMessage } from 'element-plus'
import '@/assets/css/modal.css';
import '@/assets/css/postCard.less';

const router = useRouter()

const size = ref(20)
const cursor = ref('')
const postList = ref([])
const loading = ref(false)
const hasMore = ref(true)

// 4 列轮询分桶：postList[i] 进第 i%4 列，保证前 4 篇在第一行
const COL_COUNT = 4
const columns = computed(() => {
  const cols = Array.from({ length: COL_COUNT }, () => [])
  postList.value.forEach((post, i) => {
    cols[i % COL_COUNT].push(post)
  })
  return cols
})

const goDetail = async (id) => {
  await getPostDetail(id)
  showModal.value = true
  // 点击打开详情才算一次曝光（首页刷新的视口卡片不计）
  reportImpression(id)
}

const getPostList = async (loadMore = false) => {
  if (loading.value || !hasMore.value) return
  loading.value = true
  const startedAt = Date.now()
  try {
    // 用户区 = Wilson 置信区间排序的推荐流，cursor 游标翻页
    const res = await axios.get('/feed', {
      params: {
        cursor: loadMore ? cursor.value : '',
        size: size.value
      }
    })

    if (res.code === 1000) {
      const list = res.data?.list || []
      if (loadMore) {
        // 让加载态至少停留 450ms，形成缓冲感
        const wait = 450 - (Date.now() - startedAt)
        if (wait > 0) await new Promise((r) => setTimeout(r, wait))
        postList.value.push(...list)
      } else {
        postList.value = list
      }
      cursor.value = res.data?.next_cursor || ''
      hasMore.value = !!res.data?.has_more
    } else {
      console.log(res.message)
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const like = async (postId) => {
  const post = postList.value.find(p => p.id === postId)
  if (!post) return
  try {
    const method = post.is_liked ? 'delete' : 'post'
    const res = await axios[method](`/post/${postId}/like`)
    if (res.code === 1000) {
      post.is_liked = !post.is_liked
      post.like_num += post.is_liked ? 1 : -1
    }
  } catch (error) {
    console.log(error)
  }
}

const collect = async (postId) => {
  const post = postList.value.find(p => p.id === postId)
  if (!post) return
  try {
    const method = post.is_collected ? 'delete' : 'post'
    const res = await axios[method](`/post/${postId}/collect`)
    if (res.code === 1000) {
      post.is_collected = !post.is_collected
      post.collect_num += post.is_collected ? 1 : -1
    }
  } catch (error) {
    console.log(error)
  }
}

// ===== 曝光上报（尽力而为，view_num 是用户区 Wilson 排名的分母）=====
// 点击打开帖子详情才算一次曝光，每次点击都记，不去重
const pendingImpressions = []
const IMPRESSION_FLUSH_MS = 5000
const IMPRESSION_MAX_BATCH = 20
let impressionTimer = null

// 游客不上报：/feed/impressions 在 JWT 认证组，未登录会返回 1006 被拦截器当“登录失效”踢回登录页
const hasToken = () => {
  try {
    const loginResult = JSON.parse(localStorage.getItem('loginResult'))
    return !!(loginResult && (loginResult.access_token || loginResult.token))
  } catch {
    return false
  }
}

const reportImpression = (postId) => {
  if (!hasToken()) return
  pendingImpressions.push(postId)
  if (pendingImpressions.length >= IMPRESSION_MAX_BATCH) {
    flushImpressions()
  } else {
    clearTimeout(impressionTimer)
    impressionTimer = setTimeout(flushImpressions, IMPRESSION_FLUSH_MS)
  }
}

const flushImpressions = async () => {
  if (impressionTimer) {
    clearTimeout(impressionTimer)
    impressionTimer = null
  }
  if (pendingImpressions.length === 0) return
  const ids = pendingImpressions.splice(0, pendingImpressions.length)
  try {
    // silent：失败/过期不弹登录失效、不跳登录页，统计是后台行为
    await axios.post('/feed/impressions', { post_ids: ids }, { silent: true })
  } catch (e) {
    // 静默失败
  }
}

const handleVisibilityChange = () => {
  if (document.visibilityState === 'hidden') flushImpressions()
}

// ===== 滚动懒加载 =====
const handleScroll = () => {
  if (loading.value || !hasMore.value) return

  const scrollTop = window.scrollY || document.documentElement.scrollTop
  const clientHeight = window.innerHeight
  const scrollHeight = document.documentElement.scrollHeight

  // 贴近底部时才触发，滚动观感更像"滑出来"
  if (scrollTop + clientHeight >= scrollHeight - 120) {
    getPostList(true)
  }
}

onMounted(() => {
  getPostList()
  window.addEventListener('scroll', handleScroll)
  window.addEventListener('beforeunload', flushImpressions)
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('beforeunload', flushImpressions)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  flushImpressions()
})

// ===== 浮窗相关 =====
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

const closeModal = () => {
  showModal.value = false
  currentPost.value = {}
}
</script>


<style scoped lang="less">
@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes card-in {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.content {
  max-width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  margin: 48px 0 0 0;
  padding: 20px 24px 20px 10px;

  .left {
    width: 100%;
    padding-bottom: 10px;

    .c-l-title {
      font-size: 14px;
      font-weight: 500;
      line-height: 18px;
      color: #1a1a1b;
      text-transform: unset;
      padding-bottom: 10px;
    }

    .c-l-header {
      align-items: center;
      background-color: #ffffff;
      border: 1px solid #ccc;
      border-radius: 4px;
      box-sizing: border-box;
      display: flex;
      flex-flow: row nowrap;
      height: 56px;
      justify-content: flex-start;
      margin-bottom: 16px;
      padding: 0 12px;

      .iconfont {
        margin-right: 4px;
      }
      .btn-iconfont {
        display: flex;
      }
      .active {
        background: #f6f7f8;
        color: #0079d3;
        fill: #0079d3;
        border-radius: 20px;
        height: 32px;
        line-height: 32px;
        margin-right: 8px;
        padding: 0 10px;
      }
      .new {
        font-size: 14px;
        margin-right: 18px;
      }
      .top {
        font-size: 14px;
      }
      .btn-publish {
        width: 64px;
        height: 32px;
        line-height: 32px;
        background-color: #54b351;
        color: #ffffff;
        border: 1px solid transparent;
        border-radius: 4px;
        box-sizing: border-box;
        text-align: center;
        margin-left: auto;
        cursor: pointer;
      }
      .sort {
        margin-left: 300px;
        display: flex;
        color: #0079d3;
        align-items: center;
        .sort-triangle {
          width: 0;
          height: 0;
          border-top: 5px solid #0079d3;
          border-right: 5px solid transparent;
          border-bottom: 5px solid transparent;
          border-left: 5px solid transparent;
          margin-top: 5px;
          margin-left: 10px;
        }
      }
    }

    .c-l-list {
      display: flex;
      flex-direction: row;
      align-items: flex-start;
      gap: 20px;
    }

    .c-l-col {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .load-tip {
      text-align: center;
      color: #999;
      font-size: 13px;
      padding: 16px 0;
    }

    .load-zone {
      height: 72px;
      display: flex;
      align-items: center;
      justify-content: center;

      .spinner {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 3px solid #e3e6e8;
        border-top-color: #0079d3;
        animation: spin 0.8s linear infinite;
      }
    }

    .c-l-col :deep(.post-card) {
      animation: card-in 0.35s ease both;
    }
  }

  .right {
    width: 312px;
    margin-left: 24px;
    margin-top: 28px;

    .communities {
      background-color: #ffffff;
      color: #1a1a1b;
      border: 1px solid #ccc;
      border-radius: 4px;
      overflow: visible;
      word-wrap: break-word;
      margin-bottom: 20px;

      .r-c-title {
        background: linear-gradient(135deg, #74bffc, #1e88e5);
        height: 80px;
        width: 100%;
        color: #fff;
        font-size: 20px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 8px 8px 0 0;
        box-shadow: 0 2px 2px rgba(0,0,0,0.1);
        text-transform: uppercase;
        letter-spacing: 1px;
      }

      .r-c-content {
        .r-c-item {
          align-items: center;
          display: flex;
          height: 48px;
          padding: 0 12px;
          border-bottom: thin solid #edeff1;
          font-size: 14px;
          .index {
            width: 20px;
            color: #1c1c1c;
            font-size: 14px;
            font-weight: 500;
            line-height: 18px;
          }
          .icon {
            width: 32px;
            height: 32px;
            background-image: url("../assets/images/community.png");
            background-repeat: no-repeat;
            background-size: cover;
            margin-right: 20px;
          }
          &:last-child {
            border-bottom: none;
          }
        }
      }

      .view-all {
        display: inline-block;
        width: 280px;
        line-height: 28px;
        background: linear-gradient(90deg, #c1e6ee, #0399f6);
        color: #ffffff;
        font-weight: 600;
        font-size: 14px;
        text-align: center;
        text-transform: uppercase;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.2s ease-in-out;
        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        margin: 20px 0 20px 16px;
        letter-spacing: 0.5px;
        text-decoration: none;
      }

      .view-all:hover {
        background: linear-gradient(90deg, #d9f2f8, #3caff6);
        transform: translateY(-2px);
        box-shadow: 0 4px 6px rgba(0,0,0,0.15);
      }

      .view-all:active {
        transform: translateY(0);
        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      }
    }

    .r-trending {
      padding-top: 16px;
      width: 312px;
      background-color: #ffffff;
      color: #1a1a1b;
      fill: #1a1a1b;
      border: 1px solid #cccccc;
      border-radius: 4px;
      overflow: visible;
      word-wrap: break-word;

      .r-t-title {
        font-size: 14px;
        font-weight: 700;
        letter-spacing: 0.5px;
        line-height: 12px;
        text-transform: uppercase;
        background-color: #ffffff;
        border-radius: 3px 3px 0 0;
        color: #1a1a1b;
        display: flex;
        fill: #1a1a1b;
        padding: 0 12px 12px;
      }

      .rank {
        padding: 12px;
        .r-t-cell {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
          .r-t-cell-info {
            display: flex;
          }
          .avatar {
            width: 32px;
            height: 32px;
            background: url("../assets/images/community2.png") no-repeat;
            background-size: cover;
            margin-right: 10px;
          }
          .info {
            margin-right: 10px;
            .info-title {
              font-size: 12px;
              font-weight: 500;
              line-height: 16px;
              text-overflow: ellipsis;
              width: 144px;
            }
            .info-num {
              font-size: 12px;
              font-weight: 400;
              line-height: 16px;
              padding-bottom: 4px;
            }
          }
          .join-btn {
            width: 106px;
            height: 36px;
            line-height: 36px;
            background: linear-gradient(135deg, #42a5f5, #1e88e5);
            color: #fff;
            font-weight: 500;
            font-size: 14px;
            text-align: center;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            transition: all 0.2s ease-in-out;
            box-shadow: 0 2px 4px rgba(0,0,0,0.15);
          }

          .join-btn:hover {
            background: linear-gradient(135deg, #64b5f6, #1976d2);
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0,0,0,0.2);
          }

          .join-btn:active {
            transform: translateY(0);
            box-shadow: 0 2px 4px rgba(0,0,0,0.15);
          }
        }
      }
    }
  }
}
</style>