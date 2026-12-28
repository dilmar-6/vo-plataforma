/* ==========================================================================
   COMPONENTE: LISTA DE AVISOS
   O que trata: a lista das notificações de uma conta, o mais recente primeiro; tocar num
                 aviso marca-o como lido e leva ao sítio de que fala; "Marcar todas".
   Onde é usado: Notificações do profissional e do recrutador
                 (js/paginas/profissional/notificacoes.js e js/paginas/recrutador/notificacoes.js).
   O que se pode mudar: os textos; o ícone de cada tipo em ICONE.
   Regras: nada se apaga — só se marca como lido; os contadores vêm de js/servicos/avisos.js.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var F = VO.formato;

  /* Ícone de cada tipo de aviso */
  var ICONE = { candidato: 'utilizador', entrevista: 'calendario', estado: 'ficheiros', aprovada: 'sucesso',
    empresa: 'empresa', vaga: 'vaga', conta: 'info', verificacao: 'verificada', sistema: 'info' };

  /* Um aviso: a ligação ocupa o item todo; sem destino, é só texto */
  function item(n) {
    var destino = n.ligacao ? R.url(n.ligacao.rota, n.ligacao.parametros) : '';
    var classes = 'vo-item vo-item--aviso' + (n.lida_em ? '' : ' vo-item--nao-lida');
    var interior = '<span class="vo-item__icone" aria-hidden="true">' + U.icone(ICONE[n.tipo] || 'notificacoes') + '</span>' +
      '<span class="vo-item__corpo"><span class="vo-item__titulo">' + U.esc(n.titulo) + '</span>' +
        '<span class="vo-item__texto">' + U.esc(n.texto) + '</span>' +
        '<span class="vo-item__meta">' + U.esc(F.dataHora(n.criada_em)) + (n.lida_em ? '' : ' · por ler') + '</span></span>';
    return destino
      ? '<a class="' + classes + '" href="' + destino + '" data-notificacao="' + n.id + '">' + interior + '</a>'
      : '<div class="' + classes + '">' + interior + '</div>';
  }

  /* Liga a página das notificações: a zona da lista e o botão "Marcar todas" */
  function ligar(zona, botao) {
    var sessao = A.sessao();
    if (!sessao || !zona) { return; }

    function listar() {
      A.carregar(zona, function () { return VO.avisos.listar(sessao.id); }, function (lista) {
        var naoLidas = lista.filter(function (n) { return !n.lida_em; }).length;
        if (botao) {
          botao.hidden = !naoLidas;
          botao.innerHTML = U.icone('check') + 'Marcar todas como lidas';
          botao.setAttribute('aria-label', 'Marcar as ' + naoLidas + ' não lidas como lidas');
        }
        if (!lista.length) {
          U.vazio(zona, { titulo: 'Nenhum aviso por enquanto', texto: 'Quando houver novidades nas candidaturas, entrevistas ou vagas, é aqui que aparecem.' });
          return;
        }
        U.mostrar(zona, '<div class="vo-lista">' + lista.map(item).join('') + '</div>');
      });
    }

    /* Tocar num aviso: marca-o como lido (a navegação segue o seu curso) */
    zona.addEventListener('click', function (e) {
      var aviso = e.target.closest('[data-notificacao]');
      if (aviso) { VO.avisos.marcarLida(Number(aviso.getAttribute('data-notificacao'))); }
    });
    if (botao) { botao.addEventListener('click', function () { VO.avisos.marcarTodas(sessao.id); listar(); }); }
    listar();
  }

  /* Exportação */
  VO.avisosLista = { ligar: ligar, item: item };
})(window.VO = window.VO || {});
