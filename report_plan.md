# レポート用システムの設計

京葉線データベースアプリ（keiyo2）と同じく，一覧表示をベースにしたWebアプリケーションを3つ開発する．

システム名 | 対象 | リソース名
-|-|-
ゲームライブラリ | 遊んだ・遊びたいゲームの記録 | /game
読書記録 | 読んだ・読みたい本の記録 | /book
お気に入り楽曲リスト | 好きな曲の記録 | /song

## 3つのシステムに共通する方針

- データは変数（配列）内に記録する．
- どのシステムも「一覧・新規登録・詳細表示・編集・更新・削除」を同じ形のリソース名で実装し，操作を統一する．
- JSファイルの先頭に `"use strict";` を付ける．
- 新規登録と更新はフォームの内容が多いので POST を使い，`req.body` で受け取る．
- 登録・更新・削除の後は一覧にリダイレクトする（再読み込みでの二重登録を防ぐ）．
- 削除は詳細表示ページから実行する（削除する項目の内容を確認してから消せるようにするため）．
- 各ページに一覧へ戻るリンクを付ける．

### リソース名と機能（共通の形）

`○○` には game，book，song が入る．

機能 | メソッド | リソース名 | 内容
-|-|-|-
一覧 | GET | /○○ | 一覧を表示する
新規登録（フォーム） | GET | /○○/create | 新規登録フォーム（/public/○○_new.html）へリダイレクト
新規登録（処理） | POST | /○○ | データを追加して一覧へリダイレクト
詳細表示 | GET | /○○/:number | number番目のデータの詳細を表示する
編集（フォーム） | GET | /○○/edit/:number | number番目のデータの編集フォームを表示する
更新（処理） | POST | /○○/update/:number | number番目のデータを更新して一覧へリダイレクト
削除（処理） | GET | /○○/delete/:number | number番目のデータを削除して一覧へリダイレクト

※ :number は配列の番号（0から始まる）．/○○/create は /○○/:number より前に定義する．

### 使用するファイル（共通の形）

ファイル | 内容
-|-
views/○○.ejs | 一覧表示のテンプレート
views/○○_detail.ejs | 詳細表示のテンプレート（編集・削除へのリンク付き）
views/○○_edit.ejs | 編集フォームのテンプレート
public/○○_new.html | 新規登録フォーム

---

## 1. ゲームライブラリ（/game）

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

### データの構造（スキーマ）

項目名 | 型 | 内容
-|-|-
id | 数値 | ゲームID
title | 文字列 | タイトル
platform | 文字列 | 機種（Switch，PC など）
genre | 文字列 | ジャンル
year | 数値 | 発売年
hours | 数値 | プレイ時間（時間）
status | 文字列 | 状態（未プレイ／プレイ中／クリア）

### (1)(2)のパラメータ（リクエストボディ）

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
title | text | タイトル | 文字列
platform | text | 機種 | 例：Switch
genre | text | ジャンル | 例：RPG
year | number | 発売年 | 数値
hours | number | プレイ時間 | 数値
status | radio | 状態 | 未プレイ／プレイ中／クリア

---

## 2. 読書記録（/book）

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

### データの構造（スキーマ）

項目名 | 型 | 内容
-|-|-
id | 数値 | 本のID
title | 文字列 | タイトル
author | 文字列 | 著者
publisher | 文字列 | 出版社
pages | 数値 | ページ数
status | 文字列 | 状態（未読／読書中／読了）
rating | 数値 | 評価（1〜5）

### (1)(2)のパラメータ（リクエストボディ）

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
title | text | タイトル | 文字列
author | text | 著者 | 文字列
publisher | text | 出版社 | 文字列
pages | number | ページ数 | 数値
status | radio | 状態 | 未読／読書中／読了
rating | range | 評価 | 1〜5

---

## 3. お気に入り楽曲リスト（/song）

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

### データの構造（スキーマ）

項目名 | 型 | 内容
-|-|-
id | 数値 | 曲のID
title | 文字列 | 曲名
artist | 文字列 | アーティスト
album | 文字列 | 収録アルバム
year | 数値 | 発売年
genre | 文字列 | ジャンル
rating | 数値 | お気に入り度（1〜5）

### (1)(2)のパラメータ（リクエストボディ）

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
title | text | 曲名 | 文字列
artist | text | アーティスト | 文字列
album | text | 収録アルバム | 文字列（空欄可）
year | number | 発売年 | 数値
genre | text | ジャンル | 例：J-POP
rating | range | お気に入り度 | 1〜5
