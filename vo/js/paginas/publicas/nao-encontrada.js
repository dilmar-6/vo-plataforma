/* ==========================================================================
   NAO-ENCONTRADA
   O que trata: oferecer o caminho de volta quando a página não existe.
   Onde é usado: paginas/nao-encontrada/index.html.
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

  quandoPronto(function () {
    var sessao = VO.sessao.atual();
    var acoes = document.querySelector('[data-acoes]');
    if (sessao) {
      acoes.innerHTML = '<a class="vo-botao vo-botao--principal vo-botao--pequeno" href="' + R.url(VO.sessao.inicioDe(sessao)) + '">Ir para o meu início</a>';
    } else {
      acoes.innerHTML = '<a class="vo-botao vo-botao--principal vo-botao--pequeno" href="' + R.url('login') + '">Ir ao login</a>';
    }
  });
})(window.VO = window.VO || {});
