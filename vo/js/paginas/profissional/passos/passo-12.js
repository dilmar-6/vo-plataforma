/* ==========================================================================
   EMPRESAS A SEGUIR
   O que trata: sugerir empresas verificadas para seguir e receber aviso de novas vagas; opção "Saltar".
   Onde é usado: paginas/profissional/passos/12/index.html.
   O que se pode mudar: os textos em baixo.
   ========================================================================== */
(function (VO) {
  'use strict';
  var R = VO.rotas;
  var D = VO.dados;
  var Fm = VO.formulario;
  var U = VO.ui;
  var CAT = VO.dadosTemporarios.catalogo;

  var NUMERO = 12;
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
    var sessao = VO.sessao.atual();
    if (!p || !sessao) { return; }
    var lista = form.querySelector('[data-lista]');

    /* Desenha as empresas sugeridas com o botão Seguir / A seguir */
    function desenhar() {
      var sugestoes = VO.empresas.sugestoes(p, 6);
      if (!sugestoes.length) {
        U.vazio(lista, { titulo: 'Ainda não há empresas para seguir', texto: 'Quando houver empresas verificadas, aparecem aqui. Pode continuar.' });
        return;
      }
      lista.innerHTML = '<div class="vo-lista">' + sugestoes.map(function (e) { return VO.cartoes.empresa(e, { seguindo: VO.empresas.segue(sessao, e.id) }); }).join('') + '</div>';
    }

    /* Seguir ou deixar de seguir */
    lista.addEventListener('click', function (e) {
      var botao = e.target.closest('[data-acao]');
      if (!botao) { return; }
      var id = Number(botao.getAttribute('data-empresa'));
      if (botao.getAttribute('data-acao') === 'seguir') { VO.empresas.seguir(sessao, id); } else { VO.empresas.deixarDeSeguir(sessao, id); }
      desenhar();
    });

    VO.passos.iniciar({
      numero: NUMERO, total: TOTAL, form: form, anterior: 'profissional/passos/11',
      aoConcluir: function () { return seguinte(p); },
      saltar: function () { return seguinte(p); }
    });
    U.carregando(lista, 'A carregar empresas...');
    desenhar();
  });
})(window.VO = window.VO || {});
