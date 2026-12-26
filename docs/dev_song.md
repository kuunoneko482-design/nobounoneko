# 開発者向け仕様書：お気に入り楽曲リスト（`/song`）

## 1. 概要

本システム「お気に入り楽曲リスト」は，好きな曲を一覧・詳細表示し，新規登録・編集・削除を行うWebアプリケーションである．
授業の手本である京葉線データベースアプリ（`keiyo2`）をベースに，同一サーバ（`report.js`）上で動作する3つのシステム（`/book`，`/game`，`/song`）の1つとして統一されたリソース名・ページ遷移で実装している．

本書は，本プログラムの保守・改良を行う開発者に向けて，サーバ構成，データ構造，ページ遷移，HTTPメソッドとリソース名，各機能の詳細をまとめたものである．

- ソースコード（GitHub）：<https://github.com/kuunoneko482-design/nobounoneko>
- 関連仕様書：
  - [開発者向け仕様書：読書記録（/book）](dev_book.md)
  - [開発者向け仕様書：ゲームライブラリ（/game）](dev_game.md)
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
- **データ保持**：データはサーバプログラム内の配列変数 `songs` に保持する（データベースは使用しない）．サーバを終了すると初期状態に戻る．
- **IDの採番**：配列の長さではなく，専用の連番変数 `nextSongId`（初期値 `5`）で管理し，新規登録のたびに `+1` する．これにより，削除後や全件削除後に新規登録しても `id` が重複しない．
- **番号（添字）の検証**：`:number` を受け取る4つのルート（詳細・編集・更新・削除）すべてで，共通関数 `parseIndex(raw, list)` により「0以上の整数かつ配列の長さ未満」であることを検証する．不正な値（負数・小数・範囲外・文字列など）の場合は HTTP ステータス `404` と一覧へのリンク付きエラー画面（`views/not_found.ejs`）を返す．
- **HTTPメソッドの統一**：フォーム項目が多いため新規登録・更新には `POST`（`req.body`）を用い，`app.use(express.urlencoded({ extended: true }));` を設定する．削除は授業手本（`keiyo2`）の形式に揃えて `GET` とし，詳細ページを経由して実行する（確認ページは設けず，詳細ページ上でCSSにより削除ボタンの色と配置を分けて誤操作を防ぐ）．
- **二重登録防止**：登録・更新・削除の後は `/song` にリダイレクトする．
- **入力チェックと型変換**：必須チェックや範囲制限はHTMLの属性（`required`，`min`，`max`，`step`）で行い，サーバ側では数値項目（`year`，`rating`）を `Number(...)` で数値型に変換して保存する．任意項目である `album` が空文字の場合は，詳細画面で `未設定` と表示する．

---

## 3. 使用するファイル

ファイル | 役割
-|-
`report.js` | サーバ本体（全3システムとトップページのルーティング・データ保持）
`views/index.ejs` | トップページ（3システムへの入口）
`views/not_found.ejs` | 404エラー画面（3システム共通）
`views/song.ejs` | お気に入り楽曲リストの一覧表示テンプレート
`views/song_detail.ejs` | お気に入り楽曲リストの詳細表示テンプレート（編集・削除・一覧に戻るリンク付き）
`views/song_edit.ejs` | お気に入り楽曲リストの編集フォームテンプレート
`public/song_new.html` | お気に入り楽曲リストの新規登録フォーム（静的HTML）
`public/report.css` | 全画面共通のスタイルシート

---

## 4. データ構造

### 変数名

- データ配列：`songs`
- 次のIDを保持する変数：`nextSongId`（初期値：`5`）

### スキーマ

項目名 | 型 | 内容
-|-|-
`id` | 数値 | 曲のID（自動採番，編集不可）
`title` | 文字列 | 曲名
`artist` | 文字列 | アーティスト
`album` | 文字列 | 収録アルバム（空欄可）
`year` | 数値 | 発売年
`genre` | 文字列 | ジャンル
`rating` | 数値 | お気に入り度（1〜5の整数）

### 初期データ（4件）

`id` | `title` | `artist` | `album` | `year` | `genre` | `rating`
-|-|-|-|-|-|-
1 | 夜に駆ける | YOASOBI | THE BOOK | 2019 | J-POP | 5
2 | 怪獣の花唄 | Vaundy | strobo | 2020 | ロック | 5
3 | KICK BACK | 米津玄師 | LOST CORNER | 2022 | ロック | 4
4 | Bling-Bang-Bang-Born | Creepy Nuts | （空文字） | 2024 | ヒップホップ | 4

---

## 5. ページ遷移

```mermaid
stateDiagram-v2
state "GET /" as top
state "GET /song" as list
state "GET /song/:number" as detail
state "GET /song/create" as create
state "GET /public/song_new.html" as newform
state "POST /song" as add
state "GET /song/edit/:number" as edit
state "POST /song/update/:number" as update
state "GET /song/delete/:number" as delete
state "404 (not_found.ejs)" as notfound

[*] --> top
top --> list : 「楽曲リストを開く」をクリック
list --> top : サイトタイトルをクリック
list --> detail : 曲名をクリック
list --> create : 「新しい曲を追加」をクリック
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
notfound --> list : 「お気に入り楽曲リストの一覧に戻る」をクリック
notfound --> top : 「トップページに戻る」をクリック
```

※ 全画面の上部ナビゲーションから `/`（トップ），`/book`，`/game`，`/song` へ移動できる．

---

## 6. HTTPメソッドとリソース名一覧

機能 | メソッド | リソース名 | 内容 | 処理後に表示する内容
-|-|-|-|-
トップページ | GET | `/` | 3システムへの入口を表示する | トップページ（`views/index.ejs`）
一覧 | GET | `/song` | 曲の一覧を表示する | 一覧ページ（`views/song.ejs`）
新規登録（フォーム） | GET | `/song/create` | 新規登録フォームへリダイレクトする | `/public/song_new.html`
新規登録（処理） | POST | `/song` | 曲のデータを追加する | `/song` へリダイレクト
詳細表示 | GET | `/song/:number` | `number` 番目の曲の詳細を表示する | 詳細ページ（`views/song_detail.ejs`）または404画面
編集（フォーム） | GET | `/song/edit/:number` | `number` 番目の曲の編集フォームを表示する | 編集ページ（`views/song_edit.ejs`）または404画面
更新（処理） | POST | `/song/update/:number` | `number` 番目の曲のデータを更新する | `/song` へリダイレクトまたは404画面
削除（処理） | GET | `/song/delete/:number` | `number` 番目の曲のデータを削除する | `/song` へリダイレクトまたは404画面

- `:number` は配列 `songs` の添字（0から始まる整数）であり，データの `id` とは別物である．
- `report.js` 内では `/song/create`，`/song/edit/:number`，`/song/delete/:number` を `/song/:number` より前に定義し，固定パスが `:number` として解釈されないようにしている．

---

## 7. リクエストボディのパラメータ一覧

新規登録（`POST /song`）および更新（`POST /song/update/:number`）で共通のパラメータを送信する（ページ遷移図の `(1)`，`(2)`）．

パラメータ名 | 入力欄（`type`） | 必須／任意 | 内容 | 値・制約 | 新規時の初期値
-|-|-|-|-|-
`title` | `text` | 必須 | 曲名 | 文字列（`required`） | 空欄
`artist` | `text` | 必須 | アーティスト | 文字列（`required`） | 空欄
`album` | `text` | 任意 | 収録アルバム | 文字列（空欄可） | 空欄
`year` | `number` | 必須 | 発売年 | 1900〜2030の整数（`min="1900" max="2030" step="1" required`） | 空欄
`genre` | `text` | 必須 | ジャンル | 文字列（例：J-POP，ロック，`required`） | 空欄
`rating` | `radio` | 必須 | お気に入り度 | `1`／`2`／`3`／`4`／`5`（`required`） | `3`

---

## 8. リソースごとの機能の詳細

### トップページ `GET /`

- `books.length`，`games.length`，`songs.length` を `views/index.ejs` に渡して表示する．
- 各システムの概要と登録件数，各一覧ページへのリンクを表示する．

### 一覧 `GET /song`

- 配列 `songs` を `{ data: songs }` として `views/song.ejs` に渡す．
- 登録件数（「全 ○ 件」）と新規登録（`/song/create`）へのリンクを表示する．
- データが1件以上ある場合は，表形式で `id`，`title`（`/song/:number` へのリンク），`artist` を表示する．
- データが0件の場合は空の表を出さず，「登録されている曲はありません」の案内文を表示する．

### 新規登録（フォーム） `GET /song/create`

- `/public/song_new.html` へリダイレクトする．
- フォームの送信先は `POST /song` とする．
- `rating` は `3` を初期選択にする．`album` はシングル曲などアルバム未収録の曲も登録できるよう任意入力としている．
- 一覧ページ（`/song`）へ戻るリンクを配置する．

### 新規登録（処理） `POST /song`

- `req.body` から `title`，`artist`，`album`，`year`，`genre`，`rating` を受け取る．
- `year` と `rating` は `Number(...)` で数値型に変換する．
- `id` に `nextSongId` を設定してオブジェクトを作成し，`nextSongId` を `+1` したうえで `songs.push(...)` で末尾に追加する．
- 処理後は `/song` へリダイレクトする．

### 詳細表示 `GET /song/:number`

- `parseIndex(req.params.number, songs)` で番号を検証する．無効な場合は HTTP 404 で `views/not_found.ejs` を返す．
- 有効な場合は `{ number: index, data: songs[index] }` を `views/song_detail.ejs` に渡す．
- 全項目（`id`，`title`，`artist`，`album`［空文字の場合は `未設定` と表示］，`year`［単位：`年`］，`genre`，`rating`［表記：`○ / 5`］）を表形式で表示する．
- 編集（`/song/edit/:number`），一覧に戻る（`/song`），削除（`/song/delete/:number`）のリンクを配置する．

### 編集（フォーム） `GET /song/edit/:number`

- `parseIndex(req.params.number, songs)` で番号を検証する．無効な場合は HTTP 404 で `views/not_found.ejs` を返す．
- 有効な場合は `{ number: index, data: songs[index] }` を `views/song_edit.ejs` に渡す．
- `id` は表示のみ（変更不可）とし，各入力欄に現在値を初期値として設定する．`rating` のラジオボタンは現在値と一致する選択肢に `checked` を付与する．
- フォームの送信先は `POST /song/update/:number` とし，「詳細に戻る（`/song/:number`）」と「一覧に戻る（`/song`）」のリンクを配置する．

### 更新（処理） `POST /song/update/:number`

- `parseIndex(req.params.number, songs)` で番号を検証する．無効な場合は HTTP 404 で `views/not_found.ejs` を返す．
- `songs[index]` の `title`，`artist`，`album`，`year`（`Number` 変換），`genre`，`rating`（`Number` 変換）を `req.body` の値で上書きする．`id` は変更しない．
- 処理後は `/song` へリダイレクトする．

### 削除（処理） `GET /song/delete/:number`

- `parseIndex(req.params.number, songs)` で番号を検証する．無効な場合は HTTP 404 で `views/not_found.ejs` を返す．
- `songs.splice(index, 1)` で対象データを配列から削除する．
- 処理後は `/song` へリダイレクトする．
