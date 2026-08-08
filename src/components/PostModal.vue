<template>
  <div class="modal-mask" @click="$emit('close')">
    <div class="modal-box" @click.stop style="position:relative">

      <button class="modal-close" @click="$emit('close')">✕</button>

      <!-- 左边：内容 -->
      <div class="modal-left">
        <div class="modal-body">
          <h3 class="modal-title">{{ post.title }}</h3>
          <div class="modal-content">{{ post.content }}</div>
        </div>
      </div>

      <!-- 右边：互动区 -->
      <div class="modal-right">
        <div class="modal-comments" :class="{ expanded: inputFocused }">
          <p class="comments-title">共 {{ post.comment_num ?? 0 }} 条评论</p>
          <div v-if="comments.length === 0" style="color:#bbb; font-size:13px; text-align:center; margin-top:40px">
            暂无评论，快来抢沙发~
          </div>
          <div v-for="comment in comments" :key="comment.comment_id" class="comment-item">
            <div class="comment-avatar">{{ comment.username?.slice(0, 1) }}</div>
            <div class="comment-body">
              <span class="comment-username">{{ comment.username }}</span>
              <p class="comment-content">{{ comment.content }}</p>
              <span class="comment-time">{{ formatTime(comment.create_time) }}</span>
            </div>
          </div>
        </div>

        <div class="comment-input-area">
          <div class="comment-top-row">
            <div class="modal-actions">
              <button class="action-btn" :class="{ liked: post.is_liked }" @click="handleLike">
                <img :src="post.is_liked ? heartFilled : heartEmpty" style="width:16px;height:16px"  alt=""/>
                {{ post.like_num ?? 0 }}
              </button>
              <button class="action-btn" :class="{ collected: post.is_collected }" @click="handleCollect">
                <img :src="post.is_collected ? collectFilled : collectEmpty" style="width:16px;height:16px" alt="" />
                {{ post.collect_num ?? 0 }}
              </button>
            </div>
            <template v-if="inputFocused">
              <button class="comment-cancel" @click="cancelComment">取消</button>
              <button class="comment-submit" @click="submitComment">发送</button>
            </template>
          </div>
          <textarea
              class="comment-input"
              placeholder="说点什么..."
              v-model="commentText"
              @focus="inputFocused = true"
              @blur="handleBlur"
              @keydown.enter.prevent="submitComment"
              maxlength="100"
              rows="1"
          />
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import heartEmpty from '@/assets/icons/heart.svg'
import heartFilled from '@/assets/icons/heart-red.svg'
import collectFilled from "@/assets/icons/collectFilled.svg"
import collectEmpty from "@/assets/icons/collect.svg"
import { ref, onMounted } from 'vue'
import axios from '@/service/api'
import { ElMessage } from 'element-plus'

const props = defineProps({
  post: {
    type: Object,
    required: true
  }
})

defineEmits(['close'])

// ===== 评论 =====
const comments = ref([])
const commentText = ref('')
const inputFocused = ref(false)

const getComments = async () => {
  try {
    const res = await axios.get(`/post/${props.post.id}/comment`)
    if (res.code === 1000) {
      comments.value = res.data || []
    }
  } catch (err) {
    console.log(err)
  }
}

const cancelComment = () => {
  inputFocused.value = false
  commentText.value = ''
}

const handleBlur = () => {
  if (!commentText.value) inputFocused.value = false
}

const submitComment = async () => {
  if (!commentText.value.trim()) return
  try {
    const res = await axios.post(`/post/${props.post.id}/comment`, {
      content: commentText.value,
      post_id: String(props.post.id)
    })
    if (res.code === 1000) {
      props.post.comment_num++
      ElMessage.success('评论成功')
      cancelComment()
      getComments()
    }
  } catch (err) {
    console.log(err)
  }
}

// ===== 点赞 =====
const handleLike = async () => {
  try {
    const method = props.post.is_liked ? 'delete' : 'post'
    const res = await axios[method](`/post/${props.post.id}/like`)
    if (res.code === 1000) {
      props.post.is_liked = !props.post.is_liked
      props.post.like_num += props.post.is_liked ? 1 : -1
    }
  } catch (err) {
    console.log(err)
  }
}

// ===== 收藏 =====
const handleCollect = async () => {
  try {
    const method = props.post.is_collected ? 'delete' : 'post'
    const res = await axios[method](`/post/${props.post.id}/collect`)
    if (res.code === 1000) {
      props.post.is_collected = !props.post.is_collected
      props.post.collect_num += props.post.is_collected ? 1 : -1
    }
  } catch (err) {
    console.log(err)
  }
}

// ===== 格式化时间 =====
const formatTime = (dateStr) => {
  if (!dateStr) return ''
  return dateStr.replace('T', ' ').slice(0, 19)
}

onMounted(() => {
  getComments()
})
</script>

<style scoped lang="less">
.comment-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }

  .comment-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: linear-gradient(135deg, #74bffc, #1e88e5);
    color: #fff;
    font-size: 14px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    text-transform: uppercase;
  }

  .comment-body {
    flex: 1;

    .comment-username {
      font-size: 13px;
      font-weight: 600;
      color: #333;
    }

    .comment-content {
      font-size: 14px;
      color: #222;
      margin: 4px 0;
      line-height: 1.5;
    }

    .comment-time {
      font-size: 11px;
      color: #bbb;
    }
  }
}
</style>