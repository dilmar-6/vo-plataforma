/* ==========================================================================
   FICHA DE UMA CANDIDATURA (para o profissional)
   O que trata: uma candidatura — o percurso (histórico de estados), o que foi enviado,
                 a entrevista (aceitar, recusar ou propor outra data; cancelar) e desistir.
   Onde é usado: paginas/profissional/candidaturas/detalhe/index.html (?id=).
   O que se pode mudar: os textos.
   Regras: a decisão é sempre da empresa; aceitar, recusar ou propor outra data é do
           profissional; salário não se negoceia; cancelar e desistir pedem confirmação
           e motivo, e ficam registados; nada de mascote nestas decisões.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var Fi = VO.ficha;
  var Fm = VO.formulario;
  var F = VO.formato;
  var E = VO.estados;

  var CAMINHO = R.url('profissional/candidaturas');

  /* O que a entrevista permite ao profissional, conforme o estado dela */
  function acoesDaEntrevista(e) {
    if (!e) { return ''; }
    if (e.estado === 'proposta') {
      return '<button type="button" class="vo-botao vo-botao--principal" data-entrevista-aceitar>' + U.icone('check') + 'Aceitar</button>' +
        '<button type="button" class="vo-botao vo-botao--secundario" data-entrevista-contrapropor>' + U.icone('calendario') + 'Propor outra data</button>' +
        '<button type="button" class="vo-botao vo-botao--perigo" data-entrevista-recusar>' + U.icone('recusar') + 'Recusar</button>';
    }
    if (e.estado === 'aceite' || e.estado === 'contraproposta_aceite') {
      return '<button type="button" class="vo-botao vo-botao--perigo" data-entrevista-cancelar>' + U.icone('fechar') + 'Cancelar entrevista</button>';
    }
    return '';
  }

  /* Formulário para propor outra data (escondido até se pedir) */
  function formularioOutraData() {
    return '<form class="vo-formulario" id="contraproposta-form" data-outra-data hidden novalidate>' +
      '<div data-alerta-form hidden></div>' +
      '<p class="vo-texto"><strong>Propor outra data</strong>. A empresa aceita, propõe outra ou cancela. Salário não se negoceia na plataforma.</p>' +
      '<div class="vo-campos vo-campos--par">' +
        '<div class="vo-campo"><label class="vo-campo__rotulo vo-rotulo" for="outra-data">Data</label>' +
          '<input class="vo-controlo" type="date" id="outra-data" name="data" required></div>' +
        '<div class="vo-campo"><label class="vo-campo__rotulo vo-rotulo" for="outra-hora">Hora</label>' +
          '<input class="vo-controlo" type="time" id="outra-hora" name="hora" required></div>' +
      '</div>' +
      '<div class="vo-campo"><label class="vo-campo__rotulo vo-rotulo" for="outra-mensagem">Diga a sua disponibilidade <span class="vo-campo__opcional">(opcional)</span></label>' +
        '<textarea class="vo-controlo" id="outra-mensagem" name="mensagem" rows="3" maxlength="300"></textarea>' +
        '<p class="vo-ajuda">Por exemplo: de manhã, à tarde, ou noutro dia da semana.</p></div>' +
      '<div class="vo-formulario__acoes">' +
        '<button type="submit" class="vo-botao vo-botao--principal" data-ao-enviar="A enviar...">' + U.icone('enviar') + 'Enviar proposta</button>' +
        '<button type="button" class="vo-botao vo-botao--secundario" data-outra-data-cancelar>Voltar</button>' +
      '</div></form>';
  }

  /* Desenha a ficha */
  function desenhar(r) {
    var sessao = A.sessao();
    var zona = document.querySelector('[data-zona="candidatura"]');
    if (!r) {
      U.vazio(zona, { titulo: 'Candidatura não encontrada', texto: 'Veja todas as suas candidaturas.', acoes: [{ texto: 'Ver candidaturas', rota: 'profissional/candidaturas' }] });
      return;
    }
    var c = r.m.candidatura, v = r.m.vaga, empresa = r.m.empresa, e = r.entrevista;
    var emCurso = VO.candidaturas.EM_CURSO.indexOf(c.estado) !== -1;
    var cv = c.cv_enviado;

    U.mostrar(zona, '<article class="vo-ficha">' +
      Fi.cabecalho({
        sobretitulo: (empresa ? empresa.nome : '') + (v && v.local ? ' · ' + VO.cartoes.localDe(v.local) : ''),
        tituloHtml: v ? '<a class="vo-ligacao" href="' + R.url('profissional/vagas/detalhe', { id: v.id }) + '">' + U.esc(v.titulo) + '</a>' : 'Candidatura',
        etiquetas: [E.etiqueta('candidatura', c.estado)],
        texto: 'Enviada ' + F.haQuanto(c.criada_em) + '. A decisão é sempre da empresa; não é excluído automaticamente.',
        acoes: Fi.voltar('profissional/candidaturas', null, 'Voltar às candidaturas')
      }) +
      Fi.grupo('Percurso', Fi.historico(c.historico), 2) +
      Fi.grupo('O que enviou', '<div class="vo-pilha">' +
        Fi.textoLongo((c.respostas && c.respostas.apresentacao) || '') +
        Fi.dados([{ rotulo: 'Quando pode começar', valor: c.respostas ? F.data(c.respostas.inicio) : '' }]) +
        (cv ? '<div class="vo-ficheiro-enviado">' + U.icone('cv') + '<span class="vo-texto">' + U.esc(cv.nome) + '</span>' +
          '<a class="vo-botao vo-botao--secundario vo-botao--pequeno" href="' + U.esc(cv.dados) + '" download="' + U.esc(cv.nome) + '">Ver</a></div>' : '') +
        '</div>', 2) +
      Fi.grupo('Entrevista', e ? Fi.entrevista(e, acoesDaEntrevista(e)) + (e.estado === 'proposta' ? formularioOutraData() : '')
        : '<p class="vo-texto vo-texto--secundario">Ainda não há entrevista. Quando a empresa marcar, recebe um aviso e responde aqui.</p>', 2) +
      '<div class="vo-ficha__acoes">' +
        (emCurso ? '<button type="button" class="vo-botao vo-botao--perigo" data-desistir>Desistir da candidatura</button>' : '') +
        '<a class="vo-ligacao" href="' + R.url('denunciar', { tipo: 'vaga', id: c.vaga_id }) + '">' + U.icone('denunciar', 'vo-icone--p') + 'Denunciar esta vaga</a>' +
      '</div>' +
      '</article>');

    ligarEntrevista(e);
    ligarDesistir(c, v);
  }

  /* Ações da entrevista */
  function ligarEntrevista(e) {
    var zona = document.querySelector('[data-zona="candidatura"]');
    var form = document.getElementById('contraproposta-form');
    if (!form) { return; }
    var acoes = zona.querySelector('.vo-entrevista__acoes');
    var foco = acoes ? acoes.querySelector('button') : null;

    /* Recarrega a ficha depois de cada resposta */
    function refrescar(resposta) {
      if (resposta && resposta.erro) { A.alerta('erro', 'Não foi possível guardar', resposta.erro); return; }
      A.limparAlerta();
      montar();
    }

    /* Mostrar ou esconder o formulário de outra data; só um botão principal de cada vez */
    function alternarForm(mostrar) {
      form.hidden = !mostrar;
      if (acoes) { acoes.hidden = mostrar; }
      if (mostrar) { form.querySelector('input').focus(); } else if (foco) { foco.focus(); }
    }

    var aceitar = zona.querySelector('[data-entrevista-aceitar]');
    if (aceitar) { aceitar.addEventListener('click', function () { refrescar(VO.entrevistas.aceitar(e)); }); }

    var contrapropor = zona.querySelector('[data-entrevista-contrapropor]');
    if (contrapropor) { contrapropor.addEventListener('click', function () { alternarForm(true); }); }

    var recusar = zona.querySelector('[data-entrevista-recusar]');
    if (recusar) {
      recusar.addEventListener('click', async function () {
        var r = await VO.dialogo.confirmar({ titulo: 'Recusar a entrevista?', texto: 'A empresa fica a saber e a candidatura volta à análise. Se quiser, diga porquê.',
          motivo: { rotulo: 'Motivo', obrigatorio: false }, confirmar: 'Recusar', perigo: true });
        if (r.confirmado) { refrescar(VO.entrevistas.recusar(e, r.motivo)); }
      });
    }

    var cancelar = zona.querySelector('[data-entrevista-cancelar]');
    if (cancelar) {
      cancelar.addEventListener('click', async function () {
        var r = await VO.dialogo.confirmar({ titulo: 'Cancelar a entrevista?', texto: 'A empresa recebe o motivo e a candidatura volta à análise.',
          motivo: { rotulo: 'Motivo do cancelamento', obrigatorio: true }, confirmar: 'Cancelar entrevista', perigo: true });
        if (r.confirmado) { refrescar(VO.entrevistas.cancelar(e, r.motivo, 'profissional')); }
      });
    }

    form.querySelector('[data-outra-data-cancelar]').addEventListener('click', function () { alternarForm(false); });
    var hoje = new Date(); hoje.setDate(hoje.getDate() + 1);
    form.querySelector('#outra-data').min = hoje.toISOString().slice(0, 10);
    Fm.aoEnviar(form, function () {
      Fm.limparErros(form);
      var d = Fm.ler(form);
      var resposta = VO.entrevistas.contrapropor(e, { data: d.data, hora: d.hora, mensagem: d.mensagem });
      if (resposta.erro) { Fm.erro(form, resposta.campo, resposta.erro); return; }
      refrescar(resposta);
    });
  }

  /* Desistir: pede confirmação e motivo */
  function ligarDesistir(c, v) {
    var botao = document.querySelector('[data-desistir]');
    if (!botao) { return; }
    botao.addEventListener('click', async function () {
      var r = await VO.dialogo.confirmar({ titulo: 'Desistir desta candidatura?', texto: (v ? 'À candidatura a ' + v.titulo + ' ' : 'A esta candidatura ') + 'passa a "Desistida" e a empresa fica a saber. Não se desfaz.',
        motivo: { rotulo: 'Motivo', obrigatorio: true }, confirmar: 'Desistir', perigo: true });
      if (!r.confirmado) { return; }
      var resposta = VO.candidaturas.desistir(c.id, r.motivo);
      if (resposta.erro) { A.alerta('erro', 'Não foi possível guardar', resposta.erro); return; }
      A.limparAlerta();
      montar();
    });
  }

  /* Lê os dados e desenha */
  function montar() {
    var sessao = A.sessao();
    var id = Number(R.atual().parametros.id);
    A.carregar(document.querySelector('[data-zona="candidatura"]'), function () {
      var m = id ? VO.candidaturas.obter(id) : null;
      if (!m || m.candidatura.utilizador_id !== sessao.id) { return null; }
      var e = VO.entrevistas.porProfissional(sessao).filter(function (x) { return x.candidatura_id === m.candidatura.id; })[0] || null;
      return { m: m, entrevista: e };
    }, desenhar);
  }

  A.pronto(function () {
    if (!A.sessao()) { return; }
    montar();
  });
})(window.VO = window.VO || {});
