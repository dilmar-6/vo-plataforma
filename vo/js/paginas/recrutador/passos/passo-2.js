/* ==========================================================================
   PASSO 2 DO RECRUTADOR: NOME DA EMPRESA E NIF
   O que trata: o nome da empresa e o NIF (9 ou 10 algarismos).
   Onde é usado: paginas/recrutador/passos/2/index.html.
   Regra: o NIF é verificado pela equipa da VO (simulado) no último passo.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dados;
  var V = VO.validacao;

  var NUMERO = 2;
  var TOTAL = 7;

  function empresa() { var s = VO.sessao.atual(); return s ? VO.empresas.porRecrutador(s.id) : null; }
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var e = empresa();
    if (!e) { return; }

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form, anterior: 'recrutador/passos/1',
      guardar: function (dados, serio) {
        var nome = (dados.nome || '').trim();
        var nif = (dados.nif || '').replace(/\D/g, '');
        if (serio && !V.nome(nome)) { return { campo: 'nome', erro: 'Escreva o nome da empresa.' }; }
        if (serio && !V.nif(nif)) { return { campo: 'nif', erro: 'O NIF tem 9 ou 10 algarismos.' }; }
        if (nome || nif) { D.atualizar('empresa', e.id, { nome: nome, nif: nif }); }
      },
      aoConcluir: function () { return VO.passos.avancar('recrutador', e, NUMERO, TOTAL).rota; },
      aoCarregar: function () { form.elements.nome.value = e.nome || ''; form.elements.nif.value = e.nif || ''; }
    });
  });
})(window.VO = window.VO || {});
