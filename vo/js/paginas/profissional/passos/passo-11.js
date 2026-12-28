/* ==========================================================================
   QUE VAGAS QUER VER
   O que trata: escolher vários tipos de vaga de interesse com o seletor inteligente.
   Onde é usado: paginas/profissional/passos/11/index.html.
   O que se pode mudar: os textos em baixo.
   ========================================================================== */
(function (VO) {
  'use strict';
  var R = VO.rotas;
  var D = VO.dados;
  var Fm = VO.formulario;
  var U = VO.ui;
  var CAT = VO.dadosTemporarios.catalogo;

  var NUMERO = 11;
  var TOTAL = 13;

  /* Perfil de quem está a criar a conta */
  function perfil() { var s = VO.sessao.atual(); return s ? VO.perfis.porUtilizador(s.id) : null; }

  /* Corre quando a página está pronta */
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  /* Avança para o passo seguinte */
  function seguinte(p) { return VO.passos.avancar('profissional', p, NUMERO, TOTAL).rota; }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var p = perfil();
    if (!p) { return; }
    var seletor = form.querySelector('vo-seletor-inteligente');
    seletor.contexto = { area: p.area, profissao: p.profissao };

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form, anterior: 'profissional/passos/10',
      guardar: function (dados, serio) {
        var lista = seletor.value;
        if (serio && !lista.length) { return { campo: seletor, erro: 'Escolha pelo menos uma vaga que queira ver.' }; }
        if (lista.length > 10 && serio) { return { campo: seletor, erro: 'Escolha até 10.' }; }
        D.atualizar('perfil', p.id, { vagas_de_interesse: lista });
      },
      aoConcluir: function () { return seguinte(p); },
      aoCarregar: function () { seletor.valor = p.vagas_de_interesse || []; }
    });
  });
})(window.VO = window.VO || {});
