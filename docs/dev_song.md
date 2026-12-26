# 開発者向け仕様書：お気に入り楽曲リスト（`/song`）

## 1. 概要

好きな曲を一覧・詳細表示し，新規登録・編集・削除を行うWebアプリケーションである．
授業で作った京葉線データベースアプリ（`keiyo2`）と同じ形をベースにしており，1つのサーバ（`report.js`）上で動かす3システム（`/book`，`/game`，`/song`）の1つとしてリソース名とページ遷移を統一している．

- ソースコード（GitHub）：<https://github.com/kuunoneko482-design/nobounoneko>
- 関連仕様書：
  - [開発者向け仕様書：読書記録（/book）](dev_book.md)
  - [開発者向け仕様書：ゲームライブラリ（/game）](dev_game.md)
  - [管理者向け仕様書](admin.md)
  - [利用者向け仕様書（読書記録）](user_book.md)

### 使用する技術

- Node.js
- Express 4
- EJS
- HTML / CSS

Reactなどのフレームワークは使用していない．

### 授業で説明していない技術の概要と採用理由

基本構成は授業で扱った技術（Node.js / Express / EJS / HTML / CSS）だが，エラー防止と起動の安定性のため，JavaScriptおよびExpressの以下の機能を追加で使用している．

技術・記述 | 使用箇所 | 概要 | 採用理由
-|-|-|-
正規表現（`/^\d+$/.test(raw)`） | `report.js` 12行目 | 文字列が「先頭から末尾まで数字（0〜9）のみ」であるかを判定するJavaScript標準機能． | URLの `:number` に負数（`-1`），小数（`1.5`），文字列（`abc`）などが渡されたとき，手本（`app5.js`）のままでは500エラーや `splice` による誤削除が起きるため，0以上の整数だけを通す目的で採用した．
`res.status(404)` | `report.js` 24行目 | ExpressのレスポンスにHTTPステータスコード（404 Not Found）を設定するメソッド． | 存在しない番号にアクセスされたときに，正常応答（200）ではなく「データが存在しない」ことを正しく伝えつつエラー画面（`views/not_found.ejs`）を返すために採用した．
`app.set("views", __dirname + "/views")` | `report.js` 6行目 | ExpressがEJSテンプレートを探すディレクトリを，`report.js` があるフォルダ基準で明示する設定． | 既定ではコマンド実行時のカレントディレクトリ基準になるため，親ディレクトリなど別フォルダから `node webpro_06/report.js` で起動してもテンプレートを見失わないようにするため採用した．
HTMLの `min` / `max` / `step` / `placeholder` 属性 | `public/song_new.html`，`views/song_edit.ejs` | 数値入力欄の最小値・最大値・刻み幅の制限と，テキスト欄の入力例表示を行うHTML標準属性． | 発売年に不正な値が入るのを防ぎ，ジャンルの入力例を分かりやすく示すために採用した．
CSS Flexbox（`display: flex` 等） | `public/report.css` | 要素を横並び・左右両端揃えなどで配置するCSSレイアウト機能． | 詳細画面で「編集」「一覧に戻る」を左側に，「削除」を右端に離して配置し，誤クリックを防ぐために採用した．

## 2. 設計方針

- `report.js` 1つ（ポート8080）でトップページ `/` と3システム（`/book`，`/game`，`/song`）をまとめて動かす．
- `report.js` の先頭に `"use strict";` を付ける．
- データはプログラム内の配列 `songs` に記録する．サーバを終了すると初期状態に戻る．
- 新規登録時の `id` は配列の長さではなく変数 `nextSongId`（初期値5）で管理し，追加のたびに1増やす．削除後や全件削除後に追加しても `id` が重複しないようにするためである．
- `:number` を受け取る4つのルート（詳細・編集・更新・削除）では，`parseIndex(raw, list)` で「0以上の整数かつ配列の長さ未満」か確認する．外れた場合は HTTP 404 で `views/not_found.ejs` を返す．
- 新規登録と更新は項目が多いので `POST`（`req.body`）を使う．削除は手本（`keiyo2`）に揃えて `GET` とし，詳細ページから実行する（確認ページは作らない）．
- 登録・更新・削除の後は `/song` にリダイレクトし，再読み込みによる二重登録を防ぐ．
- 入力チェックはHTMLの属性（`required`，`min`，`max`，`step`）で行い，サーバ側では数値項目（`year`，`rating`）を `Number()` で数値に変換する．任意項目の `album` が空のときは詳細画面で `未設定` と表示する．

## 3. 使用するファイル

ファイル | 役割
-|-
`report.js` | サーバ本体（全3システムとトップページの処理・データ）
`views/index.ejs` | トップページ（システム一覧）
`views/not_found.ejs` | 404エラー画面（3システム共通）
`views/song.ejs` | お気に入り楽曲リストの一覧
`views/song_detail.ejs` | お気に入り楽曲リストの詳細（編集・削除・一覧に戻るリンク付き）
`views/song_edit.ejs` | お気に入り楽曲リストの編集フォーム
`public/song_new.html` | お気に入り楽曲リストの新規登録フォーム
`public/report.css` | 共通のスタイルシート

## 4. データ構造

配列名は `songs`，次のIDを持つ変数名は `nextSongId`（初期値 `5`）とする．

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
top --> list : 「お気に入り楽曲リスト」をクリック
list --> top : 「トップ」をクリック
list --> detail : 曲名をクリック
list --> create : 「追加」をクリック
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
notfound --> top : 「トップに戻る」をクリック
```

各画面の上部ナビゲーションから `/`（トップ），`/book`，`/game`，`/song` へ移動できる．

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

`:number` は配列 `songs` の添字（0から始まる整数）であり，データの `id` とは別物である．
`/song/create`，`/song/edit/:number`，`/song/delete/:number` は `/song/:number` より前に定義する．

## 7. リクエストボディのパラメータ一覧

新規登録（`POST /song`）と更新（`POST /song/update/:number`）で同じパラメータを送る（遷移図の `(1)`，`(2)`）．

パラメータ名 | 入力欄（`type`） | 必須／任意 | 内容 | 値・制約 | 新規時の初期値
-|-|-|-|-|-
`title` | `text` | 必須 | 曲名 | 文字列（`required`） | 空欄
`artist` | `text` | 必須 | アーティスト | 文字列（`required`） | 空欄
`album` | `text` | 任意 | 収録アルバム | 文字列（空欄可） | 空欄
`year` | `number` | 必須 | 発売年 | 1900〜2030の整数（`min="1900" max="2030" step="1" required`） | 空欄
`genre` | `text` | 必須 | ジャンル | 文字列（例：J-POP，ロック，`required`） | 空欄
`rating` | `radio` | 必須 | お気に入り度 | `1`／`2`／`3`／`4`／`5`（`required`） | `3`

## 8. リソースごとの機能の詳細

### トップページ `GET /`

- `books.length`，`games.length`，`songs.length` を `views/index.ejs` に渡し，各システムへのリンクと登録件数を表示する．

### 一覧 `GET /song`

- 配列 `songs` を `{ data: songs }` として `views/song.ejs` に渡す．
- 登録件数（「全 ○ 件」）と，表形式で `id`，`title`（`/song/:number` へのリンク），`artist` を表示する．
- 0件のときは表を出さず，「登録されている曲はありません．」と表示する．
- 下部に新規登録（`/song/create`）へのリンクを置く．

### 新規登録（フォーム） `GET /song/create`

- `/public/song_new.html` へリダイレクトする．
- フォームの送信先は `POST /song` とする．`rating` は `3` を初期選択にし，`album` は空欄可とする．
- 一覧（`/song`）に戻るリンクを置く．

### 新規登録（処理） `POST /song`

- `req.body` から各項目を受け取り，`year` と `rating` は `Number()` で数値に変換する．
- `id` に `nextSongId` を入れて `songs.push()` で追加し，`nextSongId` を1増やす．
- 処理後は `/song` へリダイレクトする．

### 詳細表示 `GET /song/:number`

- `parseIndex(req.params.number, songs)` で番号を確認し，無効なら HTTP 404 で `views/not_found.ejs` を返す．
- 有効なら `{ number: index, data: songs[index] }` を `views/song_detail.ejs` に渡して全項目を表示する．
- `album` が空のときは「未設定」と表示する．発売年には「年」，お気に入り度には「/ 5」を付けて表示する．
- 編集（`/song/edit/:number`），一覧に戻る（`/song`），削除（`/song/delete/:number`）へのリンクを置く．

### 編集（フォーム） `GET /song/edit/:number`

- `parseIndex(req.params.number, songs)` で番号を確認し，無効なら HTTP 404 で `views/not_found.ejs` を返す．
- 有効なら `{ number: index, data: songs[index] }` を `views/song_edit.ejs` に渡す．
- `id` は表示のみ（変更不可）とし，各入力欄に現在値を入れる．`rating` のラジオボタンは現在値に一致する項目へ `checked` を付ける．
- 送信先は `POST /song/update/:number` とし，「詳細に戻る（`/song/:number`）」と「一覧に戻る（`/song`）」のリンクを置く．

### 更新（処理） `POST /song/update/:number`

- `parseIndex(req.params.number, songs)` で番号を確認し，無効なら HTTP 404 で `views/not_found.ejs` を返す．
- `songs[index]` の各項目を `req.body` の値で上書きする（`year` と `rating` は `Number()` 変換）．`id` は変更しない．
- 処理後は `/song` へリダイレクトする．

### 削除（処理） `GET /song/delete/:number`

- `parseIndex(req.params.number, songs)` で番号を確認し，無効なら HTTP 404 で `views/not_found.ejs` を返す．
- `songs.splice(index, 1)` で配列から削除し，`/song` へリダイレクトする．
