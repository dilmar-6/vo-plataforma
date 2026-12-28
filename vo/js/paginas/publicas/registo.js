/* ==========================================================================
   REGISTO
   O que trata: criar a conta: contacto, palavra-passe, termos e 18 anos ou mais.
   Onde é usado: paginas/registo/index.html.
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
    var form = document.getElementById('registo-form');
    if (!form) { return; }
    /* Quem já tem um registo a meio: confirma essa conta ou começa outra */
    var pendente = A.pendente();
    if (pendente) {
      var cartao = document.querySelector('.login-cartao');
      cartao.innerHTML = '<div class="login-cartao__topo"><vo-logotipo></vo-logotipo><h1 class="vo-titulo-pagina login-cartao__titulo" id="registo-titulo">Já tem uma conta a meio do registo</h1></div>' +
        '<div class="vo-alerta vo-alerta--aviso" role="status">' + VO.dom.icone('aviso', 'vo-alerta__icone') + '<div class="vo-alerta__conteudo"><p class="vo-alerta__titulo">Falta terminar a conta ' + U.esc(VO.contacto.mascarado(pendente.email || pendente.telefone)) + '</p>' +
        '<p class="vo-alerta__texto">' + (pendente.estado === 'por_confirmar' ? 'Ainda falta confirmar o código.' : 'Ainda falta escolher o tipo de conta.') + '</p></div></div>' +
        '<div class="vo-formulario__acoes"><a class="vo-botao vo-botao--principal" href="' + R.url(pendente.estado === 'por_confirmar' ? 'registo/confirmar' : 'registo/tipo') + '">Continuar essa conta</a>' +
        '<button type="button" class="vo-botao vo-botao--secundario" data-outra-conta>Começar outra conta</button></div>';
      cartao.querySelector('[data-outra-conta]').addEventListener('click', function () { Z.remover('registo'); R.trocar('registo'); });
      return;
    }
    Fm.iniciar(form);
    VO.contacto.ligar(form);
    var alerta = form.querySelector('[data-alerta]');

    Fm.aoEnviar(form, function () {
      Fm.limparErros(form);
      var c = VO.contacto.atual(form);
      var d = Fm.ler(form);
      if (!c.valor) { Fm.erro(form, c.nomeCampo, c.metodo === 'email' ? 'Escreva o seu e-mail.' : 'Escreva o seu telefone.'); return; }
      if (!c.valido) { Fm.erro(form, c.nomeCampo, c.metodo === 'email' ? 'Escreva um e-mail válido, como nome@email.com.' : 'Escreva um telefone válido: 9 algarismos começados por 9.'); return; }
      if (!VO.validacao.palavraPasse(d.palavra_passe)) { Fm.erro(form, 'palavra_passe', 'A palavra-passe tem de ter pelo menos 8 caracteres.'); return; }
      if (!d.termos) { Fm.erro(form, 'termos', 'Aceite os termos e a política de privacidade para continuar.'); return; }
      if (!d.maior18) { Fm.erro(form, 'maior18', 'Confirme que tem 18 anos ou mais para continuar.'); return; }
      var r = A.criarConta({ email: c.metodo === 'email' ? c.valor : '', telefone: c.metodo === 'telefone' ? c.valor : '', palavra_passe: d.palavra_passe, termos: d.termos, maior18: d.maior18 });
      if (r.erro) {
        if (r.campo && form.elements[r.campo] !== undefined) { Fm.erro(form, r.campo, r.erro); } else { Fm.alerta(alerta, 'erro', 'Não foi possível criar a conta', r.erro); }
        return;
      }
      R.ir('registo/confirmar');
    });
  }
  quandoPronto(iniciar);
})(window.VO = window.VO || {});
