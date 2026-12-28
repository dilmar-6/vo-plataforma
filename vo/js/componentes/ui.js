/* ==========================================================================
   COMPONENTE: ESTADOS DE ECRÃ
   O que trata: escrever os estados de carregamento, vazio, erro e sucesso num elemento.
   Onde é usado: todas as listas e ecrãs com dados. Expõe também os ajudantes de VO.dom
                 (esc, icone, avatar, elemento, progresso) para as páginas só ligarem este.
   O que se pode mudar: os textos por omissão.
   Regras: nenhum ecrã fica em branco; o erro dá sempre "Tentar de novo"; o mascote
           "dúvida" nos ecrãs vazios, "sucesso" nas confirmações, "conquista" nas
           celebrações; nunca em decisões difíceis (passar mascote: null).
   ========================================================================== */
(function (VO) {
  'use strict';

  var U = VO.dom;
  var R = VO.rotas;

  /* Marca dos botões de um estado */
  function acoesHtml(acoes) {
    return (acoes || []).map(function (a) {
      return '<a class="vo-botao ' + (a.classes || 'vo-botao--secundario') + ' vo-botao--pequeno" href="' + R.url(a.rota, a.parametros) + '">' +
        (a.icone ? U.icone(a.icone) : '') + U.esc(a.texto) + '</a>';
    }).join('');
  }

  /* Ícone de reserva de cada mascote */
  var RESERVA = { duvida: 'ajuda', sucesso: 'sucesso', conquista: 'destaque', assistente: 'dica', 'boas-vindas': 'inicio', login: 'inicio' };

  /* Marca completa de um estado */
  function estado(o) {
    /* Sem o componente carregado (vo-mascote), o estado usa o ícone */
    var comMascote = !!o.mascote && !!VO.mascotes;
    var classe = 'vo-estado vo-estado--' + (o.tom || 'vazio') + (comMascote ? ' vo-estado--mascote' : '');
    /* Com mascote há sempre um ícone de reserva ao lado: aparece só se a imagem do
       mascote não existir (o componente esconde-se sozinho nesse caso) */
    var figura = comMascote
      ? '<vo-mascote tipo="' + o.mascote + '"></vo-mascote>' +
        '<span class="vo-estado__icone vo-estado__icone--reserva" aria-hidden="true">' + U.icone(o.icone || RESERVA[o.mascote] || 'info') + '</span>'
      : '<span class="vo-estado__icone">' + U.icone(o.icone || 'info') + '</span>';
    var acoes = acoesHtml(o.acoes) + (o.aoTentar
      ? '<button type="button" class="vo-botao vo-botao--principal vo-botao--pequeno" data-ui-tentar>' + U.icone('atualizar') + ' Tentar de novo</button>'
      : '');
    return '<div class="' + classe + '" role="' + (o.tom === 'erro' ? 'alert' : 'status') + '">' + figura +
      '<div><p class="vo-titulo-cartao">' + U.esc(o.titulo) + '</p>' +
      (o.texto ? '<p class="vo-estado__texto">' + U.esc(o.texto) + '</p>' : '') +
      (o.detalhe || '') +
      (acoes ? '<div class="vo-estado__acoes">' + acoes + '</div>' : '') +
      '</div></div>';
  }

  /* Esqueletos enquanto carrega */
  function esqueletos(n) {
    var html = '<div class="vo-esqueletos" aria-hidden="true">';
    for (var i = 0; i < (n || 2); i += 1) {
      html += '<span class="vo-esqueleto vo-esqueleto--titulo"></span><span class="vo-esqueleto vo-esqueleto--texto"></span><span class="vo-esqueleto vo-esqueleto--cartao"></span>';
    }
    return html + '</div>';
  }

  /* Carregamento */
  function carregando(el, titulo, texto) {
    if (!el) { return; }
    el.innerHTML = estado({ tom: 'carregando', icone: 'carregando', titulo: titulo || 'A carregar...', texto: texto || 'O conteúdo aparece assim que estiver pronto.' }) + esqueletos(1);
  }

  /* Vazio: mascote "dúvida", explicação e o que fazer */
  function vazio(el, o) {
    if (!el) { return; }
    o = o || {};
    o.tom = 'vazio';
    o.icone = o.icone || 'ficheiros';
    if (o.mascote === undefined) { o.mascote = 'duvida'; }
    el.innerHTML = estado(o);
  }

  /* Erro de ligação: opção de tentar de novo */
  function erro(el, o) {
    if (!el) { return; }
    o = o || {};
    o.tom = 'erro';
    o.icone = 'sem-rede';
    o.mascote = null;
    el.innerHTML = estado(Object.assign({ titulo: 'Não foi possível carregar', texto: 'Verifique a ligação à internet e tente de novo.' }, o));
    var botao = el.querySelector('[data-ui-tentar]');
    if (botao && o.aoTentar) { botao.addEventListener('click', o.aoTentar); }
  }

  /* Pesquisa sem resultados */
  function semResultados(el, termo) {
    if (!el) { return; }
    el.innerHTML = estado({ tom: 'vazio', mascote: 'duvida', icone: 'pesquisa', titulo: 'Não encontrámos nada' + (termo ? ' com «' + U.esc(termo) + '»' : ''),
      texto: 'Experimente outras palavras ou veja tudo o que há nesta lista.' });
  }

  /* Sucesso: mascote de sucesso (ou de conquista, em "conquista") */
  function sucesso(el, o) {
    if (!el) { return; }
    o = o || {};
    o.tom = 'sucesso';
    o.icone = 'sucesso';
    if (o.mascote === undefined) { o.mascote = 'sucesso'; }
    el.innerHTML = estado(o);
  }

  /* Escrever conteúdo e devolver o elemento para dar foco */
  function mostrar(el, html) {
    if (!el) { return null; }
    el.innerHTML = html;
    return el;
  }

  /* Exportação */
  VO.ui = { esc: U.esc, icone: U.icone, avatar: U.avatar, elemento: U.elemento, progresso: U.progresso, estado: estado, carregando: carregando, vazio: vazio, erro: erro, semResultados: semResultados, sucesso: sucesso, mostrar: mostrar, acoesHtml: acoesHtml };
})(window.VO = window.VO || {});
