/* ==========================================================================
   REGISTO-TIPO
   O que trata: escolher "Procuro trabalho" ou "Quero recrutar"; depois disto o tipo não muda.
   Onde é usado: paginas/registo/tipo/index.html.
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
    var form = document.getElementById('tipo-form');
    var alerta = cartao.querySelector('[data-alerta]');
    var pendente = A.pendente();

    /* Quem chega sem conta a meio do registo */
    if (!pendente) {
      cartao.innerHTML = '<div class="login-cartao__topo"><vo-logotipo></vo-logotipo><h1 class="vo-titulo-pagina login-cartao__titulo" id="tipo-titulo">Não há nenhuma conta a configurar</h1></div>' +
        '<p class="vo-texto">Comece por criar a conta. Se já a criou, entre com os seus dados.</p>' +
        '<div class="vo-formulario__acoes"><a class="vo-botao vo-botao--secundario" href="' + R.url('registo') + '">Criar conta</a><a class="vo-botao vo-botao--principal" href="' + R.url('login') + '">Entrar</a></div>';
      return;
    }
    /* Tipo já escolhido: vai direto para os passos do seu tipo */
    if (pendente.tipo) { VO.sessao.iniciar(pendente.id); R.trocar(VO.sessao.inicioDe(VO.sessao.atual())); return; }
    Fm.iniciar(form);

    Fm.aoEnviar(form, function () {
      Fm.limparErros(form);
      var escolhido = form.querySelector('input[name="tipo"]:checked');
      if (!escolhido) { Fm.alerta(alerta, 'aviso', 'Escolha uma das opções', 'Toque em "Procuro trabalho" ou "Quero recrutar".'); return; }
      var r = A.escolherTipo(escolhido.value);
      if (r.erro) { Fm.alerta(alerta, 'erro', 'Não foi possível continuar', r.erro); return; }
      VO.sessao.iniciar(r.conta.id);
      R.ir(r.conta.tipo + '/passos/1');
    });
  }
  quandoPronto(iniciar);
})(window.VO = window.VO || {});
