// 构建后把 dist/index.html 复制两份：
// - dist/单词擂台.html：方便老师 U 盘拷走双击打开
// - docs/index.html：GitHub Pages 的在线试玩版
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const src = join('dist', 'index.html');
if (!existsSync(src)) {
  console.error('dist/index.html 不存在，构建失败？');
  process.exit(1);
}
mkdirSync('docs', { recursive: true });
for (const dst of [join('dist', 'moves.html'), join('dist', '单词擂台.html'), join('docs', 'index.html')]) {
  copyFileSync(src, dst);
  console.log(`已生成 ${dst}（${(statSync(dst).size / 1024).toFixed(0)} KB）`);
}
