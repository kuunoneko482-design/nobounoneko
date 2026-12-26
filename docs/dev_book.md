# 開発者向け仕様書：読書記録（`/book`）

## 1. 概要

本システム「読書記録」は，読んだ本や読みたい本を一覧・詳細表示し，新規登録・編集・削除を行うWebアプリケーションである．
授業の手本である京葉線データベースアプリ（`keiyo2`）をベースに，同一サーバ（`report.js`）上で動作する3つのシステム（`/book`，`/game`，`/song`）の1つとして統一されたリソース名・ページ遷移で実装している．

本書は，本プログラムの保守・改良を行う開発者に向けて，サーバ構成，データ構造，ページ遷移，HTTPメソッドとリソース名，各機能の詳細をまとめたものである．

- ソースコード（GitHub）：<https://github.com/kuunoneko482-design/nobounoneko>
- 関連仕様書：
  - [開発者向け仕様書：ゲームライブラリ（/game）](dev_game.md)
  - [開発者向け仕様書：お気に入り楽曲リスト（/song）](dev_song.md)
  - [管理者向け仕様書](admin.md)
  - [利用者向け仕様書（読書記録）](user_book.md)

### 使用する技術

- Node.js
- Express 4（Webサーバ）
- EJS（テンプレートエンジン）
- HTML / CSS（静的ファイル配信による共通スタイルシート）

いずれも授業で説明した技術のみを使用している．Reactなどのフレームワークおよび授業で説明していない技術は使用していない．

---

## 2. 設計方針

- **サーバ構成**：`report.js` 1つ（ポート `8080`）でトップページ `/` および3システム（`/book`，`/game`，`/song`）を提供する．
- **strictモード**：JSファイル（`report.js`）の先頭に `"use strict";` を記述する．
- **データ保持**：データはサーバプログラム内の配列変数 `books` に保持する（データベースは使用しない）．サーバを終了すると初期状態に戻る．
- **IDの採番**：配列の長さではなく，専用の連番変数 `nextBookId`（初期値 `5`）で管理し，新規登録のたびに `+1` する．これにより，削除後や全件削除後に新規登録しても `id` が重複しない．
- **番号（添字）の検証**：`:number` を受け取る4つのルート（詳細・編集・更新・削除）すべてで，共通関数 `parseIndex(raw, list)` により「0以上の整数かつ配列の長さ未満」であることを検証する．不正な値（負数・小数・範囲外・文字列など）の場合は HTTP ステータス `404` と一覧へのリンク付きエラー画面（`views/not_found.ejs`）を返す．
- **HTTPメソッドの統一**：フォーム項目が多いため新規登録・更新には `POST`（`req.body`）を用い，`app.use(express.urlencoded({ extended: true }));` を設定する．削除は授業手本（`keiyo2`）の形式に揃えて `GET` とし，詳細ページを経由して実行する（確認ページは設けず，詳細ページ上でCSSにより削除ボタンの色と配置を分けて誤操作を防ぐ）．
- **二重登録防止**：登録・更新・削除の後は `/book` にリダイレクトする．
- **入力チェックと型変換**：必須チェックや範囲制限はHTMLの属性（`required`，`min`，`max`，`step`）で行い，サーバ側では数値項目（`pages`，`rating`）を `Number(...)` で数値型に変換して保存する．

---

## 3. 使用するファイル

ファイル | 役割
-|-
`report.js` | サーバ本体（全3システムとトップページのルーティング・データ保持）
`views/index.ejs` | トップページ（3システムへの入口）
`views/not_found.ejs` | 404エラー画面（3システム共通）
`views/book.ejs` | 読書記録の一覧表示テンプレート
`views/book_detail.ejs` | 読書記録の詳細表示テンプレート（編集・削除・一覧に戻るリンク付き）
`views/book_edit.ejs` | 読書記録の編集フォームテンプレート
`public/book_new.html` | 読書記録の新規登録フォーム（静的HTML）
`public/report.css` | 全画面共通のスタイルシート

---

## 4. データ構造

### 変数名

- データ配列：`books`
- 次のIDを保持する変数：`nextBookId`（初期値：`5`）

### スキーマ

項目名 | 型 | 内容
-|-|-
`id` | 数値 | 本のID（自動採番，編集不可）
`title` | 文字列 | タイトル
`author` | 文字列 | 著者
`publisher` | 文字列 | 出版社
`pages` | 数値 | ページ数
`status` | 文字列 | 状態（`未読`／`読書中`／`読了`）
`rating` | 数値 | 評価（1〜5の整数）

### 初期データ（4件）

`id` | `title` | `author` | `publisher` | `pages` | `status` | `rating`
-|-|-|-|-|-|-
1 | リーダブルコード | Dustin Boswell | オライリー・ジャパン | 260 | 読了 | 5
2 | Webを支える技術 | 山本陽平 | 技術評論社 | 400 | 読書中 | 5
3 | コンビニ人間 | 村田沙耶香 | 文藝春秋 | 160 | 読了 | 4
4 | プロジェクト・ヘイル・メアリー 上 | アンディ・ウィアー | 早川書房 | 368 | 未読 | 3

---

## 5. ページ遷移

```mermaid
stateDiagram-v2
state "GET /" as top
state "GET /book" as list
state "GET /book/:number" as detail
state "GET /book/create" as create
state "GET /public/book_new.html" as newform
state "POST /book" as add
state "GET /book/edit/:number" as edit
state "POST /book/update/:number" as update
state "GET /book/delete/:number" as delete
state "404 (not_found.ejs)" as notfound

[*] --> top
top --> list : 「読書記録を開く」をクリック
list --> top : サイトタイトルをクリック
list --> detail : タイトルをクリック
list --> create : 「新しい本を追加」をクリック
create --> newform : リダイレクト
newform --> add : 「登録」を送信(1)
newform --> list : 「一覧に戻る」をクリック
add --> list : リダイレクト
detail --> edit : 「編集」をクリック
detail --> delete : 「削除」をクリック
detail --> list : 「一覧に戻る」をクリック
detail --> notfound : 不正な番号を指定
edit --> update : 「更新」を送信(2)
edit --> detail : 「詳細に戻る」をクリック
edit --> list : 「一覧に戻る」をクリック
edit --> notfound : 不正な番号を指定
update --> list : リダイレクト
update --> notfound : 不正な番号を指定
delete --> list : リダイレクト
delete --> notfound : 不正な番号を指定
notfound --> list : 「読書記録の一覧に戻る」をクリック
notfound --> top : 「トップページに戻る」をクリック
```

※ 全画面の上部ナビゲーションから `/`（トップ），`/book`，`/game`，`/song` へ移動できる．

---

## 6. HTTPメソッドとリソース名一覧

機能 | メソッド | リソース名 | 内容 | 処理後に表示する内容
-|-|-|-|-
トップページ | GET | `/` | 3システムへの入口を表示する | トップページ（`views/index.ejs`）
一覧 | GET | `/book` | 本の一覧を表示する | 一覧ページ（`views/book.ejs`）
新規登録（フォーム） | GET | `/book/create` | 新規登録フォームへリダイレクトする | `/public/book_new.html`
新規登録（処理） | POST | `/book` | 本のデータを追加する | `/book` へリダイレクト
詳細表示 | GET | `/book/:number` | `number` 番目の本の詳細を表示する | 詳細ページ（`views/book_detail.ejs`）または404画面
編集（フォーム） | GET | `/book/edit/:number` | `number` 番目の本の編集フォームを表示する | 編集ページ（`views/book_edit.ejs`）または404画面
更新（処理） | POST | `/book/update/:number` | `number` 番目の本のデータを更新する | `/book` へリダイレクトまたは404画面
削除（処理） | GET | `/book/delete/:number` | `number` 番目の本のデータを削除する | `/book` へリダイレクトまたは404画面

- `:number` は配列 `books` の添字（0から始まる整数）であり，データの `id` とは別物である．
- `report.js` 内では `/book/create`，`/book/edit/:number`，`/book/delete/:number` を `/book/:number` より前に定義し，固定パスが `:number` として解釈されないようにしている．

---

## 7. リクエストボディのパラメータ一覧

新規登録（`POST /book`）および更新（`POST /book/update/:number`）で共通のパラメータを送信する（ページ遷移図の `(1)`，`(2)`）．

パラメータ名 | 入力欄（`type`） | 必須／任意 | 内容 | 値・制約 | 新規時の初期値
-|-|-|-|-|-
`title` | `text` | 必須 | タイトル | 文字列（`required`） | 空欄
`author` | `text` | 必須 | 著者 | 文字列（`required`） | 空欄
`publisher` | `text` | 必須 | 出版社 | 文字列（`required`） | 空欄
`pages` | `number` | 必須 | ページ数 | 1〜10000の整数（`min="1" max="10000" step="1" required`） | 空欄
`status` | `radio` | 必須 | 状態 | `未読`／`読書中`／`読了`（`required`） | `未読`
`rating` | `radio` | 必須 | 評価 | `1`／`2`／`3`／`4`／`5`（`required`） | `3`

---

## 8. リソースごとの機能の詳細

### トップページ `GET /`

- `books.length`，`games.length`，`songs.length` を `views/index.ejs` に渡して表示する．
- 各システムの概要と登録件数，各一覧ページへのリンクを表示する．

### 一覧 `GET /book`

- 配列 `books` を `{ data: books }` として `views/book.ejs` に渡す．
- 登録件数（「全 ○ 件」）と新規登録（`/book/create`）へのリンクを表示する．
- データが1件以上ある場合は，表形式で `id`，`title`（`/book/:number` へのリンク），`author` を表示する．
- データが0件の場合は空の表を出さず，「登録されている本はありません」の案内文を表示する．

### 新規登録（フォーム） `GET /book/create`

- `/public/book_new.html` へリダイレクトする．
- フォームの送信先は `POST /book` とする．
- `status` は `未読`，`rating` は `3` を初期選択にする．
- 一覧ページ（`/book`）へ戻るリンクを配置する．

### 新規登録（処理） `POST /book`

- `req.body` から `title`，`author`，`publisher`，`pages`，`status`，`rating` を受け取る．
- `pages` と `rating` は `Number(...)` で数値型に変換する．
- `id` に `nextBookId` を設定してオブジェクトを作成し，`nextBookId` を `+1` したうえで `books.push(...)` で末尾に追加する．
- 処理後は `/book` へリダイレクトする．

### 詳細表示 `GET /book/:number`

- `parseIndex(req.params.number, books)` で番号を検証する．無効な場合は HTTP 404 で `views/not_found.ejs` を返す．
- 有効な場合は `{ number: index, data: books[index] }` を `views/book_detail.ejs` に渡す（配列添字は `data.id` との混同を避けるため `number` という変数名で渡す）．
- 全項目（`id`，`title`，`author`，`publisher`，`pages`［単位：`ページ`］，`status`，`rating`［表記：`○ / 5`］）を表形式で表示する．
- 編集（`/book/edit/:number`），一覧に戻る（`/book`），削除（`/book/delete/:number`）のリンクを配置する．

### 編集（フォーム） `GET /book/edit/:number`

- `parseIndex(req.params.number, books)` で番号を検証する．無効な場合は HTTP 404 で `views/not_found.ejs` を返す．
- 有効な場合は `{ number: index, data: books[index] }` を `views/book_edit.ejs` に渡す．
- `id` は表示のみ（変更不可）とし，各入力欄に現在値を初期値として設定する．`status` と `rating` のラジオボタンは現在値と一致する選択肢に `checked` を付与する．
- フォームの送信先は `POST /book/update/:number` とし，「詳細に戻る（`/book/:number`）」と「一覧に戻る（`/book`）」のリンクを配置する．

### 更新（処理） `POST /book/update/:number`

- `parseIndex(req.params.number, books)` で番号を検証する．無効な場合は HTTP 404 で `views/not_found.ejs` を返す．
- `books[index]` の `title`，`author`，`publisher`，`pages`（`Number` 変換），`status`，`rating`（`Number` 変換）を `req.body` の値で上書きする．`id` は変更しない．
- 処理後は `/book` へリダイレクトする．

### 削除（処理） `GET /book/delete/:number`

- `parseIndex(req.params.number, books)` で番号を検証する．無効な場合は HTTP 404 で `views/not_found.ejs` を返す．
- `books.splice(index, 1)` で対象データを配列から削除する．
- 処理後は `/book` へリダイレクトする．
