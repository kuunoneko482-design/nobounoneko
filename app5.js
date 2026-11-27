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
