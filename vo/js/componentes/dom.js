/* ==========================================================================
   COMPONENTE: DOM E AVATARES
   O que trata: pequenos ajudantes para escrever na página de forma segura.
   Onde é usado: todos os componentes e ecrãs.
   O que se pode mudar: os tamanhos dos avatares.
   ========================================================================== */
(function (VO) {
  'use strict';

  var F = VO.formato;

  /* Texto vindo de qualquer pessoa, protegido para HTML */
  function esc(v) { return F.escapar(v); }

  /* Marca HTML de um ícone */
  function icone(nome, classe) {
    return '<span class="vo-icone' + (classe ? ' ' + classe : '') + '" data-icone="' + esc(nome) + '" aria-hidden="true"></span>';
  }

  /* Cria um elemento a partir de marcação (um só elemento de topo) */
  function elemento(marca) {
    var t = document.createElement('template');
    t.innerHTML = marca.trim();
    return t.content.firstElementChild;
  }

  /* Ligação para um ecrã, com ícone opcional e estilo de botão opcional */
  function ligacao(rota, parametros, texto, opcoes) {
    var o = opcoes || {};
    var classes = o.classes ? ' class="' + o.classes + '"' : '';
    var attrs = (o.atributos || []).map(function (a) { return ' ' + a; }).join('');
    return '<a href="' + VO.rotas.url(rota, parametros) + '"' + classes + attrs + '>' +
      (o.icone ? icone(o.icone) + ' ' : '') + esc(texto) + '</a>';
  }

  /* Avatar: fotografia se houver, senão as iniciais */
  function avatar(nome, foto, tamanho, empresa) {
    var classes = 'vo-avatar' + (tamanho ? ' vo-avatar--' + tamanho : '') + (empresa ? ' vo-avatar--empresa' : '');
    var img = foto ? '<img src="' + esc(foto) + '" alt="" width="64" height="64">' : '';
    return '<span class="' + classes + '" aria-hidden="true">' + img + esc(foto ? '' : F.iniciais(nome)) + '</span>';
  }

  /* Barra de progresso já desenhada (0 a 100) */
  function progresso(valor, rotulo, fina) {
    var v = Math.max(0, Math.min(100, Math.round(valor)));
    return '<div class="vo-progresso' + (fina ? ' vo-progresso--fina' : '') + '" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + v + '" aria-label="' + esc(rotulo) + '">' +
      (rotulo ? '<div class="vo-progresso__topo"><p class="vo-progresso__rotulo">' + esc(rotulo) + '</p><p class="vo-progresso__valor vo-numeros">' + v + '%</p></div>' : '') +
      '<div class="vo-progresso__trilho"><div class="vo-progresso__barra" style="--progresso:' + v + '%"></div></div></div>';
  }

  /* Exportação */
  VO.dom = { esc: esc, icone: icone, elemento: elemento, ligacao: ligacao, avatar: avatar, progresso: progresso };
})(window.VO = window.VO || {});
