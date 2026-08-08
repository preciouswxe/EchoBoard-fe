<template>
  <div class="content">
    <div class="left">
      <div class="post-type">
        <input type="text" class="post-type-value" placeholder="选择一个话题" v-model="selectCommunity.name" @click="showCommunity()"/>
        <ul class="post-type-options" v-show="showCommunityList">
          <li class="post-type-cell"
              v-for="(community, index) in communityList"
              :key="community.id"
              @click="selected(index)"
          >
            {{community.name}}
          </li>
        </ul>
        <i class="p-icon"></i>
      </div>
      <div class="post-content">
        <ul class="cat">
          <li class="cat-item" :class="{ active: postType === 'text' }" @click="postType = 'text'">
            <i class="iconfont icon-edit"></i>纯文字
          </li>
          <li class="cat-item" :class="{ active: postType === 'image' }" @click="postType = 'image'">
            <i class="iconfont icon-image"></i>图文
          </li>
          <li class="cat-item" :class="{ active: postType === 'video' }" @click="postType = 'video'">
            <img :src="postType === 'video' ? videoIconActive : videoIcon" class="icon-video-img" alt="video"/>视频
          </li>
        </ul>
        <div class="post-sub-container">
          <div class="post-sub-header">
            <textarea
                class="post-title"
                v-model="title"
                maxlength="30"
                placeholder="输入标题"
            ></textarea>
            <span class="textarea-num">{{ title.length }}/30</span>
          </div>

          <!-- 纯文字 -->
          <div class="post-text-con" v-if="postType === 'text'">
            <textarea
                class="post-content-t"
                v-model="content"
                maxlength="3000"
                placeholder="在此输入内容..."
            ></textarea>
            <div class="content-count">{{ content.length }}/3000</div>
          </div>

          <!-- 图文：只允许图片，最多6张 -->
          <div class="post-media-con" v-else-if="postType === 'image'">
            <div class="media-upload-area" @click="triggerImageUpload" @dragover.prevent @drop.prevent="handleImageDrop">
              <input type="file" ref="imageInput" accept="image/*" multiple @change="handleImageChange" style="display:none" />
              <div v-if="imageFiles.length === 0" class="upload-placeholder">
                <i class="iconfont icon-image" style="font-size:32px;color:#ccc"></i>
                <p>点击或拖拽上传图片</p>
                <span>支持 jpg、png、gif 等格式，最多6张</span>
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
                placeholder="在此输入内容..."
            ></textarea>
            <div class="content-count">{{ content.length }}/1000</div>
          </div>

          <!-- 视频：只允许一个视频，只配标题 -->
          <div class="post-video-con" v-else-if="postType === 'video'">
            <div class="video-upload-area" @click="triggerVideoUpload" @dragover.prevent @drop.prevent="handleVideoDrop">
              <input type="file" ref="videoInput" accept="video/*" @change="handleVideoChange" style="display:none" />
              <div v-if="!videoFile" class="upload-placeholder">
                <i class="iconfont icon-video" style="font-size:32px;color:#ccc"></i>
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
        <div class="post-footer">
          <div class="btns">
            <button class="btn cancel-btn" @click="cancel()">取消</button>
            <button class="btn" @click="submit()">发表</button>
          </div>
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
  }
};
</script>

<style lang="less" scoped>
.content {
  max-width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  justify-content: center;
  margin: 0 auto;
  padding: 20px 24px;
  margin-top: 48px;

  .left {
    flex-grow: 1;
    max-width: 900px;
    word-break: break-word;
    flex: 1;
    margin: 32px;
    padding-bottom: 30px;
    position: relative;

    .post-type {
      position: relative;
      box-sizing: border-box;
      width: 300px;
      height: 40px;
      border-radius: 4px;
      transition: box-shadow 0.2s ease;
      border: 1px solid #edeff1;
      background-color: #ffffff;
      padding-left: 10px;

      .post-type-value {
        font-size: 14px;
        font-weight: 500;
        line-height: 40px;
        width: 100%;
        vertical-align: middle;
        color: #1c1c1c;
        background-color: transparent;
        cursor: pointer;
        border: none;
        outline: none;
      }

      .post-type-options {
        position: absolute;
        width: 100%;
        background-color: white;
        left: 0;
        top: 42px;
        z-index: 10;
        border-radius: 4px;
        border: 1px solid #edeff1;
        box-shadow: 0 4px 12px rgba(0,0,0,0.08);

        .post-type-cell {
          margin: 0;
          padding: 10px 12px;
          font-size: 14px;
          list-style: none;
          border-bottom: 1px solid #edeff1;
          color: #1c1c1c;
          cursor: pointer;

          &:last-child { border-bottom: none; }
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
        right: 10px;
        transform: translateY(-50%);
        cursor: pointer;
      }
    }

    .post-content {
      background-color: #ffffff;
      margin: 10px 0;
      padding-bottom: 15px;
      border-radius: 5px;

      .cat {
        display: flex;
        width: 100%;
        height: 53px;

        .cat-item {
          flex: 1;
          height: 40px;
          line-height: 40px;
          text-align: center;
          list-style: none;
          border-bottom: 1px solid #edeff1;
          border-right: 1px solid #edeff1;
          color: #878a8c;
          cursor: pointer;
          transition: color 0.2s;

          &:last-child {
            border-right: none;
          }
          .iconfont {
            margin-right: 4px;
          }
          .icon-video-img {
            width: 1.25em;
            height: 1.25em;
            vertical-align: -0.15em;
            margin-right: 4px;
          }
        }

        .active {
          color: #0079d3;
          font-weight: bolder;
        }
      }

      .post-sub-container {
        padding: 16px;

        .post-sub-header {
          position: relative;

          .post-title {
            resize: none;
            box-sizing: border-box;
            overflow: hidden;
            display: block;
            width: 100%;
            height: 40px;
            padding: 0 0 0 10px;
            outline: none;
            border: 1px solid #edeff1;
            border-radius: 4px;
            color: #1c1c1c;
            font-size: 14px;
            font-weight: 400;
            line-height: 40px;
            transition: border-color 0.2s;

            &:focus { border-color: #0079d3; }
          }

          .textarea-num {
            font-size: 10px;
            font-weight: 700;
            color: #878a8c;
            pointer-events: none;
            position: absolute;
            bottom: 12px;
            right: 12px;
          }
        }

        // 纯文字
        .post-text-con {
          width: 100%;
          margin-top: 20px;

          .post-content-t {
            box-sizing: border-box;
            display: block;
            width: 100%;
            min-height: 500px;
            padding: 16px;
            outline: none;
            border: 1px solid #edeff1;
            border-radius: 4px;
            color: #1c1c1c;
            font-size: 15px;
            font-weight: 400;
            line-height: 1.8;
            resize: none;
            white-space: pre-wrap;
            word-break: break-word;
            transition: border-color 0.2s;

            &:focus { border-color: #0079d3; }
          }

          .content-count {
            text-align: right;
            font-size: 12px;
            color: #878a8c;
            margin-top: 6px;
          }
        }

        // 图文
        .post-media-con {
          width: 100%;
          margin-top: 20px;

          .media-upload-area {
            width: 100%;
            min-height: 300px;
            border: 2px dashed #edeff1;
            border-radius: 8px;
            cursor: pointer;
            transition: border-color 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;

            &:hover { border-color: #0079d3; }

            .upload-placeholder {
              text-align: center;
              color: #aaa;
              p { margin: 12px 0 4px; font-size: 15px; }
              span { font-size: 12px; }
            }

            .media-preview-list {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 8px;
              padding: 12px;
              width: 100%;

              .media-preview-item {
                position: relative;
                aspect-ratio: 1;
                border-radius: 6px;
                overflow: hidden;

                img {
                  width: 100%;
                  height: 100%;
                  object-fit: cover;
                }

                .remove-btn {
                  position: absolute;
                  top: 4px;
                  right: 4px;
                  width: 20px;
                  height: 20px;
                  border-radius: 50%;
                  background: rgba(0,0,0,0.5);
                  color: #fff;
                  border: none;
                  cursor: pointer;
                  font-size: 11px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                }
              }

              .add-more {
                aspect-ratio: 1;
                border: 2px dashed #edeff1;
                border-radius: 6px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 28px;
                color: #ccc;
                cursor: pointer;

                &:hover { border-color: #0079d3; color: #0079d3; }
              }
            }
          }

          .media-caption {
            margin-top: 12px;
            box-sizing: border-box;
            display: block;
            width: 100%;
            min-height: 240px;
            padding: 12px;
            border: 1px solid #edeff1;
            border-radius: 4px;
            outline: none;
            font-size: 14px;
            resize: none;
            transition: border-color 0.2s;

            &:focus { border-color: #0079d3; }
          }

          .content-count {
            text-align: right;
            font-size: 12px;
            color: #878a8c;
            margin-top: 6px;
          }
        }

        // 视频
        .post-video-con {
          width: 100%;
          margin-top: 20px;

          .video-upload-area {
            width: 100%;
            min-height: 300px;
            border: 2px dashed #edeff1;
            border-radius: 8px;
            cursor: pointer;
            transition: border-color 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;

            &:hover { border-color: #0079d3; }

            .upload-placeholder {
              text-align: center;
              color: #aaa;
              p { margin: 12px 0 4px; font-size: 15px; }
              span { font-size: 12px; }
            }

            .video-preview {
              position: relative;
              width: 100%;
              padding: 12px;

              video {
                width: 100%;
                border-radius: 6px;
                max-height: 400px;
              }

              .remove-btn {
                position: absolute;
                top: 16px;
                right: 16px;
                width: 28px;
                height: 28px;
                border-radius: 50%;
                background: rgba(0,0,0,0.5);
                color: #fff;
                border: none;
                cursor: pointer;
                font-size: 13px;
                display: flex;
                align-items: center;
                justify-content: center;
              }
            }
          }
        }
      }

      .post-footer {
        display: flex;
        margin: 0 16px;
        justify-content: flex-end;

        .btns {
          .btn {
            border: 1px solid transparent;
            border-radius: 4px;
            box-sizing: border-box;
            text-align: center;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.5px;
            line-height: 24px;
            text-transform: uppercase;
            padding: 3px 16px;
            background: #0079d3;
            color: #ffffff;
            margin-left: 8px;
            cursor: pointer;
            transition: background 0.2s;

            &:hover { background: #005bb5; }
          }

          .cancel-btn {
            background: #ffffff;
            color: #878a8c;
            border: 1px solid #edeff1;

            &:hover { background: #f6f7f8; }
          }
        }
      }
    }
  }
}
</style>