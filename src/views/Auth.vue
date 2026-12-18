<template>
  <div class="auth-page">
    <div class="auth-container" :class="{ 'right-panel-active': isSignUp }">
      <!-- 登录表单 -->
      <div class="form-container sign-in-container">
        <form @submit.prevent="login">
          <h1>登录</h1>
          <p class="sub">欢迎回到 EchoBoard</p>
          <input v-model="loginForm.username" type="text" placeholder="用户名" autocomplete="username" />
          <div class="pwd-field">
            <input v-model="loginForm.password" :type="showPwd.login ? 'text' : 'password'" placeholder="密码" autocomplete="current-password" />
            <button type="button" class="eye" @click="showPwd.login = !showPwd.login">
              <el-icon><Hide v-if="showPwd.login" /><View v-else /></el-icon>
            </button>
          </div>
          <button type="submit" class="btn">登录</button>
        </form>
      </div>

      <!-- 注册表单 -->
      <div class="form-container sign-up-container">
        <form @submit.prevent="signup">
          <h1>注册</h1>
          <p class="sub">加入 EchoBoard，开始分享</p>
          <input v-model="signupForm.username" type="text" placeholder="用户名" autocomplete="username" />
          <div class="pwd-field">
            <input v-model="signupForm.password" :type="showPwd.signup ? 'text' : 'password'" placeholder="密码" autocomplete="new-password" />
            <button type="button" class="eye" @click="showPwd.signup = !showPwd.signup">
              <el-icon><Hide v-if="showPwd.signup" /><View v-else /></el-icon>
            </button>
          </div>
          <div class="pwd-field">
            <input v-model="signupForm.re_password" :type="showPwd.repwd ? 'text' : 'password'" placeholder="确认密码" autocomplete="new-password" />
            <button type="button" class="eye" @click="showPwd.repwd = !showPwd.repwd">
              <el-icon><Hide v-if="showPwd.repwd" /><View v-else /></el-icon>
            </button>
          </div>
          <button type="submit" class="btn">注册</button>
        </form>
      </div>

      <!-- 滑动遮罩 -->
      <div class="overlay-container">
        <div class="overlay">
          <div class="overlay-panel overlay-left">
            <h1>加入 EchoBoard</h1>
            <p>还没有账号？立即注册一个</p>
            <button type="button" class="ghost" @click="switchTo('SignUp')">注册</button>
          </div>
          <div class="overlay-panel overlay-right">
            <h1>欢迎回来</h1>
            <p>已有账号，直接登录继续</p>
            <button type="button" class="ghost" @click="switchTo('Login')">登录</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ElMessage } from "element-plus";

export default {
  name: "Auth",
  data() {
    return {
      loginForm: { username: "", password: "" },
      signupForm: { username: "", password: "", re_password: "" },
      showPwd: { login: false, signup: false, repwd: false },
    };
  },
  computed: {
    isSignUp() {
      return this.$route.name === "SignUp";
    },
  },
  methods: {
    switchTo(name) {
      if (this.$route.name !== name) {
        this.$router.replace({ name });
      }
    },
    async login() {
      try {
        const res = await this.$axios.post("/login", this.loginForm);
        if (res.code === 1000) {
          localStorage.setItem("loginResult", JSON.stringify(res.data));
          this.$store.commit("login", res.data);
          ElMessage.success("登录成功。");
          this.$router.push({ path: "/" });
        }
      } catch (e) {
        // 拦截器已提示
      }
    },
    async signup() {
      try {
        const res = await this.$axios.post("/signup", this.signupForm);
        if (res.code === 1000) {
          ElMessage.success("注册成功，请登录。");
          this.signupForm = { username: "", password: "", re_password: "" };
          this.switchTo("Login");
        }
      } catch (e) {
        // 拦截器已提示
      }
    },
  },
};
</script>

<style lang="less" scoped>
.auth-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
  box-sizing: border-box;
  background: #fff;
}

.auth-container {
  position: relative;
  width: 960px;
  max-width: 100%;
  min-height: 540px;
  background: #0367a6 url("../assets/images/132403-1691731443d1ca.jpg") center center / cover no-repeat;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.06);

  .form-container {
    position: absolute;
    top: 0;
    height: 100%;
    width: 50%;
    background: rgba(255, 255, 255, 0.78);
    transition: all 0.6s ease-in-out;

    form {
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 0 64px;
      box-sizing: border-box;
      text-align: center;

      h1 {
        font-size: 34px;
        font-weight: 700;
        color: #0367a6;
      }

      .sub {
        font-size: 16px;
        color: #878a8c;
        margin: 8px 0 28px;
      }

      .pwd-field {
        position: relative;
        width: 100%;
        margin: 9px 0;

        input {
          margin: 0;
          padding-right: 46px;
        }

        .eye {
          position: absolute;
          top: 50%;
          right: 12px;
          transform: translateY(-50%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
          border: none;
          background: none;
          color: #9aa0a6;
          cursor: pointer;

          &:hover {
            color: #0079d3;
          }
        }
      }

      input {
        width: 100%;
        box-sizing: border-box;
        margin: 9px 0;
        padding: 15px 18px;
        border: none;
        border-radius: 6px;

        &::-ms-reveal,
        &::-ms-clear {
          display: none;
        }
        background: #f6f7f8;
        font-size: 17px;
        color: #333;
        outline: none;
        transition: box-shadow 0.2s;

        &:focus {
          box-shadow: 0 0 0 2px rgba(3, 103, 166, 0.25);
        }

        &::placeholder {
          color: #aaa;
        }
      }

      .btn {
        margin-top: 24px;
        padding: 14px 54px;
        border: none;
        border-radius: 22px;
        color: #fff;
        font-size: 16px;
        font-weight: 700;
        letter-spacing: 1px;
        text-transform: uppercase;
        cursor: pointer;
        background: #0367a6;
        transition: background-color 0.2s, transform 0.1s;

        &:hover {
          background-color: #025a92;
        }

        &:active {
          transform: scale(0.95);
        }
      }
    }
  }

  .sign-in-container {
    right: 0;
    z-index: 2;
  }

  &.right-panel-active .sign-in-container {
    transform: translateX(-100%);
    opacity: 0;
  }

  .sign-up-container {
    right: 0;
    z-index: 1;
    opacity: 0;
  }

  &.right-panel-active .sign-up-container {
    transform: translateX(-100%);
    opacity: 1;
    z-index: 5;
    animation: show 0.6s;
  }

  .overlay-container {
    position: absolute;
    top: 0;
    right: 50%;
    width: 50%;
    height: 100%;
    overflow: hidden;
    z-index: 100;
    transition: transform 0.6s ease-in-out;
  }

  &.right-panel-active .overlay-container {
    transform: translateX(100%);
  }

  .overlay {
    position: relative;
    left: 0;
    width: 200%;
    height: 100%;
    background:
      linear-gradient(rgba(3, 103, 166, 0.45), rgba(0, 137, 151, 0.45)),
      url("../assets/images/132403-1691731443d1ca.jpg") center center / cover no-repeat;
    transform: translateX(0);
    transition: transform 0.6s ease-in-out;
  }

  &.right-panel-active .overlay {
    transform: translateX(-50%);
  }

  .overlay-panel {
    position: absolute;
    top: 0;
    width: 50%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 0 56px;
    box-sizing: border-box;
    text-align: center;
    color: #fff;
    transition: transform 0.6s ease-in-out;

    h1 {
      font-size: 34px;
      font-weight: 700;
    }

    p {
      font-size: 16px;
      line-height: 26px;
      margin: 16px 0 32px;
      opacity: 0.9;
    }

    .ghost {
      padding: 14px 54px;
      border: 1px solid #fff;
      border-radius: 22px;
      background: transparent;
      color: #fff;
      font-size: 16px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      cursor: pointer;
      transition: background 0.2s, transform 0.1s;

      &:hover {
        background: rgba(255, 255, 255, 0.15);
      }

      &:active {
        transform: scale(0.95);
      }
    }
  }

  .overlay-left {
    left: 0;
    transform: translateX(0);
  }

  &.right-panel-active .overlay-left {
    transform: translateX(-20%);
  }

  .overlay-right {
    right: 0;
    transform: translateX(20%);
  }

  &.right-panel-active .overlay-right {
    transform: translateX(0);
  }
}

@keyframes show {
  0%,
  49.99% {
    opacity: 0;
    z-index: 1;
  }
  50%,
  100% {
    opacity: 1;
    z-index: 5;
  }
}
</style>
