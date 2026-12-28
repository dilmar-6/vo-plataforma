/* ==========================================================================
   RECUPERAR-PEDIDO
   O que trata: enviar à equipa da VO o pedido de quem perdeu o telefone.
   Onde é usado: paginas/recuperar/pedido/index.html.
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
    var cartao = document.querySelector('.login-cartao');
    var form = document.getElementById('pedido-form');
    var alerta = form.querySelector('[data-alerta]');
    var V = VO.validacao;

    Fm.aoEnviar(form, function () {
      Fm.limparErros(form);
      var d = Fm.ler(form);
      if (!V.nome(d.nome)) { Fm.erro(form, 'nome', 'Escreva o seu nome.'); return; }
      if (!V.email(d.email)) { Fm.erro(form, 'email', 'Escreva um e-mail válido, como nome@email.com.'); return; }
      if (d.descricao.trim().length < 10) { Fm.erro(form, 'descricao', 'Descreva o que aconteceu, para a equipa poder ajudar.'); return; }
      A.pedirPorTelefonePerdido(d);
      cartao.innerHTML = '<div class="login-cartao__topo"><vo-logotipo></vo-logotipo><h1 class="vo-titulo-pagina login-cartao__titulo" id="recuperar-pedido-titulo">Pedido enviado</h1></div>' +
        '<p class="vo-texto">A equipa da VO vai analisar o pedido e responde para ' + U.esc(d.email) + '.</p>' +
        '<div class="vo-formulario__acoes"><a class="vo-botao vo-botao--secundario vo-botao--bloco" href="' + R.url('login') + '">Voltar ao login</a></div>';
    });
  });
})(window.VO = window.VO || {});
