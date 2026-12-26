# 開発者向け仕様書：ゲームライブラリ（`/game`）

## 1. 概要

本システム「ゲームライブラリ」は，遊んだゲームや遊びたいゲームを一覧・詳細表示し，新規登録・編集・削除を行うWebアプリケーションである．
授業の手本である京葉線データベースアプリ（`keiyo2`）をベースに，同一サーバ（`report.js`）上で動作する3つのシステム（`/book`，`/game`，`/song`）の1つとして統一されたリソース名・ページ遷移で実装している．

本書は，本プログラムの保守・改良を行う開発者に向けて，サーバ構成，データ構造，ページ遷移，HTTPメソッドとリソース名，各機能の詳細をまとめたものである．

- ソースコード（GitHub）：<https://github.com/kuunoneko482-design/nobounoneko>
- 関連仕様書：
  - [開発者向け仕様書：読書記録（/book）](dev_book.md)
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
- **データ保持**：データはサーバプログラム内の配列変数 `games` に保持する（データベースは使用しない）．サーバを終了すると初期状態に戻る．
- **IDの採番**：配列の長さではなく，専用の連番変数 `nextGameId`（初期値 `5`）で管理し，新規登録のたびに `+1` する．これにより，削除後や全件削除後に新規登録しても `id` が重複しない．
- **番号（添字）の検証**：`:number` を受け取る4つのルート（詳細・編集・更新・削除）すべてで，共通関数 `parseIndex(raw, list)` により「0以上の整数かつ配列の長さ未満」であることを検証する．不正な値（負数・小数・範囲外・文字列など）の場合は HTTP ステータス `404` と一覧へのリンク付きエラー画面（`views/not_found.ejs`）を返す．
- **HTTPメソッドの統一**：フォーム項目が多いため新規登録・更新には `POST`（`req.body`）を用い，`app.use(express.urlencoded({ extended: true }));` を設定する．削除は授業手本（`keiyo2`）の形式に揃えて `GET` とし，詳細ページを経由して実行する（確認ページは設けず，詳細ページ上でCSSにより削除ボタンの色と配置を分けて誤操作を防ぐ）．
- **二重登録防止**：登録・更新・削除の後は `/game` にリダイレクトする．
- **入力チェックと型変換**：必須チェックや範囲制限はHTMLの属性（`required`，`min`，`max`，`step`）で行い，サーバ側では数値項目（`year`，`hours`）を `Number(...)` で数値型に変換して保存する．

---

## 3. 使用するファイル

ファイル | 役割
-|-
`report.js` | サーバ本体（全3システムとトップページのルーティング・データ保持）
`views/index.ejs` | トップページ（3システムへの入口）
`views/not_found.ejs` | 404エラー画面（3システム共通）
`views/game.ejs` | ゲームライブラリの一覧表示テンプレート
`views/game_detail.ejs` | ゲームライブラリの詳細表示テンプレート（編集・削除・一覧に戻るリンク付き）
`views/game_edit.ejs` | ゲームライブラリの編集フォームテンプレート
`public/game_new.html` | ゲームライブラリの新規登録フォーム（静的HTML）
`public/report.css` | 全画面共通のスタイルシート

---

## 4. データ構造

### 変数名

- データ配列：`games`
- 次のIDを保持する変数：`nextGameId`（初期値：`5`）

### スキーマ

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

---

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
top --> list : 「ゲームライブラリを開く」をクリック
list --> top : サイトタイトルをクリック
list --> detail : タイトルをクリック
list --> create : 「新しいゲームを追加」をクリック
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
notfound --> top : 「トップページに戻る」をクリック
```

※ 全画面の上部ナビゲーションから `/`（トップ），`/book`，`/game`，`/song` へ移動できる．

---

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

- `:number` は配列 `games` の添字（0から始まる整数）であり，データの `id` とは別物である．
- `report.js` 内では `/game/create`，`/game/edit/:number`，`/game/delete/:number` を `/game/:number` より前に定義し，固定パスが `:number` として解釈されないようにしている．

---

## 7. リクエストボディのパラメータ一覧

新規登録（`POST /game`）および更新（`POST /game/update/:number`）で共通のパラメータを送信する（ページ遷移図の `(1)`，`(2)`）．

パラメータ名 | 入力欄（`type`） | 必須／任意 | 内容 | 値・制約 | 新規時の初期値
-|-|-|-|-|-
`title` | `text` | 必須 | タイトル | 文字列（`required`） | 空欄
`platform` | `text` | 必須 | 機種 | 文字列（例：Switch，PC，`required`） | 空欄
`genre` | `text` | 必須 | ジャンル | 文字列（例：RPG，`required`） | 空欄
`year` | `number` | 必須 | 発売年 | 1970〜2030の整数（`min="1970" max="2030" step="1" required`） | 空欄
`hours` | `number` | 必須 | プレイ時間（時間） | 0〜10000の整数（`min="0" max="10000" step="1" required`） | `0`
`status` | `radio` | 必須 | 状態 | `未プレイ`／`プレイ中`／`クリア`（`required`） | `未プレイ`

---

## 8. リソースごとの機能の詳細

### トップページ `GET /`

- `books.length`，`games.length`，`songs.length` を `views/index.ejs` に渡して表示する．
- 各システムの概要と登録件数，各一覧ページへのリンクを表示する．

### 一覧 `GET /game`

- 配列 `games` を `{ data: games }` として `views/game.ejs` に渡す．
- 登録件数（「全 ○ 件」）と新規登録（`/game/create`）へのリンクを表示する．
- データが1件以上ある場合は，表形式で `id`，`title`（`/game/:number` へのリンク），`platform` を表示する．
- データが0件の場合は空の表を出さず，「登録されているゲームはありません」の案内文を表示する．

### 新規登録（フォーム） `GET /game/create`

- `/public/game_new.html` へリダイレクトする．
- フォームの送信先は `POST /game` とする．
- `hours` は `0`，`status` は `未プレイ` を初期値にする（未プレイのゲームをそのまま登録しやすいようにするため）．
- 一覧ページ（`/game`）へ戻るリンクを配置する．

### 新規登録（処理） `POST /game`

- `req.body` から `title`，`platform`，`genre`，`year`，`hours`，`status` を受け取る．
- `year` と `hours` は `Number(...)` で数値型に変換する．
- `id` に `nextGameId` を設定してオブジェクトを作成し，`nextGameId` を `+1` したうえで `games.push(...)` で末尾に追加する．
- 処理後は `/game` へリダイレクトする．

### 詳細表示 `GET /game/:number`

- `parseIndex(req.params.number, games)` で番号を検証する．無効な場合は HTTP 404 で `views/not_found.ejs` を返す．
- 有効な場合は `{ number: index, data: games[index] }` を `views/game_detail.ejs` に渡す．
- 全項目（`id`，`title`，`platform`，`genre`，`year`［単位：`年`］，`hours`［単位：`時間`］，`status`）を表形式で表示する．
- 編集（`/game/edit/:number`），一覧に戻る（`/game`），削除（`/game/delete/:number`）のリンクを配置する．

### 編集（フォーム） `GET /game/edit/:number`

- `parseIndex(req.params.number, games)` で番号を検証する．無効な場合は HTTP 404 で `views/not_found.ejs` を返す．
- 有効な場合は `{ number: index, data: games[index] }` を `views/game_edit.ejs` に渡す．
- `id` は表示のみ（変更不可）とし，各入力欄に現在値を初期値として設定する．`status` のラジオボタンは現在値と一致する選択肢に `checked` を付与する．
- フォームの送信先は `POST /game/update/:number` とし，「詳細に戻る（`/game/:number`）」と「一覧に戻る（`/game`）」のリンクを配置する．

### 更新（処理） `POST /game/update/:number`

- `parseIndex(req.params.number, games)` で番号を検証する．無効な場合は HTTP 404 で `views/not_found.ejs` を返す．
- `games[index]` の `title`，`platform`，`genre`，`year`（`Number` 変換），`hours`（`Number` 変換），`status` を `req.body` の値で上書きする．`id` は変更しない．
- 処理後は `/game` へリダイレクトする．

### 削除（処理） `GET /game/delete/:number`

- `parseIndex(req.params.number, games)` で番号を検証する．無効な場合は HTTP 404 で `views/not_found.ejs` を返す．
- `games.splice(index, 1)` で対象データを配列から削除する．
- 処理後は `/game` へリダイレクトする．
