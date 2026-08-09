<template>
  <header class="header">
      <span class="logo" @click="goIndex">&nbsp;</span>
    <div class="search-wrap">
      <input type="text" class="s-input" v-model="keyword" @keyup.enter="handleSearch" placeholder="探索更多内容" />
      <label class="s-logo" @click="handleSearch"></label>
    </div>
    <div class="btns">
      <div v-show="!isLogin">
        <a class="login-btn" @click="goLogin" :class="{ active: $route.name === 'Login' }">登录</a>
        <a class="login-btn" @click="goSignUp" :class="{ active: $route.name === 'SignUp' }">注册</a>
      </div>
      <div class="user-box" v-show="isLogin">
        <span class="user">{{ currUsername }}</span>
        <div class="dropdown-content">
          <a @click="goLogout">退出登录</a>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
import {ElMessage} from "element-plus";
import axios from "axios";

export default {
  name: "HeadBar",
  data() {
    return {
      keyword: ""
    }
  },
  created(){
    this.$store.commit("init");
  },
  computed: {
    isLogin() {
      return this.$store.getters.isLogin;
    },
    currUsername(){
      console.log(this.$store.getters.username);
      return this.$store.getters.username;
    }
  },
  watch: {
    $route(to) {
      if (to.name === "Home") {
        this.keyword = ""
      }
    }
  },
  methods: {
    goIndex(){
      this.$router.push({ name: "Home" });
    },
    goLogin() {
      this.$router.push({ name: "Login" });
    },
    goSignUp() {
      this.$router.push({ name: "SignUp" });
    },
    async goLogout(){
      try {
        // 通知后端撤销 Redis 中的登录令牌（尽力而为，失败也照常本地登出）
        await this.$axios.post("/logout");
      } catch (e) {
        // 令牌撤销失败/已失效，忽略
      }
      this.$store.commit("logout");
      ElMessage.info("退出登录。")
      this.$router.push({ name: "Login" });
    },
    async handleSearch() {
      // 搜索方法
      const val = this.keyword.trim()
      if (!val) {
        ElMessage.warning("请输入搜索内容")
        return
      }

      try {
        const res = await axios.get("/posts/search", {
          params: {
            key_word: val
          }
        })

        if (res.code === 1000) {
          // 跳转到“搜索结果页”
          this.$router.push({
            name: "Search",
            query: { key_word: val }
          })
          console.log("搜索结果：", res.data)
        } else {
          ElMessage.error("搜索失败")
        }

      } catch (err) {
        console.log(err)
        ElMessage.error("搜索异常")
      }
    }
  }
};
</script>

<style scoped lang="less">
.header {
  width: 100%;
  height: 66px;
  position: fixed;
  background: #ffffff;
  display: flex;
  display: -webkit-flex;
  align-items: center;
  top: 0;
  z-index: 1;
  .logo {
    margin-left: 20px;
    background: url("../assets/images/EchoBoard_logo.png") no-repeat;
    background-size: contain;
    width: 130px;          /* 根据背景图宽度调整 */
    height: 70px;          /* 根据背景图高度调整 */
    background-position: left center;
    padding-left: 35px;
    line-height: 32px;
    flex-grow: 0;
    margin-right: 16px;
    cursor: pointer;
  }
  .search-wrap {
    flex-grow: 1;
    display: flex;
    align-items: center;
    max-width: 500px;
    margin: 0 auto;
    background-color: #f6f7f8;
    border: 1px solid #edeff1;
    border-radius: 20px;
    overflow: hidden;
    .s-input {
      flex-grow: 1;
      -webkit-appearance: none;
      appearance: none;
      background: transparent;
      border: none;
      outline: none;
      height: 36px;
      padding: 0 16px;
      color: #333;
    }
    .s-logo {
      width: 50px;
      height: 36px;
      background: #edeff1 url("../assets/images/search.png") no-repeat center;
      background-size: 25px 25px;
      border-left: 1px solid #d8dadc;  /* 中间分隔线 */
      flex-shrink: 0;
      cursor: pointer;
      transition: background-color 0.2s;
      &:hover {
        background-color: #d8dadc;
      }
    }
  }
  .btns {
    flex-grow: 0;
    margin-left: 16px;
    margin-right: 10px;
    display: flex;
    display: -webkit-flex;
    align-items: center;

    .login-btn {
      border-radius: 4px;
      box-sizing: border-box;
      text-align: center;
      font-size: 12px;
      font-weight: 700;
      line-height: 24px;
      text-transform: uppercase;
      padding: 3px 16px;
      border: 1px solid #0079d3;
      color: #0079d3;
      display: inline-block;
      cursor: pointer;
      margin-right: 5px;
      transition: all 0.2s ease-in-out;

      &:hover {
        background-color: #0079d3;
        color: #fff;
      }

      &.active {
        background-color: #0079d3;
        color: #fff;
      }
    }

    .login-btn:nth-child(2) {
      margin-right: 10px;
    }
  }

  .user {
      width: auto;
      height: 24px;
      background: url("../assets/images/user.png") no-repeat;
      background-size: 24px 24px;
      background-position: left center;
      padding-left: 28px;
      display: flex;
      display: -webkit-flex;
      align-items: center;
      cursor: pointer;
      padding: 12px 12px 12px 28px;
      &::after {
        content: "";
        width: 0;
        height: 0;
        border-top: 5px solid #878a8c;
        border-right: 5px solid transparent;
        border-bottom: 5px solid transparent;
        border-left: 5px solid transparent;
        margin-top: 5px;
        margin-left: 10px;
      }
    }
    .dropdown-content {
      display: none;
      position: absolute;
      background-color: #f9f9f9;
      min-width: 160px;
      box-shadow: 0px 8px 16px 0px rgba(0,0,0,0.2);
      a {
        color: black;
        padding: 12px 16px;
        text-decoration: none;
        display: block;
        cursor: pointer;
      }
      a:hover {
        background-color: #f1f1f1;
        color: #1e88e5;
      }
    }
    .user-box:hover .dropdown-content {
      display: block;
    }
}


</style>
