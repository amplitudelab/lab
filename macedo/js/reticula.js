// Macedo · impressão da retícula fora da linha principal (Web Worker).
// Recebe a foto já decodificada (ImageBitmap), o tamanho do quadro e o enquadramento; devolve uma
// ImageBitmap por chapa (azul a 45° nas sombras, rosa a 15° nos meios-tons e na pele).
'use strict';
var limita = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
var TINTAS = [
  { ang: 45, cor: '#2453b8', dens: function (l) { return Math.pow(limita((0.95 - l) / 0.95, 0, 1), 1.5) * 0.8; } },
  { ang: 15, cor: '#ff4fa3', dens: function (l) { return limita(1 - Math.abs(l - 0.5) / 0.5, 0, 1) * 0.78 + (l < 0.2 ? 0.14 : 0.04); } },
];

self.onmessage = function (e) {
  var m = e.data, im = m.foto, w = m.w, h = m.h, dpr = m.dpr;
  var passo = limita(w / 62, 4.2, 8.5);
  var sw = Math.ceil((w / passo) * 2), sh = Math.ceil((h / passo) * 2);
  var cs = new OffscreenCanvas(sw, sh);
  var c = cs.getContext('2d', { willReadFrequently: true });
  var k = Math.max(sw / im.width, sh / im.height);
  var dw = im.width * k, dh = im.height * k;
  c.drawImage(im, (sw - dw) * m.ox, (sh - dh) * m.oy, dw, dh);
  im.close();
  var d = c.getImageData(0, 0, sw, sh).data;
  // Níveis automáticos (3% a 99,5%): fundo escuro de estúdio, rosto com contraste, papel nas luzes.
  var L = new Float32Array(sw * sh), hist = new Uint32Array(256);
  for (var p = 0, q = 0; p < L.length; p++, q += 4) { var l = (0.3 * d[q] + 0.59 * d[q + 1] + 0.11 * d[q + 2]) / 255; L[p] = l; hist[Math.round(l * 255)]++; }
  var corte = function (f) { var alvo = L.length * f, s = 0; for (var b = 0; b < 256; b++) { s += hist[b]; if (s >= alvo) return b / 255; } return 1; };
  var lo = corte(0.03), hi = Math.max(lo + 0.1, corte(0.995));
  var lum = function (x, y) {
    var sx = limita(Math.floor((x / w) * sw), 0, sw - 1), sy = limita(Math.floor((y / h) * sh), 0, sh - 1);
    return Math.pow(limita((L[sy * sw + sx] - lo) / (hi - lo), 0, 1), 0.85);
  };
  var diag = Math.sqrt(w * w + h * h) / 2, cx = w / 2, cy = h / 2;
  var chapas = TINTAS.map(function (t) {
    var cv = new OffscreenCanvas(Math.round(w * dpr), Math.round(h * dpr));
    var g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = t.cor;
    g.beginPath();
    var a = (t.ang * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
    for (var u = -diag; u <= diag; u += passo) {
      for (var v = -diag; v <= diag; v += passo) {
        var x = cx + u * co - v * si, y = cy + u * si + v * co;
        if (x < -passo || y < -passo || x > w + passo || y > h + passo) continue;
        var r = passo * 0.6 * Math.sqrt(t.dens(lum(x, y)));
        if (r < 0.35) continue;
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, 6.2832);
      }
    }
    g.fill();
    return cv.transferToImageBitmap();
  });
  self.postMessage({ id: m.id, chapas: chapas }, chapas);
};
