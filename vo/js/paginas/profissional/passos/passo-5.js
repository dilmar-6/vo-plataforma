/* ==========================================================================
   ÁREA PROFISSIONAL
   O que trata: escolher a área profissional com o seletor inteligente.
   Onde é usado: paginas/profissional/passos/5/index.html.
   O que se pode mudar: os textos em baixo.
   ========================================================================== */
(function (VO) {
  'use strict';
  var R = VO.rotas;
  var D = VO.dados;
  var Fm = VO.formulario;
  var V = VO.validacao;
  var CAT = VO.dadosTemporarios.catalogo;

  var NUMERO = 5;
  var TOTAL = 13;

  /* Perfil de quem está a criar a conta */
  function perfil() { var s = VO.sessao.atual(); return s ? VO.perfis.porUtilizador(s.id) : null; }

  /* Corre quando a página está pronta */
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  /* Avança para o passo seguinte (ou para o Início, no último) */
  function seguinte(p) { return VO.passos.avancar('profissional', p, NUMERO, TOTAL).rota; }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var p = perfil();
    if (!p) { return; }
    var seletor = form.querySelector('vo-seletor-inteligente');

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form, anterior: 'profissional/passos/4',
      guardar: function (dados, serio) {
        var area = seletor.value;
        if (serio && !area) { return { campo: seletor, erro: 'Escolha a sua área profissional.' }; }
        D.atualizar('perfil', p.id, { area: area || null });
      },
      aoConcluir: function () { return seguinte(p); },
      aoCarregar: function () { seletor.valor = p.area || ''; }
    });
  });
})(window.VO = window.VO || {});
