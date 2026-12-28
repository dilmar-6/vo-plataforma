/* ==========================================================================
   SERVIÇO DE EMPRESAS
   O que trata: empresa do recrutador, verificação do NIF, seguidores e sugestões.
   Onde é usado: passos do recrutador, Início e Perfil do recrutador, página da empresa
                 para o profissional, verificação no admin.
   O que se pode mudar: pouco; os textos dos avisos.
   Regras: o NIF é verificado pela equipa da VO; quem segue uma empresa recebe aviso
           de novas vagas; um recrutador por empresa.
   ========================================================================== */
(function (VO) {
  'use strict';

  var D = VO.dados;

  /* Passos da criação da empresa: número, título e se aceita "Saltar" */
  var PASSOS = [
    { n: 1, titulo: 'Logótipo da empresa', salto: true },
    { n: 2, titulo: 'Nome da empresa e NIF' },
    { n: 3, titulo: 'Área de atividade' },
    { n: 4, titulo: 'Província e município' },
    { n: 5, titulo: 'Nome e contacto do recrutador' },
    { n: 6, titulo: 'Que profissionais procura' },
    { n: 7, titulo: 'Resumo e envio para verificação' }
  ];

  /* Empresa por id */
  function obter(id) { return D.obter('empresa', id); }

  /* Empresa de um recrutador (um recrutador por empresa) */
  function porRecrutador(id) {
    return D.listar('empresa', function (e) { return e.recrutador_id === Number(id) || e.recrutador_id === id; })[0] || null;
  }

  /* Empresa com o número de seguidores e de vagas abertas */
  function montar(e) {
    if (!e) { return null; }
    var vagas = VO.vagas.listar(['aberta'], e.id);
    return Object.assign({}, e, {
      seguidores: e.seguidores || [], totalSeguidores: (e.seguidores || []).length, vagasAbertas: vagas.length, vagas: vagas
    });
  }

  /* Marca um passo como concluído e avança */
  function concluirPasso(empresa, n) {
    var feitos = empresa.passos_concluidos || [];
    if (feitos.indexOf(n) === -1) { feitos.push(n); }
    var alteracoes = { passos_concluidos: feitos.slice().sort(function (a, b) { return a - b; }) };
    if (n >= (empresa.passo_atual || 1) && n < PASSOS.length) { alteracoes.passo_atual = n + 1; }
    return D.atualizar('empresa', empresa.id, alteracoes);
  }

  /* Envia para verificação da equipa da VO */
  function enviarParaVerificacao(empresa) {
    return D.atualizar('empresa', empresa.id, {
      pronto: true, estado_verificacao: 'em_verificacao', verificada: false,
      passo_atual: PASSOS.length, passos_concluidos: (empresa.passos_concluidos || []).concat(PASSOS.length),
      enviada_em: new Date().toISOString()
    });
  }

  /* Volta a pôr em verificação depois de corrigir dados */
  function reverificar(empresa) {
    if (!empresa.verificada) { return D.atualizar('empresa', empresa.id, { estado_verificacao: 'em_verificacao' }); }
    return empresa;
  }

  /* Seguir uma empresa e receber aviso de novas vagas */
  function seguir(sessao, empresaId) {
    var perfil = VO.perfis.porUtilizador(sessao.id);
    if (!perfil) { return; }
    var seguidas = (perfil.empresas_seguidas || []).slice();
    if (seguidas.indexOf(Number(empresaId)) === -1 && seguidas.indexOf(empresaId) === -1) { seguidas.push(Number(empresaId)); }
    D.atualizar('perfil', perfil.id, { empresas_seguidas: seguidas });
    var e = obter(empresaId);
    if (e && (e.seguidores || []).indexOf(sessao.id) === -1) { D.atualizar('empresa', e.id, { seguidores: (e.seguidores || []).concat([sessao.id]) }); }
  }

  /* Deixar de seguir */
  function deixarDeSeguir(sessao, empresaId) {
    var perfil = VO.perfis.porUtilizador(sessao.id);
    if (!perfil) { return; }
    D.atualizar('perfil', perfil.id, { empresas_seguidas: (perfil.empresas_seguidas || []).filter(function (id) { return Number(id) !== Number(empresaId); }) });
    var e = obter(empresaId);
    if (e) { D.atualizar('empresa', e.id, { seguidores: (e.seguidores || []).filter(function (id) { return id !== sessao.id; }) }); }
  }

  /* Se o profissional segue uma empresa */
  function segue(sessao, empresaId) {
    var perfil = VO.perfis.porUtilizador(sessao.id);
    return !!perfil && (perfil.empresas_seguidas || []).some(function (id) { return Number(id) === Number(empresaId); });
  }

  /* Empresas que o profissional segue, com as vagas abertas */
  function seguidas(sessao) {
    var perfil = VO.perfis.porUtilizador(sessao.id);
    if (!perfil) { return []; }
    return (perfil.empresas_seguidas || []).map(obter).filter(Boolean).map(montar);
  }

  /* Empresas sugeridas: da mesma área do perfil e verificadas, ainda não seguidas */
  function sugestoes(perfil, limite) {
    var seguidasIds = perfil ? (perfil.empresas_seguidas || []).map(Number) : [];
    var lista = D.listar('empresa', function (e) {
      return e.verificada === true && seguidasIds.indexOf(Number(e.id)) === -1 && (e.seguidores || []).indexOf(perfil.utilizador_id) === -1;
    }).sort(function (a, b) {
      var mesmaA = perfil && perfil.area ? (b.area === perfil.area) - (a.area === perfil.area) : 0;
      return mesmaA || (b.vagasAbertas || 0) - (a.vagasAbertas || 0);
    });
    return lista.slice(0, limite || 4).map(montar);
  }

  /* Pesquisa de empresas por nome ou área */
  function pesquisar(termo) {
    var t = (termo || '').trim().toLowerCase();
    return D.listar('empresa', function (e) {
      if (!e.verificada) { return false; }
      if (!t) { return true; }
      return (e.nome + ' ' + (e.area || '')).toLowerCase().indexOf(t) !== -1;
    }).map(montar);
  }

  /* Avisa quem segue a empresa de uma nova vaga */
  function avisarSeguidores(empresa, vaga) {
    (empresa.seguidores || []).forEach(function (utilizadorId) {
      VO.avisos.notificar(utilizadorId, {
        tipo: 'vaga', titulo: 'Nova vaga em ' + empresa.nome,
        texto: vaga.titulo + ' · ' + (vaga.local ? vaga.local.municipio : ''),
        rota: 'profissional/vagas/detalhe', parametros: { id: Number(vaga.id) }
      });
    });
  }

  /* Exportação */
  VO.empresas = {
    PASSOS: PASSOS, obter: obter, porRecrutador: porRecrutador, montar: montar,
    concluirPasso: concluirPasso, enviarParaVerificacao: enviarParaVerificacao, reverificar: reverificar,
    seguir: seguir, deixarDeSeguir: deixarDeSeguir, segue: segue, seguidas: seguidas,
    sugestoes: sugestoes, pesquisar: pesquisar, avisarSeguidores: avisarSeguidores
  };
})(window.VO = window.VO || {});
