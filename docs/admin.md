# 管理者向け仕様書：記録管理アプリ

## 1. 概要

1つのWebサーバ（`report.js`）上で，次の3つのWebアプリケーションをまとめて動かす．

システム名 | URL
-|-
トップページ（システム一覧） | `http://localhost:8080/`
読書記録 | `http://localhost:8080/book`
ゲームライブラリ | `http://localhost:8080/game`
お気に入り楽曲リスト | `http://localhost:8080/song`

- ソースコード（GitHub）：<https://github.com/kuunoneko482-design/nobounoneko>
- 関連仕様書：
  - [利用者向け仕様書（読書記録）](user_book.md)
  - [開発者向け仕様書：読書記録（/book）](dev_book.md)
  - [開発者向け仕様書：ゲームライブラリ（/game）](dev_game.md)
  - [開発者向け仕様書：お気に入り楽曲リスト（/song）](dev_song.md)

### 動作環境

- OS：macOS / Linux / Windows（Node.js が動く環境）
- Node.js：v18以降推奨（動作確認は macOS / Node.js v26.12.1 / npm 11.20.0 / Google Chrome で実施）
- 依存パッケージ：`express`（`^4.21.2`），`ejs`（`^3.1.10`）
- 使用ポート：8080

## 2. インストール方法

1. ターミナルでリポジトリをクローンする．

```bash
git clone https://github.com/kuunoneko482-design/nobounoneko.git
cd nobounoneko
```

2. 必要なパッケージをインストールする．

```bash
npm install
```

## 3. 起動方法

リポジトリのディレクトリで次のどちらかを実行する．

```bash
npm start
```

または：

```bash
node report.js
```

（`package.json` の `start` に `node report.js` を設定してある．）

起動すると次のメッセージが出る．

```text
Report app listening on http://localhost:8080
```

ブラウザで `http://localhost:8080/` を開くとトップページが表示される．

## 4. 起動できない場合

### `command not found: node` または `command not found: npm` が出る

Node.js が入っていないか，`PATH` が通っていない．`node -v` で確認し，入っていなければ Node.js をインストールする．

### `Error: Cannot find module 'express'`（または `'ejs'`）が出る

`package.json` があるディレクトリにいるか確認し，`npm install` を実行してから起動し直す．

### `Error: listen EADDRINUSE: address already in use :::8080` が出る

ポート8080を別のプログラム（別のターミナルで動いている `app5.js` や `report.js` など）が使っている．そちらを `Ctrl + C` で止めてから再実行する．使用中のプロセスは次のコマンドで確認できる．

```bash
lsof -i :8080
```

### ブラウザで画面が開けない

URLが `https://` ではなく `http://localhost:8080/` になっているか確認する．また，`report.js` と同じ場所に `views/` と `public/` があるか確認する．

## 5. 終了方法

サーバを動かしているターミナルで `Ctrl + C` を押す．
データはメモリ上の配列に置いているため，終了すると追加・編集・削除した内容は消え，次回起動時は初期データ（各4件）に戻る．

## 6. 分かっている不具合・制限事項

- データベースやファイルに保存していないため，サーバを再起動するとデータが初期状態に戻る．
- 必須チェックや数値範囲のチェックはHTMLフォームの属性で行っているため，`curl` などで直接リクエストを送った場合は空文字や不正な値（`NaN` など）が入る可能性がある．
- URLの `:number` に配列の添字を使っているため，複数人が同時に削除や編集を行うと対象がずれることがある．
- 削除時に確認ページを挟んでいないため，詳細画面の「削除」を押すとそのまま消える．
