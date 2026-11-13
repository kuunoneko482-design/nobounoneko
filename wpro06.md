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
