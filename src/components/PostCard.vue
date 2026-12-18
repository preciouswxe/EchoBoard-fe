<template>
  <div class="post-card">

    <!-- 投票区已暂时停用
    <div class="vote-panel">
      <span
        class="iconfont icon-up"
        @click.stop="handleVote('1')"
      ></span>

      <span class="vote-num">
        {{ post.vote_num ?? 0 }}
      </span>

      <span
        class="iconfont icon-down"
        @click.stop="handleVote('-1')"
      ></span>
    </div>
    -->

    <!-- 内容区 -->
    <div class="content" @click="handleDetail">
      <div class="title-row">
        <h4 class="title">{{ post.title }}</h4>
        <div class="topic-tag" v-if="post.community?.name">
          话题：{{ post.community.name }}
        </div>
      </div>

      <!-- 列表只显示首图 / 视频封面，视频点进详情才播放 -->
      <div class="media" v-if="mediaList.length">
        <img v-if="mediaList[0].type === 'video' && mediaList[0].poster" :src="mediaList[0].poster" class="media-img" alt="视频封面" />
        <div v-else-if="mediaList[0].type === 'video'" class="media-img media-video-placeholder">
          <i class="iconfont icon-video"></i>
        </div>
        <img v-else :src="mediaList[0].url" class="media-img" alt="" />
      </div>

      <div class="memo">
        {{ post.content }}
      </div>

      <div class="action-bar">
        <span class="author">
          <img class="author-avatar" :src="post.author_avatar || defaultAvatar" alt="" @click.stop="goAuthor" />
          <span class="author-name" @click.stop="goAuthor">{{ post.author_name }}</span>
          <span class="author-date">{{ formatDate(post.create_time) }}</span>
        </span>
        <div class="action-right">
          <span class="action-item" @click.stop="handleLike">
            <img :src="post.is_liked ? heartFilled : heartEmpty" class="icon" alt="" />
            <span>{{ post.like_num ?? 0 }}</span>
          </span>
          <span class="action-item" @click.stop="handleCollect">
            <img :src="post.is_collected ? collectFilled : collectEmpty" class="icon" alt="" />
            <span>{{ post.collect_num ?? 0 }}</span>
          </span>
          <span class="action-item">
            <el-icon><ChatDotRound /></el-icon>
            <span>{{ post.comment_num ?? 0 }}</span>
          </span>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ChatDotRound, Star } from '@element-plus/icons-vue'
import defaultAvatar from '@/assets/images/user.png'
import heartEmpty from '@/assets/icons/heart.svg'
import heartFilled from '@/assets/icons/heart-red.svg'
import collectEmpty from '@/assets/icons/collect.svg'
import collectFilled from '@/assets/icons/collectFilled.svg'
import { parseMedia } from '@/utils/media'

const props = defineProps({
  post: {
    type: Object,
    required: true
  }
})

const mediaList = computed(() => parseMedia(props.post.media))

const router = useRouter()
const goAuthor = () => {
  if (!props.post.author_id) return
  router.push({ name: 'Profile', params: { id: props.post.author_id } })
}

/*
  vote 逻辑已停用
const emit = defineEmits(['vote', 'detail'])

const handleVote = (direction) => {
  emit('vote', {
    id: props.post.id,
    direction
  })
}
*/

const emit = defineEmits(['detail', 'like', 'collect'])

const handleDetail = () => {
  emit('detail', props.post.id)
}
const handleLike = () => {
  emit('like', props.post.id)
}

const handleCollect = () => {
  emit('collect', props.post.id)
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return dateStr.slice(0, 10)  // 直接截取 2025-08-11
}

</script>

<style scoped lang="less">
.post-card {
  display: block;
  width: 100%;
  box-sizing: border-box;
  border: 1px solid #ccc;
  border-radius: 6px;
  margin-bottom: 12px;
  background: #fff;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    box-shadow: 0 4px 10px rgba(0,0,0,0.08);
  }

  .content {
    padding: 16px;

    .title-row {
      display: flex;
      align-items: flex-start;  // 顶部对齐
      justify-content: space-between;  // 标题左，话题右
      gap: 8px;
      margin-bottom: 15px;
    }

    .title {
      font-size: 18px;
      font-weight: 500;
      margin-bottom: 0;
      flex: 1;  // 标题占剩余空间
      word-break: break-word;  // 长标题自动换行
    }

    .topic-tag {
      display: inline-block;
      padding: 2px 10px;
      border: 1px solid #0079d3;
      border-radius: 20px;
      color: #0079d3;
      font-size: 12px;
      background: #f0f7ff;
      white-space: nowrap;  // 话题名不换行
      flex-shrink: 0;       // 话题不被压缩
      margin-bottom: 0;     // 去掉之前的 margin-bottom
    }
    .media-img {
      width: 100%;
      border-radius: 6px;
      margin-bottom: 12px;
      aspect-ratio: 4/3;
      object-fit: cover;
    }

    .media-video-placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      background: #1a1a1b;
      color: #fff;
      font-size: 34px;
    }

    .memo {
      font-size: 14px;
      color: #555;
      margin-bottom: 20px;
      line-height: 1.6;

      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .action-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;  // 左右分开
      font-size: 13px;
      color: #888;

      .author {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: #aaa;

        .author-avatar {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          object-fit: cover;
          background: #f6f7f8;
          cursor: pointer;
        }

        .author-name {
          font-size: 14px;
          color: #555;
          cursor: pointer;
          transition: color 0.2s;

          &:hover {
            color: #0079d3;
          }
        }
      }

      .action-right {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .action-item {
        display: flex;
        align-items: center;
        gap: 4px;

        .icon {
          width: 16px;
          height: 16px;
        }
      }
    }
  }
}
</style>
