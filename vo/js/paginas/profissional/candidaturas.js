/* ==========================================================================
   CANDIDATURAS DO PROFISSIONAL
   O que trata: a lista das candidaturas do profissional, com o estado de cada uma, a
                 entrevista marcada (se houver) e o filtro "Todas | Em curso | Terminadas".
   Onde é usado: paginas/profissional/candidaturas/index.html (?filtro=curso|terminadas).
   O que se pode mudar: os textos; os estados vêm de js/servicos/estados.js.
   Regras: quem não é selecionado recebe sempre um aviso (fica no histórico);
           sem candidaturas, o ecrã diz o que fazer ("Explorar vagas").
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var C = VO.cartoes;

  var ABAS = ['', 'curso', 'terminadas'];

  function abaAtual() {
    var f = R.atual().parametros.filtro || '';
    return ABAS.indexOf(f) !== -1 ? f : '';
  }

  function listar() {
    var zona = document.querySelector('[data-zona="lista"]');
    var aba = abaAtual();
    var emCurso = VO.candidaturas.EM_CURSO;
    document.querySelectorAll('[data-aba]').forEach(function (a) {
      if (a.getAttribute('data-aba') === aba) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
    });
    A.carregar(zona, function () {
      var lista = VO.candidaturas.minhas(A.sessao());
      var entrevistas = VO.entrevistas.porProfissional(A.sessao());
      var filtradas = lista.filter(function (m) {
        if (!aba) { return true; }
        var curso = emCurso.indexOf(m.candidatura.estado) !== -1;
        return aba === 'curso' ? curso : !curso;
      });
      return { todas: lista.length, lista: filtradas.map(function (m) {
        return { m: m, entrevista: entrevistas.filter(function (e) { return e.candidatura_id === m.candidatura.id; })[0] };
      }) };
    }, function (r) {
      if (!r.todas) {
        U.vazio(zona, { titulo: 'Ainda não se candidatou', texto: 'Escolha uma vaga aberta e envie o formulário. Depois é aqui que acompanha o estado.', acoes: [
          { texto: 'Explorar vagas', rota: 'profissional/vagas', icone: 'vaga', classes: 'vo-botao--principal' }
        ] });
        return;
      }
      if (!r.lista.length) {
        U.vazio(zona, { titulo: aba === 'curso' ? 'Nenhuma candidatura em curso' : 'Nenhuma candidatura terminada',
          texto: aba ? 'Veja "Todas" para ver cada candidatura.' : '', mascote: aba ? null : 'duvida',
          icone: 'ficheiros', acoes: aba ? [{ texto: 'Ver todas', rota: 'profissional/candidaturas' }] : [] });
        return;
      }
      U.mostrar(zona, '<div class="vo-lista">' + r.lista.map(function (x) { return C.candidatura(x.m, { entrevista: x.entrevista }); }).join('') + '</div>');
    });
  }

  A.pronto(function () {
    if (!A.sessao()) { return; }
    listar();
  });
})(window.VO = window.VO || {});
