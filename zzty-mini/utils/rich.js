// 富文本准备：把后端 content 变成可以喂给 wxParse 的 HTML
//
// 历史实现是 `md.render(formatRichText(content))` —— 那是给 Markdown 正文用的。
// 现在库里绝大多数正文已经是 HTML（`<p style=...>` / `<img src=...>`），
// 再走 markdown-it（默认 html:false）会把标签转义成可见文本。
// 所以这里先判断内容形态：像 HTML 就直接规范化，否则才按 Markdown 渲染。

const util = require('./util');
const dto = require('./dto');

const TAG_RE = /<\/?(p|div|img|br|span|h[1-6]|ul|ol|li|table|section|strong|em|a|video|iframe)\b/i;

function isHtml(s) {
  return TAG_RE.test(s);
}

// 前缀拼装统一委托 dto.absolutize（dto 从 config.download 派生并兼容新旧前缀），
// 这里不再维护第二份 /api/file/download/ 替换规则，避免两处悄悄漂移。
function absolutize(html) {
  return dto.absolutize(html);
}

function toHtml(content) {
  if (!content) return '';
  const raw = String(content);
  if (isHtml(raw)) {
    return absolutize(util.formatRichText(raw));
  }
  const MarkdownIt = require('./markdown-it.min');
  const md = new MarkdownIt();
  return absolutize(md.render(util.formatRichText(raw)));
}

/**
 * 解析进页面数据。wxParse 会把 `page.data[wxmlDataName]` 设成 `{nodes: [...]}`，
 * 模板里用 `wxParseData:xxx.nodes` 取。
 */
function parseInto(page, wxmlDataName, content) {
  const WxParse = require('../pkg/wxParse/wxParse.js');
  WxParse.wxParse(wxmlDataName, 'html', toHtml(content), page, 5);
}

module.exports = { toHtml, parseInto, isHtml, absolutize };
