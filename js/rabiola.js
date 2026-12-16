/* A rabiola: a linha da pipa que sai da foto da abertura e acompanha a página.
   Ela se desenha conforme a pessoa rola (a ponta fica a ~62% da altura da tela),
   ganha um lacinho no começo de cada seção e termina no adesivo do contato.
   Com prefers-reduced-motion, aparece inteira e parada. É só decoração (aria-hidden). */
(function () {
  'use strict';

  var svg = document.querySelector('[data-rabiola]');
  var principal = document.querySelector('[data-principal]');
  var pipa = document.querySelector('[data-pipa]');
  if (!svg || !principal || !pipa || !('getTotalLength' in SVGPathElement.prototype)) return;

  var NS = 'http://www.w3.org/2000/svg';
  var linha = svg.querySelector('.rabiola__linha');
  var grupoLacos = svg.querySelector('.rabiola__lacos');
  var adesivo = document.querySelector('[data-adesivo-final]');
  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)');

  var amostras = [];      // [comprimento, y] ao longo da linha
  var comprimento = 0;
  var atual = 0;          // comprimento desenhado agora
  var alvo = 0;           // comprimento que deve ser desenhado
  var yMaximo = 0;        // ponto mais baixo já alcançado (a linha não "desdesenha")
  var lacos = [];
  var animando = false;
  var liberada = false;   // só começa depois que a pipa entra na tela

  function caixa(el) {
    var r = el.getBoundingClientRect();
    var b = principal.getBoundingClientRect();
    return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
  }

  function construir() {
    var largura = principal.clientWidth;
    var altura = principal.offsetHeight; /* altura do conteúdo, sem contar a própria linha */
    svg.setAttribute('viewBox', '0 0 ' + largura + ' ' + altura);
    svg.style.height = altura + 'px';

    /* Ponta de baixo da pipa (a pipa balança em torno desse ponto, então ele não se move) */
    var visual = caixa(pipa.parentElement);
    var inicio = {
      x: visual.x + pipa.offsetLeft + pipa.offsetWidth / 2,
      y: visual.y + pipa.offsetTop + pipa.offsetHeight - 3
    };

    /* Faixa lateral por onde a linha desce: na margem direita, fora do texto */
    var celular = largura < 760;
    var wrap = caixa(principal.querySelector('.abertura .wrap'));
    var margem = largura - (wrap.x + wrap.w);
    var faixa = margem > 70 ? wrap.x + wrap.w + margem * 0.5 : largura - (celular ? 12 : 16);
    var onda = margem > 70 ? Math.min(26, margem * 0.22) : (celular ? 3 : 6);

    var secoes = Array.prototype.slice.call(principal.querySelectorAll(':scope > section'));
    var pontos = [inicio];
    var paradas = [];
    var lado = 1;

    var primeira = caixa(secoes[0]);
    pontos.push({ x: faixa - onda, y: primeira.y + primeira.h - 10 });

    secoes.slice(1).forEach(function (sec) {
      var c = caixa(sec);
      var p = { x: faixa + onda * lado, y: c.y + 56 };
      lado = -lado;
      pontos.push(p);
      paradas.push(p);
    });

    /* Fim: a fita do adesivo "Pipa" no contato */
    if (adesivo && adesivo.offsetParent !== null) {
      var a = caixa(adesivo);
      var fim = { x: a.x + a.w * 0.9, y: a.y + a.h * 0.8 };
      var ultimo = pontos[pontos.length - 1];
      if (fim.y > ultimo.y + 40) pontos.push(fim);
    }

    var d = 'M' + r(pontos[0].x) + ' ' + r(pontos[0].y);
    for (var i = 1; i < pontos.length; i++) {
      var A = pontos[i - 1];
      var B = pontos[i];
      var dy = B.y - A.y;
      d += ' C' + r(A.x) + ' ' + r(A.y + dy * 0.5) + ' ' + r(B.x) + ' ' + r(B.y - dy * 0.5) + ' ' + r(B.x) + ' ' + r(B.y);
    }
    linha.setAttribute('d', d);
    comprimento = linha.getTotalLength();
    linha.style.strokeDasharray = comprimento + ' ' + comprimento;

    amostras = [];
    var passos = Math.max(240, Math.round(comprimento / 6));
    for (var k = 0; k <= passos; k++) {
      var l = comprimento * k / passos;
      amostras.push([l, linha.getPointAtLength(l).y]);
    }

    while (grupoLacos.firstChild) grupoLacos.removeChild(grupoLacos.firstChild);
    lacos = paradas.map(function (p, j) {
      var g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'laco');
      var tam = celular ? 0.8 : 1;
      g.setAttribute('transform', 'translate(' + r(p.x) + ' ' + r(p.y) + ') rotate(' + (j % 2 ? 14 : -12) + ') scale(' + tam + ')');
      var uso = document.createElementNS(NS, 'use');
      uso.setAttribute('href', '#laco');
      uso.setAttribute('x', '-14');
      uso.setAttribute('y', '-9');
      uso.setAttribute('width', '28');
      uso.setAttribute('height', '18');
      g.appendChild(uso);
      grupoLacos.appendChild(g);
      return { el: g, len: comprimentoNoY(p.y) };
    });

    if (reduzido.matches) {
      atual = alvo = comprimento;
    } else {
      alvo = liberada ? comprimentoNoY(yMaximo) : 0;
      atual = alvo;
    }
    desenhar();
  }

  function r(n) { return Math.round(n * 10) / 10; }

  function comprimentoNoY(y) {
    if (!amostras.length) return 0;
    if (y <= amostras[0][1]) return 0;
    var fim = amostras.length - 1;
    if (y >= amostras[fim][1]) return comprimento;
    var lo = 0, hi = fim;
    while (hi - lo > 1) {
      var meio = (lo + hi) >> 1;
      if (amostras[meio][1] < y) lo = meio; else hi = meio;
    }
    var a = amostras[lo], b = amostras[hi];
    var t = (y - a[1]) / ((b[1] - a[1]) || 1);
    return a[0] + (b[0] - a[0]) * t;
  }

  function yDaTela() {
    return -principal.getBoundingClientRect().top + window.innerHeight * 0.62;
  }

  function desenhar() {
    linha.style.strokeDashoffset = String(comprimento - atual);
    for (var i = 0; i < lacos.length; i++) {
      var on = atual >= lacos[i].len - 2;
      if (on !== lacos[i].on) { lacos[i].on = on; lacos[i].el.classList.toggle('on', on); }
    }
  }

  function passo() {
    var falta = alvo - atual;
    if (Math.abs(falta) < 0.6) { atual = alvo; desenhar(); animando = false; return; }
    atual += falta * 0.12;
    desenhar();
    requestAnimationFrame(passo);
  }

  function aoRolar() {
    if (!liberada || reduzido.matches) return;
    yMaximo = Math.max(yMaximo, yDaTela());
    alvo = comprimentoNoY(yMaximo);
    if (!animando) { animando = true; requestAnimationFrame(passo); }
  }

  var reconstruirAgendado = null;
  function agendarReconstrucao() {
    clearTimeout(reconstruirAgendado);
    reconstruirAgendado = setTimeout(construir, 160);
  }

  construir();
  window.addEventListener('scroll', aoRolar, { passive: true });
  window.addEventListener('resize', agendarReconstrucao);
  if ('ResizeObserver' in window) new ResizeObserver(agendarReconstrucao).observe(principal);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(agendarReconstrucao);
  reduzido.addEventListener('change', construir);

  function liberar() {
    if (liberada) return;
    setTimeout(function () { liberada = true; aoRolar(); }, reduzido.matches ? 0 : 1100);
  }
  if (document.documentElement.classList.contains('pronto')) liberar();
  else document.addEventListener('pipa:pronto', liberar);
})();
