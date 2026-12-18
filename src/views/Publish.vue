<template>
  <div class="publish-page">
    <div class="publish-card">
      <div class="card-top">
        <h1 class="card-title">发布笔记</h1>

        <div class="type-switch">
          <button :class="{ active: postType === 'text' }" @click="postType = 'text'">纯文字</button>
          <button :class="{ active: postType === 'image' }" @click="postType = 'image'">图文</button>
          <button :class="{ active: postType === 'video' }" @click="postType = 'video'">
            <img :src="postType === 'video' ? videoIconActive : videoIcon" class="icon-video-img" alt="video" />视频
          </button>
        </div>
      </div>

      <div class="community-row">
        <div class="post-type" ref="typeRef" @click="showCommunity()">
          <input type="text" class="post-type-value" placeholder="选择一个话题" v-model="selectCommunity.name" />
          <ul class="post-type-options" v-show="showCommunityList">
            <li class="post-type-cell"
                v-for="(community, index) in communityList"
                :key="community.id"
                @click.stop="selected(index)"
            >
              {{ community.name }}
            </li>
          </ul>
          <i class="p-icon"></i>
        </div>
      </div>

      <textarea
          class="title-input"
          v-model="title"
          maxlength="30"
          placeholder="填写标题会有更多赞哦～"
      ></textarea>

      <div class="editor">
        <!-- 纯文字 -->
        <div class="post-text-con" v-if="postType === 'text'">
          <textarea
              class="post-content-t"
              v-model="content"
              maxlength="3000"
              placeholder="分享你的技术见解..."
          ></textarea>
        </div>

        <!-- 图文：只允许图片，最多6张 -->
        <div class="post-media-con" v-else-if="postType === 'image'">
          <div class="media-upload-area" @click="triggerImageUpload" @dragover.prevent @drop.prevent="handleImageDrop">
            <input type="file" ref="imageInput" accept="image/*" multiple @change="handleImageChange" style="display:none" />
            <div v-if="imageFiles.length === 0" class="upload-placeholder">
              <i class="iconfont icon-image" style="font-size:34px;color:#ccc"></i>
              <p>点击或拖拽上传图片</p>
              <span>支持 jpg、png、gif 等格式，最多 6 张</span>
            </div>
            <div v-else class="media-preview-list">
              <div v-for="(file, idx) in imageFiles" :key="idx" class="media-preview-item">
                <img :src="file.url" />
                <button class="remove-btn" @click.stop="removeImageFile(idx)">✕</button>
              </div>
              <div class="add-more" @click.stop="triggerImageUpload" v-if="imageFiles.length < 6">
                <span>+</span>
              </div>
            </div>
          </div>
          <textarea
              class="post-content-t media-caption"
              v-model="content"
              maxlength="1000"
              placeholder="写点正文..."
          ></textarea>
        </div>

        <!-- 视频：只允许一个视频，只配标题 -->
        <div class="post-video-con" v-else-if="postType === 'video'">
          <div class="video-upload-area" @click="triggerVideoUpload" @dragover.prevent @drop.prevent="handleVideoDrop">
            <input type="file" ref="videoInput" accept="video/*" @change="handleVideoChange" style="display:none" />
            <div v-if="!videoFile" class="upload-placeholder">
              <i class="iconfont icon-video" style="font-size:34px;color:#ccc"></i>
              <p>点击或拖拽上传视频</p>
              <span>支持 mp4 格式</span>
            </div>
            <div v-else class="video-preview">
              <video :src="videoFile.url" controls />
              <button class="remove-btn" @click.stop="removeVideo">✕</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card-footer">
        <span class="count">{{ title.length }}/30 · {{ content.length }}/{{ contentMax }}</span>
        <div class="btns">
          <button class="btn ghost" @click="cancel()">取消</button>
          <button class="btn primary" @click="submit()">发布</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import videoIcon from '@/assets/icons/video.svg';
import videoIconActive from '@/assets/icons/video-active.svg';

export default {
  name: "Publish",
  data() {
    return {
      title: "",
      content: "",
      postType: "text",
      imageFiles: [],
      videoFile: null,
      showCommunityList: false,
      selectCommunity: {},
      communityList: [],
      videoIcon,
      videoIconActive
    };
  },
  computed: {
    contentMax() {
      if (this.postType === "text") return 3000;
      if (this.postType === "image") return 1000;
      return 0;
    }
  },
  methods: {
    async submit() {
      try {
        // 先把图片/视频传到 OSS，拿到 URL
        const media = await this.uploadMedia();
        const res = await this.$axios({
          method: "post",
          url: "/post",
          data: JSON.stringify({
            title: this.title,
            content: this.content,
            community_id: this.selectCommunity.id,
            media: media.length ? JSON.stringify(media) : ""
          })
        });
        if (res.code == 1000) {
          this.$router.push("/");
        } else {
          console.log(res.msg);
        }
      } catch (error) {
        console.log(error);
      }
    },

    // 上传单个文件到后端 /upload，后端转存 OSS
    uploadFile(file) {
      const fd = new FormData();
      fd.append("file", file);
      return this.$axios({ method: "post", url: "/upload", data: fd });
    },

    // 按帖子类型上传媒体，返回 [{type,url,poster}]
    async uploadMedia() {
      const media = [];
      if (this.postType === "image") {
        for (const f of this.imageFiles) {
          const res = await this.uploadFile(f.file);
          if (res.code === 1000) media.push({ type: "image", url: res.data.url });
        }
      } else if (this.postType === "video" && this.videoFile) {
        // 视频先抓首帧当封面，视频和封面一起传
        const poster = await this.captureVideoPoster(this.videoFile.file);
        const [vRes, pRes] = await Promise.all([
          this.uploadFile(this.videoFile.file),
          this.uploadFile(poster)
        ]);
        if (vRes.code === 1000 && pRes.code === 1000) {
          media.push({ type: "video", url: vRes.data.url, poster: pRes.data.url });
        }
      }
      return media;
    },

    // 用 canvas 抓视频首帧，生成封面图文件
    captureVideoPoster(file) {
      return new Promise((resolve, reject) => {
        const video = document.createElement("video");
        video.muted = true;
        video.playsInline = true;
        video.preload = "auto";
        video.src = URL.createObjectURL(file);
        video.onloadeddata = () => {
          video.currentTime = Math.min(0.1, video.duration || 0.1);
        };
        video.onseeked = () => {
          try {
            const canvas = document.createElement("canvas");
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext("2d").drawImage(video, 0, 0);
            canvas.toBlob((blob) => {
              URL.revokeObjectURL(video.src);
              if (blob) resolve(new File([blob], "poster.jpg", { type: "image/jpeg" }));
              else reject(new Error("generate poster failed"));
            }, "image/jpeg", 0.8);
          } catch (e) {
            URL.revokeObjectURL(video.src);
            reject(e);
          }
        };
        video.onerror = () => {
          URL.revokeObjectURL(video.src);
          reject(new Error("video load failed"));
        };
      });
    },
    cancel() {
      this.$router.push("/");
    },
    getCommunityList() {
      this.$axios({
        method: "get",
        url: "/community"
      })
          .then(response => {
            if (response.code == 1000) {
              this.communityList = response.data;
            } else {
              console.log(response.msg);
            }
          })
          .catch(error => {
            console.log(error);
          });
    },
    showCommunity() {
      this.showCommunityList = !this.showCommunityList;
    },
    handleClickOutside(e) {
      if (this.showCommunityList && this.$refs.typeRef && !this.$refs.typeRef.contains(e.target)) {
        this.showCommunityList = false;
      }
    },
    selected(index) {
      this.selectCommunity = this.communityList[index];
      this.showCommunityList = false;
    },

    // ===== 图文 =====
    triggerImageUpload() {
      this.$refs.imageInput.click();
    },
    handleImageChange(e) {
      const files = Array.from(e.target.files);
      files.forEach(file => {
        if (this.imageFiles.length < 6) {
          this.imageFiles.push({ file, url: URL.createObjectURL(file) });
        }
      });
    },
    handleImageDrop(e) {
      const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
      files.forEach(file => {
        if (this.imageFiles.length < 6) {
          this.imageFiles.push({ file, url: URL.createObjectURL(file) });
        }
      });
    },
    removeImageFile(idx) {
      URL.revokeObjectURL(this.imageFiles[idx].url);
      this.imageFiles.splice(idx, 1);
    },

    // ===== 视频 =====
    triggerVideoUpload() {
      this.$refs.videoInput.click();
    },
    handleVideoChange(e) {
      const file = e.target.files[0];
      if (!file) return;
      if (this.videoFile) URL.revokeObjectURL(this.videoFile.url);
      this.videoFile = { file, url: URL.createObjectURL(file) };
    },
    handleVideoDrop(e) {
      const file = Array.from(e.dataTransfer.files).find(f => f.type.startsWith('video/'));
      if (!file) return;
      if (this.videoFile) URL.revokeObjectURL(this.videoFile.url);
      this.videoFile = { file, url: URL.createObjectURL(file) };
    },
    removeVideo() {
      URL.revokeObjectURL(this.videoFile.url);
      this.videoFile = null;
    }
  },
  mounted() {
    this.getCommunityList();
    document.addEventListener("click", this.handleClickOutside);
  },
  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside);
  }
};
</script>

<style lang="less" scoped>
.publish-page {
  max-width: 960px;
  margin: 66px auto 40px;
  padding: 20px 24px;
  box-sizing: border-box;

  .publish-card {
    background: #fff;
    border: 1px solid #edeff1;
    border-radius: 16px;
    padding: 0 40px 28px;
  }

  .card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 28px 0 20px;
    border-bottom: 1px solid #f0f0f0;

    .card-title {
      font-size: 22px;
      font-weight: 600;
      color: #1c1c1c;
    }

    .type-switch {
      display: flex;
      background: #f6f7f8;
      border-radius: 20px;
      padding: 4px;

      button {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 8px 18px;
        border: none;
        border-radius: 16px;
        background: none;
        font-size: 14px;
        font-weight: 600;
        color: #878a8c;
        cursor: pointer;
        transition: all 0.2s;

        &.active {
          background: #fff;
          color: #0079d3;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
        }

        .icon-video-img {
          width: 16px;
          height: 16px;
        }
      }
    }
  }

  .community-row {
    padding-top: 20px;

    .post-type {
      position: relative;
      display: inline-flex;
      align-items: center;
      width: 220px;
      height: 36px;
      padding: 0 32px 0 14px;
      box-sizing: border-box;
      border: 1px solid #edeff1;
      border-radius: 18px;
      background: #fff;
      cursor: pointer;

      .post-type-value {
        width: 100%;
        border: none;
        outline: none;
        background: transparent;
        font-size: 14px;
        color: #1c1c1c;
        cursor: pointer;
      }

      .post-type-options {
        position: absolute;
        left: 0;
        top: 42px;
        width: 100%;
        z-index: 10;
        background: #fff;
        border: 1px solid #edeff1;
        border-radius: 10px;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
        overflow: hidden;

        .post-type-cell {
          margin: 0;
          padding: 10px 14px;
          font-size: 14px;
          list-style: none;
          color: #1c1c1c;
          cursor: pointer;

          &:hover { background: #f6f7f8; }
        }
      }

      .p-icon {
        width: 0;
        height: 0;
        border-top: 5px solid #878a8c;
        border-right: 5px solid transparent;
        border-bottom: 5px solid transparent;
        border-left: 5px solid transparent;
        position: absolute;
        top: 50%;
        right: 13px;
        transform: translateY(-50%);
        pointer-events: none;
      }
    }
  }

  .title-input {
    display: block;
    width: 100%;
    box-sizing: border-box;
    height: 48px;
    margin-top: 22px;
    padding: 0;
    border: none;
    outline: none;
    resize: none;
    overflow: hidden;
    font-family: inherit;
    font-size: 22px;
    font-weight: 600;
    line-height: 48px;
    color: #1c1c1c;

    &::placeholder {
      color: #c7c7c7;
      font-weight: 500;
    }
  }

  .editor {
    margin-top: 8px;
    padding-top: 20px;
    border-top: 1px solid #f0f0f0;

    .post-content-t {
      display: block;
      width: 100%;
      box-sizing: border-box;
      min-height: 360px;
      padding: 0;
      border: none;
      outline: none;
      resize: none;
      font-family: inherit;
      font-size: 16px;
      line-height: 1.9;
      color: #333;

      &::placeholder { color: #c7c7c7; }
    }

    .media-caption {
      min-height: 160px;
      margin-top: 16px;
    }

    .media-upload-area,
    .video-upload-area {
      width: 100%;
      min-height: 280px;
      box-sizing: border-box;
      border: 2px dashed #e3e6e8;
      border-radius: 12px;
      background: #fafbfc;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: border-color 0.2s, background 0.2s;

      &:hover {
        border-color: #0079d3;
        background: #f7fbff;
      }

      .upload-placeholder {
        text-align: center;
        color: #aaa;

        p { margin: 12px 0 4px; font-size: 15px; }
        span { font-size: 12px; }
      }

      .media-preview-list {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
        padding: 12px;
        width: 100%;
        box-sizing: border-box;

        .media-preview-item {
          position: relative;
          aspect-ratio: 1;
          border-radius: 8px;
          overflow: hidden;

          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .remove-btn {
            position: absolute;
            top: 6px;
            right: 6px;
            width: 22px;
            height: 22px;
            border-radius: 50%;
            border: none;
            background: rgba(0, 0, 0, 0.5);
            color: #fff;
            font-size: 11px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
          }
        }

        .add-more {
          aspect-ratio: 1;
          border: 2px dashed #e3e6e8;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          color: #ccc;
          cursor: pointer;

          &:hover {
            border-color: #0079d3;
            color: #0079d3;
          }
        }
      }

      .video-preview {
        position: relative;
        width: 100%;
        padding: 12px;
        box-sizing: border-box;

        video {
          width: 100%;
          max-height: 400px;
          border-radius: 8px;
        }

        .remove-btn {
          position: absolute;
          top: 20px;
          right: 20px;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: none;
          background: rgba(0, 0, 0, 0.5);
          color: #fff;
          font-size: 13px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      }
    }
  }

  .card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 24px;
    padding-top: 18px;
    border-top: 1px solid #f0f0f0;

    .count {
      font-size: 13px;
      color: #b0b3b5;
    }

    .btns {
      display: flex;
      gap: 12px;

      .btn {
        padding: 10px 30px;
        border: none;
        border-radius: 22px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;

        &.ghost {
          background: #f6f7f8;
          color: #555;

          &:hover { background: #ececec; }
        }

        &.primary {
          background: #0079d3;
          color: #fff;

          &:hover { background: #005fa3; }
        }
      }
    }
  }
}
</style>
