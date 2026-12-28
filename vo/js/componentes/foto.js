/* ==========================================================================
   COMPONENTE: FOTOGRAFIA
   O que trata: escolher uma fotografia de perfil ou o logótipo da empresa, pré-visualizar
                 e ajustar (ampliar e mover) antes de guardar.
   Onde é usado: passos 1 do profissional e do recrutador; Perfil para trocar a foto.
   O que se pode mudar: LADO (lado da imagem guardada) e QUALIDADE.
   Regras: pré-visualizar, ajustar e opção "Saltar"; a imagem é comprimida (internet fraca).
   ========================================================================== */
(function (VO) {
  'use strict';

  var U = VO.dom;

  var LADO = 512;        /* lado da imagem guardada, em píxeis */
  var MAIOR_LADO = 1024; /* maior lado da imagem de origem que se mantém em memória */
  var QUALIDADE = 0.85;

  /* Marca do componente */
  function marca(o) {
    o = o || {};
    var id = o.id || 'foto';
    return '<div class="vo-foto">' +
      '<div class="vo-foto__moldura vo-foto__moldura--vazia' + (o.empresa ? ' vo-foto__moldura--empresa' : '') + '" data-foto-moldura role="button" tabindex="0" aria-labelledby="' + id + '-rotulo" aria-describedby="' + id + '-ajuda">' +
        U.icone('foto') + '<input type="file" accept="image/*" data-foto-entrada>' +
      '</div>' +
      (o.rotulo ? '<p class="vo-rotulo" id="' + id + '-rotulo">' + U.esc(o.rotulo) + '</p>' : '') +
      '<div class="vo-foto__ajustes" data-foto-ajustes hidden>' +
        '<div class="vo-campo"><label class="vo-campo__rotulo vo-rotulo" for="' + id + '-zoom">Ampliar e ajustar</label>' +
          '<input type="range" id="' + id + '-zoom" min="1" max="3" step="0.05" value="1" data-foto-zoom></div>' +
        '<div class="vo-foto__acoes"><button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno" data-foto-remover>Escolher outra</button></div>' +
      '</div>' +
      '<p class="vo-ajuda" id="' + id + '-ajuda">' + U.esc(o.ajuda || 'Pré-visualize, ajuste e continue. Também pode saltar este passo.') + '</p>' +
    '</div>';
  }

  /* Lê um ficheiro e comprime a imagem (maior lado limitado) */
  function comprimir(ficheiro) {
    return new Promise(function (resolver, rejeitar) {
      var leitor = new FileReader();
      leitor.onerror = rejeitar;
      leitor.onload = function () {
        var img = new Image();
        img.onerror = rejeitar;
        img.onload = function () {
          var k = Math.min(1, MAIOR_LADO / Math.max(img.width, img.height));
          var c = document.createElement('canvas');
          c.width = Math.round(img.width * k);
          c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          resolver(c.toDataURL('image/jpeg', QUALIDADE));
        };
        img.src = leitor.result;
      };
      leitor.readAsDataURL(ficheiro);
    });
  }

  /* Liga o componente dentro de uma raiz */
  function iniciar(raiz, o) {
    raiz = raiz || document;
    o = o || {};
    var moldura = raiz.querySelector('[data-foto-moldura]');
    if (!moldura || moldura.dataset.ligado) { return; }
    moldura.dataset.ligado = '1';
    var entrada = moldura.querySelector('[data-foto-entrada]');
    var ajustes = raiz.querySelector('[data-foto-ajustes]');
    var zoom = raiz.querySelector('[data-foto-zoom]');
    var estado = { fonte: null, zoom: 1, dx: 0, dy: 0 };
    moldura._fotoEstado = estado;

    /* Desenha a pré-visualização: ajustes aplicados à imagem */
    function desenhar() {
      var img = moldura.querySelector('img');
      if (!img) { return; }
      img.style.transform = 'translate(' + estado.dx + 'px, ' + estado.dy + 'px) scale(' + estado.zoom + ')';
    }

    /* Limite do movimento para não deixar espaço vazio na moldura */
    function limitar() {
      var lado = moldura.clientWidth || 160;
      var max = (lado * (estado.zoom - 1)) / 2;
      estado.dx = Math.max(-max, Math.min(max, estado.dx));
      estado.dy = Math.max(-max, Math.min(max, estado.dy));
    }

    function mostrar(dataUrl) {
      estado.fonte = dataUrl;
      estado.zoom = 1;
      estado.dx = 0;
      estado.dy = 0;
      if (zoom) { zoom.value = '1'; }
      moldura.classList.remove('vo-foto__moldura--vazia');
      /* A imagem entra antes do campo de ficheiro, que fica no sítio */
      var antiga = moldura.querySelector('img');
      if (antiga) { antiga.remove(); }
      var img = document.createElement('img');
      img.alt = 'Pré-visualização da fotografia';
      img.width = 160;
      img.height = 160;
      img.src = dataUrl;
      moldura.insertBefore(img, entrada);
      if (ajustes) { ajustes.hidden = false; }
      if (o.aoMudar) { o.aoMudar(dataUrl); }
    }

    function limpar() {
      estado.fonte = null;
      entrada.value = '';
      moldura.classList.add('vo-foto__moldura--vazia');
      var antiga = moldura.querySelector('img');
      if (antiga) { antiga.remove(); }
      if (ajustes) { ajustes.hidden = true; }
      if (o.aoMudar) { o.aoMudar(null); }
    }

    /* Escolher: tocar na moldura ou Enter/Espaço */
    /* (a escolha faz-se tocando na moldura vazia; com imagem, arrasta-se) */
    moldura.addEventListener('click', function (e) { if (e.target === moldura && !estado.fonte) { entrada.click(); } });
    moldura.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); entrada.click(); }
    });
    entrada.addEventListener('change', function () {
      var f = entrada.files && entrada.files[0];
      if (!f) { return; }
      if (f.size > 8 * 1024 * 1024) {
        if (o.aoErro) { o.aoErro('A imagem é demasiado grande (máximo 8 MB). Escolha uma mais leve.'); }
        entrada.value = '';
        return;
      }
      comprimir(f).then(mostrar, function () { if (o.aoErro) { o.aoErro('Não foi possível ler a imagem. Escolha outro ficheiro.'); } });
    });

    /* Ajustes: ampliar e arrastar */
    if (zoom) {
      zoom.addEventListener('input', function () {
        estado.zoom = Number(zoom.value) || 1;
        estado.dx = 0;
        estado.dy = 0;
        desenhar();
      });
    }
    var arrastando = null;
    moldura.addEventListener('pointerdown', function (e) {
      if (!estado.fonte || !e.target.closest('img')) { return; }
      arrastando = { x: e.clientX, y: e.clientY, dx: estado.dx, dy: estado.dy };
      moldura.setPointerCapture(e.pointerId);
    });
    moldura.addEventListener('pointermove', function (e) {
      if (!arrastando) { return; }
      estado.dx = arrastando.dx + (e.clientX - arrastando.x);
      estado.dy = arrastando.dy + (e.clientY - arrastando.y);
      limitar();
      desenhar();
    });
    moldura.addEventListener('pointerup', function () { arrastando = null; });
    moldura.addEventListener('pointercancel', function () { arrastando = null; });

    /* Escolher outra */
    var remover = raiz.querySelector('[data-foto-remover]');
    if (remover) { remover.addEventListener('click', limpar); }

    /* Imagem já guardada */
    if (o.valor) { mostrar(o.valor); }
  }

  /* Imagem quadrada já ajustada, pronta a guardar; null se não houver */
  function obter(raiz) {
    raiz = raiz || document;
    var moldura = raiz.querySelector('[data-foto-moldura]');
    if (!moldura || !moldura._fotoEstado || !moldura._fotoEstado.fonte) { return null; }
    var e = moldura._fotoEstado;
    var img = moldura.querySelector('img');
    if (!img) { return null; }
    var ladoMoldura = moldura.clientWidth || 160;
    var k = ladoMoldura / Math.min(img.naturalWidth, img.naturalHeight); /* píxeis da fonte por píxel da moldura */
    var fator = k / e.zoom;
    var ladoFonte = ladoMoldura * fator;
    var cx = img.naturalWidth / 2 - e.dx * fator;
    var cy = img.naturalHeight / 2 - e.dy * fator;
    var c = document.createElement('canvas');
    c.width = LADO;
    c.height = LADO;
    c.getContext('2d').drawImage(img, cx - ladoFonte / 2, cy - ladoFonte / 2, ladoFonte, ladoFonte, 0, 0, LADO, LADO);
    return c.toDataURL('image/jpeg', QUALIDADE);
  }

  /* Exportação */
  VO.foto = { marca: marca, iniciar: iniciar, obter: obter };
})(window.VO = window.VO || {});
