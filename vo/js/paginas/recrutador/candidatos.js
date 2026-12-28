/* ==========================================================================
   CANDIDATOS DO RECRUTADOR (lista)
   O que trata: toda a gente que se candidatou às vagas da empresa, por vaga e por estado,
                 com pesquisa pelo nome; as ainda não abertas vêm marcadas.
   Onde é usado: paginas/recrutador/candidatos/index.html.
   O que se pode mudar: os textos; os estados vêm de js/servicos/estados.js.
   Regras: ninguém é excluído automaticamente — a decisão é sempre do recrutador.
   ========================================================================== */
(function (VO) {
  'use strict';

  var U = VO.ui;
  var A = VO.ecra;
  var C = VO.cartoes;
  var Fm = VO.formulario;

  function listar() {
    var zona = document.querySelector('[data-zona="lista"]');
    var form = document.querySelector('[data-filtro-form]');
    var termo = (form.elements.termo.value || '').trim().toLowerCase();
    var vaga = form.elements.vaga.value;
    var estado = form.elements.estado.value;
    A.carregar(zona, function () {
      var e = VO.empresas.porRecrutador(A.sessao().id);
      var lista = VO.candidaturas.porEmpresa(e.id).filter(function (m) {
        if (vaga && String(m.candidatura.vaga_id) !== vaga) { return false; }
        if (estado && m.candidatura.estado !== estado) { return false; }
        if (termo) {
          var nome = m.perfil && m.perfil.nome ? m.perfil.nome.toLowerCase() : '';
          if (nome.indexOf(termo) === -1 && (m.vaga ? m.vaga.titulo.toLowerCase().indexOf(termo) : -1) === -1) { return false; }
        }
        return true;
      }).sort(function (a, b) { return new Date(b.candidatura.criada_em) - new Date(a.candidatura.criada_em); });
      var entrevistas = VO.entrevistas.porEmpresa(e.id);
      return { total: VO.candidaturas.porEmpresa(e.id).length, lista: lista.map(function (m) {
        return { m: m, entrevista: entrevistas.filter(function (x) { return x.candidatura_id === m.candidatura.id; })[0] };
      }) };
    }, function (r) {
      if (!r.total) {
        U.vazio(zona, { titulo: 'Ainda não há candidatos', texto: 'Quando alguém se candidatar a uma vaga da empresa, aparece aqui.', acoes: [
          { texto: 'Ver vagas', rota: 'recrutador/vagas', icone: 'vaga' }
        ] });
        return;
      }
      if (!r.lista.length) {
        U.vazio(zona, { titulo: 'Nenhum candidato com estes filtros', texto: 'Altere a vaga, o estado ou o nome procurado.', icone: 'pesquisa' });
        return;
      }
      U.mostrar(zona, '<div class="vo-lista">' + r.lista.map(function (x) { return C.candidato(x.m, { entrevista: x.entrevista }); }).join('') + '</div>');
    });
  }

  A.pronto(function () {
    var s = A.sessao();
    if (!s) { return; }
    var form = document.querySelector('[data-filtro-form]');
    var e = VO.empresas.porRecrutador(s.id);

    /* Filtro por vaga: as vagas da empresa; por estado: os estados de candidatura */
    VO.vagas.listar(null, e.id).forEach(function (v) {
      var o = document.createElement('option');
      o.value = v.id; o.textContent = v.titulo;
      form.elements.vaga.appendChild(o);
    });
    Object.keys(VO.estados.CANDIDATURA).forEach(function (k) {
      var o = document.createElement('option');
      o.value = k; o.textContent = VO.estados.CANDIDATURA[k].texto;
      form.elements.estado.appendChild(o);
    });
    Fm.iniciar(form);
    Fm.aoEnviar(form, listar);
    Fm.aoMudar(form, listar, 300);
    listar();
  });
})(window.VO = window.VO || {});
