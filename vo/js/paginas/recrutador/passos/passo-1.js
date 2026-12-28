/* ==========================================================================
   PASSO 1 DO RECRUTADOR: LOGÓTIPO DA EMPRESA
   O que trata: escolher o logótipo da empresa, pré-visualizar, ajustar e opção de saltar.
   Onde é usado: paginas/recrutador/passos/1/index.html.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dados;
  var Fm = VO.formulario;

  var NUMERO = 1;
  var TOTAL = 7;

  /* Empresa de quem está a criar a conta */
  function empresa() { var s = VO.sessao.atual(); return s ? VO.empresas.porRecrutador(s.id) : null; }

  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var e = empresa();
    if (!e) { return; }
    var mudou = false;

    /* Componente de fotografia: pré-visualização e ajustes */
    VO.foto.iniciar(document, {
      valor: e.logotipo,
      aoMudar: function () { mudou = true; },
      aoErro: function (mensagem) { Fm.alerta(form.querySelector('[data-alerta]'), 'erro', 'Não foi possível usar a imagem', mensagem); }
    });

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form,
      guardar: function () {
        /* Sem imagem nova, não há nada a guardar */
        if (!mudou && !VO.foto.obter(document)) { return null; }
        mudou = false;
        D.atualizar('empresa', e.id, { logotipo: VO.foto.obter(document) });
      },
      aoConcluir: function () { return VO.passos.avancar('recrutador', e, NUMERO, TOTAL).rota; },
      saltar: function () { mudou = false; return VO.passos.avancar('recrutador', e, NUMERO, TOTAL).rota; }
    });
  });
})(window.VO = window.VO || {});
