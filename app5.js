"use strict";
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
// POSTで送られたフォームの内容を req.body で受け取れるようにする
app.use(express.urlencoded({ extended: true }));

// 京葉線の駅のデータ（本来ならDBに置く）
let station = [
  { id:1, code:"JE01", name:"東京駅"},
  { id:2, code:"JE07", name:"舞浜駅"},
  { id:3, code:"JE12", name:"新習志野駅"},
  { id:4, code:"JE13", name:"幕張豊砂駅"},
  { id:5, code:"JE14", name:"海浜幕張駅"},
  { id:6, code:"JE05", name:"新浦安駅"},
];

// 駅の一覧表示（db1.ejs は列挙するだけ，db2.ejs は表で表示する）
app.get("/keiyo", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('db2', { data: station });
});

// 駅の追加（public/keiyo_add.html のフォームから呼ばれる）
app.get("/keiyo_add", (req, res) => {
  let id = Number( req.query.id );
  let code = req.query.code;
  let name = req.query.name;
  let newdata = { id: id, code: code, name: name };
  station.push( newdata );
  // 例1：データ登録画面に戻す場合
  // res.redirect('/public/keiyo_add.html');
  // 例2：データ一覧画面を返す場合（こちらを採用）
  res.render('db2', { data: station });
});

// 京葉線の駅の詳しいデータ（keiyo2用．本来ならDBに置く）
// passengers（1日の乗車人数）はおおよその目安
let station2 = [
  { id:1, code:"JE01", name:"東京駅", change:"総武本線，中央線，etc", passengers:403831, distance:0 },
  { id:2, code:"JE05", name:"新木場駅", change:"京成線", passengers:67206, distance:7.4 },
  { id:3, code:"JE07", name:"舞浜駅", change:"舞浜リゾートライン", passengers:76156, distance:12.7 },
  { id:4, code:"JE12", name:"新習志野駅", change:"", passengers:11655, distance:28.3 },
  { id:5, code:"JE17", name:"千葉みなと駅", change:"千葉都市モノレール", passengers:16602, distance:39.0 },
  { id:6, code:"JE18", name:"蘇我駅", change:"内房線，外房線", passengers:31328, distance:43.0 },
];

// 一覧
app.get("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('keiyo2', { data: station2 });
});

// Create（新規登録のフォームを表示）
// ※ /keiyo2/:number より前に書く（逆だと create が番号として扱われる）
app.get("/keiyo2/create", (req, res) => {
  res.redirect('/public/keiyo2_new.html');
});

// Read（詳細表示）
app.get("/keiyo2/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  const detail = station2[ number ];
  res.render('keiyo2_detail', { id: number, data: detail });
});

// Create（新規登録の処理．keiyo2_new.html のフォームからPOSTで呼ばれる）
app.post("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const id = station2.length + 1;
  const code = req.body.code;
  const name = req.body.name;
  const change = req.body.change;
  const passengers = req.body.passengers;
  const distance = req.body.distance;
  station2.push( { id: id, code: code, name: name, change: change, passengers: passengers, distance: distance } );
  console.log( station2 );
  // 一覧にリダイレクトする（再読み込みで二重登録されないように）
  res.redirect('/keiyo2');
});

// Edit（編集のフォームを表示）
app.get("/keiyo2/edit/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  const detail = station2[ number ];
  res.render('keiyo2_edit', { id: number, data: detail });
});

// Update（更新の処理．keiyo2_edit.ejs のフォームからPOSTで呼ばれる）
app.post("/keiyo2/update/:number", (req, res) => {
  // 本来は変更する番号が存在するか，各項目が正しいか厳重にチェックする
  // 本来ならここにDBとのやり取りが入る
  station2[req.params.number].code = req.body.code;
  station2[req.params.number].name = req.body.name;
  station2[req.params.number].change = req.body.change;
  station2[req.params.number].passengers = req.body.passengers;
  station2[req.params.number].distance = req.body.distance;
  console.log( station2 );
  res.redirect('/keiyo2');
});

// Delete（削除の処理．詳細表示ページの「削除」から呼ばれる）
app.get("/keiyo2/delete/:number", (req, res) => {
  // 本来は削除の確認ページを表示する
  // 本来は削除する番号が存在するか厳重にチェックする
  // 本来ならここにDBとのやり取りが入る
  station2.splice( req.params.number, 1 );
  res.redirect('/keiyo2');
});

// プログラミング言語のデータ（本来ならDBに置く）
let lang = [
  { id:1, name:"C", year:1972, creator:"デニス・リッチー"},
  { id:2, name:"Python", year:1991, creator:"グイド・ヴァンロッサム"},
  { id:3, name:"Java", year:1995, creator:"ジェームズ・ゴスリン"},
  { id:4, name:"JavaScript", year:1995, creator:"ブレンダン・アイク"},
  { id:5, name:"Ruby", year:1995, creator:"まつもとゆきひろ"},
  { id:6, name:"Go", year:2009, creator:"ロブ・パイクほか"},
  { id:7, name:"Rust", year:2010, creator:"グレイドン・ホアー"},
  { id:8, name:"Swift", year:2014, creator:"クリス・ラトナー"},
];

// プログラミング言語の一覧表示
app.get("/lang", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('lang', { data: lang });
});

// プログラミング言語の追加（public/lang_add.html のフォームから呼ばれる）
app.get("/lang_add", (req, res) => {
  let id = Number( req.query.id );
  let name = req.query.name;
  let year = Number( req.query.year );
  let creator = req.query.creator;
  let newdata = { id: id, name: name, year: year, creator: creator };
  lang.push( newdata );
  // 追加後は一覧ページにリダイレクトする
  // （再読み込みしても同じデータが二重に追加されない）
  res.redirect('/lang');
});

app.get("/hello1", (req, res) => {
  const message1 = "Hello world";
  const message2 = "Bon jour";
  res.render('show', { greet1:message1, greet2:message2});
});

app.get("/hello2", (req, res) => {
  res.render('show', { greet1:"Hello world", greet2:"Bon jour"});
});

app.get("/icon", (req, res) => {
  res.render('icon', { filename:"./public/Apple_logo_black.svg", alt:"Apple Logo"});
});

app.get("/omikuji1", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.send( '今日の運勢は' + luck + 'です' );
});

app.get("/omikuji2", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.render( 'omikuji2', {result:luck} );
});

app.get("/janken", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';
  // 勝敗の判定
  if( hand == cpu ) {
    judgement = 'あいこ';
  } else if( (hand=='グー' && cpu=='チョキ') ||
             (hand=='チョキ' && cpu=='パー') ||
             (hand=='パー' && cpu=='グー') ) {
    judgement = '勝ち';
    win += 1;
  } else {
    judgement = '負け';
  }
  total += 1;
  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken', display );
});

// ラジオボタン版のじゃんけん（/janken はそのまま残している）
app.get("/janken2", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';
  // 勝敗の判定
  if( hand == cpu ) {
    judgement = 'あいこ';
  } else if( (hand=='グー' && cpu=='チョキ') ||
             (hand=='チョキ' && cpu=='パー') ||
             (hand=='パー' && cpu=='グー') ) {
    judgement = '勝ち';
    win += 1;
  } else {
    judgement = '負け';
  }
  total += 1;
  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken2', display );
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
