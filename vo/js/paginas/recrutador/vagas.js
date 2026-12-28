/* ==========================================================================
   VAGAS DO RECRUTADOR (lista)
   O que trata: as vagas da empresa, com o estado de cada uma, filtradas por abas.
   Onde é usado: paginas/recrutador/vagas/index.html (?filtro=aberta|rascunho|outras).
   O que se pode mudar: os textos; os estados vêm de js/servicos/estados.js.
   Regras: só se publica com a empresa verificada; "Nunca pague para se candidatar" é
           mostrado ao profissional em cada vaga.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var C = VO.cartoes;

  var ABAS = ['', 'aberta', 'rascunho', 'outras'];

  function abaAtual() {
    var f = R.atual().parametros.filtro || '';
    return ABAS.indexOf(f) !== -1 ? f : '';
  }

  function listar() {
    var zona = document.querySelector('[data-zona="lista"]');
    var aba = abaAtual();
    document.querySelectorAll('[data-aba]').forEach(function (a) {
      if (a.getAttribute('data-aba') === aba) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
    });
    document.querySelector('[data-link-nova]').href = R.url('recrutador/vagas/nova');
    A.carregar(zona, function () {
      var e = VO.empresas.porRecrutador(A.sessao().id);
      return VO.vagas.listar(null, e.id).filter(function (v) {
        if (!aba) { return true; }
        if (aba === 'outras') { return v.estado === 'fechada' || v.estado === 'cancelada'; }
        return v.estado === aba;
      });
    }, function (lista) {
      if (!lista.length) {
        U.vazio(zona, { titulo: aba ? 'Nenhuma vaga neste estado' : 'A empresa ainda não tem vagas',
          texto: aba ? 'Veja "Todas" para ver cada vaga.' : 'Toque em "Criar vaga" para preparar a primeira.',
          icone: 'vaga', acoes: aba ? [{ texto: 'Ver todas', rota: 'recrutador/vagas' }] : [] });
        return;
      }
      U.mostrar(zona, '<div class="vo-pilha">' + lista.map(function (v) {
        return C.vaga(v, { recrutador: true, rota: 'recrutador/vagas/detalhe', estadoVaga: true });
      }).join('') + '</div>');
    });
  }

  A.pronto(function () {
    if (!A.sessao()) { return; }
    listar();
  });
})(window.VO = window.VO || {});
