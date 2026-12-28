/* ==========================================================================
   PAINEL DO ADMIN
   O que trata: as secções do painel — Utilizadores (bloquear, desbloquear, remover),
                 Empresas (verificar ou recusar o NIF), Vagas (retirar ou repor), Denúncias
                 (atender ou arquivar), Estatísticas, Pedidos à equipa e Registo das ações.
   Onde é usado: paginas/admin/index.html (?secao=utilizadores|empresas|vagas|denuncias|…).
   O que se pode mudar: os textos das confirmações.
   Regras: bloquear ou remover pede motivo e fica registado (js/servicos/admin.js);
           nunca mostra mascote; ninguém é excluído automaticamente.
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
  var D = VO.dados;
  var Adm = VO.admin;
  var Fm = VO.formulario;

  var SECCOES = ['utilizadores', 'empresas', 'vagas', 'denuncias', 'estatisticas', 'pedidos', 'registo'];

  /* Estado do painel: aba dentro de cada secção e filtros dos utilizadores */
  var sub = { empresas: '', vagas: '', denuncias: 'pendente', pedidos: 'pendente' };
  var filtro = { termo: '', tipo: '', estado: '' };

  /* Textos por tipo de pedido */
  var TIPO_PEDIDO = { transferencia: 'Transferência do acesso', telefone_perdido: 'Telefone perdido', sugestao: 'Sugestão' };

  function zona(id) { return document.querySelector('[data-zona="' + id + '"]'); }

  /* Secção pedida em ?secao= (por omissão, Utilizadores) */
  function seccaoAtual() {
    var s = R.atual().parametros.secao;
    return SECCOES.indexOf(s) !== -1 ? s : 'utilizadores';
  }

  /* Situação de uma conta */
  function situacao(u) {
    if (u.estado === 'suspensa') { return { html: '<span class="vo-etiqueta vo-etiqueta--erro">Suspensa</span>', detalhe: u.suspensao ? u.suspensao.motivo : '' }; }
    if (u.estado === 'por_confirmar') { return { html: '<span class="vo-etiqueta vo-etiqueta--aviso">Por confirmar</span>', detalhe: '' }; }
    if (u.estado === 'eliminacao_agendada') { return { html: '<span class="vo-etiqueta">Eliminação agendada</span>', detalhe: u.eliminacao ? 'apaga-se em ' + F.data(u.eliminacao.agendada_para) : '' }; }
    return { html: '<span class="vo-etiqueta vo-etiqueta--sucesso">Ativa</span>', detalhe: '' };
  }

  /* ── Utilizadores ───────────────────────────────────────────────────────── */
  function utilizadores() {
    var s = A.sessao();
    var lista = Adm.utilizadores().filter(function (x) {
      var t = filtro.termo.toLowerCase();
      if (filtro.tipo && x.u.tipo !== filtro.tipo) { return false; }
      if (filtro.estado && x.u.estado !== filtro.estado) { return false; }
      if (t && (x.nome + ' ' + x.contactos).toLowerCase().indexOf(t) === -1) { return false; }
      return true;
    });
    if (!lista.length) {
      U.vazio(zona('utilizadores'), { mascote: null, icone: 'utilizadores', titulo: 'Nenhum utilizador com estes filtros', texto: 'Altere a pesquisa ou os filtros.' });
      return;
    }
    U.mostrar(zona('utilizadores'), '<div class="vo-tabela"><table><caption class="vo-visualmente-oculto">Utilizadores</caption>' +
      '<thead><tr><th scope="col">Nome</th><th scope="col">Contacto</th><th scope="col">Tipo</th><th scope="col">Situação</th><th scope="col">Vagas</th><th scope="col">Ações</th></tr></thead><tbody>' +
      lista.map(function (x) {
        var u = x.u;
        var sit = situacao(u);
        var eAdmin = u.tipo === 'admin';
        var acoes = '';
        if (u.estado === 'suspensa') { acoes += botao('desbloquear', u.id, 'Desbloquear', 'vo-botao--secundario'); }
        if (u.estado === 'ativa' && !eAdmin) { acoes += botao('bloquear', u.id, 'Bloquear', 'vo-botao--perigo'); }
        if (!eAdmin && u.id !== s.id) { acoes += botao('remover', u.id, 'Remover', 'vo-botao--perigo'); }
        return '<tr><td>' + U.esc(x.nome !== '—' ? x.nome : x.contactos) + '<br><span class="vo-legenda">desde ' + U.esc(F.dataCurta(u.criado_em)) + '</span></td>' +
          '<td>' + U.esc(x.contactos) + '</td><td>' + U.esc(x.tipo) + '</td>' +
          '<td>' + sit.html + (sit.detalhe ? '<br><span class="vo-legenda">' + U.esc(sit.detalhe) + '</span>' : '') + (x.detalhe ? '<br><span class="vo-legenda">' + U.esc(x.detalhe) + '</span>' : '') + '</td>' +
          '<td>' + (u.tipo === 'recrutador' ? x.vagas : '—') + '</td><td>' + (acoes || '<span class="vo-legenda">—</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>');
  }

  /* Botão de ação do painel */
  function botao(acao, id, texto, classe) {
    return '<button type="button" class="vo-botao vo-botao--pequeno ' + (classe || 'vo-botao--secundario') + '" data-acao-admin="' + acao + '" data-id="' + id + '">' + U.esc(texto) + '</button>';
  }

  /* ── Empresas: verificação do NIF ───────────────────────────────────────── */
  function empresas() {
    var lista = Adm.empresas(sub.empresas || null);
    if (!lista.length) {
      U.vazio(zona('empresas'), { mascote: null, icone: 'empresa', titulo: 'Nenhuma empresa aqui', texto: sub.empresas === 'em_verificacao' ? 'Não há empresas à espera de verificação.' : 'Nada com este filtro.' });
      return;
    }
    U.mostrar(zona('empresas'), '<div class="vo-pilha">' + lista.map(function (e) {
      var acoes = '';
      if (e.estado_verificacao === 'em_verificacao') {
        acoes = botao('verificar', e.id, 'Verificar NIF', 'vo-botao--principal') + botao('recusar', e.id, 'Recusar', 'vo-botao--perigo');
      }
      return '<article class="vo-cartao vo-painel-cartao">' +
        '<div class="vo-fileira vo-fileira--entre">' + U.avatar(e.nome, e.logotipo, 'g', true) +
          '<div><p class="vo-titulo-cartao">' + U.esc(e.nome) + '</p><p class="vo-legenda">' + U.esc('NIF ' + (e.nif || '—') + (e.area ? ' · ' + e.area : '') + (e.localizacao && e.localizacao.municipio ? ' · ' + C.localDe(e.localizacao) : '')) + '</p></div>' +
          E.etiqueta('verificacao', e.estado_verificacao) + '</div>' +
        '<p class="vo-legenda">Recrutador: ' + U.esc(e.nome_recrutador || '—') + ' · ' + e.vagasAbertas + (e.vagasAbertas === 1 ? ' vaga aberta' : ' vagas abertas') + (e.enviada_em ? ' · enviada ' + F.haQuanto(e.enviada_em) : '') + '</p>' +
        (acoes ? '<div class="vo-ficha__acoes">' + acoes + '</div>' : '') +
      '</article>';
    }).join('') + '</div>');
  }

  /* ── Vagas: moderação ───────────────────────────────────────────────────── */
  function vagas() {
    var lista = Adm.vagas().filter(function (v) { return !sub.vagas || v.estado === sub.vagas; });
    if (!lista.length) {
      U.vazio(zona('vagas'), { mascote: null, icone: 'vaga', titulo: 'Nenhuma vaga aqui', texto: 'Nada com este filtro.' });
      return;
    }
    U.mostrar(zona('vagas'), '<div class="vo-pilha">' + lista.map(function (v) {
      var acoes = '';
      if (v.estado === 'aberta') { acoes = botao('retirar', v.id, 'Retirar', 'vo-botao--perigo'); }
      if (v.estado === 'cancelada' || v.estado === 'rascunho') { acoes = botao('repor', v.id, 'Repor', 'vo-botao--secundario'); }
      return '<article class="vo-cartao vo-painel-cartao">' +
        '<div class="vo-fileira vo-fileira--entre"><div><p class="vo-sobretitulo">' + U.esc(v.empresa ? v.empresa.nome : '') + (v.local ? ' · ' + U.esc(C.localDe(v.local)) : '') + '</p>' +
          '<p class="vo-titulo-cartao">' + U.esc(v.titulo) + '</p></div>' +
          '<div class="vo-fileira vo-fileira--apertada">' + E.etiqueta('vaga', v.estado) + (v.denuncias ? '<span class="vo-contagem">' + U.icone('denunciar', 'vo-icone--p') + v.denuncias + (v.denuncias === 1 ? ' denúncia' : ' denúncias') + '</span>' : '') + '</div></div>' +
        '<p class="vo-legenda">' + v.candidatos + (v.candidatos === 1 ? ' candidatura' : ' candidaturas') + ' · criada ' + F.haQuanto(v.criada_em) + (v.motivo_cancelamento ? ' · ' + U.esc(v.motivo_cancelamento) : '') + '</p>' +
        (acoes ? '<div class="vo-ficha__acoes">' + acoes + '</div>' : '') +
      '</article>';
    }).join('') + '</div>');
  }

  /* ── Denúncias ───────────────────────────────────────────────────────────── */
  function denuncias() {
    var lista = VO.denuncias.listar(sub.denuncias ? [sub.denuncias] : null);
    if (!lista.length) {
      U.vazio(zona('denuncias'), { mascote: null, icone: 'denunciar', titulo: 'Nenhuma denúncia aqui', texto: sub.denuncias === 'pendente' ? 'Não há denúncias por tratar.' : 'Nada com este filtro.' });
      return;
    }
    U.mostrar(zona('denuncias'), '<div class="vo-pilha">' + lista.map(function (d) {
      var quem = D.obter('utilizador', d.utilizador_id);
      var perfil = quem ? VO.perfis.porUtilizador(quem.id) : null;
      var acoes = d.estado === 'pendente' ? botao('atender', d.id, 'Atender', 'vo-botao--principal') + botao('arquivar', d.id, 'Arquivar', 'vo-botao--secundario') : '';
      return '<article class="vo-cartao vo-painel-cartao">' +
        '<div class="vo-fileira vo-fileira--entre"><div><p class="vo-sobretitulo">' + U.esc(VO.denuncias.TIPOS[d.tipo]) + ': ' + U.esc(d.alvo_titulo) + '</p>' +
          '<p class="vo-titulo-cartao">' + U.esc(VO.denuncias.MOTIVOS.filter(function (m) { return m.valor === d.motivo; })[0].texto) + '</p></div>' +
          '<span class="vo-etiqueta ' + (d.estado === 'pendente' ? 'vo-etiqueta--aviso' : (d.estado === 'atendida' ? 'vo-etiqueta--sucesso' : '')) + '">' + (d.estado === 'pendente' ? 'Por tratar' : (d.estado === 'atendida' ? 'Atendida' : 'Arquivada')) + '</span></div>' +
        (d.descricao ? '<p class="vo-texto">' + U.esc(d.descricao) + '</p>' : '') +
        '<p class="vo-legenda">Denúncia de ' + U.esc(perfil ? perfil.nome : (quem ? ([quem.email, quem.telefone].filter(Boolean)[0] || 'utilizador') : 'utilizador')) + ' · ' + U.esc(F.dataHora(d.criada_em)) + '</p>' +
        (d.nota ? '<p class="vo-texto vo-texto--secundario">Nota: ' + U.esc(d.nota) + '</p>' : '') +
        (acoes ? '<div class="vo-ficha__acoes">' + acoes + '</div>' : '') +
      '</article>';
    }).join('') + '</div>');
  }

  /* ── Estatísticas ───────────────────────────────────────────────────────── */
  function estatisticas() {
    var e = Adm.estatisticas();
    U.mostrar(zona('estatisticas'), '<div class="vo-grelha-estatisticas">' + [
      ['utilizadores', 'Contas'], ['profissionais', 'Profissionais'], ['recrutadores', 'Recrutadores'], ['novosHoje', 'Novos hoje'],
      ['porConfirmar', 'Por confirmar'], ['suspensas', 'Suspensas'], ['empresas', 'Empresas'], ['empresasVerificadas', 'Empresas verificadas'],
      ['empresasPorVerificar', 'Por verificar'], ['vagas', 'Vagas'], ['vagasAbertas', 'Vagas abertas'], ['candidaturas', 'Candidaturas'],
      ['entrevistas', 'Entrevistas'], ['denunciasPendentes', 'Denúncias por tratar']
    ].map(function (p) { return C.estatistica(p[1], e[p[0]]); }).join('') + '</div>');
  }

  /* ── Pedidos à equipa ────────────────────────────────────────────────────── */
  function pedidos() {
    var lista = Adm.pedidos(sub.pedidos || null);
    if (!lista.length) {
      U.vazio(zona('pedidos'), { mascote: null, icone: 'sugestao', titulo: 'Nenhum pedido aqui', texto: sub.pedidos === 'pendente' ? 'Não há pedidos por tratar.' : 'Nada com este filtro.' });
      return;
    }
    U.mostrar(zona('pedidos'), '<div class="vo-pilha">' + lista.map(function (p) {
      var quem = p.utilizador_id ? D.obter('utilizador', p.utilizador_id) : null;
      var empresa = p.empresa_id ? D.obter('empresa', p.empresa_id) : null;
      var acoes = p.estado === 'pendente' ? botao('fechar', p.id, 'Marcar como tratado', 'vo-botao--principal') : '';
      return '<article class="vo-cartao vo-painel-cartao">' +
        '<div class="vo-fileira vo-fileira--entre"><p class="vo-titulo-cartao">' + U.esc(TIPO_PEDIDO[p.tipo] || p.tipo) + (empresa ? ' — ' + U.esc(empresa.nome) : '') + '</p>' +
          '<span class="vo-etiqueta ' + (p.estado === 'pendente' ? 'vo-etiqueta--aviso' : 'vo-etiqueta--sucesso') + '">' + (p.estado === 'pendente' ? 'Por tratar' : 'Tratado') + '</span></div>' +
        (p.motivo ? '<p class="vo-texto">' + U.esc(p.motivo) + '</p>' : '') +
        (p.texto ? '<p class="vo-texto">' + U.esc(p.texto) + '</p>' : '') +
        (p.descricao ? '<p class="vo-texto">' + U.esc(p.descricao) + '</p>' : '') +
        '<p class="vo-legenda">' + U.esc([quem ? ([quem.email, quem.telefone].filter(Boolean)[0] || '') : (p.email || ''), p.contacto_novo ? 'Quem vai recrutar: ' + p.contacto_novo : '', p.nome || ''].filter(Boolean).join(' · ')) + ' · ' + U.esc(F.dataHora(p.criado_em)) + '</p>' +
        (p.nota ? '<p class="vo-texto vo-texto--secundario">Nota: ' + U.esc(p.nota) + '</p>' : '') +
        (acoes ? '<div class="vo-ficha__acoes">' + acoes + '</div>' : '') +
      '</article>';
    }).join('') + '</div>');
  }

  /* ── Registo de tudo o que o admin fez ─────────────────────────────────── */
  var ACCOES = { bloquear: 'Bloqueou', desbloquear: 'Desbloqueou', remover: 'Removeu', verificar: 'Verificou', recusar: 'Recusou', retirar: 'Retirou', repor: 'Repôs', denuncia_atendida: 'Atendeu a denúncia de', denuncia_arquivada: 'Arquivou a denúncia de' };
  function registo() {
    var lista = Adm.registos();
    if (!lista.length) {
      U.vazio(zona('registo'), { mascote: null, icone: 'lista', titulo: 'Ainda não há ações registadas', texto: 'Tudo o que fizer no painel fica aqui, com o motivo.' });
      return;
    }
    U.mostrar(zona('registo'), '<div class="vo-tabela"><table><caption class="vo-visualmente-oculto">Registo de ações</caption>' +
      '<thead><tr><th scope="col">Quando</th><th scope="col">Ação</th><th scope="col">Alvo</th><th scope="col">Motivo</th></tr></thead><tbody>' +
      lista.map(function (r) {
        return '<tr><td>' + U.esc(F.dataHora(r.criado_em)) + '</td><td>' + U.esc(ACCOES[r.accao] || r.accao) + '</td><td>' + U.esc(r.alvo) + '</td><td>' + U.esc(r.motivo) + '</td></tr>';
      }).join('') + '</tbody></table></div>');
  }

  /* Desenha a secção */
  function desenhar(id) {
    var funcoes = { utilizadores: utilizadores, empresas: empresas, vagas: vagas, denuncias: denuncias, estatisticas: estatisticas, pedidos: pedidos, registo: registo };
    A.carregar(zona(id), function () { return true; }, function () { funcoes[id](); });
  }

  /* Mostra a secção pedida e marca as abas */
  function mostrarSeccao(id) {
    document.querySelectorAll('[data-secao]').forEach(function (s) { s.hidden = s.getAttribute('data-secao') !== id; });
    document.querySelectorAll('[data-aba]').forEach(function (a) {
      if (a.getAttribute('data-aba') === id) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
    });
    desenhar(id);
  }

  /* Marca a sub-aba ativa de uma secção */
  function subAbas(seccao, valor) {
    sub[seccao] = valor;
    document.querySelectorAll('[data-sub-abas="' + seccao + '"] [data-sub]').forEach(function (b) {
      if (b.getAttribute('data-sub') === valor) { b.setAttribute('aria-selected', 'true'); } else { b.removeAttribute('aria-selected'); }
    });
    desenhar(seccao);
  }

  /* Confirmações do painel: todas pedem motivo ou nota, que ficam registados */
  var CONFIRMAR = {
    bloquear: { titulo: 'Bloquear esta conta?', texto: 'A conta fica suspensa: a pessoa não entra até ser desbloqueada.', motivo: 'Motivo do bloqueamento', confirmar: 'Bloquear', perigo: true },
    desbloquear: { titulo: 'Desbloquear esta conta?', texto: 'A pessoa volta a poder entrar.', motivo: 'Motivo do desbloqueio', confirmar: 'Desbloquear' },
    remover: { titulo: 'Remover esta conta de vez?', texto: 'Apaga o perfil ou a empresa, as vagas e as candidaturas. Não se desfaz.', motivo: 'Motivo da remoção', confirmar: 'Remover', perigo: true },
    verificar: { titulo: 'Verificar o NIF desta empresa?', texto: 'A empresa passa a poder publicar vagas e o recrutador é avisado.', motivo: 'Nota', opcional: true, confirmar: 'Verificar' },
    recusar: { titulo: 'Recusar a verificação?', texto: 'O recrutador recebe o motivo e pode corrigir os dados.', motivo: 'Motivo da recusa (chega ao recrutador)', confirmar: 'Recusar', perigo: true },
    retirar: { titulo: 'Retirar esta vaga?', texto: 'Deixa de aparecer e os candidatos são avisados.', motivo: 'Motivo da retirada', confirmar: 'Retirar', perigo: true },
    repor: { titulo: 'Repor esta vaga?', texto: 'A vaga volta a estar publicada.', motivo: 'Motivo', confirmar: 'Repor' },
    arquivar: { titulo: 'Arquivar esta denúncia?', texto: 'Fica registado que não havia razão para tomar medidas.', motivo: 'Nota sobre a decisão', confirmar: 'Arquivar' },
    atender: { titulo: 'Atender esta denúncia?', texto: 'Fica registado que a denúncia tinha razão. Se for o caso, retire também a vaga ou bloqueie a conta.', motivo: 'Nota sobre a decisão', confirmar: 'Atender' },
    fechar: { titulo: 'Marcar este pedido como tratado?', texto: 'Escreva o que foi feito, para ficar registado.', motivo: 'Nota sobre o que foi feito', confirmar: 'Marcar como tratado' }
  };

  /* Executa a ação escolhida depois da confirmação */
  async function agir(botao) {
    var acao = botao.getAttribute('data-acao-admin');
    var id = Number(botao.getAttribute('data-id'));
    var seccao = seccaoAtual();
    var c = CONFIRMAR[acao];
    if (!c) { return; }
    var r = await VO.dialogo.confirmar({ titulo: c.titulo, texto: c.texto, motivo: { rotulo: c.motivo, obrigatorio: !c.opcional }, confirmar: c.confirmar, perigo: c.perigo });
    if (!r.confirmado) { return; }
    var res;
    if (acao === 'bloquear') { res = Adm.bloquear(id, r.motivo); }
    else if (acao === 'desbloquear') { res = Adm.desbloquear(id, r.motivo); }
    else if (acao === 'remover') { res = Adm.remover(id, r.motivo); }
    else if (acao === 'verificar') { res = Adm.verificarEmpresa(id, true, r.motivo); }
    else if (acao === 'recusar') { res = Adm.verificarEmpresa(id, false, r.motivo); }
    else if (acao === 'retirar') { res = Adm.moderarVaga(id, 'retirar', r.motivo); }
    else if (acao === 'repor') { res = Adm.moderarVaga(id, 'repor', r.motivo); }
    else if (acao === 'atender') { res = VO.denuncias.resolver(id, 'atendida', r.motivo); }
    else if (acao === 'arquivar') { res = VO.denuncias.resolver(id, 'arquivada', r.motivo); }
    else if (acao === 'fechar') { res = Adm.fecharPedido(id, r.motivo); }
    if (res && res.erro) { A.alerta('erro', 'Não foi possível concluir', res.erro); return; }
    A.alerta('sucesso', 'Feito e registado', 'A ação ficou no Registo, com o motivo.');
    desenhar(seccao);
  }

  A.pronto(function () {
    var s = A.sessao();
    if (!s) { return; }
    var atual = seccaoAtual();

    /* Filtros dos utilizadores */
    var form = document.querySelector('[data-filtro="u"]');
    Fm.iniciar(form);
    Fm.aoMudar(form, function () {
      filtro.termo = form.elements.termo.value.trim();
      filtro.tipo = form.elements.tipo.value;
      filtro.estado = form.elements.estado.value;
      desenhar('utilizadores');
    }, 250);

    /* Sub-abas de cada secção */
    document.querySelectorAll('[data-sub-abas]').forEach(function (nav) {
      var seccao = nav.getAttribute('data-sub-abas');
      nav.querySelectorAll('[data-sub]').forEach(function (b) {
        if (b.getAttribute('data-sub') === sub[seccao]) { b.setAttribute('aria-selected', 'true'); }
        b.addEventListener('click', function () { subAbas(seccao, b.getAttribute('data-sub')); });
      });
    });

    /* Abas do painel: mostram a secção sem sair da página */
    document.querySelectorAll('[data-aba]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var id = a.getAttribute('data-aba');
        window.history.replaceState(null, '', 'index.html?secao=' + id);
        mostrarSeccao(id);
        document.getElementById('conteudo').scrollIntoView({ block: 'start' });
      });
    });

    /* Item do menu correspondente à secção */
    document.querySelectorAll('vo-menu .vo-menu__lista a').forEach(function (a) {
      var m = /secao=([a-z]+)/.exec(a.getAttribute('href') || '');
      if (m && m[1] === atual) { a.setAttribute('aria-current', 'page'); } else { a.removeAttribute('aria-current'); }
    });

    /* Ações do painel */
    document.addEventListener('click', function (e) {
      var botao = e.target.closest('[data-acao-admin]');
      if (botao) { agir(botao); }
    });

    mostrarSeccao(atual);
  });
})(window.VO = window.VO || {});
