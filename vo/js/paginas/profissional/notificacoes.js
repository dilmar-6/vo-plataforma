/* ==========================================================================
   NOTIFICAÇÕES DO PROFISSIONAL
   O que trata: os avisos do profissional, pela lista comum das notificações.
   Onde é usado: paginas/profissional/notificacoes/index.html.
   Regras: avisos na plataforma e por e-mail; SMS para confirmar a conta e, para quem só
           tem telefone, também para entrevistas. Nada se apaga: só se marca como lido.
   ========================================================================== */
(function (VO) {
  'use strict';

  VO.ecra.pronto(function () {
    if (!VO.ecra.sessao()) { return; }
    VO.avisosLista.ligar(document.querySelector('[data-zona="lista"]'), document.querySelector('[data-marcar-todas]'));
  });
})(window.VO = window.VO || {});
