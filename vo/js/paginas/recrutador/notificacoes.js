/* ==========================================================================
   NOTIFICAÇÕES DO RECRUTADOR
   O que trata: os avisos do recrutador — novos candidatos, contrapropostas, respostas às
                 entrevistas — pela lista comum das notificações.
   Onde é usado: paginas/recrutador/notificacoes/index.html.
   Regras: nada se apaga — só se marca como lido; avisos na plataforma e por e-mail.
   ========================================================================== */
(function (VO) {
  'use strict';

  VO.ecra.pronto(function () {
    if (!VO.ecra.sessao()) { return; }
    VO.avisosLista.ligar(document.querySelector('[data-zona="lista"]'), document.querySelector('[data-marcar-todas]'));
  });
})(window.VO = window.VO || {});
