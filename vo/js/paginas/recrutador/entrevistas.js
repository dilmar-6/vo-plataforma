/* ==========================================================================
   ENTREVISTAS DO RECRUTADOR (lista)
   O que trata: as entrevistas da empresa, por estado; as que esperam resposta do candidato,
                 as contrapropostas a responder e as confirmadas.
   Onde é usado: paginas/recrutador/entrevistas/index.html (?filtro=responder|contraproposta|confirmada|terminada).
   O que se pode mudar: os textos; os estados vêm de js/servicos/estados.js.
   Regras: sem chat nesta fase; responde-se a cada entrevista na ficha do candidato;
           cancelar pede confirmação e motivo.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var F = VO.formato;
  var E = VO.estados;

  var FILTROS = {
    '': null,
    responder: ['proposta'],
    contraproposta: ['contraproposta'],
    confirmada: ['aceite', 'contraproposta_aceite'],
    terminada: ['recusada', 'cancelada']
  };

  /* O que a empresa tem a fazer, conforme o estado da entrevista */
  var A_FAZER = {
    proposta: 'À espera da resposta do candidato.',
    contraproposta: 'O candidato propôs outra data: aceite, proponha outra ou cancele.',
    aceite: 'Confirmada pelo candidato.',
    contraproposta_aceite: 'Confirmada: a empresa aceitou a data proposta pelo candidato.',
    recusada: 'Recusada pelo candidato.',
    cancelada: 'Cancelada.'
  };

  function item(x) {
    var m = x.m, e = x.entrevista, c = m.candidatura;
    return '<a class="vo-item vo-item--aviso" href="' + R.url('recrutador/candidatos/detalhe', { id: c.id }) + '">' +
      '<span class="vo-item__icone" aria-hidden="true">' + U.icone('calendario') + '</span>' +
      '<span class="vo-item__corpo">' +
        '<span class="vo-item__titulo">' + U.esc(m.perfil ? m.perfil.nome : 'Candidato') + '</span>' +
        '<span class="vo-item__texto">' + U.esc(m.vaga ? m.vaga.titulo : '') + '</span>' +
        '<span class="vo-item__meta">' + U.esc(F.data(e.data_hora) + ' às ' + F.hora(e.data_hora) + ' · ' + (e.modalidade === 'online' ? 'online' : 'presencial')) + '</span>' +
        '<span class="vo-item__texto">' + U.esc(A_FAZER[e.estado] || '') + '</span>' +
      '</span>' +
      '<span class="vo-item__acoes">' + E.etiqueta('entrevista', e.estado) + '</span>' +
    '</a>';
  }

  function listar() {
    var zona = document.querySelector('[data-zona="lista"]');
    var aba = R.atual().parametros.filtro || '';
    if (!Object.prototype.hasOwnProperty.call(FILTROS, aba)) { aba = ''; }
    var estados = FILTROS[aba];
    document.querySelectorAll('[data-aba]').forEach(function (a) {
      if (a.getAttribute('data-aba') === aba) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
    });
    document.querySelector('[data-link-nova]').href = R.url('recrutador/entrevistas/nova');
    A.carregar(zona, function () {
      var e = VO.empresas.porRecrutador(A.sessao().id);
      var todas = VO.entrevistas.porEmpresa(e.id).sort(function (a, b) { return new Date(b.data_hora) - new Date(a.data_hora); });
      var lista = todas.filter(function (x) { return !estados || estados.indexOf(x.estado) !== -1; });
      return { total: todas.length, lista: lista.map(function (x) {
        var m = VO.candidaturas.obter(x.candidatura_id);
        return m ? { m: m, entrevista: x } : null;
      }).filter(Boolean) };
    }, function (r) {
      if (!r.total) {
        U.vazio(zona, { titulo: 'Ainda não há entrevistas', texto: 'Marque uma entrevista a partir da ficha de um candidato, ou com "Marcar entrevista".', acoes: [
          { texto: 'Ver candidatos', rota: 'recrutador/candidatos', icone: 'utilizadores' }
        ] });
        return;
      }
      if (!r.lista.length) {
        U.vazio(zona, { titulo: 'Nenhuma entrevista aqui', texto: 'Veja "Todas" para ver cada entrevista.', icone: 'calendario' });
        return;
      }
      U.mostrar(zona, '<div class="vo-lista">' + r.lista.map(item).join('') + '</div>');
    });
  }

  A.pronto(function () {
    if (!A.sessao()) { return; }
    listar();
  });
})(window.VO = window.VO || {});
