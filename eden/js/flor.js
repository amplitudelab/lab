// Éden · a flor. Um lótus aberto, visto de cima, em que cada pétala é o vídeo da noite espelhado.
// WebGL puro, sem biblioteca. O app.js diz onde ela fica, quanto abre e qual vídeo a alimenta.
(function () {
  'use strict';
  var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 uR,uC,uCa,uCb;uniform float uT,uAbre,uEsc,uCor,uLuz,uMix,uBumbo,uClarao;uniform sampler2D uA,uB;',
    'const float PI=3.14159265;',
    'vec2 esp(vec2 u){return abs(mod(u,2.)-1.);}',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'vec3 lado(sampler2D s,vec2 uv,vec2 c){vec2 q=esp(uv);return texture2D(s,vec2(.04+q.x*.92,1.-(c.x+q.y*c.y))).rgb;}',
    'void main(){',
    ' float m=min(uR.x,uR.y);vec2 tela=(gl_FragCoord.xy-.5*uR)/m;vec2 p=(tela-uC)/uEsc;',
    ' float r=length(p),a=atan(p.y,p.x);',
    // fundo: noite verde, com a luz da flor vazando
    ' vec3 col=mix(vec3(.012,.05,.04),vec3(.02,.135,.105),exp(-r*r*1.1)*(.35+.65*uAbre));',
    // pólen em duas profundidades
    ' for(int j=0;j<2;j++){float f=float(j);vec2 g=tela*(7.+f*6.)+vec2(uT*.05*(f+1.),-uT*.09*(f+1.));vec2 c=floor(g);vec2 q=fract(g)-.5;float s=h(c+f*17.);',
    '  vec2 o=(vec2(h(c+3.),h(c+9.))-.5)*.7;col+=vec3(1.,.82,.5)*smoothstep(.05,0.,length(q-o))*step(.8,s)*(.35+.65*sin(uT*1.3+s*40.))*.5;}',
    ' float aa=1.6/(m*uEsc);float setor=2.*PI/10.;',
    ' for(int i=0;i<9;i++){',
    '  float fi=float(i),k=fi/8.;',
    '  float ab=smoothstep(0.,1.,uAbre*1.75-(1.-k)*.75);',
    '  float R=mix(1.28,.15,pow(k,.72))*mix(.1,1.,ab)*(1.+uBumbo*.035*(1.+k));',
    '  float t=r/R;',
    '  float ang=a+mod(fi,2.)*setor*.5+uT*.018*(1.-k*1.6)+(1.-ab)*(.9+k);',
    '  float la=fract(ang/setor)-.5;',
    '  float tt=clamp(t,0.,1.);',
    '  float w=.64*pow(1.-pow(tt,2.4),.86);',
    '  float d=(w-abs(la))*setor*r;',
    '  if(t>1.)d=-min((t-1.)*R+.0001,.5);',
    '  float larg=.02+.09*R;',
    '  col*=1.-.78*exp(-max(-d,0.)/larg)*step(d,aa)*ab;',
    '  float masc=smoothstep(0.,aa,d)*smoothstep(0.,.06,ab+.03);',
    '  if(masc>.001){',
    '   vec2 uv=vec2(.5+abs(la)*1.25+fi*.37+uT*.012,tt*(.95-.35*k)+fi*.21-uT*.02);',
    '   float troca=smoothstep(0.,1.,uMix*2.2-(1.-k)*.6-tt*.6);',
    '   vec3 c=mix(lado(uA,uv,uCa),lado(uB,uv,uCb),troca);',
    '   float l=dot(c,vec3(.3,.59,.11));',
    '   vec3 mono=mix(vec3(.01,.09,.075),vec3(.62,.86,.72),smoothstep(.02,.95,l));',
    '   vec3 viva=max(mix(vec3(l),c,1.45),0.);viva=viva*viva*(3.-2.*min(viva,1.))*1.08+viva*.12;',
    '   c=mix(mono,viva,uCor);',
    '   c*=mix(.12,1.12,smoothstep(.05,.95,tt))*mix(.78,.74,k);',
    '   c*=.72+.28*smoothstep(0.,.05*R+.01,d);',
    '   c*=1.-.3*exp(-abs(la)*r*90.);',
    '   c+=mix(vec3(.5,.85,.7),vec3(1.,.86,.62),uCor)*exp(-d/(aa*1.6))*.42*smoothstep(.25,1.,tt);',
    '   col=mix(col,c,masc);',
    '  }',
    ' }',
    // miolo
    ' float mi=exp(-r*r*(150.-60.*uBumbo));col+=vec3(1.,.72,.32)*mi*(.1+.18*uAbre+uBumbo*.12);',
    ' col*=uLuz;',
    ' col+=vec3(1.,.93,.8)*uClarao*exp(-r*1.6);',
    ' col*=1.-.35*smoothstep(.5,1.3,length(tela));',
    ' col+=(h(gl_FragCoord.xy+fract(uT))-.5)/255.;',
    ' gl_FragColor=vec4(col,1.);}'
  ].join('\n');

  function Flor(tela) {
    var gl = tela.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'default' });
    if (!gl) return null;
    var falhou = false;
    function sombra(tipo, src) {
      var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { falhou = true; console.warn(gl.getShaderInfoLog(s)); }
      return s;
    }
    var U = {}, tex = [], prog;
    function monta() {
      prog = gl.createProgram();
      gl.attachShader(prog, sombra(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sombra(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog); gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var l = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      ['uR', 'uC', 'uCa', 'uCb', 'uT', 'uAbre', 'uEsc', 'uCor', 'uLuz', 'uMix', 'uBumbo', 'uClarao', 'uA', 'uB'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      tex = [0, 1].map(function () {
        var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([20, 60, 48]));
        [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
        return t;
      });
    }
    monta();
    if (falhou) return null;
    // Duas fontes: a de baixo (a) e a que está entrando (b).
    var a = null, b = null, mistura = 1, escala = 1, larg = 0, alt = 0;
    function sobe(unid, fonte) {
      if (!fonte) return;
      var v = fonte.video, i = fonte.capa, el = null;
      if (v && v.readyState >= 2 && v.videoWidth && !v.seeking) { if (v.currentTime === fonte.quadro && fonte.unid === unid) return; el = v; fonte.quadro = v.currentTime; }
      else if (i && i.complete && i.naturalWidth && fonte.unid !== unid) el = i;
      if (!el) return;
      gl.activeTexture(gl.TEXTURE0 + unid); gl.bindTexture(gl.TEXTURE_2D, tex[unid]);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, el); fonte.unid = unid; } catch (e) { /* quadro ainda não pronto */ }
    }
    tela.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
    tela.addEventListener('webglcontextrestored', function () { monta(); if (a) a.unid = -1; if (b) b.unid = -1; larg = 0; });
    return {
      escala: function (e) { if (e) { escala = e; larg = 0; } return escala; },
      fonte: function (f) {
        if (f === b) return;
        if (!b) { b = a = f; return; }
        a = b; b = f; mistura = 0; if (a) a.unid = -1; f.unid = -1;
      },
      desenha: function (s, t, dt) {
        if (gl.isContextLost()) return;
        var w = Math.round(tela.clientWidth * escala), h = Math.round(tela.clientHeight * escala);
        if (w !== larg || h !== alt) { larg = tela.width = w; alt = tela.height = h; gl.viewport(0, 0, w, h); }
        mistura = Math.min(1, mistura + dt / 1.1);
        if (mistura < 1) sobe(0, a);
        sobe(1, b);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[0]);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[1]);
        gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1);
        gl.uniform2f(U.uR, w, h); gl.uniform2f(U.uC, s.x, s.y);
        var ca = (a && a.corte) || [0, 1], cb = (b && b.corte) || [0, 1];
        gl.uniform2f(U.uCa, ca[0], ca[1]); gl.uniform2f(U.uCb, cb[0], cb[1]);
        gl.uniform1f(U.uT, t); gl.uniform1f(U.uAbre, s.abre); gl.uniform1f(U.uEsc, s.escala); gl.uniform1f(U.uCor, s.cor);
        gl.uniform1f(U.uLuz, s.luz); gl.uniform1f(U.uMix, mistura); gl.uniform1f(U.uBumbo, s.bumbo); gl.uniform1f(U.uClarao, s.clarao);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }
  window.EdenFlor = Flor;
})();
