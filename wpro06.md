# webpro_06のページ遷移図

### じゃんけん関係
#### ページ遷移図
```mermaid
stateDiagram-v2
[*] --> /public/janken.html
/public/janken.html --> /janken:手を選択(1)
/janken --> /janken:手を選択(2)
```

#### (1)のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
hand | text | ユーザの手 | グー/チョキ/パー
win | hidden | 勝利数 | 0
total | hidden | 対戦数 | 0

#### (2)のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
hand | text | ユーザの手 | グー/チョキ/パー
win | hidden | 勝利数 | これまでの勝利数
total | hidden | 対戦数 | これまでの対戦数


### じゃんけん（ラジオボタン版）関係
#### ページ遷移図
```mermaid
stateDiagram-v2
[*] --> /public/janken2.html
/public/janken2.html --> /janken2:手を選択(1)
/janken2 --> /janken2:手を選択(2)
/janken2 --> /public/janken2.html:最初からやり直す
```

#### (1)のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
hand | radio | ユーザの手 | グー/チョキ/パー
win | hidden | 勝利数 | 0
total | hidden | 対戦数 | 0

#### (2)のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
hand | radio | ユーザの手 | グー/チョキ/パー
win | hidden | 勝利数 | これまでの勝利数
total | hidden | 対戦数 | これまでの対戦数

### 京葉線の駅（一覧表示・追加）関係
#### ページ遷移図（データ一覧画面を返す：採用）
```mermaid
stateDiagram-v2
[*] --> /keiyo
/keiyo --> /public/keiyo_add.html:駅を追加する
/public/keiyo_add.html --> /keiyo_add:登録
/keiyo_add --> /public/keiyo_add.html:駅を追加する
/public/keiyo_add.html --> /keiyo:駅一覧に戻る
```

#### 参考：データ登録画面にリダイレクトする場合
```mermaid
stateDiagram-v2
[*] --> /public/keiyo_add.html
/public/keiyo_add.html --> /keiyo_add
/keiyo_add --> /public/keiyo_add.html:リダイレクト
```

#### /keiyo_add のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
id | number | 駅ID | 数値
code | text | 駅コード | 例：JE99
name | text | 駅名 | 例：幕張メッセ

### プログラミング言語一覧 関係
#### ページ遷移図
```mermaid
stateDiagram-v2
[*] --> /lang
/lang --> /public/lang_add.html:言語を追加する
/public/lang_add.html --> /lang_add:登録
/lang_add --> /lang:リダイレクト
/public/lang_add.html --> /lang:言語一覧に戻る
```

#### /lang_add のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
id | number | 言語ID | 数値
name | text | 言語名 | 例：Kotlin
year | number | 登場年 | 例：2011
creator | text | 主な開発者 | 例：JetBrains

#### データの構造（スキーマ）

項目名 | 型 | 内容
-|-|-
id | 数値 | 言語ID
name | 文字列 | 言語名
year | 数値 | 登場年
creator | 文字列 | 主な開発者

### 京葉線データベースアプリ（keiyo2）関係
#### リソース名と機能

機能 | メソッド | リソース名 | 内容
-|-|-|-
一覧 | GET | /keiyo2 | 駅の一覧を表示する
新規登録（フォーム） | GET | /keiyo2/create | 新規登録フォーム（/public/keiyo2_new.html）へリダイレクト
新規登録（処理） | POST | /keiyo2 | 駅を追加して一覧へリダイレクト
詳細表示 | GET | /keiyo2/:number | number番目の駅の詳細を表示する
編集（フォーム） | GET | /keiyo2/edit/:number | number番目の駅の編集フォームを表示する
更新（処理） | POST | /keiyo2/update/:number | number番目の駅を更新して一覧へリダイレクト
削除（処理） | GET | /keiyo2/delete/:number | number番目の駅を削除して一覧へリダイレクト

※ :number は配列 station2 の番号（0から始まる）

#### ページ遷移図
```mermaid
stateDiagram-v2
state "/keiyo2" as list
state "/keiyo2/:number" as detail
state "/keiyo2/create" as create
state "/public/keiyo2_new.html" as newform
state "POST /keiyo2" as add
state "/keiyo2/edit/:number" as edit
state "POST /keiyo2/update/:number" as update
state "/keiyo2/delete/:number" as delete

[*] --> list
list --> detail : 駅名をクリック
list --> create : 追加
create --> newform : リダイレクト
newform --> add : 登録(1)
newform --> list : 駅一覧に戻る
add --> list : リダイレクト
detail --> edit : 編集
detail --> delete : 削除
detail --> list : 駅一覧に戻る
edit --> update : 更新(2)
edit --> detail : 詳細に戻る
edit --> list : 駅一覧に戻る
update --> list : リダイレクト
delete --> list : リダイレクト
```

#### (1)(2)のパラメータ（リクエストボディ）

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
code | text | 駅コード | 例：JE14
name | text | 駅名 | 例：海浜幕張駅
change | text | 乗り換え線 | 例：内房線，外房線（空欄可）
passengers | text | 1日の乗車人数 | 数値
distance | text | 東京駅からの距離(km) | 数値

#### データの構造（スキーマ）

項目名 | 型 | 内容
-|-|-
id | 数値 | 駅ID
code | 文字列 | 駅コード
name | 文字列 | 駅名
change | 文字列 | 乗り換え線
passengers | 数値 | 1日の乗車人数
distance | 数値 | 東京駅からの距離(km)
