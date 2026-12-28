/* ==========================================================================
   ANOS DE PROFISSÃO
   O que trata: escolher há quantos anos trabalha na profissão.
   Onde é usado: paginas/profissional/passos/8/index.html.
   O que se pode mudar: os textos em baixo.
   ========================================================================== */
(function (VO) {
  'use strict';
  var R = VO.rotas;
  var D = VO.dados;
  var Fm = VO.formulario;
  var V = VO.validacao;
  var CAT = VO.dadosTemporarios.catalogo;

  var NUMERO = 8;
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
    var opcoes = form.elements['anos_experiencia'];

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form, anterior: 'profissional/passos/7',
      guardar: function (dados, serio) {
        var escolha = form.querySelector('input[name="anos_experiencia"]:checked');
        if (serio && !escolha) { return { campo: opcoes[0], erro: 'Escolha há quantos anos trabalha nesta profissão.' }; }
        if (escolha) { D.atualizar('perfil', p.id, { anos_experiencia: escolha.value }); }
      },
      aoConcluir: function () { return seguinte(p); },
      aoCarregar: function () {
        form.querySelectorAll('input[name="anos_experiencia"]').forEach(function (r) { r.checked = r.value === p['anos_experiencia']; });
        Fm.iniciar(form);
      }
    });
  });
})(window.VO = window.VO || {});
