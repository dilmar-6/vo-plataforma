/* ==========================================================================
   CONTA-SUSPENSA
   O que trata: explicar porque a conta está suspensa ou em eliminação e dar o contacto de apoio.
   Onde é usado: paginas/conta-suspensa/index.html.
   O que se pode mudar: os textos em baixo.
   ========================================================================== */
(function (VO) {
  'use strict';
  var R = VO.rotas;
  var Fm = VO.formulario;
  var A = VO.autenticacao;
  var Z = VO.armazenamento;
  var U = VO.ui;

  /* Corre quando a página está pronta */
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  function iniciar() {
    var parametros = R.atual().parametros;
    var aviso = document.querySelector('[data-aviso]');
    var acoes = document.querySelector('[data-acoes]');
    var apoio = VO.conta.APOIO;
    var conta = parametros.conta ? VO.dados.obter('utilizador', parametros.conta) : null;
    var texto;

    if (conta && parametros.estado === 'eliminada') {
      var quando = conta.eliminacao ? VO.formato.data(conta.eliminacao.agendada_para) : 'brevemente';
      texto = 'Esta conta foi desativada a pedido e os dados serão apagados a ' + quando + '. Até lá, a equipa da VO pode ajudar: escreva para ' + apoio.email + '.';
      Fm.alerta(aviso, 'aviso', 'Conta desativada', texto);
    } else if (conta && conta.suspensao) {
      texto = 'Esta conta está suspensa desde ' + VO.formato.data(conta.suspensao.em) + '. Motivo: ' + conta.suspensao.motivo + ' Se achar que houve engano, escreva para ' + apoio.email + '.';
      Fm.alerta(aviso, 'aviso', 'Conta suspensa', texto);
    } else {
      Fm.alerta(aviso, 'aviso', 'Conta suspensa', 'Esta conta não pode entrar na VO. Se achar que houve engano, escreva para ' + apoio.email + '.');
    }
    acoes.innerHTML = '<a class="vo-botao vo-botao--secundario vo-botao--bloco" href="' + R.url('login') + '">Voltar ao login</a>';
  }
  quandoPronto(iniciar);
})(window.VO = window.VO || {});
