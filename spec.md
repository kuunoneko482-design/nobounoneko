# 開発者向け仕様書（仮）

## 概要

京葉線データベースアプリ（keiyo2）と同じく，一覧表示をベースにしたWebアプリケーションを3つ開発する．
本書は，プログラムを開発・改良する人に向けて，各システムのデータ構造，ページ遷移，HTTPメソッドとリソース名，リソース名ごとの機能をまとめたものである．

システム名 | 対象 | リソース名
-|-|-
ゲームライブラリ | 遊んだ・遊びたいゲームの記録 | `/game`
読書記録 | 読んだ・読みたい本の記録 | `/book`
お気に入り楽曲リスト | 好きな曲の記録 | `/song`

ソースコード：<https://github.com/kuunoneko482-design/nobounoneko>

### 使用する技術

- Node.js
- Express（Webサーバ）
- EJS（テンプレートエンジン）

いずれも授業で説明した技術である．Reactなどのフレームワークは使用しない．

## 3つのシステムに共通する仕様

### 方針

- データはサーバのプログラム内の変数（配列）に記録する．サーバを終了するとデータは初期状態に戻る．
- どのシステムも「一覧・新規登録・詳細表示・編集・更新・削除」を同じ形のリソース名で実装し，操作を統一する．
- JSファイルの先頭に `"use strict";` を付ける．
- 新規登録と更新はフォームの項目が多いので POST を使い，リクエストボディ（`req.body`）で受け取る．
  そのため `app.use(express.urlencoded({ extended: true }));` を設定する．
- 登録・更新・削除の後は一覧にリダイレクトする（再読み込みによる二重登録を防ぐため）．
- 削除は詳細表示ページから実行する（削除する項目の内容を確認してから消せるようにするため）．
- 各ページに一覧へ戻るリンクを付ける．

### HTTPメソッドとリソース名一覧

`○○` には `game`，`book`，`song` が入る．

機能 | メソッド | リソース名 | 内容 | 処理後に表示する内容
-|-|-|-|-
一覧 | GET | `/○○` | 一覧を表示する | 一覧ページ
新規登録（フォーム） | GET | `/○○/create` | 新規登録フォームへリダイレクトする | `/public/○○_new.html`
新規登録（処理） | POST | `/○○` | データを追加する | 一覧へリダイレクト
詳細表示 | GET | `/○○/:number` | number番目のデータの詳細を表示する | 詳細ページ
編集（フォーム） | GET | `/○○/edit/:number` | number番目のデータの編集フォームを表示する | 編集ページ
更新（処理） | POST | `/○○/update/:number` | number番目のデータを更新する | 一覧へリダイレクト
削除（処理） | GET | `/○○/delete/:number` | number番目のデータを削除する | 一覧へリダイレクト

- `:number` は配列の添字（0から始まる）であり，データの `id` とは別物である．
- `/○○/create` は `/○○/:number` より前に定義する（逆にすると `create` が番号として扱われる）．

### 使用するファイル

ファイル | 内容
-|-
`views/○○.ejs` | 一覧表示のテンプレート
`views/○○_detail.ejs` | 詳細表示のテンプレート（編集・削除・一覧へ戻るリンク付き）
`views/○○_edit.ejs` | 編集フォームのテンプレート
`public/○○_new.html` | 新規登録フォーム

### リソース名ごとの機能の詳細

#### 一覧 `GET /○○`

- 配列の全データを `views/○○.ejs` に渡して表示する．
- 一覧には各システムで決めた項目（後述）を表形式で表示する．
- 名前（タイトル・曲名）は `/○○/:number` へのリンクにする．
- ページの下に，新規登録（`/○○/create`）へのリンクを付ける．

#### 新規登録（フォーム） `GET /○○/create`

- `/public/○○_new.html` へリダイレクトする．
- フォームの送信先は `POST /○○` とする．

#### 新規登録（処理） `POST /○○`

- `req.body` から各項目を受け取る．
- 新しい `id` を決めて，配列の末尾に追加する（`push`）．
- 処理後は `/○○` にリダイレクトする．

#### 詳細表示 `GET /○○/:number`

- `req.params.number` 番目のデータを `views/○○_detail.ejs` に渡し，全項目を表示する．
- 編集（`/○○/edit/:number`），削除（`/○○/delete/:number`），一覧（`/○○`）へのリンクを付ける．

#### 編集（フォーム） `GET /○○/edit/:number`

- `req.params.number` 番目のデータを `views/○○_edit.ejs` に渡す．
- フォームの各入力欄には，現在の値を初期値として入れておく．
- フォームの送信先は `POST /○○/update/:number` とする．

#### 更新（処理） `POST /○○/update/:number`

- `req.body` から各項目を受け取り，`req.params.number` 番目のデータを書き換える．
- `id` は変更しない．
- 処理後は `/○○` にリダイレクトする．

#### 削除（処理） `GET /○○/delete/:number`

- `req.params.number` 番目のデータを配列から取り除く（`splice`）．
- 処理後は `/○○` にリダイレクトする．

---

## 1. ゲームライブラリ（`/game`）

遊んだゲームや遊びたいゲームを記録する．一覧ではタイトルと機種を表示し，タイトルをクリックすると詳細を表示する．

### ページ遷移図

```mermaid
stateDiagram-v2
state "/game" as list
state "/game/:number" as detail
state "/game/create" as create
state "/public/game_new.html" as newform
state "POST /game" as add
state "/game/edit/:number" as edit
state "POST /game/update/:number" as update
state "/game/delete/:number" as delete

[*] --> list
list --> detail : タイトルをクリック
list --> create : 追加
create --> newform : リダイレクト
newform --> add : 登録(1)
newform --> list : 一覧に戻る
add --> list : リダイレクト
detail --> edit : 編集
detail --> delete : 削除
detail --> list : 一覧に戻る
edit --> update : 更新(2)
edit --> list : 一覧に戻る
update --> list : リダイレクト
delete --> list : リダイレクト
```

### データ構造

項目名 | 型 | 内容
-|-|-
id | 数値 | ゲームID
title | 文字列 | タイトル
platform | 文字列 | 機種（Switch，PC など）
genre | 文字列 | ジャンル
year | 数値 | 発売年
hours | 数値 | プレイ時間（時間）
status | 文字列 | 状態（未プレイ／プレイ中／クリア）

### 一覧に表示する項目

id，title（詳細へのリンク），platform

### (1)(2)のパラメータ（リクエストボディ）

パラメータ名 | 入力欄 | 内容 | 値
-|-|-|-
title | text | タイトル | 文字列
platform | text | 機種 | 例：Switch
genre | text | ジャンル | 例：RPG
year | number | 発売年 | 数値
hours | number | プレイ時間 | 数値
status | radio | 状態 | 未プレイ／プレイ中／クリア

---

## 2. 読書記録（`/book`）

読んだ本や読みたい本を記録する．一覧ではタイトルと著者を表示し，タイトルをクリックすると詳細を表示する．

### ページ遷移図

```mermaid
stateDiagram-v2
state "/book" as list
state "/book/:number" as detail
state "/book/create" as create
state "/public/book_new.html" as newform
state "POST /book" as add
state "/book/edit/:number" as edit
state "POST /book/update/:number" as update
state "/book/delete/:number" as delete

[*] --> list
list --> detail : タイトルをクリック
list --> create : 追加
create --> newform : リダイレクト
newform --> add : 登録(1)
newform --> list : 一覧に戻る
add --> list : リダイレクト
detail --> edit : 編集
detail --> delete : 削除
detail --> list : 一覧に戻る
edit --> update : 更新(2)
edit --> list : 一覧に戻る
update --> list : リダイレクト
delete --> list : リダイレクト
```

### データ構造

項目名 | 型 | 内容
-|-|-
id | 数値 | 本のID
title | 文字列 | タイトル
author | 文字列 | 著者
publisher | 文字列 | 出版社
pages | 数値 | ページ数
status | 文字列 | 状態（未読／読書中／読了）
rating | 数値 | 評価（1〜5）

### 一覧に表示する項目

id，title（詳細へのリンク），author

### (1)(2)のパラメータ（リクエストボディ）

パラメータ名 | 入力欄 | 内容 | 値
-|-|-|-
title | text | タイトル | 文字列
author | text | 著者 | 文字列
publisher | text | 出版社 | 文字列
pages | number | ページ数 | 数値
status | radio | 状態 | 未読／読書中／読了
rating | range | 評価 | 1〜5

---

## 3. お気に入り楽曲リスト（`/song`）

好きな曲を記録する．一覧では曲名とアーティストを表示し，曲名をクリックすると詳細を表示する．

### ページ遷移図

```mermaid
stateDiagram-v2
state "/song" as list
state "/song/:number" as detail
state "/song/create" as create
state "/public/song_new.html" as newform
state "POST /song" as add
state "/song/edit/:number" as edit
state "POST /song/update/:number" as update
state "/song/delete/:number" as delete

[*] --> list
list --> detail : 曲名をクリック
list --> create : 追加
create --> newform : リダイレクト
newform --> add : 登録(1)
newform --> list : 一覧に戻る
add --> list : リダイレクト
detail --> edit : 編集
detail --> delete : 削除
detail --> list : 一覧に戻る
edit --> update : 更新(2)
edit --> list : 一覧に戻る
update --> list : リダイレクト
delete --> list : リダイレクト
```

### データ構造

項目名 | 型 | 内容
-|-|-
id | 数値 | 曲のID
title | 文字列 | 曲名
artist | 文字列 | アーティスト
album | 文字列 | 収録アルバム
year | 数値 | 発売年
genre | 文字列 | ジャンル
rating | 数値 | お気に入り度（1〜5）

### 一覧に表示する項目

id，title（詳細へのリンク），artist

### (1)(2)のパラメータ（リクエストボディ）

パラメータ名 | 入力欄 | 内容 | 値
-|-|-|-
title | text | 曲名 | 文字列
artist | text | アーティスト | 文字列
album | text | 収録アルバム | 文字列（空欄可）
year | number | 発売年 | 数値
genre | text | ジャンル | 例：J-POP
rating | range | お気に入り度 | 1〜5

---

## 未決定の事項

- 新規登録時の `id` の決め方（keiyo2と同じ「配列の長さ+1」だと，削除後に追加すると `id` が重複する．「今ある最大の `id` +1」にするか検討する）
- 存在しない番号（例：`/game/99`）にアクセスされたときの表示
- 削除前に確認ページを挟むかどうか
- 入力値のチェック（必須項目，`year` や `rating` の範囲など）
