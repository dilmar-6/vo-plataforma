/* ==========================================================================
   DADOS TEMPORÁRIOS: DATAS
   O que trata: datas relativas ao dia de hoje, para os registos de teste parecerem atuais
                 (há N dias, daqui a N dias).
   Onde é usado: pelos outros ficheiros de dados temporários.
   O que se pode mudar: nada; retirar ao ligar a base de dados.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dadosTemporarios = VO.dadosTemporarios || {};

  var DIA = 24 * 60 * 60 * 1000;
  var agora = Date.now();

  /* Data e hora de há N dias (e, opcionalmente, a certa hora HH:MM) */
  function haDias(dias, hora) {
    var d = new Date(agora - dias * DIA);
    if (hora) { d.setHours(hora.h, hora.m, 0, 0); }
    return d.toISOString();
  }

  /* Data e hora daqui a N dias, a uma hora */
  function emDias(dias, hora) {
    var d = new Date(agora + dias * DIA);
    if (hora) { d.setHours(hora.h, hora.m, 0, 0); } else { d.setHours(9, 0, 0, 0); }
    return d.toISOString();
  }

  /* Só o dia (AAAA-MM-DD) de hoje mais N dias */
  function diaEmDias(dias) {
    return new Date(agora + dias * DIA).toISOString().slice(0, 10);
  }

  /* Exportação */
  D.datas = { haDias: haDias, emDias: emDias, diaEmDias: diaEmDias };
})(window.VO = window.VO || {});
