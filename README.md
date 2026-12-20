# 单词擂台 WORD BATTLE

教室触控大屏上的双人单词对战游戏。两个学生站在屏幕前各答各的题，看英文选中文（四选一）。答对一题，自己的角色就出一招打对方，先把对方血条打空的人赢。

<img width="3087" height="1635" alt="image" src="https://github.com/user-attachments/assets/4396448e-bd7e-471e-bffc-620fcaeeb12f" />


- **在线试玩**：https://a01.aideapp.cn
- **下载单文件**：夸克网盘里有，拷到一体机上双击就能玩。不用联网，也不用安装。

## 能干什么

- 两人可以同时点，互不影响（多点触控）。左边是 P1，右边是 P2。
- 连续答对伤害越打越高，答对 3 题攒满大招，每人还有一次护盾。一局一两分钟。
- 内置 8 份词表，覆盖小学到初中。老师也可以录自己的词表：从 Excel 或 Word 整列复制粘贴就行。词表能导出、导入，方便老师之间互相传。
- 整个游戏就是一个约 300 KB 的 HTML 文件，断网也能用。构建降到 ES2017，照顾一体机上常见的老内核（Chrome 61～90）。
- 美术、角色、文案全部原创。音效和背景音乐是用 Web Audio 实时合成的，没有音频文件。



## 开发

需要 Node 18 以上。

```
npm install
npm run dev     # 开发服务器 http://localhost:5188
npm test        # 引擎单元测试（Vitest）
npm run build   # 产物 dist/index.html（单文件），同时复制出 dist/单词擂台.html 和 docs/index.html
```

技术栈：Vite 5 + TypeScript，没用前端框架，直接写原生 DOM。`vite-plugin-singlefile` 把脚本、样式、图片全部打进一个 HTML。

`docs/index.html` 就是 GitHub Pages 上的在线试玩版，每次 `npm run build` 都会自动更新它。

## 怎么做出来的

这个项目是用 AI 多 agent 协作写出来的：一个主控负责拆活、定公共类型、做验收，其他 agent 按文件分工，分别做引擎、音效、战斗界面、菜单、词表管理和美术。分工规则写在 [AGENTS.md](AGENTS.md) 里。

`scripts/record-promo.mjs` 是录宣传视频用的脚本：它用无头 Edge 跑一局演示对战，直接从游戏的 Web Audio 输出里录声音。

## 许可

[MIT](LICENSE)。学校、老师随便用，随便改。
