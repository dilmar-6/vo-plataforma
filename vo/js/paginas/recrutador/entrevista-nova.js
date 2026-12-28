/* ==========================================================================
   MARCAR UMA ENTREVISTA (ou propor outra data)
   O que trata: marcar uma entrevista a um candidato — data, hora e modalidade: presencial
                 (morada) ou online (ligação); ou propor outra data a quem fez contraproposta.
   Onde é usado: paginas/recrutador/entrevistas/nova/index.html
                 (?candidatura=…; com &entrevista=… propõe outra data).
   O que se pode mudar: os textos.
   Regras: a entrevista tem de ser no futuro; o candidato recebe um aviso e pode aceitar,
           recusar ou propor outra data; salário não se negoceia na plataforma.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var Fi = VO.ficha;
  var Fm = VO.formulario;
  var F = VO.formato;

  var EM_CURSO = VO.candidaturas.EM_CURSO;
  var ATIVA = ['proposta', 'aceite', 'contraproposta', 'contraproposta_aceite', 'outra_data'];

  function alternarModalidade(form) {
    var presencial = form.elements.modalidade.value === 'presencial';
    form.querySelector('[data-modalidade="presencial"]').hidden = !presencial;
    form.querySelector('[data-modalidade="online"]').hidden = presencial;
    form.elements.morada_ou_ligacao.disabled = !presencial;
    form.elements.ligacao.disabled = presencial;
  }

  /* Confirmação */
  function sucesso(candidatura, outraData) {
    var form = document.getElementById('entrevista-form');
    var zona = document.querySelector('[data-zona="sucesso"]');
    form.hidden = true;
    zona.hidden = false;
    U.sucesso(zona, {
      titulo: outraData ? 'Outra data proposta' : 'Entrevista marcada',
      texto: 'O candidato recebe um aviso e pode aceitar, recusar ou propor outra data. Acompanhe na ficha dele.',
      acoes: [
        { texto: 'Ver o candidato', rota: 'recrutador/candidatos/detalhe', parametros: { id: candidatura.id }, icone: 'utilizador', classes: 'vo-botao--principal' },
        { texto: 'Ver entrevistas', rota: 'recrutador/entrevistas' }
      ]
    });
    zona.scrollIntoView({ block: 'start' });
    zona.querySelector('a').focus();
  }

  A.pronto(function () {
    var s = A.sessao();
    if (!s) { return; }
    var form = document.getElementById('entrevista-form');
    var e = VO.empresas.porRecrutador(s.id);
    var pagina = R.atual().parametros;
    var escolhida = Number(pagina.candidatura) || 0;
    var entrevistaId = Number(pagina.entrevista) || 0;

    /* Com uma entrevista indicada, trata-se de propor outra data */
    var entrevistas = VO.entrevistas.porEmpresa(e.id);
    var entrevista = entrevistaId ? entrevistas.filter(function (x) { return x.id === entrevistaId; })[0] : null;
    var outraData = !!entrevista && entrevista.estado === 'contraproposta';
    if (entrevista && !outraData) { R.trocar('recrutador/candidatos/detalhe', { id: entrevista.candidatura_id }); return; }
    if (outraData) { escolhida = entrevista.candidatura_id; }

    /* Candidatos a quem se pode marcar entrevista: em curso e sem entrevista ativa */
    var select = form.elements.candidatura;
    VO.candidaturas.porEmpresa(e.id).filter(function (m) {
      if (EM_CURSO.indexOf(m.candidatura.estado) === -1) { return false; }
      var x = entrevistas.filter(function (x) { return x.candidatura_id === m.candidatura.id; })[0];
      return !x || ATIVA.indexOf(x.estado) === -1 || (outraData && x.id === entrevista.id);
    }).sort(function (a, b) { return new Date(b.candidatura.criada_em) - new Date(a.candidatura.criada_em); }).forEach(function (m) {
      var o = document.createElement('option');
      o.value = m.candidatura.id;
      o.textContent = (m.perfil ? m.perfil.nome : 'Candidato') + ' — ' + (m.vaga ? m.vaga.titulo : '');
      select.appendChild(o);
    });
    if (escolhida) { select.value = escolhida; }
    if (!select.options.length) {
      form.hidden = true;
      var zona = document.querySelector('[data-zona="sucesso"]');
      zona.hidden = false;
      U.vazio(zona, { titulo: 'Não há candidatos para entrevistar', texto: 'Marque uma entrevista a quem já se candidatou e ainda não tem entrevista marcada.', acoes: [
        { texto: 'Ver candidatos', rota: 'recrutador/candidatos', icone: 'utilizadores', classes: 'vo-botao--principal' }
      ] });
      return;
    }
    if (select.options.length === 1) { select.disabled = true; }

    var m = VO.candidaturas.obter(escolhida);
    document.querySelector('main h1').textContent = outraData ? 'Propor outra data' : 'Marcar entrevista';
    document.querySelector('main .vo-cabecalho-pagina__texto .vo-texto--secundario').textContent = m && m.perfil
      ? 'A entrevista com ' + m.perfil.nome + ' para a vaga ' + (m.vaga ? m.vaga.titulo : '') + '.'
      : 'O candidato recebe um aviso e pode aceitar, recusar ou propor outra data.';
    form.querySelector('[data-voltar]').href = escolhida ? R.url('recrutador/candidatos/detalhe', { id: escolhida }) : R.url('recrutador/entrevistas');

    /* Amanhã ao meio-dia, como ponto de partida */
    var amanha = new Date(Date.now() + 86400000);
    var iso = amanha.toISOString();
    form.elements.data.min = iso.slice(0, 10);
    form.elements.data.value = iso.slice(0, 10);
    form.elements.hora.value = '09:00';
    form.querySelectorAll('input[name="modalidade"]').forEach(function (r) { r.addEventListener('change', function () { alternarModalidade(form); }); });
    alternarModalidade(form);

    Fm.iniciar(form);
    Fm.aoEnviar(form, function () {
      Fm.limparErros(form);
      var d = Fm.ler(form);
      var candidato = Number(d.candidatura) || escolhida;
      if (!candidato) { Fm.erro(form, 'candidatura', 'Escolha o candidato.'); return; }
      var dados = {
        data: d.data, hora: d.hora, modalidade: d.modalidade,
        morada_ou_ligacao: (d.modalidade === 'presencial' ? form.elements.morada_ou_ligacao.value : form.elements.ligacao.value) || ''
      };
      var r = outraData ? VO.entrevistas.proporOutraData(entrevista, dados) : VO.entrevistas.marcar(candidato, dados);
      if (r.erro) {
        var campo = r.campo === 'morada_ou_ligacao' ? (d.modalidade === 'presencial' ? 'morada_ou_ligacao' : 'ligacao') : r.campo;
        Fm.erro(form, campo, r.erro);
        return;
      }
      /* A entrevista montada traz a candidatura (montada ou em bruto, conforme o serviço) */
      var marcada = r.entrevista.candidatura || VO.candidaturas.obter(candidato).candidatura;
      sucesso(marcada.candidatura || marcada, outraData);
    });
  });
})(window.VO = window.VO || {});
