# microbit 側の書き込み手順

`main.js` を micro:bit に書き込む。MakeCode for micro:bit を使う。

> 注: MakeCode の「JavaScript」エディタは実際には Static TypeScript（TypeScript のサブセット）です。`main.js` のソースもこの構文で書かれており、`.js` 拡張子のままで貼り付け可能です。

## 手順

1. https://makecode.microbit.org/ を開く
2. 「新しいプロジェクト」を作成（名前は `microbit-sleep` など）
3. 左上のメニューから「**拡張機能**」を選び、「**bluetooth**」を追加（radio と排他なので radio が消える旨の警告が出るが OK）
4. 「**プロジェクトの設定**」（歯車アイコン → プロジェクトの設定）を開き、以下を変更:
   - **No Pairing Required: Anyone can connect via Bluetooth.** を選択（推奨。ペアリング操作が不要になる）
   - その他はデフォルトでよい
5. 画面右上の「**JavaScript**」ボタンでエディタを切り替え
6. このディレクトリの [`main.js`](./main.js) の中身を全部コピーして、エディタの内容を全置換
7. シミュレータが動作すれば構文 OK
8. 画面下「**ダウンロード**」で `.hex` を生成 → micro:bit にドラッグ＆ドロップ

## 動作確認

- 起動すると LED に `B` が流れる（Bluetooth 待機中）
- PC アプリから接続すると LED に笑顔（接続中）
- **A ボタン**を押すと測定開始、LED 消灯（省エネ）
- **B ボタン**を押すと測定停止、LED に `B` 表示
- 10 秒ごとに `<ラベル>,<x>,<y>,<z>\n` を PC に送信

## 装着

- 腹部にベルト等で固定
- LED 面が**天井向き**（仰臥位のとき）
- micro:bit の**上端（ロゴ側）が頭部方向**
- A ボタンを押してから就寝

## 体位ラベルがおかしいとき

`main.js` の `classifyPosture()` 内の符号を装着向きに合わせて修正:

- 仰向けと俯せ（うつ伏せ）が逆 → `z > 0 ? "上向き" : "下向き"` の `>` を `<` に
- 左右が逆 → `x > 0 ? "右向き" : "左向き"` の `>` を `<` に
