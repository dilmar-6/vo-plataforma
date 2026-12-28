/* ==========================================================================
   RECUPERAR
   O que trata: pedir um código de recuperação por e-mail ou telefone, sem revelar se a conta existe.
   Onde é usado: paginas/recuperar/index.html.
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
    var form = document.getElementById('recuperar-form');
    if (!form) { return; }
    Fm.iniciar(form);
    VO.contacto.ligar(form);
    var alerta = form.querySelector('[data-alerta]');

    Fm.aoEnviar(form, function () {
      Fm.limparErros(form);
      var c = VO.contacto.atual(form);
      if (!c.valor) { Fm.erro(form, c.nomeCampo, c.metodo === 'email' ? 'Escreva o seu e-mail.' : 'Escreva o seu telefone.'); return; }
      if (!c.valido) { Fm.erro(form, c.nomeCampo, c.metodo === 'email' ? 'Escreva um e-mail válido, como nome@email.com.' : 'Escreva um telefone válido: 9 algarismos começados por 9.'); return; }
      A.pedirRecuperacao(c.valor);
      /* A página seguinte diz o mesmo exista ou não a conta */
      R.ir('recuperar/codigo');
    });
  });
})(window.VO = window.VO || {});
