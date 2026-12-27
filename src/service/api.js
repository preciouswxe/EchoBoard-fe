import axios from 'axios';
import store from '@/store';
import router from '@/router';
import { ElMessage } from 'element-plus';

const baseURL = "/api/v1/";
axios.defaults.baseURL = baseURL;

// 裸 axios 实例：用于刷新令牌请求，绕过本文件的拦截器，避免递归
const raw = axios.create({ baseURL });

// 刷新状态：isRefreshing 防止并发刷新；pendingQueue 挂起等待重放的请求
let isRefreshing = false;
let pendingQueue = [];

// 获取本地登录信息（含 access_token / refresh_token）
function getLoginResult() {
  try {
    return JSON.parse(localStorage.getItem("loginResult")) || null;
  } catch {
    return null;
  }
}

// 清理登录态并跳转登录页
function forceLogout(msg) {
  store.commit("logout");
  ElMessage.error(msg || "登录失效，请重新登录。");
  router.push({ name: "Login" });
}

// 刷新成功后重放挂起的请求
function flushQueue(accessToken) {
  pendingQueue.forEach(({ config, resolve, reject }) => {
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
      resolve(axios(config));
    } else {
      reject(new Error("登录失效。"));
    }
  });
  pendingQueue = [];
}

// 用 refresh_token 换发新令牌，成功后重放原请求
async function handleTokenExpired(error) {
  const loginResult = getLoginResult();
  const refreshToken = loginResult?.refresh_token;

  if (!refreshToken) {
    forceLogout(error.response?.data?.msg);
    return Promise.reject(error);
  }

  if (!isRefreshing) {
    isRefreshing = true;
    try {
      const resp = await raw.post('/refresh', { refresh_token: refreshToken });
      const res = resp.data;
      if (res.code === 1000) {
        const newResult = {
          ...loginResult,
          access_token: res.data.access_token,
          refresh_token: res.data.refresh_token,
        };
        localStorage.setItem("loginResult", JSON.stringify(newResult));
        store.commit("login", newResult);
        flushQueue(res.data.access_token);
      } else {
        flushQueue(null);
        forceLogout(res.msg);
        return Promise.reject(error);
      }
    } catch (e) {
      flushQueue(null);
      forceLogout();
      return Promise.reject(error);
    } finally {
      isRefreshing = false;
    }
  }

  // 等待中的请求挂起，刷新完成后由 flushQueue 统一重放
  return new Promise((resolve, reject) => {
    pendingQueue.push({ config: error.config, resolve, reject });
  });
}

axios.interceptors.request.use((config) => {
  const loginResult = getLoginResult();
  if (loginResult) {
    const token = loginResult.access_token || loginResult.token;
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

axios.interceptors.response.use(
  (response) => {
    const res = response.data;

    if (res.code === 1000) {
      return res;
    }

    if ([1006, 1007, 1008].includes(res.code)) {
      if (!response.config?.silent) {
        return handleTokenExpired({
          ...errorProxy(res),
          config: response.config,
        });
      }
      return Promise.reject(new Error("登录失效。"));
    }

    ElMessage.error(res.msg || res.message || "请求出错。");
    return Promise.reject(res);
  },
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    ElMessage.error("网络异常，请稍后重试！");
    return Promise.reject(error);
  }
);

// 将响应错误包装成统一错误对象，供 handleTokenExpired 使用
function errorProxy(res) {
  return { response: { data: res } };
}

export default axios;
