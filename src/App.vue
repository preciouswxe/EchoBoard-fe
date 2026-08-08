<template>
  <div id="app">
    <div class="page">
      <HeadBar />
      <LeftNav v-if="showLeftNav" />
      <div class="main-content" :class="{ 'with-nav': showLeftNav }">
        <router-view />
      </div>
    </div>
  </div>
</template>


<script>
import HeadBar from "@/components/HeadBar.vue";
import LeftNav from "@/components/LeftNav.vue";
import { useRoute } from "vue-router";
import { computed } from "vue";
export default {
  components: {
    HeadBar,
    LeftNav
  },
  setup() {
    const route = useRoute();
    const showLeftNav = computed(() => !["Login", "SignUp"].includes(route.name));
    return { showLeftNav };
  }
};
</script>

<style lang="less">
@import url("./assets/css/iconfont.css");

html, body{
    width: 100%;
    height: 100%;
    font-family: IBMPlexSans, Arial, sans-serif;
    background: #ffffff;
}
html, body, div, span, applet, object, iframe, h1, h2, h3, h4, h5, h6, p, blockquote, pre, a, abbr, acronym, address, big, button, cite, code, del, dfn, em, img, input, ins, kbd, q, s, samp, small, strike, strong, sub, sup, tt, var, b, u, i, center, dl, dt, dd, ol, ul, li, fieldset, form, label, legend, table, caption, tbody, tfoot, thead, tr, th, td, article, aside, canvas, details, embed, figure, figcaption, footer, header, hgroup, menu, nav, output, ruby, section, summary, time, mark, audio, video {
  margin: 0;
  padding: 0;
  border: 0;
  outline: 0;
}
.page {
  width: 100%;
  height: auto;
  min-width: 800px;
}
.main-content {
  width: 100%;

  &.with-nav {
    padding-left: 220px;  // 和 LeftNav 宽度一致
    box-sizing: border-box;
  }
}

</style>
