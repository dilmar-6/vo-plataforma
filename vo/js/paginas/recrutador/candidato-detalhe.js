/* ==========================================================================
   FICHA DE UM CANDIDATO
   O que trata: um candidato — o formulário e o CV que enviou, o perfil atual, o percurso,
                 a entrevista (aceitar contraproposta, propor outra data, cancelar) e a
                 decisão: marcar entrevista, aprovar ou não selecionar.
   Onde é usado: paginas/recrutador/candidatos/detalhe/index.html (?id=).
   O que se pode mudar: os textos.
   Regras: ninguém é excluído automaticamente — a decisão é sempre do recrutador; quem não é
           selecionado recebe sempre um aviso, escrito com respeito; o CV só é visto pela
           empresa a que o profissional se candidatou; cancelar pede motivo.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var C = VO.cartoes;
  var Fi = VO.ficha;
  var F = VO.formato;
  var E = VO.estados;

  var EM_CURSO = VO.candidaturas.EM_CURSO;
  var ATIVA = ['proposta', 'aceite', 'contraproposta', 'contraproposta_aceite', 'outra_data'];

  /* Ações da entrevista, do lado da empresa */
  function acoesEntrevista(e, c) {
    if (!e) { return ''; }
    var base = R.url('recrutador/entrevistas/nova', { candidatura: c.id });
    if (e.estado === 'contraproposta') {
      return '<button type="button" class="vo-botao vo-botao--principal" data-aceitar-contraproposta>' + U.icone('check') + 'Aceitar a contraproposta</button>' +
        '<a class="vo-botao vo-botao--secundario" href="' + base + '&entrevista=' + e.id + '">' + U.icone('calendario') + 'Propor outra data</a>' +
        '<button type="button" class="vo-botao vo-botao--perigo" data-cancelar-entrevista>' + U.icone('fechar') + 'Cancelar entrevista</button>';
    }
    if (ATIVA.indexOf(e.estado) !== -1) {
      return '<button type="button" class="vo-botao vo-botao--perigo" data-cancelar-entrevista>' + U.icone('fechar') + 'Cancelar entrevista</button>';
    }
    return '';
  }

  /* Ações do recrutador sobre a candidatura (só em curso) */
  function acoesDecisao(c, e) {
    if (EM_CURSO.indexOf(c.estado) === -1) { return ''; }
    var entrevistaAtiva = e && ATIVA.indexOf(e.estado) !== -1;
    var html = entrevistaAtiva ? '' : '<a class="vo-botao vo-botao--principal" href="' + R.url('recrutador/entrevistas/nova', { candidatura: c.id }) + '">' + U.icone('calendario') + 'Marcar entrevista</a>';
    return html +
      '<button type="button" class="vo-botao ' + (entrevistaAtiva ? 'vo-botao--principal' : 'vo-botao--secundario') + '" data-aprovar>' + U.icone('sucesso') + 'Aprovar candidatura</button>' +
      '<button type="button" class="vo-botao vo-botao--perigo" data-nao-selecionar>' + U.icone('recusar') + 'Não selecionar</button>';
  }

  function desenhar(r) {
    var s = A.sessao();
    var zona = document.querySelector('[data-zona="candidato"]');
    if (!r) {
      U.vazio(zona, { titulo: 'Candidatura não encontrada', texto: 'Veja todos os candidatos.', acoes: [{ texto: 'Ver candidatos', rota: 'recrutador/candidatos' }] });
      return;
    }
    var m = r.m, c = m.candidatura, v = m.vaga, p = m.perfil, e = r.entrevista;
    var cv = c.cv_enviado;
    var podeCv = VO.permissoes.podeVerCV(s, c);
    U.mostrar(zona, '<article class="vo-ficha">' +
      Fi.cabecalho({
        topo: '<div class="vo-perfil-topo">' + U.avatar(p ? p.nome : '?', p ? p.foto : null, 'xg') +
          '<div><p class="vo-sobretitulo">Candidatura a ' + U.esc(v ? v.titulo : '') + '</p></div></div>',
        titulo: p ? p.nome : 'Candidato',
        etiquetas: [E.etiqueta('candidatura', c.estado)],
        texto: 'Recebida ' + F.haQuanto(c.criada_em) + '. A decisão é sempre sua: ninguém é excluído automaticamente.',
        acoes: acoesDecisao(c, e) + Fi.voltar('recrutador/candidatos', null, 'Voltar aos candidatos')
      }) +
      Fi.grupo('O que enviou', '<div class="vo-pilha">' +
        Fi.textoLongo((c.respostas && c.respostas.apresentacao) || '') +
        Fi.dados([{ rotulo: 'Quando pode começar', valor: c.respostas ? F.data(c.respostas.inicio) : '' }]) +
        (cv ? (podeCv
          ? '<div class="vo-ficheiro-enviado">' + U.icone('cv') + '<span class="vo-texto">' + U.esc(cv.nome) + '</span>' +
            '<a class="vo-botao vo-botao--secundario vo-botao--pequeno" href="' + U.esc(cv.dados) + '" target="_blank" rel="noopener">Ver CV</a></div>'
          : '<p class="vo-texto vo-texto--secundario">Enviou um CV (' + U.esc(cv.nome) + ').</p>')
          : '<p class="vo-texto vo-texto--secundario">Candidatou-se só com o formulário.</p>') +
        '</div>', 2) +
      Fi.grupo('Perfil atual', p ? C.fichaPerfil(p) : '<p class="vo-texto vo-texto--secundario">O perfil já não está disponível.</p>', 2) +
      Fi.grupo('Percurso', Fi.historico(c.historico), 2) +
      Fi.grupo('Entrevista', e ? Fi.entrevista(e, acoesEntrevista(e, c)) : '<p class="vo-texto vo-texto--secundario">Ainda não há entrevista. Marque quando quiser conhecer melhor o candidato.</p>', 2) +
      '</article>');

    ligar(zona, c, e);
  }

  /* Recarrega a ficha */
  function montar() {
    var s = A.sessao();
    var id = Number(R.atual().parametros.id);
    A.carregar(document.querySelector('[data-zona="candidato"]'), function () {
      var m = id ? VO.candidaturas.obter(id) : null;
      var e = VO.empresas.porRecrutador(s.id);
      if (!m || !m.empresa || m.empresa.id !== e.id) { return null; }
      /* Marcar em análise: o recrutador abriu e está a ver */
      if (m.candidatura.estado === 'enviada') { m = VO.candidaturas.marcarEmAnalise(id).candidatura; }
      return { m: m, entrevista: VO.entrevistas.porEmpresa(e.id).filter(function (x) { return x.candidatura_id === m.candidatura.id; })[0] || null };
    }, desenhar);
  }

  /* Liga as ações */
  function ligar(zona, c, e) {
    function guardar(resposta) {
      if (resposta && resposta.erro) { A.alerta('erro', 'Não foi possível guardar', resposta.erro); return; }
      A.limparAlerta();
      montar();
    }
    var aprovar = zona.querySelector('[data-aprovar]');
    if (aprovar) {
      aprovar.addEventListener('click', async function () {
        var r = await VO.dialogo.confirmar({ titulo: 'Aprovar esta candidatura?', texto: c.perfil ? 'O candidato recebe um aviso de aprovação.' : 'O candidato recebe um aviso de aprovação.', confirmar: 'Aprovar' });
        if (r.confirmado) { guardar(VO.candidaturas.mudarEstado(c.id, 'aprovada', { por: 'recrutador' })); }
      });
    }
    var nao = zona.querySelector('[data-nao-selecionar]');
    if (nao) {
      nao.addEventListener('click', async function () {
        var r = await VO.dialogo.confirmar({ titulo: 'Não selecionar esta candidatura?', texto: 'O candidato recebe sempre um aviso, escrito com respeito. Se quiser, diga o motivo, para ficar registado.',
          motivo: { rotulo: 'Motivo (para o registo)', obrigatorio: false }, confirmar: 'Não selecionar', perigo: true });
        if (!r.confirmado) { return; }
        guardar(VO.candidaturas.mudarEstado(c.id, 'nao_selecionada', { por: 'recrutador', texto: 'Candidatura não selecionada.' + (r.motivo ? ' Motivo: ' + r.motivo : '') }));
      });
    }
    var aceitar = zona.querySelector('[data-aceitar-contraproposta]');
    if (aceitar && e) { aceitar.addEventListener('click', function () { guardar(VO.entrevistas.aceitarContraproposta(e)); }); }
    var cancelar = zona.querySelector('[data-cancelar-entrevista]');
    if (cancelar && e) {
      cancelar.addEventListener('click', async function () {
        var r = await VO.dialogo.confirmar({ titulo: 'Cancelar a entrevista?', texto: 'O candidato recebe o motivo e a candidatura volta à análise.',
          motivo: { rotulo: 'Motivo do cancelamento', obrigatorio: true }, confirmar: 'Cancelar entrevista', perigo: true });
        if (r.confirmado) { guardar(VO.entrevistas.cancelar(e, r.motivo, 'empresa')); }
      });
    }
  }

  A.pronto(function () {
    if (!A.sessao()) { return; }
    montar();
  });
})(window.VO = window.VO || {});
