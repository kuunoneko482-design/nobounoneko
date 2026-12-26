"use strict";
const express = require("express");
const app = express();

app.set("view engine", "ejs");
app.set("views", __dirname + "/views");
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

// 配列の番号（0以上の整数かつ配列の長さ未満）を検証する共通関数
function parseIndex(raw, list) {
  if (!/^\d+$/.test(raw)) {
    return null;
  }
  const index = Number(raw);
  if (index < 0 || index >= list.length) {
    return null;
  }
  return index;
}

// 404ページを表示する共通関数
function renderNotFound(res, systemName, listPath) {
  res.status(404).render("not_found", {
    systemName: systemName,
    listPath: listPath,
  });
}

// ==============================
// 初期データと採番用カウンタ
// ==============================

// 1. 読書記録（/book）
let books = [
  { id: 1, title: "リーダブルコード", author: "Dustin Boswell", publisher: "オライリー・ジャパン", pages: 260, status: "読了", rating: 5 },
  { id: 2, title: "Webを支える技術", author: "山本陽平", publisher: "技術評論社", pages: 400, status: "読書中", rating: 5 },
  { id: 3, title: "コンビニ人間", author: "村田沙耶香", publisher: "文藝春秋", pages: 160, status: "読了", rating: 4 },
  { id: 4, title: "プロジェクト・ヘイル・メアリー 上", author: "アンディ・ウィアー", publisher: "早川書房", pages: 368, status: "未読", rating: 3 },
];
let nextBookId = 5;

// 2. ゲームライブラリ（/game）
let games = [
  { id: 1, title: "ゼルダの伝説 ティアーズ オブ ザ キングダム", platform: "Switch", genre: "アクションアドベンチャー", year: 2023, hours: 120, status: "クリア" },
  { id: 2, title: "ELDEN RING", platform: "PC", genre: "アクションRPG", year: 2022, hours: 85, status: "プレイ中" },
  { id: 3, title: "ペルソナ5 ザ・ロイヤル", platform: "Switch", genre: "RPG", year: 2022, hours: 110, status: "クリア" },
  { id: 4, title: "ホロウナイト", platform: "PC", genre: "アクション", year: 2017, hours: 0, status: "未プレイ" },
];
let nextGameId = 5;

// 3. お気に入り楽曲リスト（/song）
let songs = [
  { id: 1, title: "夜に駆ける", artist: "YOASOBI", album: "THE BOOK", year: 2019, genre: "J-POP", rating: 5 },
  { id: 2, title: "怪獣の花唄", artist: "Vaundy", album: "strobo", year: 2020, genre: "ロック", rating: 5 },
  { id: 3, title: "KICK BACK", artist: "米津玄師", album: "LOST CORNER", year: 2022, genre: "ロック", rating: 4 },
  { id: 4, title: "Bling-Bang-Bang-Born", artist: "Creepy Nuts", album: "", year: 2024, genre: "ヒップホップ", rating: 4 },
];
let nextSongId = 5;

// ==============================
// トップページ（/）
// ==============================
app.get("/", (req, res) => {
  res.render("index", {
    bookCount: books.length,
    gameCount: games.length,
    songCount: songs.length,
  });
});

// ==============================
// 1. 読書記録（/book）
// ==============================

// 一覧
app.get("/book", (req, res) => {
  res.render("book", { data: books });
});

// 新規登録（フォーム）※ /book/:number より前に定義する
app.get("/book/create", (req, res) => {
  res.redirect("/public/book_new.html");
});

// 新規登録（処理）
app.post("/book", (req, res) => {
  const newBook = {
    id: nextBookId,
    title: req.body.title,
    author: req.body.author,
    publisher: req.body.publisher,
    pages: Number(req.body.pages),
    status: req.body.status,
    rating: Number(req.body.rating),
  };
  nextBookId += 1;
  books.push(newBook);
  res.redirect("/book");
});

// 編集（フォーム）
app.get("/book/edit/:number", (req, res) => {
  const index = parseIndex(req.params.number, books);
  if (index === null) {
    return renderNotFound(res, "読書記録", "/book");
  }
  res.render("book_edit", { number: index, data: books[index] });
});

// 更新（処理）
app.post("/book/update/:number", (req, res) => {
  const index = parseIndex(req.params.number, books);
  if (index === null) {
    return renderNotFound(res, "読書記録", "/book");
  }
  books[index].title = req.body.title;
  books[index].author = req.body.author;
  books[index].publisher = req.body.publisher;
  books[index].pages = Number(req.body.pages);
  books[index].status = req.body.status;
  books[index].rating = Number(req.body.rating);
  res.redirect("/book");
});

// 削除（処理）
app.get("/book/delete/:number", (req, res) => {
  const index = parseIndex(req.params.number, books);
  if (index === null) {
    return renderNotFound(res, "読書記録", "/book");
  }
  books.splice(index, 1);
  res.redirect("/book");
});

// 詳細表示
app.get("/book/:number", (req, res) => {
  const index = parseIndex(req.params.number, books);
  if (index === null) {
    return renderNotFound(res, "読書記録", "/book");
  }
  res.render("book_detail", { number: index, data: books[index] });
});

// ==============================
// 2. ゲームライブラリ（/game）
// ==============================

// 一覧
app.get("/game", (req, res) => {
  res.render("game", { data: games });
});

// 新規登録（フォーム）※ /game/:number より前に定義する
app.get("/game/create", (req, res) => {
  res.redirect("/public/game_new.html");
});

// 新規登録（処理）
app.post("/game", (req, res) => {
  const newGame = {
    id: nextGameId,
    title: req.body.title,
    platform: req.body.platform,
    genre: req.body.genre,
    year: Number(req.body.year),
    hours: Number(req.body.hours),
    status: req.body.status,
  };
  nextGameId += 1;
  games.push(newGame);
  res.redirect("/game");
});

// 編集（フォーム）
app.get("/game/edit/:number", (req, res) => {
  const index = parseIndex(req.params.number, games);
  if (index === null) {
    return renderNotFound(res, "ゲームライブラリ", "/game");
  }
  res.render("game_edit", { number: index, data: games[index] });
});

// 更新（処理）
app.post("/game/update/:number", (req, res) => {
  const index = parseIndex(req.params.number, games);
  if (index === null) {
    return renderNotFound(res, "ゲームライブラリ", "/game");
  }
  games[index].title = req.body.title;
  games[index].platform = req.body.platform;
  games[index].genre = req.body.genre;
  games[index].year = Number(req.body.year);
  games[index].hours = Number(req.body.hours);
  games[index].status = req.body.status;
  res.redirect("/game");
});

// 削除（処理）
app.get("/game/delete/:number", (req, res) => {
  const index = parseIndex(req.params.number, games);
  if (index === null) {
    return renderNotFound(res, "ゲームライブラリ", "/game");
  }
  games.splice(index, 1);
  res.redirect("/game");
});

// 詳細表示
app.get("/game/:number", (req, res) => {
  const index = parseIndex(req.params.number, games);
  if (index === null) {
    return renderNotFound(res, "ゲームライブラリ", "/game");
  }
  res.render("game_detail", { number: index, data: games[index] });
});

// ==============================
// 3. お気に入り楽曲リスト（/song）
// ==============================

// 一覧
app.get("/song", (req, res) => {
  res.render("song", { data: songs });
});

// 新規登録（フォーム）※ /song/:number より前に定義する
app.get("/song/create", (req, res) => {
  res.redirect("/public/song_new.html");
});

// 新規登録（処理）
app.post("/song", (req, res) => {
  const newSong = {
    id: nextSongId,
    title: req.body.title,
    artist: req.body.artist,
    album: req.body.album,
    year: Number(req.body.year),
    genre: req.body.genre,
    rating: Number(req.body.rating),
  };
  nextSongId += 1;
  songs.push(newSong);
  res.redirect("/song");
});

// 編集（フォーム）
app.get("/song/edit/:number", (req, res) => {
  const index = parseIndex(req.params.number, songs);
  if (index === null) {
    return renderNotFound(res, "お気に入り楽曲リスト", "/song");
  }
  res.render("song_edit", { number: index, data: songs[index] });
});

// 更新（処理）
app.post("/song/update/:number", (req, res) => {
  const index = parseIndex(req.params.number, songs);
  if (index === null) {
    return renderNotFound(res, "お気に入り楽曲リスト", "/song");
  }
  songs[index].title = req.body.title;
  songs[index].artist = req.body.artist;
  songs[index].album = req.body.album;
  songs[index].year = Number(req.body.year);
  songs[index].genre = req.body.genre;
  songs[index].rating = Number(req.body.rating);
  res.redirect("/song");
});

// 削除（処理）
app.get("/song/delete/:number", (req, res) => {
  const index = parseIndex(req.params.number, songs);
  if (index === null) {
    return renderNotFound(res, "お気に入り楽曲リスト", "/song");
  }
  songs.splice(index, 1);
  res.redirect("/song");
});

// 詳細表示
app.get("/song/:number", (req, res) => {
  const index = parseIndex(req.params.number, songs);
  if (index === null) {
    return renderNotFound(res, "お気に入り楽曲リスト", "/song");
  }
  res.render("song_detail", { number: index, data: songs[index] });
});

// ==============================
// サーバ起動
// ==============================
const PORT = 8080;
app.listen(PORT, () => console.log(`Report app listening on http://localhost:${PORT}`));
