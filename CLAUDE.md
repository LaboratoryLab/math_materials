# 数学 動く図の教材（高校・中学校）
高校数学（数学Ⅰ・Ａ・Ⅱ・Ｂ・Ⅲ・Ｃ）と中学校数学（中1〜中3）の授業用の静的Webアプリ。一覧は高校と中学校で別のページ。教員が投影し、生徒がスマホで開く。値を動かすと図・式・場合分けが連動する。外部通信なし、1テーマ1画面、URLで直接開ける。

## 構成
- `src/common/` 共通部品（`core.js` 作図・画面、`style.css`）
- `src/themes/<テーマID>/` テーマ1つ分（`math.js` 計算、`view.js` 図と文章、`test.mjs` 検算）
- `src/published.json` 高校の一覧に載せるテーマと順番（検査に合格したものだけ）。中学校（ID が `j1-` `j2-` `j3-`）は `src/published-junior.json`
- `scripts/` ビルドと画像検査、`tests/` 全テーマ共通の検査、`vendor/katex/` 数式表示（同梱）
- `docs/TASKS.md` テーマの優先順と状態（中学校は `docs/TASKS-JUNIOR.md`、選び方と見送りは `docs/RESEARCH-JUNIOR.md`）、`docs/DECISIONS.md` 判断の記録、`docs/RESEARCH.md` 参考にした出典、`docs/KNOWN_ISSUES.md` 既知の弱点と未確認のこと
- `.github/workflows/pages.yml` `main` が新しくなるたびにビルドして https://laboratorylab.github.io/math_materials/ に載せる（だれでも見られる）。中学校の一覧は `/junior/`
- `AGENTS.md` Codex への案内（Codex は `codex/<内容>` のブランチと Pull Request で参加する）

## 実行（Node 22以上、追加インストール不要）
- `npm test` 全テスト（詳しい出力は `npm run test:full`）
- `npm run build` → `dist/index.html`（高校）、`dist/junior/index.html`（中学校）をブラウザで開く。それぞれの `all-in-one.html` は1ファイル版
- `node scripts/shots.mjs <テーマID>` 画像検査（playwright と @sparticuz/chromium を入れた場所を `PW_DIR` で渡す）
- `node scripts/sheet.mjs <テーマID>` ブラウザがない環境で、段階とスライダーの端の図を並べた画像を作る（LibreOffice を使う。画面全体の配置は見られない）
- `node scripts/roundtrip.mjs` 一覧との行き来・操作・印刷・狭い画面の検査（共通部品を変えたら実行。`PW_DIR` は同じ）
- `node scripts/labels.mjs <テーマID>` 値を動かしたとき、図の文字が飛ぶ・線に乗る所の一覧
- クローン後に一度 `git config core.hooksPath .githooks`
