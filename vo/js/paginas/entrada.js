/* ==========================================================================
   ENTRADA DO SITE
   O que trata: encaminha para o login (sem sessão) ou para o Início da conta com sessão.
   Onde é usado: index.html (a raiz do site).
   O que se pode mudar: nada; a regra é a da sessão (js/servicos/sessao.js).
   Regras: perfil incompleto vai para o passo onde parou; pronto, para o Início do seu tipo.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var S = VO.sessao;

  /* Para onde esta pessoa deve ir */
  function encaminhar() {
    var sessao = S.atual();
    R.trocar(sessao ? S.inicioDe(sessao) : 'login');
  }

  encaminhar();

  /* Ao voltar com o botão do navegador (página em memória), encaminha outra vez */
  window.addEventListener('pageshow', function (evento) {
    if (evento.persisted) { encaminhar(); }
  });
})(window.VO = window.VO || {});
