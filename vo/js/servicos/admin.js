/* ==========================================================================
   SERVIÇO DE ADMIN
   O que trata: estatísticas e as ações do painel do admin: bloquear e remover contas,
                 verificar empresas, moderar vagas e ver denúncias, pedidos e registos.
   Onde é usado: /admin.
   O que se pode mudar: as decisões possíveis em cada ação.
   Regras: bloquear ou remover pede motivo e fica registado; sem mascote no admin.
   ========================================================================== */
(function (VO) {
  'use strict';

  var D = VO.dados;

  /* Tudo o que o admin faz fica registado com motivo */
  function registar(tipo, accao, alvo, motivo, extra) {
    var s = VO.sessao.atual();
    return D.criar('registo_admin', Object.assign({
      tipo: tipo, accao: accao, alvo: alvo, motivo: motivo, admin_id: s ? s.id : null
    }, extra || {}));
  }

  /* Números para as estatísticas */
  function estatisticas() {
    var utilizadores = D.listar('utilizador');
    var contar = function (lista, f) { return lista.filter(f).length; };
    var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    return {
      utilizadores: utilizadores.length,
      profissionais: contar(utilizadores, function (u) { return u.tipo === 'profissional'; }),
      recrutadores: contar(utilizadores, function (u) { return u.tipo === 'recrutador'; }),
      porConfirmar: contar(utilizadores, function (u) { return u.estado === 'por_confirmar'; }),
      suspensas: contar(utilizadores, function (u) { return u.estado === 'suspensa'; }),
      novosHoje: contar(utilizadores, function (u) { return new Date(u.criado_em) >= hoje; }),
      empresas: D.listar('empresa').length,
      empresasVerificadas: contar(D.listar('empresa'), function (e) { return e.verificada === true; }),
      empresasPorVerificar: contar(D.listar('empresa'), function (e) { return e.estado_verificacao === 'em_verificacao'; }),
      vagas: D.listar('vaga').length,
      vagasAbertas: contar(D.listar('vaga'), function (v) { return v.estado === 'aberta'; }),
      candidaturas: D.listar('candidatura').length,
      entrevistas: D.listar('entrevista').length,
      denunciasPendentes: contar(D.listar('denuncia'), function (d) { return d.estado === 'pendente'; })
    };
  }

  /* Lista de utilizadores com o perfil ou a empresa */
  function utilizadores() {
    return D.listar('utilizador').slice().sort(function (a, b) { return new Date(b.criado_em) - new Date(a.criado_em); }).map(function (u) {
      var perfil = VO.perfis.porUtilizador(u.id);
      var empresa = VO.empresas.porRecrutador(u.id);
      var vagas = empresa ? VO.vagas.listar(null, empresa.id).length : 0;
      return {
        u: u, nome: u.tipo === 'admin' ? (u.nome || 'Administrador') : perfil ? perfil.nome : empresa ? empresa.nome : '—',
        contactos: [u.email, u.telefone].filter(Boolean).join(' · ') || '—',
        tipo: u.tipo === 'profissional' ? 'Profissional' : u.tipo === 'recrutador' ? 'Recrutador' : u.tipo === 'admin' ? 'Admin' : 'Sem tipo',
        detalhe: empresa ? (empresa.verificada ? 'Empresa verificada' : empresa.estado_verificacao === 'em_verificacao' ? 'Verificação em curso' : 'Empresa por verificar') : perfil ? (perfil.pronto ? 'Perfil pronto' : 'A criar perfil') : '',
        vagas: vagas, eliminacao: u.eliminacao || null
      };
    });
  }

  /* Bloquear (suspender) uma conta: pede motivo e fica registado */
  function bloquear(id, motivo) {
    if (!motivo || !motivo.trim()) { return { erro: 'Escreva o motivo do bloqueamento, para ficar registado.', campo: 'motivo' }; }
    var u = D.obter('utilizador', id);
    if (!u || u.tipo === 'admin') { return { erro: 'Esta conta não pode ser bloqueada.' }; }
    D.atualizar('utilizador', id, { estado: 'suspensa', suspensao: { motivo: motivo.trim(), em: new Date().toISOString(), por: 'admin' } });
    registar('utilizador', 'bloquear', VO.sessao.nomeDe(u) + ' (' + [u.email, u.telefone].filter(Boolean).join(', ') + ')', motivo.trim(), { utilizador_id: Number(id) });
    return { ok: true };
  }

  /* Desbloquear */
  function desbloquear(id, motivo) {
    if (!motivo || !motivo.trim()) { return { erro: 'Escreva o motivo do desbloqueamento, para ficar registado.', campo: 'motivo' }; }
    var u = D.obter('utilizador', id);
    if (!u || u.estado !== 'suspensa') { return { erro: 'Esta conta não está bloqueada.' }; }
    D.atualizar('utilizador', id, { estado: 'ativa', suspensao: null });
    registar('utilizador', 'desbloquear', VO.sessao.nomeDe(u), motivo.trim(), { utilizador_id: Number(id) });
    return { ok: true };
  }

  /* Remover de vez uma conta e o que dela depende */
  function remover(id, motivo) {
    if (!motivo || !motivo.trim()) { return { erro: 'Escreva o motivo da remoção, para ficar registado.', campo: 'motivo' }; }
    var u = D.obter('utilizador', id);
    if (!u || u.tipo === 'admin') { return { erro: 'Esta conta não pode ser removida.' }; }
    var nome = VO.sessao.nomeDe(u);
    var perfil = VO.perfis.porUtilizador(id);
    if (perfil) {
      ['experiencia', 'formacao', 'idioma', 'projeto'].forEach(function (col) { D.removerPor(col, 'perfil_id', perfil.id); });
      D.remover('perfil', perfil.id);
    }
    D.listar('candidatura', function (c) { return c.utilizador_id === u.id; }).forEach(function (c) { D.remover('candidatura', c.id); });
    var empresa = VO.empresas.porRecrutador(id);
    if (empresa) {
      VO.vagas.listar(null, empresa.id).forEach(function (v) { D.remover('vaga', v.id); });
      D.remover('empresa', empresa.id);
    }
    D.listar('notificacao', function (n) { return n.utilizador_id === u.id; }).forEach(function (n) { D.remover('notificacao', n.id); });
    D.remover('utilizador', id);
    registar('utilizador', 'remover', nome + ' (' + [u.email, u.telefone].filter(Boolean).join(', ') + ')', motivo.trim());
    return { ok: true };
  }

  /* Empresas por estado de verificação */
  function empresas(estado) {
    return D.listar('empresa', function (e) { return !estado || e.estado_verificacao === estado; })
      .sort(function (a, b) { return new Date(b.criada_em) - new Date(a.criada_em); }).map(VO.empresas.montar);
  }

  /* Aprovar ou recusar a verificação do NIF */
  function verificarEmpresa(empresaId, aprovada, motivo) {
    var e = D.obter('empresa', empresaId);
    if (!e) { return { erro: 'A empresa não existe.' }; }
    if (!aprovada && (!motivo || !motivo.trim())) { return { erro: 'Escreva o motivo da recusa, para ficar registado.', campo: 'motivo' }; }
    D.atualizar('empresa', empresaId, {
      verificada: aprovada === true, estado_verificacao: aprovada ? 'verificada' : 'recusada',
      verificada_em: aprovada ? new Date().toISOString() : null
    });
    registar('empresa', aprovada ? 'verificar' : 'recusar', e.nome + ' (NIF ' + e.nif + ')', (motivo || 'NIF verificado e confirmado.').trim(), { empresa_id: Number(empresaId) });
    VO.avisos.notificar(e.recrutador_id, {
      tipo: 'verificacao',
      titulo: aprovada ? 'A sua empresa foi verificada' : 'A verificação da sua empresa foi recusada',
      texto: aprovada ? 'A equipa da VO confirmou o NIF. Já pode publicar vagas.' : ('Motivo: ' + motivo.trim() + '. Corrija os dados da empresa e envie de novo.'),
      rota: aprovada ? 'recrutador/vagas' : 'recrutador/perfil'
    });
    return { ok: true };
  }

  /* Retirar ou repor uma vaga na moderação */
  function moderarVaga(vagaId, decisao, motivo) {
    var v = D.obter('vaga', vagaId);
    if (!v) { return { erro: 'A vaga não existe.' }; }
    if (!motivo || !motivo.trim()) { return { erro: 'Escreva o motivo, para ficar registado.', campo: 'motivo' }; }
    var empresa = D.obter('empresa', v.empresa_id);
    if (decisao === 'retirar') {
      if (v.estado !== 'aberta') { return { erro: 'Só se retiram vagas publicadas.' }; }
      VO.vagas.cancelar(vagaId, 'Retirada pela equipa da VO: ' + motivo.trim());
    } else {
      if (v.estado !== 'cancelada' && v.estado !== 'rascunho') { return { erro: 'Esta vaga já está publicada.' }; }
      D.atualizar('vaga', vagaId, { estado: 'aberta', cancelada_em: null, motivo_cancelamento: null });
      if (empresa) { VO.empresas.avisarSeguidores(empresa, D.obter('vaga', vagaId)); }
    }
    registar('vaga', decisao === 'retirar' ? 'retirar' : 'repor', v.titulo + ' (' + (empresa ? empresa.nome : '') + ')', motivo.trim(), { vaga_id: Number(vagaId) });
    return { ok: true };
  }

  /* Vagas para a moderação */
  function vagas() {
    return VO.vagas.listar(null).map(function (v) {
      var denuncias = D.listar('denuncia', function (d) { return d.tipo === 'vaga' && Number(d.alvo_id) === Number(v.id) && d.estado === 'pendente'; }).length;
      return Object.assign(v, { denuncias: denuncias });
    });
  }

  /* Pedidos à equipa: transferência de acesso, telefone perdido, sugestões */
  function pedidos(estado) {
    return D.listar('pedido', function (p) { return p.tipo !== 'sugestao' && (!estado || p.estado === estado); })
      .sort(function (a, b) { return new Date(b.criado_em) - new Date(a.criada_em); });
  }

  /* Fechar um pedido com nota */
  function fecharPedido(id, nota) {
    if (!nota || !nota.trim()) { return { erro: 'Escreva uma nota sobre o que foi feito.', campo: 'nota' }; }
    D.atualizar('pedido', id, { estado: 'resolvido', nota: nota.trim(), resolvido_em: new Date().toISOString() });
    return { ok: true };
  }

  /* Registo de tudo o que o admin fez, o mais recente primeiro */
  function registos() {
    return D.listar('registo_admin').sort(function (a, b) { return new Date(b.criado_em) - new Date(a.criado_em); });
  }

  /* Exportação */
  VO.admin = {
    registar: registar, estatisticas: estatisticas, utilizadores: utilizadores, empresas: empresas, vagas: vagas,
    pedidos: pedidos, fecharPedido: fecharPedido, registos: registos,
    bloquear: bloquear, desbloquear: desbloquear, remover: remover, verificarEmpresa: verificarEmpresa, moderarVaga: moderarVaga
  };
})(window.VO = window.VO || {});
