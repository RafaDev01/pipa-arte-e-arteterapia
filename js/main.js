/* Pipa | Mãe Pipa Artes e Arteterapia
   Comportamentos da página. Sem dependências; funciona com HTML puro como base:
   sem JavaScript, os links, as abas (todas abertas) e o formulário continuam funcionando. */
(function () {
  'use strict';

  /* Número do WhatsApp (DDI + DDD + número). Ao trocar, troque também o número
     escrito nos links do index.html (busque por 5511970548380). */
  var WHATSAPP = '5511970548380';

  var raiz = document.documentElement;
  var movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');

  function linkWhats(texto) {
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(texto);
  }

  /* Links de WhatsApp com a mensagem pronta de cada botão */
  document.querySelectorAll('[data-whats]').forEach(function (a) {
    a.href = linkWhats(a.getAttribute('data-whats'));
  });

  /* Página pronta (fontes carregadas ou 0,9 s): libera a linha da rabiola */
  var prontoDisparado = false;
  function marcarPronto() {
    if (prontoDisparado) return;
    prontoDisparado = true;
    raiz.classList.add('pronto');
    document.dispatchEvent(new CustomEvent('pipa:pronto'));
  }
  var fontes = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fontes, new Promise(function (ok) { setTimeout(ok, 900); })]).then(marcarPronto);

  /* Topo: fundo sólido depois que a página rola */
  var topo = document.querySelector('[data-topo]');
  var topoAgendado = false;
  function atualizarTopo() {
    topoAgendado = false;
    if (topo) topo.classList.toggle('rolou', window.scrollY > 24);
  }
  window.addEventListener('scroll', function () {
    if (!topoAgendado) { topoAgendado = true; requestAnimationFrame(atualizarTopo); }
  }, { passive: true });
  atualizarTopo();

  /* Menu do celular */
  var botaoMenu = document.querySelector('[data-menu]');
  var nav = document.getElementById('navegacao');
  function fecharMenu() {
    if (!botaoMenu) return;
    botaoMenu.setAttribute('aria-expanded', 'false');
    nav.classList.remove('aberta');
    topo.classList.remove('menu-aberto');
  }
  if (botaoMenu && nav) {
    botaoMenu.addEventListener('click', function () {
      if (botaoMenu.getAttribute('aria-expanded') === 'true') { fecharMenu(); return; }
      botaoMenu.setAttribute('aria-expanded', 'true');
      nav.classList.add('aberta');
      topo.classList.add('menu-aberto');
      var primeiro = nav.querySelector('a');
      if (primeiro) primeiro.focus();
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) fecharMenu(); });
    nav.addEventListener('focusout', function (e) {
      if (nav.classList.contains('aberta') && e.relatedTarget && !nav.contains(e.relatedTarget) && e.relatedTarget !== botaoMenu) fecharMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('aberta')) { fecharMenu(); botaoMenu.focus(); }
    });
    window.matchMedia('(min-width: 960px)').addEventListener('change', fecharMenu);
  }

  /* Última aba escolhida pela pessoa (clique, teclado ou link direto) */
  var ultimaEscolha = null;
  function aoEscolherAba(fn) {
    document.addEventListener('pipa:aba', function (e) { fn(e.detail); });
    if (ultimaEscolha) fn(ultimaEscolha);
  }

  /* Abas (padrão WAI-ARIA: setas, Home e End trocam de aba) */
  document.querySelectorAll('[data-abas]').forEach(function (grupo) {
    var abas = Array.prototype.slice.call(grupo.querySelectorAll('[role="tab"]'));
    function ativar(aba, focar, escolhida) {
      abas.forEach(function (a) {
        var selecionada = a === aba;
        a.setAttribute('aria-selected', selecionada ? 'true' : 'false');
        a.tabIndex = selecionada ? 0 : -1;
        var painel = document.getElementById(a.getAttribute('aria-controls'));
        if (painel) painel.hidden = !selecionada;
      });
      if (focar) aba.focus();
      if (escolhida) {
        ultimaEscolha = { aba: aba, painel: document.getElementById(aba.getAttribute('aria-controls')) };
        document.dispatchEvent(new CustomEvent('pipa:aba', { detail: ultimaEscolha }));
      }
    }
    abas.forEach(function (aba, i) {
      aba.addEventListener('click', function () { ativar(aba, false, true); });
      aba.addEventListener('keydown', function (e) {
        var alvo = null;
        if (e.key === 'ArrowRight') alvo = abas[(i + 1) % abas.length];
        else if (e.key === 'ArrowLeft') alvo = abas[(i - 1 + abas.length) % abas.length];
        else if (e.key === 'Home') alvo = abas[0];
        else if (e.key === 'End') alvo = abas[abas.length - 1];
        if (alvo) { e.preventDefault(); ativar(alvo, true, true); }
      });
    });
    var inicial = abas.filter(function (a) { return a.getAttribute('aria-selected') === 'true'; })[0] || abas[0];
    if (inicial) ativar(inicial, false);

    /* Link direto para uma aba: /#arteterapia, /#palhacaria, /#encomenda, /#escolas */
    function abrirPeloEndereco() {
      var pedido;
      try { pedido = decodeURIComponent(location.hash.slice(1)); } catch (erro) { return; }
      if (!pedido) return;
      var alvo = abas.filter(function (a) { return a.getAttribute('aria-controls') === 'painel-' + pedido; })[0];
      if (!alvo) return;
      ativar(alvo, false, true);
      var secao = grupo.closest('section');
      if (secao) secao.scrollIntoView();
    }
    abrirPeloEndereco();
    window.addEventListener('hashchange', abrirPeloEndereco);
  });

  /* Faixas de fotos com rolagem lateral (celular): a foto em foco aparece inteira */
  document.querySelectorAll('.galeria, .faixa').forEach(function (g) {
    g.addEventListener('focusin', function (e) {
      var li = e.target.closest('li');
      if (li && g.scrollWidth > g.clientWidth) li.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  });

  /* Lightbox das fotos (sem JS, o link abre a imagem grande) */
  var dialogo = document.querySelector('[data-lightbox]');
  if (dialogo && typeof dialogo.showModal === 'function') {
    var imgGrande = dialogo.querySelector('[data-lightbox-img]');
    var contador = dialogo.querySelector('[data-lightbox-contador]');
    var btAnterior = dialogo.querySelector('[data-lightbox-anterior]');
    var btProxima = dialogo.querySelector('[data-lightbox-proxima]');
    var anuncio = dialogo.querySelector('[data-lightbox-anuncio]');
    var lista = [];
    var indice = 0;
    var origem = null;

    function mostrar(i) {
      indice = (i + lista.length) % lista.length;
      var item = lista[indice];
      var mini = item.querySelector('img');
      imgGrande.src = item.getAttribute('href');
      imgGrande.alt = mini ? mini.alt : '';
      var varias = lista.length > 1;
      contador.textContent = varias ? (indice + 1) + ' de ' + lista.length : '';
      btAnterior.hidden = !varias;
      btProxima.hidden = !varias;
      if (anuncio) anuncio.textContent = (varias ? 'Foto ' + (indice + 1) + ' de ' + lista.length + '. ' : '') + imgGrande.alt;
    }

    document.addEventListener('click', function (e) {
      var item = e.target.closest('.galeria__item');
      if (!item || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var grupo = item.closest('[data-galeria]');
      lista = grupo ? Array.prototype.slice.call(grupo.querySelectorAll('.galeria__item')) : [item];
      e.preventDefault();
      origem = item;
      mostrar(lista.indexOf(item));
      raiz.classList.add('lightbox-aberto');
      dialogo.showModal();
    });
    dialogo.querySelector('[data-lightbox-fechar]').addEventListener('click', function () { dialogo.close(); });
    btAnterior.addEventListener('click', function () { mostrar(indice - 1); });
    btProxima.addEventListener('click', function () { mostrar(indice + 1); });
    dialogo.addEventListener('keydown', function (e) {
      if (lista.length < 2) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); mostrar(indice - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); mostrar(indice + 1); }
    });
    dialogo.addEventListener('click', function (e) {
      if (e.target === dialogo || e.target.classList.contains('lightbox__figura')) dialogo.close();
    });
    var toqueX = null;
    dialogo.addEventListener('touchstart', function (e) { toqueX = e.changedTouches[0].clientX; }, { passive: true });
    dialogo.addEventListener('touchend', function (e) {
      if (toqueX === null || lista.length < 2) return;
      var dx = e.changedTouches[0].clientX - toqueX;
      if (Math.abs(dx) > 50) mostrar(indice + (dx < 0 ? 1 : -1));
      toqueX = null;
    });
    dialogo.addEventListener('close', function () {
      raiz.classList.remove('lightbox-aberto');
      imgGrande.removeAttribute('src');
      if (origem) origem.focus();
    });
  }

  /* Formulário: monta a mensagem e abre o WhatsApp (nada é enviado a servidor) */
  var form = document.querySelector('[data-formulario]');
  if (form) {
    var campos = {
      nome: form.querySelector('#f-nome'),
      servico: form.querySelector('#f-servico'),
      quando: form.querySelector('#f-quando'),
      onde: form.querySelector('#f-onde'),
      mensagem: form.querySelector('#f-mensagem')
    };
    var obrigatorios = [campos.servico];

    function marcarErro(campo, comErro) {
      var erro = document.getElementById(campo.getAttribute('aria-describedby'));
      if (comErro) campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid');
      if (erro) erro.hidden = !comErro;
    }

    obrigatorios.forEach(function (campo) {
      campo.addEventListener(campo.tagName === 'SELECT' ? 'change' : 'input', function () {
        if (campo.value.trim()) marcarErro(campo, false);
      });
    });

    aoEscolherAba(function (escolha) {
      var servico = escolha.aba.getAttribute('data-servico');
      if (servico && !campos.servico.value) campos.servico.value = servico;
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var primeiroErro = null;
      obrigatorios.forEach(function (campo) {
        var vazio = !campo.value.trim();
        marcarErro(campo, vazio);
        if (vazio && !primeiroErro) primeiroErro = campo;
      });
      if (primeiroErro) { primeiroErro.focus(); return; }

      var linhas = ['Olá, Pipa! Vim pelo seu site.'];
      if (campos.nome.value.trim()) linhas.push('Nome: ' + campos.nome.value.trim());
      linhas.push('Procuro: ' + campos.servico.value);
      if (campos.quando.value.trim()) linhas.push('Para quando: ' + campos.quando.value.trim());
      if (campos.onde.value.trim()) linhas.push('Onde e para quem: ' + campos.onde.value.trim());
      if (campos.mensagem.value.trim()) linhas.push('Mensagem: ' + campos.mensagem.value.trim());

      var url = linkWhats(linhas.join('\n'));
      var janela = window.open(url, '_blank');
      if (janela) janela.opener = null; else window.location.href = url;
    });
  }

  /* Só um vídeo tocando por vez */
  var videos = Array.prototype.slice.call(document.querySelectorAll('video'));
  videos.forEach(function (v) {
    v.addEventListener('play', function () {
      videos.forEach(function (outro) { if (outro !== v && !outro.paused) outro.pause(); });
    });
  });

  /* Barra de WhatsApp no celular: aparece só quando nenhum outro botão de WhatsApp
     está na tela e some na seção de contato. Leva a mensagem do último serviço escolhido. */
  var barra = document.querySelector('[data-barra-whats]');
  var contato = document.getElementById('contato');
  if (barra && contato && 'IntersectionObserver' in window) {
    var naTela = new Set();
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) naTela.add(en.target); else naTela.delete(en.target);
      });
      barra.classList.toggle('visivel', naTela.size === 0);
    });
    document.querySelectorAll('main .botao--whats').forEach(function (b) { observador.observe(b); });
    observador.observe(contato);
    aoEscolherAba(function (escolha) {
      var botao = escolha.painel && escolha.painel.querySelector('[data-whats]');
      if (botao) barra.href = linkWhats(botao.getAttribute('data-whats'));
    });
  }

  /* Holofote que segue o cursor na seção "Em cena" (só com mouse) */
  var palco = document.querySelector('[data-holofote]');
  if (palco && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !movimentoReduzido.matches) {
    var pendente = null;
    palco.addEventListener('pointermove', function (e) {
      var caixa = palco.getBoundingClientRect();
      var x = e.clientX - caixa.left;
      var y = e.clientY - caixa.top;
      if (pendente) return;
      pendente = requestAnimationFrame(function () {
        palco.style.setProperty('--hx', x + 'px');
        palco.style.setProperty('--hy', y + 'px');
        pendente = null;
      });
    });
    palco.addEventListener('pointerleave', function () {
      palco.style.removeProperty('--hx');
      palco.style.removeProperty('--hy');
    });
  }
})();
