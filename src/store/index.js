import { createStore } from 'vuex'

const defaultLoginResult = {
  access_token: null,
  refresh_token: null,
  user_id: null,
  user_name: null,
}

export default createStore({
  state: {
    isLogin: false,
    loginResult: defaultLoginResult,
  },

  mutations: {
    init(state) {
      let loginResult = JSON.parse(localStorage.getItem("loginResult"));
      if (loginResult != null) {
        state.loginResult = loginResult;
      }
    },

    login(state, loginResult) {
      state.loginResult = loginResult;
      localStorage.setItem("loginResult", JSON.stringify(loginResult));
    },

    logout(state) {
      localStorage.removeItem("loginResult");
      state.loginResult = defaultLoginResult;
    }
  },

  actions: {},

  getters: {
    isLogin: state =>
        (state.loginResult.user_id !== null) ||
        (state.loginResult.userID != null),

    userID: state =>
        state.loginResult.user_id || state.loginResult.userID,

    username: state =>
        state.loginResult.user_name || state.loginResult.username,

    accessToken: state =>
        state.loginResult.access_token || state.loginResult.token || state.loginResult.accessToken,
  }
})
