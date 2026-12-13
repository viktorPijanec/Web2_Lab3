const br_cigli = 50; // Broj cigli
const brz_loptice_x = 5; // Brzina loptice
const brz_loptice_y = 5; // Brzina loptice
var game_over = false; // Status igre

var tipke = {
  lijevo: false,
  desno: false,
};

var width_cigle = 1500 / (br_cigli / 5); // Širina cigle
var height_cigle = 50; // Visina cigle
var score = 0; // Početni rezultat
var max_score = 0; // Maksimalni rezultat
if (window.localStorage.getItem("max_score")) {
  max_score = parseInt(window.localStorage.getItem("max_score")); // Učitavanje maksimalnog rezultata iz localStorage
} else {
  window.localStorage.setItem("max_score", max_score); // Inicijalizacija maksimalnog rezultata u localStorage
  max_score = 0;
}

if (br_cigli % 5 !== 0) {
  alert("Broj cigli mora biti deljiv sa 5!"); // Provera da li je broj cigli deljiv sa 5
}

function nacrtaj3DPravokutnik(x, y, sirina, visina, svijetlaBoja, tamnaBoja) {  // za crtanje pravokutnika
  var ctx = myGameArea.context;
  var gradient = ctx.createLinearGradient(x, y, x, y + visina);
  gradient.addColorStop(0, svijetlaBoja);
  gradient.addColorStop(1, tamnaBoja);
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, sirina, visina);

  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(0, 0, 0, 0.7)";
  ctx.strokeRect(x + 1, y + 1, sirina - 2, visina - 2);

  ctx.beginPath();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
  ctx.moveTo(x + 2, y + visina - 2);
  ctx.lineTo(x + 2, y + 2);
  ctx.lineTo(x + sirina - 2, y + 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
  ctx.moveTo(x + 2, y + visina - 2);
  ctx.lineTo(x + sirina - 2, y + visina - 2);
  ctx.lineTo(x + sirina - 2, y + 2);
  ctx.stroke();
}

function pripremiIgru() {
  myGameArea.setup();
  var ctx = myGameArea.context;

  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.font = "bold 36px Verdana"; // Prvi font
  ctx.fillText(
    "BREAKOUT",
    myGameArea.canvas.width / 2,
    myGameArea.canvas.height / 2,
  ); // Ispis teksta

  ctx.textBaseline = "top";
  ctx.font = "bold italic 18px Verdana"; // Promjena fonta, drugi font
  ctx.fillText(
    "Press SPACE to begin",
    myGameArea.canvas.width / 2,
    myGameArea.canvas.height / 2 + 10,
  ); // Ispis teksta

  onkeydown = function (e) {  // pokretanje igre kada se pritisne tipka SPACE
    if (e.code === "Space") {
      onkeydown = null; // Uklanjanje event listenera nakon pokretanja igre
      myGameArea.start();
    }
  };

  window.addEventListener("keydown", function (e) {   // event listener za tipke lijevo/desno
    if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
      e.preventDefault();
    }
    if (e.code === "ArrowLeft") tipke.lijevo = true;
    if (e.code === "ArrowRight") tipke.desno = true;
  });

  window.addEventListener("keyup", function (e) {
    if (e.code === "ArrowLeft") tipke.lijevo = false;
    if (e.code === "ArrowRight") tipke.desno = false;
  });
}

var myGameArea = {
  canvas: document.createElement("canvas"),
  setup: function () {
    this.canvas.width = 1800;
    this.canvas.height = 800;
    platforma.x = this.canvas.width / 2 - platforma.width / 2;
    platforma.y = this.canvas.height - platforma.height - 10;
    loptica.x = this.canvas.width / 2;
    loptica.y = this.canvas.height - 70;
    score = 0; // Resetiranje rezultata
    loptica.brzina_x = brz_loptice_x; // Resetiranje brzine loptice
    loptica.brzina_y = brz_loptice_y;
    this.context = this.canvas.getContext("2d");
    document.body.insertBefore(this.canvas, document.body.childNodes[0]);
  },
  start: function () {
    this.frameNo = 0;
    this.interval = setInterval(updateGameArea, 20);  // zovi svakih 20ms funkciju updateGameArea
  },
  stop: function () {
    clearInterval(this.interval);  // zaustavi pozivanje funkcije updateGameArea
    this.interval = null;
  },
  clear: function () {
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);  // brisanje canvas-a
  },
  nacrtajBlokove: function () {
    var ctx = this.context;
    ctx.fillStyle = "white";
    ctx.textAlign = "left";
    ctx.fillText("Score: " + score, 20, 20); // Ispis rezultata
    ctx.textAlign = "right";
    ctx.fillText("Max Score: " + max_score, this.canvas.width - 100, 20); // Ispis maksimalnog rezultata
    for (var i = 0; i < blokovi.length; i++) {
      var b = blokovi[i];
      nacrtaj3DPravokutnik(b.x, b.y, b.width, b.height, b.boja1, b.boja2);
    }
    nacrtaj3DPravokutnik(
      platforma.x,
      platforma.y,
      platforma.width,
      platforma.height,
      platforma.boja1,
      platforma.boja2,
    );
  },
};

var platforma = {
  x: 0,
  y: 0,
  width: 300,
  height: 20,
  boja1: "#eeeeee",
  boja2: "#666666",
};

var boje_redova = [
  ["rgb(153, 51, 0)", "rgb(80, 27, 0)"],
  ["rgb(255, 0, 0)", "rgb(137, 3, 3)"],
  ["rgb(255, 153, 204)", "rgb(148, 55, 102)"],
  ["rgb(0, 255, 0)", "rgb(0, 128, 0)"],
  ["rgb(255, 255, 153)", "rgb(179, 150, 55)"],
];

var blokovi = [];
for (var i = 0; i < 5; i++) { 
  for (var j = 0; j < br_cigli / 5; j++) { 
    blokovi.push({
      x: j * (width_cigle + 30) + 15,
      y: i * (height_cigle + 15) + 50,
      width: width_cigle,
      height: height_cigle,
      boja1: boje_redova[i][0],
      boja2: boje_redova[i][1],
    });
  }
}
blokovi_kopija = blokovi.slice(); // Kopija niza blokova za resetiranje igre

var loptica = new Loptica(
  0,
  0,
  30,
  30,
  brz_loptice_x,
  brz_loptice_y,
  "#ffffff",
  "#555555",
);

function Loptica(x, y, width, height, brzina_x, brzina_y, boja1, boja2) {
  this.x = x;
  this.y = y;
  this.width = width;
  this.height = height;
  this.brzina_x = brzina_x;
  this.brzina_y = brzina_y;
  this.boja1 = boja1;
  this.boja2 = boja2;

  this.update = function () {  // crtanje loptice
    var ctx = myGameArea.context;
    ctx.save();
    ctx.translate(this.x, this.y);
    nacrtaj3DPravokutnik(
      -this.width / 2,
      -this.height / 2,
      this.width,
      this.height,
      this.boja1,
      this.boja2,
    );
    ctx.restore();
  };

  this.newPos = function () {
    if (this.x - this.width / 2 < 0) this.brzina_x = -this.brzina_x;
    else if (this.x + this.width / 2 >= myGameArea.context.canvas.width)
      this.brzina_x = -this.brzina_x;
    if (this.y - this.height / 2 < 0) this.brzina_y = -this.brzina_y;
    else if (this.y + this.height / 2 >= myGameArea.context.canvas.height) {
      this.brzina_y = -this.brzina_y;
      GameOver();  // loptica je pala ispod platforme
    }
    this.x += this.brzina_x;
    this.y -= this.brzina_y;
    if (this.brzina_y < 0 && colidesWithPlatforma(this)) {
      this.brzina_y = -this.brzina_y;
      this.brzina_x =
        (this.brzina_x / Math.abs(this.brzina_x)) /* Zadrzi predznak*/ *
        (Math.abs(this.x - (platforma.x + platforma.width / 2)) / (platforma.width / 2)) 
        * 1.5 * brz_loptice_x; // Povećanje brzine loptice ovisno o udaljenosti od centra platforme
    }
    var osSudara = colidesWithBlocks(this);
    if (osSudara === "x") this.brzina_x = -this.brzina_x;
    else if (osSudara === "y") this.brzina_y = -this.brzina_y;
  };
}

function colidesWithBlocks(loptica) {  // provjera sudara loptice s blokovima
  for (var i = 0; i < blokovi.length; i++) {
    var b = blokovi[i];
    var preklapanjeX =
      Math.min(loptica.x + loptica.width / 2, b.x + b.width) -
      Math.max(loptica.x - loptica.width / 2, b.x);
    var preklapanjeY =
      Math.min(loptica.y + loptica.height / 2, b.y + b.height) -
      Math.max(loptica.y - loptica.height / 2, b.y);

    if (preklapanjeX > 0 && preklapanjeY > 0) {
      blokovi.splice(i, 1); // Uklanjanje cigle iz niza
      score += 1; // Povećavanje rezultata
      if (score > max_score) {
        max_score = score;
        window.localStorage.setItem("max_score", max_score);
      }
      if (blokovi.length === 0) {
        game_over = true;
      }
      return preklapanjeX < preklapanjeY ? "x" : "y";
    }
  }
  return null; // Nije došlo do sudara
}

function colidesWithPlatforma(loptica) {  // provjera sudara loptice s platformom
  return (
    loptica.y + loptica.height / 2 >= platforma.y &&
    loptica.x + loptica.width / 2 >= platforma.x &&
    loptica.x - loptica.width / 2 <= platforma.x + platforma.width
  );
}

function pomakniPlatformu() {  // pomicanje platforme lijevo/desno
  var brzina = 10;
  if (tipke.lijevo) {
    platforma.x = Math.max(0, platforma.x - brzina);
  }
  if (tipke.desno) {
    platforma.x = Math.min(
      myGameArea.canvas.width - platforma.width,
      platforma.x + brzina,
    );
  }
}

function updateGameArea() {  // funkcija koja se poziva svakih 20ms
  pomakniPlatformu();
  myGameArea.clear();
  myGameArea.nacrtajBlokove();
  loptica.newPos();
  loptica.update();
  if (game_over) {
    myGameArea.clear();
    game_over = false; // Resetiranje statusa igre
    GameOver();
  }
}

function GameOver() {
  myGameArea.stop();
  var ctx = myGameArea.context;
  ctx.fillStyle = "yellow";
  ctx.font = "bold 40px Verdana";
  ctx.textAlign = "center";
  ctx.fillText(
    "Game Over",
    myGameArea.canvas.width / 2,
    myGameArea.canvas.height / 2,
  );
  blokovi = blokovi_kopija.slice(); // Resetiranje niza blokova
  onkeydown = function (e) {
    if (e.key === "Enter") {
      onkeydown = null; // Uklanjanje event listenera nakon pokretanja igre
      pripremiIgru();
    }
  };
}
