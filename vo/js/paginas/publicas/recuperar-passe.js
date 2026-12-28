/* ==========================================================================
   RECUPERAR-PASSE
   O que trata: definir a nova palavra-passe depois do código confirmado.
   Onde é usado: paginas/recuperar/passe/index.html.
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
    var form = document.getElementById('passe-form');
    var alerta = form.querySelector('[data-alerta]');

    /* Sem código confirmado: volta ao início da recuperação */
    if (!Z.ler('recuperacao_confirmada', false)) { R.trocar('recuperar'); return; }
    Fm.iniciar(form);

    Fm.aoEnviar(form, function () {
      Fm.limparErros(form);
      var nova = form.elements.palavra_passe.value;
      if (!VO.validacao.palavraPasse(nova)) { Fm.erro(form, 'palavra_passe', 'A palavra-passe tem de ter pelo menos 8 caracteres.'); return; }
      if (form.elements.palavra_passe2.value !== nova) { Fm.erro(form, 'palavra_passe2', 'As duas palavras-passe não são iguais. Confira e repita.'); return; }
      var r = A.novaPalavraPasse(nova);
      if (r.erro) { Fm.alerta(alerta, 'erro', 'Não foi possível guardar', r.erro); return; }
      cartao.innerHTML = '<div class="login-cartao__topo"><vo-logotipo></vo-logotipo><h1 class="vo-titulo-pagina login-cartao__titulo" id="recuperar-passe-titulo">Palavra-passe alterada</h1></div>' +
        '<p class="vo-texto">Já pode entrar na VO com a nova palavra-passe.</p>' +
        '<div class="vo-formulario__acoes"><a class="vo-botao vo-botao--principal vo-botao--bloco" href="' + R.url('login') + '">Entrar</a></div>';
    });
  }
  quandoPronto(iniciar);
})(window.VO = window.VO || {});
