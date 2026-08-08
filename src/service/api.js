import axios from 'axios';
import store from '@/store';
import router from '@/router';
import { ElMessage } from 'element-plus';

axios.defaults.baseURL = "/api/v1/";

axios.interceptors.request.use((config) => {
	let loginResult = JSON.parse(localStorage.getItem("loginResult"));
	if (loginResult) {
		const token = loginResult.token;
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
				ElMessage.error(res.msg || "登录失效，请重新登录。");
				store.commit("logout");
				router.push({ name: "Login" });
			}
			return Promise.reject(new Error("登录失效。"));
		}

		ElMessage.error(res.msg || res.message || "请求出错。");
		return Promise.reject(res);
	},
	(error) => {
		console.error("网络异常:", error);
		ElMessage.error("网络异常，请稍后重试！");
		return Promise.reject(error);
	}
);

export default axios;
