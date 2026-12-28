/* ==========================================================================
   PASSO 3 DO RECRUTADOR: ÁREA DE ATIVIDADE
   O que trata: a área de atividade da empresa, com o seletor inteligente.
   Onde é usado: paginas/recrutador/passos/3/index.html.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dados;

  var NUMERO = 3;
  var TOTAL = 7;

  function empresa() { var s = VO.sessao.atual(); return s ? VO.empresas.porRecrutador(s.id) : null; }
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var e = empresa();
    if (!e) { return; }
    var seletor = form.querySelector('vo-seletor-inteligente');

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form, anterior: 'recrutador/passos/2',
      guardar: function (dados, serio) {
        var area = seletor.value;
        if (serio && !area) { return { campo: seletor, erro: 'Escolha a área de atividade.' }; }
        D.atualizar('empresa', e.id, { area: area || null });
      },
      aoConcluir: function () { return VO.passos.avancar('recrutador', e, NUMERO, TOTAL).rota; },
      aoCarregar: function () { seletor.valor = e.area || ''; }
    });
  });
})(window.VO = window.VO || {});
