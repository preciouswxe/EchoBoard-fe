<template>
  <div class="echo-markdown" v-html="html"></div>
</template>

<script>
import MarkdownIt from 'markdown-it'

// Do not execute model-supplied HTML or load third-party images.
const md = new MarkdownIt({ html: false, breaks: true }).disable('image')
md.validateLink = url => /^https?:\/\//i.test(url) || /^\/(?![\/\\])/.test(url)
md.renderer.rules.link_open = (tokens, index, options, env, renderer) => {
  tokens[index].attrSet('target', '_blank')
  tokens[index].attrSet('rel', 'noopener noreferrer')
  return renderer.renderToken(tokens, index, options)
}

export default {
  props: { text: { type: String, required: true } },
  computed: {
    html() {
      return md.render(this.text)
    }
  }
}
</script>

<style lang="less">
.echo-markdown {
  line-height: 1.85;
  overflow-wrap: anywhere;
  color: #20344a;
  p, ul, ol, blockquote, pre, table { margin: .8em 0; }
  h1, h2, h3, h4, h5, h6 {
    line-height: 1.45;
    font-size: 1.08em;
    margin: 1.25em 0 .45em;
    color: #142f4b;
  }
  h1 { font-size: 1.4em; }
  h2 { font-size: 1.23em; }
  ul, ol { padding-left: 1.65em; }
  ul { list-style: disc; }
  ol { list-style: decimal; }
  li { margin: .25em 0; }
  li::marker { color: #0079d3; }
  a { color: #006cbf; text-underline-offset: 3px; }
  blockquote { border-left: 3px solid #8ac4ef; padding: .5em 1em; background: #eff7ff; }
  code { font: .92em/1.65 Consolas, monospace; background: #edf3fa; border-radius: 5px; padding: .12em .35em; }
  pre { overflow-x: auto; padding: 16px; border-radius: 12px; color: #e7f2ff; background: #172b42; }
  pre code { padding: 0; background: none; white-space: pre; }
  table { display: block; max-width: 100%; overflow-x: auto; border-collapse: collapse; font-size: .95em; }
  th, td { border: 1px solid #d7e3ee; padding: 7px 12px; min-width: 5em; }
  th { background: #eff6fc; }
  hr { border: none; border-top: 1px solid #d7e3ee; margin: 1.4em 0; }
  > :first-child, blockquote > :first-child { margin-top: 0; }
  > :last-child, blockquote > :last-child { margin-bottom: 0; }
}
</style>
