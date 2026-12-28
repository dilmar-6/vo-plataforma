/* ==========================================================================
   REGISTO-CONFIRMAR
   O que trata: confirmar a conta nova com o código de 6 algarismos; avisar e reenviar o código.
   Onde é usado: paginas/registo/confirmar/index.html.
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
    var form = document.getElementById('confirmar-form');
    var alerta = form.querySelector('[data-alerta]');
    var pendente = A.pendente();
    var parametros = R.atual().parametros;

    /* Quem chega sem conta a meio do registo */
    if (!pendente) {
      cartao.innerHTML = '<div class="login-cartao__topo"><vo-logotipo></vo-logotipo><h1 class="vo-titulo-pagina login-cartao__titulo" id="registo-confirmar-titulo">Não há nenhuma conta a confirmar</h1></div>' +
        '<p class="vo-texto">Comece por criar a conta. Se já a criou, entre com os seus dados.</p>' +
        '<div class="vo-formulario__acoes"><a class="vo-botao vo-botao--secundario" href="' + R.url('registo') + '">Criar conta</a><a class="vo-botao vo-botao--principal" href="' + R.url('login') + '">Entrar</a></div>';
      return;
    }
    /* Conta já confirmada mas sem tipo: continua na escolha */
    if (pendente.estado !== 'por_confirmar') { R.trocar('registo/tipo'); return; }
    cartao.querySelector('[data-contacto]').textContent = VO.contacto.mascarado(pendente.email || pendente.telefone);

    /* Vindo do login com a conta por confirmar: aviso e reenvio do código */
    if (parametros.aviso === 'nao_confirmada') {
      A.reenviarCodigo();
      Fm.alerta(alerta, 'aviso', 'A sua conta ainda não está confirmada', 'Para entrar, confirme o código que enviámos para o seu contacto. Acabámos de enviar outro.');
    }

    /* Reenvio do código */
    cartao.querySelector('[data-reenviar]').addEventListener('click', function () {
      A.reenviarCodigo();
      Fm.alerta(alerta, 'sucesso', 'Código reenviado', 'Enviámos outro código para o mesmo contacto.');
    });

    Fm.aoEnviar(form, function () {
      Fm.limparErros(form);
      var codigo = form.elements.codigo.value.trim();
      if (!VO.validacao.codigo(codigo)) { Fm.erro(form, 'codigo', 'Escreva os 6 algarismos do código.'); return; }
      var r = A.confirmar(codigo);
      if (r.erro) { Fm.erro(form, 'codigo', r.erro); return; }
      R.ir('registo/tipo');
    });
  }
  quandoPronto(iniciar);
})(window.VO = window.VO || {});
