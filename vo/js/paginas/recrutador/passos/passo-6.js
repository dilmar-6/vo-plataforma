/* ==========================================================================
   PASSO 6 DO RECRUTADOR: QUE PROFISSIONAIS PROCURA
   O que trata: as profissões de que a empresa precisa, várias, com o seletor inteligente.
   Onde é usado: paginas/recrutador/passos/6/index.html.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dados;

  var NUMERO = 6;
  var TOTAL = 7;
  var MAXIMO = 10;

  function empresa() { var s = VO.sessao.atual(); return s ? VO.empresas.porRecrutador(s.id) : null; }
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var e = empresa();
    if (!e) { return; }
    var seletor = form.querySelector('vo-seletor-inteligente');
    seletor.contexto = { area: e.area };

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form, anterior: 'recrutador/passos/5',
      guardar: function (dados, serio) {
        var lista = seletor.value;
        if (serio && !lista.length) { return { campo: seletor, erro: 'Escolha pelo menos uma profissão.' }; }
        if (serio && lista.length > MAXIMO) { return { campo: seletor, erro: 'Escolha até ' + MAXIMO + '.' }; }
        D.atualizar('empresa', e.id, { profissionais_procura: lista });
      },
      aoConcluir: function () { return VO.passos.avancar('recrutador', e, NUMERO, TOTAL).rota; },
      aoCarregar: function () { seletor.valor = e.profissionais_procura || []; }
    });
  });
})(window.VO = window.VO || {});
