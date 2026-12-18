<template>
  <div class="profile-page">
    <div class="user-row">
      <img :src="profile.avatar || defaultAvatar" class="avatar" alt="avatar" />

      <div class="info">
        <div class="name-row">
          <h1 class="nickname">{{ profile.username || "加载中..." }}</h1>
          <button v-if="isSelf" class="edit-btn" @click="openEdit">编辑资料</button>
        </div>
        <p class="bio">{{ profile.bio || "这个人很懒，还没有写简介" }}</p>

        <div class="stats">
          <div class="stat"><b>0</b><span>关注</span></div>
          <div class="stat"><b>0</b><span>粉丝</span></div>
          <div class="stat"><b>0</b><span>获赞与收藏</span></div>
        </div>
      </div>
    </div>

    <div class="tabs">
      <button :class="{ active: tab === 'notes' }" @click="switchTab('notes')">笔记</button>
      <button v-if="isSelf" :class="{ active: tab === 'collected' }" @click="switchTab('collected')">收藏</button>
      <button v-if="isSelf" :class="{ active: tab === 'liked' }" @click="switchTab('liked')">赞过</button>
    </div>

    <div class="content">
      <div v-if="loading" class="empty">加载中...</div>

      <div v-else-if="posts.length" class="notes-grid">
        <PostCard
            v-for="post in posts"
            :key="post.id"
            :post="post"
            @detail="goDetail"
            @like="like"
            @collect="collect"
        />
      </div>

      <div v-else class="empty">
        <p>{{ emptyText }}</p>
        <button v-if="tab === 'notes' && isSelf" class="publish-btn" @click="goPublish">去发布</button>
      </div>
    </div>

    <el-dialog v-model="editVisible" title="编辑资料" width="420px">
      <div class="edit-avatar">
        <img :src="form.avatar || defaultAvatar" class="avatar" alt="avatar" />
        <input type="file" ref="avatarInput" accept="image/*" style="display:none" @change="handleAvatarChange" />
        <button class="upload-btn" :disabled="uploading" @click="$refs.avatarInput.click()">
          {{ uploading ? "上传中..." : "更换头像" }}
        </button>
      </div>

      <div class="form-item">
        <label>简介</label>
        <el-input v-model="form.bio" type="textarea" :rows="3" maxlength="255" show-word-limit placeholder="介绍一下自己" />
      </div>

      <template #footer>
        <button class="btn cancel" @click="editVisible = false">取消</button>
        <button class="btn save" :disabled="saving" @click="save">{{ saving ? "保存中..." : "保存" }}</button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ElMessage } from "element-plus";
import defaultAvatar from "@/assets/images/user.png";
import PostCard from "@/components/PostCard.vue";

export default {
  name: "Profile",
  components: { PostCard },
  data() {
    return {
      defaultAvatar,
      profile: {},
      posts: [],
      loading: false,
      tab: "notes",
      editVisible: false,
      uploading: false,
      saving: false,
      form: { bio: "", avatar: "" },
    };
  },
  computed: {
    userId() {
      return this.$route.params.id;
    },
    isSelf() {
      return String(this.userId) === String(this.$store.getters.userID);
    },
    emptyText() {
      return {
        notes: "还没有发布过笔记",
        collected: "还没有收藏任何笔记",
        liked: "还没有赞过任何笔记",
      }[this.tab];
    },
  },
  watch: {
    "$route.params.id": "refresh",
  },
  created() {
    this.refresh();
  },
  methods: {
    refresh() {
      this.tab = "notes";
      this.fetchProfile();
      this.fetchPosts();
    },
    async fetchProfile() {
      try {
        const res = await this.$axios.get(`/user/${this.userId}`);
        if (res.code === 1000) {
          this.profile = res.data || {};
        }
      } catch (e) {
        // 拦截器已提示
      }
    },
    async fetchPosts() {
      const path = { notes: "posts", collected: "collections", liked: "likes" }[this.tab];
      this.loading = true;
      try {
        const res = await this.$axios.get(`/user/${this.userId}/${path}`, { params: { page: 1, size: 30 } });
        if (res.code === 1000) {
          this.posts = res.data || [];
        }
      } catch (e) {
        this.posts = [];
      } finally {
        this.loading = false;
      }
    },
    switchTab(tab) {
      if (this.tab === tab) return;
      this.tab = tab;
      this.fetchPosts();
    },
    goDetail(postId) {
      this.$router.push({ name: "Content", params: { id: postId } });
    },
    goPublish() {
      this.$router.push({ name: "Publish" });
    },
    async like(postId) {
      const post = this.posts.find((p) => p.id === postId);
      if (!post) return;
      const method = post.is_liked ? "delete" : "post";
      const res = await this.$axios[method](`/post/${postId}/like`);
      if (res.code === 1000) {
        post.is_liked = !post.is_liked;
        post.like_num += post.is_liked ? 1 : -1;
      }
    },
    async collect(postId) {
      const post = this.posts.find((p) => p.id === postId);
      if (!post) return;
      const method = post.is_collected ? "delete" : "post";
      const res = await this.$axios[method](`/post/${postId}/collect`);
      if (res.code === 1000) {
        post.is_collected = !post.is_collected;
        post.collect_num += post.is_collected ? 1 : -1;
      }
    },
    openEdit() {
      this.form = {
        bio: this.profile.bio || "",
        avatar: this.profile.avatar || "",
      };
      this.editVisible = true;
    },
    async handleAvatarChange(e) {
      const file = e.target.files[0];
      e.target.value = "";
      if (!file) return;

      const fd = new FormData();
      fd.append("file", file);
      fd.append("type", "avatar");
      this.uploading = true;
      try {
        const res = await this.$axios({ method: "post", url: "/upload", data: fd });
        if (res.code === 1000) {
          this.form.avatar = res.data.url;
        }
      } finally {
        this.uploading = false;
      }
    },
    async save() {
      this.saving = true;
      try {
        const res = await this.$axios.put("/profile", {
          bio: this.form.bio,
          avatar: this.form.avatar,
        });
        if (res.code === 1000) {
          ElMessage.success("保存成功");
          this.editVisible = false;
          this.fetchProfile();
        }
      } finally {
        this.saving = false;
      }
    },
  },
};
</script>

<style scoped lang="less">
.profile-page {
  max-width: 1600px;
  margin: 66px auto 40px;
  padding: 20px 24px;
  box-sizing: border-box;

  .user-row {
    display: flex;
    align-items: flex-start;
    max-width: 1000px;
    margin: 0 auto;
    padding: 16px 32px 0;
    box-sizing: border-box;

    .avatar {
      width: 116px;
      height: 116px;
      border-radius: 50%;
      object-fit: cover;
      border: 4px solid #fff;
      background: #fff;
      flex-shrink: 0;
    }

    .info {
      flex: 1;
      min-width: 0;
      padding: 12px 0 0 24px;

      .name-row {
        display: flex;
        align-items: center;
        gap: 16px;

        .nickname {
          font-size: 28px;
          font-weight: 600;
          color: #1c1c1c;
        }

        .edit-btn {
          padding: 7px 18px;
          border: 1px solid #0079d3;
          border-radius: 18px;
          background: #fff;
          color: #0079d3;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;

          &:hover {
            background: #0079d3;
            color: #fff;
          }
        }
      }

      .bio {
        margin-top: 12px;
        font-size: 15px;
        color: #333;
        word-break: break-word;
      }

      .stats {
        display: flex;
        gap: 40px;
        margin-top: 20px;

        .stat {
          display: flex;
          align-items: baseline;
          gap: 5px;

          b {
            font-size: 18px;
            color: #1c1c1c;
          }

          span {
            font-size: 14px;
            color: #878a8c;
          }
        }
      }
    }
  }

  .tabs {
    display: flex;
    gap: 40px;
    max-width: 1000px;
    margin: 34px auto 0;
    padding: 0 32px;
    border-bottom: 1px solid #edeff1;

    button {
      padding: 14px 4px;
      background: none;
      border: none;
      border-bottom: 2px solid transparent;
      color: #878a8c;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;

      &.active {
        color: #1c1c1c;
        border-bottom-color: #1c1c1c;
      }
    }
  }

  .content {
    padding: 24px 32px;

    .notes-grid {
      column-count: 4;
      column-gap: 20px;

      @media (max-width: 1300px) {
        column-count: 3;
      }

      @media (max-width: 1000px) {
        column-count: 2;
      }

      @media (max-width: 640px) {
        column-count: 1;
      }

      :deep(.post-card) {
        break-inside: avoid;
        margin-bottom: 20px;
      }
    }

    .empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 60px 0;
      color: #878a8c;
      font-size: 14px;

      .publish-btn {
        padding: 9px 24px;
        border: none;
        border-radius: 18px;
        background: #0079d3;
        color: #fff;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;

        &:hover {
          background: #005fa3;
        }
      }
    }
  }
}

.edit-avatar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;

  .avatar {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    object-fit: cover;
    border: 1px solid #edeff1;
  }

  .upload-btn {
    padding: 6px 14px;
    border: 1px solid #0079d3;
    border-radius: 16px;
    background: #fff;
    color: #0079d3;
    cursor: pointer;

    &:hover {
      background: #f0f8ff;
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
}

.form-item {
  margin-bottom: 16px;

  label {
    display: block;
    margin-bottom: 6px;
    font-size: 14px;
    color: #555;
  }
}

.btn {
  padding: 8px 20px;
  border-radius: 18px;
  border: none;
  cursor: pointer;
  font-weight: 600;

  &.cancel {
    background: #f6f7f8;
    color: #333;
    margin-right: 8px;
  }

  &.save {
    background: #0079d3;
    color: #fff;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
}
</style>
