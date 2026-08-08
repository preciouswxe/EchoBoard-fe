<template>
  <div class="main">
    <div class="container">
      <h2 class="form-title">EchoBoard</h2>
      <div class="form-group">
        <label for="name">用户名</label>
        <input type="text" class="form-control" v-model="username" name="name" id="name" placeholder="用户名" @keydown.enter="submit" />
      </div>
      <div class="form-group">
        <label for="pass">密码</label>
        <input type="password" class="form-control" v-model="password"  name="pass" id="pass" placeholder="密码" @keydown.enter="submit" />
      </div>
      <div class="form-btn">
        <button type="button" class="btn btn-info" @click="submit">登录</button>
      </div>
    </div>
  </div>
</template>

<script>
import { ElMessage } from "element-plus";

export default {
  name: "Login",

  data() {
    return {
      username: "",
      password: "",
      submitted: false
    };
  },

  methods: {
    submit() {
      this.$axios({
        method: 'post',
        url: '/login',
        data: {
          username: this.username,
          password: this.password
        }
      }).then((res) => {

        if (res.code == 1000) {

          localStorage.setItem("loginResult", JSON.stringify(res.data));
          this.$store.commit("login", res.data);

          ElMessage.success("登录成功。");

          this.$router.push({ path: '/' });

        }

      }).catch((error) => {
        console.log(error);
      })
    }
  }
};
</script>



<style lang="less" scoped>
.main {
  background: #ffffff;
  min-height: 100vh;   // 占满整个屏幕高度
  display: flex;
  justify-content: center;
  align-items: center;

  .container {
    width: 400px;
    background-color: rgba(255, 255, 255, 0.7);
    border-radius: 12px;
    padding: 40px 30px;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(0,0,0,0.1);
    box-shadow: 0 8px 20px rgba(0,0,0,0.1);

    .form-title {
      text-align: center;
      font-size: 28px;
      font-weight: 600;
      color: #333;
      margin-bottom: 30px;
    }

    .form-group {
      margin-bottom: 20px;

      label {
        display: block;
        font-size: 14px;
        font-weight: 500;
        color: #555;
        margin-bottom: 5px;
      }

      .form-control {
        width: 95%;
        height: 42px;
        background-color: rgba(255,255,255,0.9);
        border: 1px solid #ccc;
        border-radius: 6px;
        padding: 0 10px;
        font-size: 14px;
        color: #333;
        outline: none;
        transition: all 0.2s ease;

        &:focus {
          border-color: #36b4f8;
          box-shadow: 0 0 8px rgba(54, 180, 248, 0.3);
        }

        &::placeholder {
          color: #aaa;
        }
      }
    }

    .form-btn {
      display: flex;
      justify-content: center;

      .btn {
        width: 100%;
        padding: 12px 0;
        font-size: 16px;
        font-weight: 600;
        border-radius: 8px;
        cursor: pointer;
        border: none;
        color: #fff;
        background: linear-gradient(90deg, #36b4f8, #0079d3);
        transition: all 0.2s ease;

        &:hover {
          background: linear-gradient(90deg, #1e9ce9, #005fa3);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }

        &:active {
          transform: translateY(0);
          box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }
      }
    }
  }
}

</style>