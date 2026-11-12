// 直接跑真实的 zzty-mini/utils/dto.js（CJS，不依赖 wx），验证路径拼接与分组。
//
// 为什么单独测这个：图片全 404 那次事故的根因就在拼接前缀，
// 而这类错误静态检查看不出来 —— 必须断言出真正的字符串。
//
// 用法：node scripts/verify_mini_dto.js
const path = require('path');

const ROOT = path.join(__dirname, '..', 'zzty-mini');

global.wx = { getStorageSync: () => '', setStorageSync() {}, removeStorageSync() {} };
const dto = require(path.join(ROOT, 'utils', 'dto.js'));
// Node 里没有 __wxConfig，config.js 会按 release 走生产域名；
// 这里用它的 baseURL 做期望值，测试才不会被「环境」左右。
const SITE = require(path.join(ROOT, 'config', 'config.js')).baseURL;

let fails = 0;
let n = 0;
const eq = (label, got, want) => {
  n++;
  if (got !== want) {
    fails++;
    console.log('  ✗', label, '\n     得到', JSON.stringify(got), '\n     期望', JSON.stringify(want));
  }
};

eq('原始封面', dto.filepath('Upload/Picture/zzaa/a.jpg'), SITE + 'file/api/download/Upload/Picture/zzaa/a.jpg');
eq('短路径', dto.filepath('zzab/b.jpg'), SITE + 'file/api/download/zzab/b.jpg');
eq('反斜杠归一', dto.filepath('Upload\\Picture\\zzab\\c.jpg'), SITE + 'file/api/download/Upload/Picture/zzab/c.jpg');
eq('旧前缀剥掉', dto.filepath('/api/file/download/zzah/d.jpg'), SITE + 'file/api/download/zzah/d.jpg');
eq('新前缀剥掉', dto.filepath('file/api/download/zzah/d.jpg'), SITE + 'file/api/download/zzah/d.jpg');
eq('新前缀带前导斜杠', dto.filepath('/file/api/download/zzah/d.jpg'), SITE + 'file/api/download/zzah/d.jpg');
eq('normalize 旧前缀', dto.normalize('/api/file/download/zzah/d.jpg'), 'zzah/d.jpg');
eq('normalize 新前缀', dto.normalize('file/api/download/zzah/d.jpg'), 'zzah/d.jpg');
eq('normalize 绝对 URL 原样', dto.normalize('https://x.com/e.jpg'), 'https://x.com/e.jpg');
eq('已是绝对地址', dto.filepath('https://x.com/e.jpg'), 'https://x.com/e.jpg');
eq('空值', dto.filepath(null), '');
eq('512 缩略图', dto.filethumbpath('zzab/b.jpg'), SITE + 'file/api/download/thumb/512/zzab/b.jpg');
eq('1024 缩略图', dto.filethumb512path('zzab/b.jpg'), SITE + 'file/api/download/thumb/1024/zzab/b.jpg');

eq('refId 用 legacyId', dto.refId({ legacyId: '7', _articleId: 'course_7' }), '7');
eq('refId 后端新建', dto.refId({ _articleId: 'course_19' }), '19');
eq('refId 空对象', dto.refId(null), '');

const g = dto.groupBy([{ k: 'a', v: 1 }, { k: 'b', v: 2 }, { k: 'a', v: 3 }], 'k');
eq('分组数', g.length, 2);
eq('分组保持首次出现顺序', g[0].key + g[1].key, 'ab');
eq('分组内容', g[0].list.length, 2);
eq('take 前 2 条', dto.take([1, 2, 3, 4], 2).join(','), '1,2');

eq('plainText 去标签', dto.plainText('<p>你好 <b>世界</b></p>', 4), '你好 世');
eq(
  'coverOf 退到 gallery',
  dto.coverOf({ cover: null, gallery: ['zzab/x.jpg'] }),
  SITE + 'file/api/download/thumb/512/zzab/x.jpg'
);
eq('dateText', dto.dateText('2026-07-27'), '2026.07.27');

// 图片前缀收口：dto.absolutize 必须真能把新旧两种前缀都补成绝对地址，
// 且对已带 host 的地址幂等。期望值写死字符串、不用 dto 自算，避免「永真」。
eq('富文本旧前缀转绝对', dto.absolutize('<img src="/api/file/download/zzah/d.jpg">'),
   '<img src="' + SITE + 'file/api/download/zzah/d.jpg">');
eq('富文本新前缀转绝对', dto.absolutize('<img src="file/api/download/zzah/d.jpg">'),
   '<img src="' + SITE + 'file/api/download/zzah/d.jpg">');
eq('富文本同时含新旧前缀',
   dto.absolutize('<img src="/api/file/download/a.jpg"><img src="file/api/download/b.jpg">'),
   '<img src="' + SITE + 'file/api/download/a.jpg"><img src="' + SITE + 'file/api/download/b.jpg">');
eq('富文本已绝对地址幂等', dto.absolutize('<img src="' + SITE + 'file/api/download/zzah/d.jpg">'),
   '<img src="' + SITE + 'file/api/download/zzah/d.jpg">');

console.log(fails ? `\nFAIL ${fails}/${n}` : `dto.js 全部通过（${n} 项）`);
process.exit(fails ? 1 : 0);
