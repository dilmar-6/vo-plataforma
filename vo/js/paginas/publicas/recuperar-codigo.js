/* ==========================================================================
   RECUPERAR-CODIGO
   O que trata: verificar o código de recuperação e reenviá-lo.
   Onde é usado: paginas/recuperar/codigo/index.html.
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
    var cartao = document.querySelector('.login-cartao');
    var form = document.getElementById('codigo-form');
    var alerta = form.querySelector('[data-alerta]');
    var pedido = A.recuperacaoEmCurso();

    /* Quem chega sem ter pedido um código volta a pedir */
    if (!pedido) {
      cartao.innerHTML = '<div class="login-cartao__topo"><vo-logotipo></vo-logotipo><h1 class="vo-titulo-pagina login-cartao__titulo" id="recuperar-codigo-titulo">Peça primeiro um código</h1></div>' +
        '<p class="vo-texto">Para definir uma nova palavra-passe, peça primeiro um código para o seu e-mail ou telefone.</p>' +
        '<div class="vo-formulario__acoes"><a class="vo-botao vo-botao--principal" href="' + R.url('recuperar') + '">Pedir código</a></div>';
      return;
    }
    cartao.querySelector('[data-contacto]').textContent = VO.contacto.mascarado(pedido.contactou);

    /* Voltar a pedir: nova cópia do código para o mesmo contacto */
    cartao.querySelector('[data-reenviar]').addEventListener('click', function () {
      if (pedido.contactou) { A.pedirRecuperacao(pedido.contactou); }
      Fm.alerta(alerta, 'sucesso', 'Código reenviado', 'Enviámos outro código para o mesmo contacto.');
    });

    Fm.aoEnviar(form, function () {
      Fm.limparErros(form);
      var codigo = form.elements.codigo.value.trim();
      if (!VO.validacao.codigo(codigo)) { Fm.erro(form, 'codigo', 'Escreva os 6 algarismos do código.'); return; }
      var r = A.confirmarRecuperacao(codigo);
      if (r.erro) { Fm.erro(form, 'codigo', r.erro); return; }
      Z.guardar('recuperacao_confirmada', true);
      R.ir('recuperar/passe');
    });
  }
  quandoPronto(iniciar);
})(window.VO = window.VO || {});
