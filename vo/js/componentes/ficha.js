/* ==========================================================================
   COMPONENTE: FICHAS
   O que trata: as partes comuns das fichas de vaga, candidatura, perfil e empresa —
                 cabeçalho, grupos, requisitos, linhas de dados, histórico de estados
                 e o bloco da entrevista.
   Onde é usado: js/componentes/cartoes.js e os ecrãs que desenham uma ficha
                 (vaga, candidatura, perfil, empresa, candidato).
   O que se pode mudar: os textos; a aparência está em css/componentes/ficha.css.
   Regras: os requisitos que a empresa destaca vêm em primeiro e com a marca "Importante";
           o histórico mostra sempre o texto de cada mudança de estado.
   ========================================================================== */
(function (VO) {
  'use strict';

  var U = VO.dom;
  var R = VO.rotas;
  var F = VO.formato;
  var E = VO.estados;

  /* Cabeçalho de uma ficha: sobretítulo, título, texto, etiquetas e ações */
  function cabecalho(o) {
    o = o || {};
    return '<header class="vo-ficha__cabecalho">' +
      (o.topo || '') +
      (o.sobretitulo ? '<p class="vo-sobretitulo">' + U.esc(o.sobretitulo) + '</p>' : '') +
      '<h1 class="vo-titulo-pagina">' + (o.tituloHtml || U.esc(o.titulo || '')) + '</h1>' +
      (o.etiquetas && o.etiquetas.length ? '<div class="vo-etiquetas">' + o.etiquetas.join('') + '</div>' : '') +
      (o.texto ? '<p class="vo-texto vo-texto--secundario">' + U.esc(o.texto) + '</p>' : '') +
      (o.acoes ? '<div class="vo-ficha__acoes">' + o.acoes + '</div>' : '') +
    '</header>';
  }

  /* Grupo de uma ficha: título e conteúdo */
  function grupo(titulo, interior, nivel) {
    var h = nivel === 2 ? 'h2' : 'h3';
    return '<section class="vo-ficha__grupo"><' + h + ' class="vo-titulo-seccao">' + U.esc(titulo) + '</' + h + '>' + interior + '</section>';
  }

  /* Lista de requisitos; os destacados pela empresa vêm primeiro e marcados */
  function requisitos(lista, destaques) {
    if (!lista || !lista.length) { return ''; }
    var marcados = (destaques || []).map(Number);
    var ordenados = lista.map(function (r, i) { return { texto: r, importante: marcados.indexOf(i) !== -1 }; })
      .sort(function (a, b) { return (b.importante ? 1 : 0) - (a.importante ? 1 : 0); });
    return '<ul class="vo-requisitos">' + ordenados.map(function (r) {
      return '<li>' + U.icone('check') + '<span>' + U.esc(r.texto) + '</span>' +
        (r.importante ? '<span class="vo-requisitos__importante">Importante</span>' : '') + '</li>';
    }).join('') + '</ul>';
  }

  /* Linhas de dados: [{rotulo, valor}]; as vazias não aparecem */
  function dados(pares) {
    var linhas = (pares || []).filter(function (p) { return p && p.valor !== null && p.valor !== undefined && p.valor !== ''; });
    if (!linhas.length) { return ''; }
    return '<dl class="vo-dados">' + linhas.map(function (p) {
      return '<div><dt>' + U.esc(p.rotulo) + '</dt><dd>' + (p.html || U.esc(p.valor)) + '</dd></div>';
    }).join('') + '</dl>';
  }

  /* Texto longo com parágrafos */
  function textoLongo(texto) {
    return texto ? '<div class="vo-texto-longo">' + U.esc(texto) + '</div>' : '';
  }

  /* Quem fez cada mudança */
  var QUEM = { profissional: 'o profissional', recrutador: 'a empresa', admin: 'a equipa da VO', sistema: 'a VO' };

  /* Histórico de estados: [{estado, em, por, texto}], do mais recente para o mais antigo */
  function historico(lista) {
    if (!lista || !lista.length) { return ''; }
    var ordenada = lista.slice().sort(function (a, b) { return new Date(b.em) - new Date(a.em); });
    return '<ol class="vo-historico">' + ordenada.map(function (l) {
      var quando = F.dataHora(l.em) + (l.por && QUEM[l.por] ? ' · ' + QUEM[l.por] : '');
      return '<li><span class="vo-historico__ponto" aria-hidden="true"></span><div>' +
        '<p class="vo-historico__texto">' + U.esc(l.texto || E.texto('candidatura', l.estado)) + '</p>' +
        (quando ? '<p class="vo-historico__quando">' + U.esc(quando) + '</p>' : '') + '</div></li>';
    }).join('') + '</ol>';
  }

  /* Bloco da entrevista: quando, onde (morada ou ligação), estado, contraproposta e ações */
  function entrevista(e, acoes) {
    if (!e) { return ''; }
    var quando = F.data(e.data_hora) + ' · ' + F.hora(e.data_hora);
    var onde = e.modalidade === 'online'
      ? U.icone('online', 'vo-icone--p') + 'Online · <a class="vo-ligacao" href="' + U.esc(e.morada_ou_ligacao) + '" target="_blank" rel="noopener">' + U.esc(e.morada_ou_ligacao) + '</a>'
      : U.icone('local', 'vo-icone--p') + 'Presencial · ' + U.esc(e.morada_ou_ligacao);
    /* A contraproposta do profissional: outra data e hora, e uma mensagem */
    var proposta = e.contraproposta && e.contraproposta.data_hora && e.estado === 'contraproposta'
      ? '<p class="vo-texto vo-texto--secundario">Outra data proposta: ' + U.esc(F.data(e.contraproposta.data_hora) + ' · ' + F.hora(e.contraproposta.data_hora)) +
        (e.contraproposta.mensagem ? ' — ' + U.esc(e.contraproposta.mensagem) : '') + '</p>'
      : '';
    return '<div class="vo-entrevista" data-entrevista="' + U.esc(e.id) + '">' +
      '<div class="vo-fileira vo-fileira--entre"><h3 class="vo-titulo-cartao">Entrevista</h3>' + E.etiqueta('entrevista', e.estado) + '</div>' +
      '<p class="vo-entrevista__quando"><span class="vo-valor vo-numeros">' + U.esc(quando) + '</span></p>' +
      '<p class="vo-texto">' + onde + '</p>' + proposta +
      (e.motivo_cancelamento ? '<p class="vo-texto vo-texto--secundario">Motivo do cancelamento: ' + U.esc(e.motivo_cancelamento) + '</p>' : '') +
      (acoes ? '<div class="vo-entrevista__acoes">' + acoes + '</div>' : '') +
    '</div>';
  }

  /* Ligação para voltar, com seta */
  function voltar(rota, parametros, texto) {
    return '<a class="vo-botao vo-botao--secundario" href="' + R.url(rota, parametros) + '">' + U.icone('voltar') + U.esc(texto) + '</a>';
  }

  /* Exportação */
  VO.ficha = { cabecalho: cabecalho, grupo: grupo, requisitos: requisitos, dados: dados, textoLongo: textoLongo,
    historico: historico, entrevista: entrevista, voltar: voltar };
})(window.VO = window.VO || {});
