# 開発者向け仕様書：ゲームライブラリ（`/game`）

## 1. 概要

遊んだゲームや遊びたいゲームを一覧・詳細表示し，新規登録・編集・削除を行うWebアプリケーションである．
授業で作った京葉線データベースアプリ（`keiyo2`）と同じ形をベースにしており，1つのサーバ（`report.js`）上で動かす3システム（`/book`，`/game`，`/song`）の1つとしてリソース名とページ遷移を統一している．

- ソースコード（GitHub）：<https://github.com/kuunoneko482-design/nobounoneko>
- 関連仕様書：
  - [開発者向け仕様書：読書記録（/book）](dev_book.md)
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
HTMLの `min` / `max` / `step` / `placeholder` 属性 | `public/game_new.html`，`views/game_edit.ejs` | 数値入力欄の最小値・最大値・刻み幅の制限と，テキスト欄の入力例表示を行うHTML標準属性． | 発売年やプレイ時間に不正な値が入るのを防ぎ，機種やジャンルの入力例を分かりやすく示すために採用した．
CSS Flexbox（`display: flex` 等） | `public/report.css` | 要素を横並び・左右両端揃えなどで配置するCSSレイアウト機能． | 詳細画面で「編集」「一覧に戻る」を左側に，「削除」を右端に離して配置し，誤クリックを防ぐために採用した．

## 2. 設計方針

- `report.js` 1つ（ポート8080）でトップページ `/` と3システム（`/book`，`/game`，`/song`）をまとめて動かす．
- `report.js` の先頭に `"use strict";` を付ける．
- データはプログラム内の配列 `games` に記録する．サーバを終了すると初期状態に戻る．
- 新規登録時の `id` は配列の長さではなく変数 `nextGameId`（初期値5）で管理し，追加のたびに1増やす．削除後や全件削除後に追加しても `id` が重複しないようにするためである．
- `:number` を受け取る4つのルート（詳細・編集・更新・削除）では，`parseIndex(raw, list)` で「0以上の整数かつ配列の長さ未満」か確認する．外れた場合は HTTP 404 で `views/not_found.ejs` を返す．
- 新規登録と更新は項目が多いので `POST`（`req.body`）を使う．削除は手本（`keiyo2`）に揃えて `GET` とし，詳細ページから実行する（確認ページは作らない）．
- 登録・更新・削除の後は `/game` にリダイレクトし，再読み込みによる二重登録を防ぐ．
- 入力チェックはHTMLの属性（`required`，`min`，`max`，`step`）で行い，サーバ側では数値項目（`year`，`hours`）を `Number()` で数値に変換する．

## 3. 使用するファイル

ファイル | 役割
-|-
`report.js` | サーバ本体（全3システムとトップページの処理・データ）
`views/index.ejs` | トップページ（システム一覧）
`views/not_found.ejs` | 404エラー画面（3システム共通）
`views/game.ejs` | ゲームライブラリの一覧
`views/game_detail.ejs` | ゲームライブラリの詳細（編集・削除・一覧に戻るリンク付き）
`views/game_edit.ejs` | ゲームライブラリの編集フォーム
`public/game_new.html` | ゲームライブラリの新規登録フォーム
`public/report.css` | 共通のスタイルシート

## 4. データ構造

配列名は `games`，次のIDを持つ変数名は `nextGameId`（初期値 `5`）とする．

項目名 | 型 | 内容
-|-|-
`id` | 数値 | ゲームID（自動採番，編集不可）
`title` | 文字列 | タイトル
`platform` | 文字列 | 機種（Switch，PC など）
`genre` | 文字列 | ジャンル
`year` | 数値 | 発売年
`hours` | 数値 | プレイ時間（時間，整数）
`status` | 文字列 | 状態（`未プレイ`／`プレイ中`／`クリア`）

### 初期データ（4件）

`id` | `title` | `platform` | `genre` | `year` | `hours` | `status`
-|-|-|-|-|-|-
1 | ゼルダの伝説 ティアーズ オブ ザ キングダム | Switch | アクションアドベンチャー | 2023 | 120 | クリア
2 | ELDEN RING | PC | アクションRPG | 2022 | 85 | プレイ中
3 | ペルソナ5 ザ・ロイヤル | Switch | RPG | 2022 | 110 | クリア
4 | ホロウナイト | PC | アクション | 2017 | 0 | 未プレイ

## 5. ページ遷移

```mermaid
stateDiagram-v2
state "GET /" as top
state "GET /game" as list
state "GET /game/:number" as detail
state "GET /game/create" as create
state "GET /public/game_new.html" as newform
state "POST /game" as add
state "GET /game/edit/:number" as edit
state "POST /game/update/:number" as update
state "GET /game/delete/:number" as delete
state "404 (not_found.ejs)" as notfound

[*] --> top
top --> list : 「ゲームライブラリ」をクリック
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
notfound --> list : 「ゲームライブラリの一覧に戻る」をクリック
notfound --> top : 「トップに戻る」をクリック
```

各画面の上部ナビゲーションから `/`（トップ），`/book`，`/game`，`/song` へ移動できる．

## 6. HTTPメソッドとリソース名一覧

機能 | メソッド | リソース名 | 内容 | 処理後に表示する内容
-|-|-|-|-
トップページ | GET | `/` | 3システムへの入口を表示する | トップページ（`views/index.ejs`）
一覧 | GET | `/game` | ゲームの一覧を表示する | 一覧ページ（`views/game.ejs`）
新規登録（フォーム） | GET | `/game/create` | 新規登録フォームへリダイレクトする | `/public/game_new.html`
新規登録（処理） | POST | `/game` | ゲームのデータを追加する | `/game` へリダイレクト
詳細表示 | GET | `/game/:number` | `number` 番目のゲームの詳細を表示する | 詳細ページ（`views/game_detail.ejs`）または404画面
編集（フォーム） | GET | `/game/edit/:number` | `number` 番目のゲームの編集フォームを表示する | 編集ページ（`views/game_edit.ejs`）または404画面
更新（処理） | POST | `/game/update/:number` | `number` 番目のゲームのデータを更新する | `/game` へリダイレクトまたは404画面
削除（処理） | GET | `/game/delete/:number` | `number` 番目のゲームのデータを削除する | `/game` へリダイレクトまたは404画面

`:number` は配列 `games` の添字（0から始まる整数）であり，データの `id` とは別物である．
`/game/create`，`/game/edit/:number`，`/game/delete/:number` は `/game/:number` より前に定義する．

## 7. リクエストボディのパラメータ一覧

新規登録（`POST /game`）と更新（`POST /game/update/:number`）で同じパラメータを送る（遷移図の `(1)`，`(2)`）．

パラメータ名 | 入力欄（`type`） | 必須／任意 | 内容 | 値・制約 | 新規時の初期値
-|-|-|-|-|-
`title` | `text` | 必須 | タイトル | 文字列（`required`） | 空欄
`platform` | `text` | 必須 | 機種 | 文字列（例：Switch，PC，`required`） | 空欄
`genre` | `text` | 必須 | ジャンル | 文字列（例：RPG，`required`） | 空欄
`year` | `number` | 必須 | 発売年 | 1970〜2030の整数（`min="1970" max="2030" step="1" required`） | 空欄
`hours` | `number` | 必須 | プレイ時間（時間） | 0〜10000の整数（`min="0" max="10000" step="1" required`） | `0`
`status` | `radio` | 必須 | 状態 | `未プレイ`／`プレイ中`／`クリア`（`required`） | `未プレイ`

## 8. リソースごとの機能の詳細

### トップページ `GET /`

- `books.length`，`games.length`，`songs.length` を `views/index.ejs` に渡し，各システムへのリンクと登録件数を表示する．

### 一覧 `GET /game`

- 配列 `games` を `{ data: games }` として `views/game.ejs` に渡す．
- 登録件数（「全 ○ 件」）と，表形式で `id`，`title`（`/game/:number` へのリンク），`platform` を表示する．
- 0件のときは表を出さず，「登録されているゲームはありません．」と表示する．
- 下部に新規登録（`/game/create`）へのリンクを置く．

### 新規登録（フォーム） `GET /game/create`

- `/public/game_new.html` へリダイレクトする．
- フォームの送信先は `POST /game` とする．`hours` は `0`，`status` は `未プレイ` を初期値にする．
- 一覧（`/game`）に戻るリンクを置く．

### 新規登録（処理） `POST /game`

- `req.body` から各項目を受け取り，`year` と `hours` は `Number()` で数値に変換する．
- `id` に `nextGameId` を入れて `games.push()` で追加し，`nextGameId` を1増やす．
- 処理後は `/game` へリダイレクトする．

### 詳細表示 `GET /game/:number`

- `parseIndex(req.params.number, games)` で番号を確認し，無効なら HTTP 404 で `views/not_found.ejs` を返す．
- 有効なら `{ number: index, data: games[index] }` を `views/game_detail.ejs` に渡して全項目を表示する．
- 発売年には「年」，プレイ時間には「時間」を付けて表示する．
- 編集（`/game/edit/:number`），一覧に戻る（`/game`），削除（`/game/delete/:number`）へのリンクを置く．

### 編集（フォーム） `GET /game/edit/:number`

- `parseIndex(req.params.number, games)` で番号を確認し，無効なら HTTP 404 で `views/not_found.ejs` を返す．
- 有効なら `{ number: index, data: games[index] }` を `views/game_edit.ejs` に渡す．
- `id` は表示のみ（変更不可）とし，各入力欄に現在値を入れる．`status` のラジオボタンは現在値に一致する項目へ `checked` を付ける．
- 送信先は `POST /game/update/:number` とし，「詳細に戻る（`/game/:number`）」と「一覧に戻る（`/game`）」のリンクを置く．

### 更新（処理） `POST /game/update/:number`

- `parseIndex(req.params.number, games)` で番号を確認し，無効なら HTTP 404 で `views/not_found.ejs` を返す．
- `games[index]` の各項目を `req.body` の値で上書きする（`year` と `hours` は `Number()` 変換）．`id` は変更しない．
- 処理後は `/game` へリダイレクトする．

### 削除（処理） `GET /game/delete/:number`

- `parseIndex(req.params.number, games)` で番号を確認し，無効なら HTTP 404 で `views/not_found.ejs` を返す．
- `games.splice(index, 1)` で配列から削除し，`/game` へリダイレクトする．
