# Webプログラミング 最終レポート：記録管理システム

京葉線データベースアプリ（`keiyo2`）をベースに，統一したリソース名とページ遷移で操作できる一覧表示ベースのWebアプリケーション3つを，1つのExpressサーバ（`report.js`）上に実装した．

- ソースコード（GitHub）：<https://github.com/kuunoneko482-design/nobounoneko>

## 実装した3つのシステム

システム名 | 対象 | リソース名
-|-|-
読書記録 | 読んだ本・読みたい本の記録 | `/book`
ゲームライブラリ | 遊んだゲーム・遊びたいゲームの記録 | `/game`
お気に入り楽曲リスト | 好きな曲の記録 | `/song`

トップページ（`/`）から各システムへ移動できる．

![読書記録の一覧画面](docs/images/book_list.png)

## 仕様書（3部構成・計5本）

対象 | 内容 | ファイル
-|-|-
利用者向け（代表1システム） | 読書記録の使い方（スクリーンショット付き） | [docs/user_book.md](docs/user_book.md)
管理者向け（1本） | インストール・起動・トラブル対処・終了・既知の不具合 | [docs/admin.md](docs/admin.md)
開発者向け（システムごと3本） | 読書記録（`/book`）の仕様 | [docs/dev_book.md](docs/dev_book.md)
開発者向け（システムごと3本） | ゲームライブラリ（`/game`）の仕様 | [docs/dev_game.md](docs/dev_game.md)
開発者向け（システムごと3本） | お気に入り楽曲リスト（`/song`）の仕様 | [docs/dev_song.md](docs/dev_song.md)

## 起動方法（概要）

```bash
npm install
npm start
```

起動後，ブラウザで `http://localhost:8080/` を開く．詳しい手順は [管理者向け仕様書](docs/admin.md) を参照．

## 使用技術

- Node.js / Express 4 / EJS / HTML / CSS
- Reactなどのフレームワークは使用していない．
- 授業で扱っていない記述（正規表現による番号チェック，`res.status(404)`，`views` ディレクトリの明示指定）の概要と採用理由は各開発者向け仕様書に記載している．
- サーバ本体（`report.js`）の先頭に `"use strict";` を記述している．
