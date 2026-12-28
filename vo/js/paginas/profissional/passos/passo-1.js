/* ==========================================================================
   FOTO DE PERFIL
   O que trata: escolher a fotografia de perfil, pré-visualizar, ajustar e guardar (ou saltar).
   Onde é usado: paginas/profissional/passos/1/index.html.
   O que se pode mudar: os textos em baixo.
   ========================================================================== */
(function (VO) {
  'use strict';
  var R = VO.rotas;
  var D = VO.dados;
  var Fm = VO.formulario;
  var V = VO.validacao;

  var NUMERO = 1;
  var TOTAL = 13;

  /* Perfil de quem está a criar a conta */
  function perfil() { var s = VO.sessao.atual(); return s ? VO.perfis.porUtilizador(s.id) : null; }

  /* Corre quando a página está pronta */
  function quandoPronto(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } }

  quandoPronto(function () {
    var form = document.getElementById('passo-form');
    var p = perfil();
    if (!p) { return; }
    var mudou = false;

    /* Componente de fotografia: pré-visualização e ajustes */
    VO.foto.iniciar(document, {
      valor: p.foto,
      aoMudar: function () { mudou = true; },
      aoErro: function (mensagem) { Fm.alerta(form.querySelector('[data-alerta]'), 'erro', 'Não foi possível usar a imagem', mensagem); }
    });

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form,
      guardar: function (dados, serio) {
        /* Sem fotografia nova, não há nada a guardar */
        if (!mudou && !VO.foto.obter(document)) { return null; }
        mudou = false;
        D.atualizar('perfil', p.id, { foto: VO.foto.obter(document) });
      },
      aoConcluir: function () { return VO.passos.avancar('profissional', p, NUMERO, TOTAL).rota; },
      saltar: function () { mudou = false; return VO.passos.avancar('profissional', p, NUMERO, TOTAL).rota; }
    });
  });
})(window.VO = window.VO || {});
