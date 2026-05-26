# microbit-sleep

腹部にベルトで装着した **BBC micro:bit** が、睡眠中の体位を 10 秒おきに推定し、
Bluetooth で PC（ブラウザ）に送信して 1 つの CSV に追記記録するシステム。

体位ラベルは 4 分類:

- **上向き**（仰臥位）
- **下向き**（伏臥位／うつ伏せ）
- **左向き**（左側臥位）
- **右向き**（右側臥位）

## 構成

```
[micro:bit on belly] --(BLE / Nordic UART)--> [Chrome/Edge on PC] --(append)--> sleep_log.csv
       main.js                                  docs/index.html
```

- **micro:bit 側**: [`microbit/main.js`](microbit/main.js) — MakeCode で書き込む
- **PC 側**: [`docs/`](docs/) — GitHub Pages で配信される静的 Web アプリ（p5.js）

## PC 側 Web アプリ

GitHub Pages で配信中:

### 👉 https://qurihara.github.io/microbit-sleep/

Chrome または Edge（macOS / Windows / ChromeOS）でアクセス。
Web Bluetooth API と File System Access API が必要なため、Safari と Firefox では動きません。

## 装着

1. micro:bit を腹部に**ベルトで固定**
2. **LED 面を天井向き**にする（仰臥位のとき）
3. **micro:bit の上端（ロゴ側）を頭部方向**に向ける

## 使い方

### 1. micro:bit にコードを書き込む

詳細は [`microbit/README.md`](microbit/README.md) 参照。要点:

1. https://makecode.microbit.org/ で新規プロジェクト
2. 拡張機能から **bluetooth** を追加
3. プロジェクト設定で **No Pairing Required** を選択
4. JavaScript モードで [`microbit/main.js`](microbit/main.js) を貼り付け
5. ダウンロードして micro:bit に書き込み

### 2. PC アプリで計測開始

1. Chrome/Edge で https://qurihara.github.io/microbit-sleep/ を開く
2. **「Connect」** ボタン → micro:bit を選んでペアリング
3. **「保存先を選ぶ」** ボタン → `sleep_log.csv` を任意の場所に作成 or 既存ファイルを選択
4. micro:bit の **A ボタン**を押す → 測定開始、LED 消灯
5. 就寝

10 秒おきに以下の形式で CSV に追記される:

```
timestamp,label,x,y,z
2026-05-27T23:01:23.456Z,上向き,32,-12,1010
2026-05-27T23:01:33.470Z,上向き,28,-15,1014
2026-05-27T23:01:43.488Z,左向き,-1020,5,-22
...
```

ファイルは**ずっと同じ 1 つ**に追記されていく。複数日の計測を 1 ファイルにまとめられる。

### 3. 翌日以降の継続利用

ブラウザを開き直したときは:

- ハンドルは IndexedDB に保存されているので、ページを再読込しても保存先が記憶されている
- ただしブラウザのセキュリティ上、書き込み権限を再認可する必要がある
- 画面に**「再認可」ボタン**が表示されるのでクリック → 同じファイルへの追記が継続

## CSV 形式

| カラム      | 内容                                                               |
|-------------|--------------------------------------------------------------------|
| `timestamp` | PC 側受信時刻（ISO 8601 / UTC）                                    |
| `label`     | `上向き` / `下向き` / `左向き` / `右向き` / `不明`                  |
| `x`, `y`, `z` | 加速度（mg 単位、概ね -1024〜+1024）                              |

ヘッダ行はファイル新規作成時のみ追加。既存ファイルへの追記時はデータ行のみ追加されます。

## トラブルシュート

| 症状 | 対処 |
|------|------|
| Connect で micro:bit が見えない | micro:bit に書き込み済みで電源が入っていること、LED に `B` が流れていることを確認。MakeCode のプロジェクト設定で **No Pairing Required** になっているか確認 |
| 接続できるがデータが届かない | micro:bit 側で **A ボタン**を押したか確認（A で測定開始） |
| ラベルが仰向け⇔うつ伏せで逆になる | `microbit/main.js` の `z > 0 ? "上向き" : "下向き"` の不等号を反転 |
| ラベルが左右で逆になる | `microbit/main.js` の `x > 0 ? "右向き" : "左向き"` の不等号を反転 |
| `showSaveFilePicker is not a function` | Safari / Firefox では未対応。Chrome / Edge を使用 |
| ページ再読込後にデータが保存されない | 「再認可」ボタンが表示されていたらクリックしてください |

## 開発

このリポジトリは Claude Code で生成・更新されています。
コード変更後は Claude Code のターン終了時に自動で `git add -A && git commit && git push` されます（`.claude/settings.json` の Stop hook）。

## ライセンス

[MIT](LICENSE)
