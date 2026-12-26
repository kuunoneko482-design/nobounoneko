# 開発者向け仕様書：読書記録（`/book`）

## 1. 概要

読んだ本や読みたい本を一覧・詳細表示し，新規登録・編集・削除を行うWebアプリケーションである．
授業で作った京葉線データベースアプリ（`keiyo2`）と同じ形をベースにしており，1つのサーバ（`report.js`）上で動かす3システム（`/book`，`/game`，`/song`）の1つとしてリソース名とページ遷移を統一している．

- ソースコード（GitHub）：<https://github.com/kuunoneko482-design/nobounoneko>
- 関連仕様書：
  - [開発者向け仕様書：ゲームライブラリ（/game）](dev_game.md)
  - [開発者向け仕様書：お気に入り楽曲リスト（/song）](dev_song.md)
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
HTMLの `min` / `max` / `step` 属性 | `public/book_new.html`，`views/book_edit.ejs` | `type="number"` の入力欄に最小値・最大値・刻み幅を指定するHTML標準属性． | ページ数に負数や小数などの不正な値が入るのをブラウザ側で防ぐために採用した．
CSS Flexbox（`display: flex` 等） | `public/report.css` | 要素を横並び・左右両端揃えなどで配置するCSSレイアウト機能． | 詳細画面で「編集」「一覧に戻る」を左側に，「削除」を右端に離して配置し，誤クリックを防ぐために採用した．

## 2. 設計方針

- `report.js` 1つ（ポート8080）でトップページ `/` と3システム（`/book`，`/game`，`/song`）をまとめて動かす．
- `report.js` の先頭に `"use strict";` を付ける．
- データはプログラム内の配列 `books` に記録する．サーバを終了すると初期状態に戻る．
- 新規登録時の `id` は配列の長さではなく変数 `nextBookId`（初期値5）で管理し，追加のたびに1増やす．削除後や全件削除後に追加しても `id` が重複しないようにするためである．
- `:number` を受け取る4つのルート（詳細・編集・更新・削除）では，`parseIndex(raw, list)` で「0以上の整数かつ配列の長さ未満」か確認する．外れた場合は HTTP 404 で `views/not_found.ejs` を返す．
- 新規登録と更新は項目が多いので `POST`（`req.body`）を使う．削除は手本（`keiyo2`）に揃えて `GET` とし，詳細ページから実行する（確認ページは作らない）．
- 登録・更新・削除の後は `/book` にリダイレクトし，再読み込みによる二重登録を防ぐ．
- 入力チェックはHTMLの属性（`required`，`min`，`max`，`step`）で行い，サーバ側では数値項目（`pages`，`rating`）を `Number()` で数値に変換する．

## 3. 使用するファイル

ファイル | 役割
-|-
`report.js` | サーバ本体（全3システムとトップページの処理・データ）
`views/index.ejs` | トップページ（システム一覧）
`views/not_found.ejs` | 404エラー画面（3システム共通）
`views/book.ejs` | 読書記録の一覧
`views/book_detail.ejs` | 読書記録の詳細（編集・削除・一覧に戻るリンク付き）
`views/book_edit.ejs` | 読書記録の編集フォーム
`public/book_new.html` | 読書記録の新規登録フォーム
`public/report.css` | 共通のスタイルシート

## 4. データ構造

配列名は `books`，次のIDを持つ変数名は `nextBookId`（初期値 `5`）とする．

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
top --> list : 「読書記録」をクリック
list --> top : 「トップ」をクリック
list --> detail : タイトルをクリック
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
notfound --> list : 「読書記録の一覧に戻る」をクリック
notfound --> top : 「トップに戻る」をクリック
```

各画面の上部ナビゲーションから `/`（トップ），`/book`，`/game`，`/song` へ移動できる．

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

`:number` は配列 `books` の添字（0から始まる整数）であり，データの `id` とは別物である．
`/book/create`，`/book/edit/:number`，`/book/delete/:number` は `/book/:number` より前に定義する．

## 7. リクエストボディのパラメータ一覧

新規登録（`POST /book`）と更新（`POST /book/update/:number`）で同じパラメータを送る（遷移図の `(1)`，`(2)`）．

パラメータ名 | 入力欄（`type`） | 必須／任意 | 内容 | 値・制約 | 新規時の初期値
-|-|-|-|-|-
`title` | `text` | 必須 | タイトル | 文字列（`required`） | 空欄
`author` | `text` | 必須 | 著者 | 文字列（`required`） | 空欄
`publisher` | `text` | 必須 | 出版社 | 文字列（`required`） | 空欄
`pages` | `number` | 必須 | ページ数 | 1〜10000の整数（`min="1" max="10000" step="1" required`） | 空欄
`status` | `radio` | 必須 | 状態 | `未読`／`読書中`／`読了`（`required`） | `未読`
`rating` | `radio` | 必須 | 評価 | `1`／`2`／`3`／`4`／`5`（`required`） | `3`

## 8. リソースごとの機能の詳細

### トップページ `GET /`

- `books.length`，`games.length`，`songs.length` を `views/index.ejs` に渡し，各システムへのリンクと登録件数を表示する．

### 一覧 `GET /book`

- 配列 `books` を `{ data: books }` として `views/book.ejs` に渡す．
- 登録件数（「全 ○ 件」）と，表形式で `id`，`title`（`/book/:number` へのリンク），`author` を表示する．
- 0件のときは表を出さず，「登録されている本はありません．」と表示する．
- 下部に新規登録（`/book/create`）へのリンクを置く．

### 新規登録（フォーム） `GET /book/create`

- `/public/book_new.html` へリダイレクトする．
- フォームの送信先は `POST /book` とする．`status` は `未読`，`rating` は `3` を初期選択にする．
- 一覧（`/book`）に戻るリンクを置く．

### 新規登録（処理） `POST /book`

- `req.body` から各項目を受け取り，`pages` と `rating` は `Number()` で数値に変換する．
- `id` に `nextBookId` を入れて `books.push()` で追加し，`nextBookId` を1増やす．
- 処理後は `/book` へリダイレクトする．

### 詳細表示 `GET /book/:number`

- `parseIndex(req.params.number, books)` で番号を確認し，無効なら HTTP 404 で `views/not_found.ejs` を返す．
- 有効なら `{ number: index, data: books[index] }` を `views/book_detail.ejs` に渡して全項目を表示する（配列添字は `data.id` と混同しないよう `number` で渡す）．
- ページ数には「ページ」，評価には「/ 5」を付けて表示する．
- 編集（`/book/edit/:number`），一覧に戻る（`/book`），削除（`/book/delete/:number`）へのリンクを置く．

### 編集（フォーム） `GET /book/edit/:number`

- `parseIndex(req.params.number, books)` で番号を確認し，無効なら HTTP 404 で `views/not_found.ejs` を返す．
- 有効なら `{ number: index, data: books[index] }` を `views/book_edit.ejs` に渡す．
- `id` は表示のみ（変更不可）とし，各入力欄に現在値を入れる．`status` と `rating` のラジオボタンは現在値に一致する項目へ `checked` を付ける．
- 送信先は `POST /book/update/:number` とし，「詳細に戻る（`/book/:number`）」と「一覧に戻る（`/book`）」のリンクを置く．

### 更新（処理） `POST /book/update/:number`

- `parseIndex(req.params.number, books)` で番号を確認し，無効なら HTTP 404 で `views/not_found.ejs` を返す．
- `books[index]` の各項目を `req.body` の値で上書きする（`pages` と `rating` は `Number()` 変換）．`id` は変更しない．
- 処理後は `/book` へリダイレクトする．

### 削除（処理） `GET /book/delete/:number`

- `parseIndex(req.params.number, books)` で番号を確認し，無効なら HTTP 404 で `views/not_found.ejs` を返す．
- `books.splice(index, 1)` で配列から削除し，`/book` へリダイレクトする．
