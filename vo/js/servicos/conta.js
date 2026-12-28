/* ==========================================================================
   SERVIÇO DE CONTA
   O que trata: Definições da conta (aparência, avisos, dados, sugestões, palavra-passe),
                 o pedido de transferência de acesso e a eliminação de conta.
   Onde é usado: Definições, Perfil do recrutador, login (processar eliminações).
   O que se pode mudar: APOIO (contacto de apoio, a confirmar) e o que acontece às
                 candidaturas quando a conta é eliminada (a confirmar com a UX).
   Regras: eliminar a conta desativa de imediato e apaga após 30 dias; explicar antes
           o que acontece às candidaturas; nunca mostra mascote.
   ========================================================================== */
(function (VO) {
  'use strict';

  var D = VO.dados;
  var V = VO.validacao;

  /* Contacto de apoio da VO para as contas suspensas (PROVISÓRIO: a confirmar) */
  var APOIO = { email: 'apoio@vo.ao' };

  /* Dias até à eliminação definitiva */
  var DIAS_ATE_APAGAR = 30;

  /* Avisos da plataforma por omissão */
  function avisosPadrao(conta) { return { plataforma: true, email: true, sms: true }; }

  /* Preferências de um utilizador */
  function preferenciasDe(conta) { return conta && conta.preferencias ? conta.preferencias : { tema: 'dispositivo', avisos: avisosPadrao(conta) }; }

  /* Guarda a aparência escolhida em Definições > Aparência */
  function guardarAparencia(conta, tema) {
    var p = preferenciasDe(conta);
    D.atualizar('utilizador', conta.id, { preferencias: Object.assign({}, p, { tema: tema }) });
    VO.tema.definir(tema);
  }

  /* Guarda os avisos escolhidos em Definições > Notificações */
  function guardarAvisos(conta, avisos) {
    var p = preferenciasDe(conta);
    D.atualizar('utilizador', conta.id, { preferencias: Object.assign({}, p, { avisos: avisos }) });
  }

  /* Muda o e-mail ou o telefone da conta (pelo menos um deles tem de ficar) */
  function atualizarContacto(conta, d) {
    var email = (d.email || '').trim().toLowerCase();
    var telefone = V.telefoneLimpo(d.telefone);
    if (!email && !telefone) { return { erro: 'Deixe pelo menos um e-mail ou um telefone.' }; }
    if (d.email && !V.email(d.email)) { return { erro: 'Escreva um e-mail válido, como nome@email.com.', campo: 'email' }; }
    if (d.telefone && !V.telefone(d.telefone)) { return { erro: 'Escreva um telefone válido: 9 algarismos começados por 9.', campo: 'telefone' }; }
    var duplicado = D.listar('utilizador', function (u) {
      return u.id !== conta.id && ((email && u.email === email) || (telefone && u.telefone === telefone));
    })[0];
    if (duplicado) { return { erro: 'Já existe uma conta com esse contacto.', campo: d.email ? 'email' : 'telefone' }; }
    return { conta: D.atualizar('utilizador', conta.id, { email: email || null, telefone: telefone || null }) };
  }

  /* Envia uma sugestão para a equipa da VO */
  function enviarSugestao(conta, texto) {
    if (!texto || texto.trim().length < 5) { return { erro: 'Escreva a sua sugestão para a enviarmos.', campo: 'sugestao' }; }
    return D.criar('pedido', { tipo: 'sugestao', utilizador_id: conta.id, texto: texto.trim(), estado: 'recebida' });
  }

  /* O que acontece às candidaturas e às vagas se a conta for eliminada */
  function consequencias(sessao) {
    var conta = D.obter('utilizador', sessao.id);
    var lista = [];
    if (conta.tipo === 'profissional') {
      var emCurso = VO.candidaturas.minhas(sessao).filter(function (c) { return VO.candidaturas.EM_CURSO.indexOf(c.candidatura.estado) !== -1; });
      var entrevistas = VO.entrevistas.porProfissional(sessao).filter(function (e) { return ['proposta', 'aceite', 'contraproposta', 'contraproposta_aceite', 'outra_data'].indexOf(e.estado) !== -1 && new Date(e.data_hora) > new Date(); });
      if (emCurso.length) { lista.push('As suas ' + emCurso.length + ' candidatura' + (emCurso.length === 1 ? '' : 's') + ' em curso passam a "Desistida" e as empresas são avisadas.'); }
      else { lista.push('Não tem candidaturas em curso.'); }
      if (entrevistas.length) { lista.push('A entrevista marcada é cancelada e a empresa é avisada.'); }
      lista.push('O seu perfil deixa de aparecer nas pesquisas.');
    } else if (conta.tipo === 'recrutador') {
      var empresa = VO.empresas.porRecrutador(conta.id);
      var vagas = empresa ? VO.vagas.listar(['aberta'], empresa.id) : [];
      if (vagas.length) { lista.push('As ' + vagas.length + ' vaga' + (vagas.length === 1 ? '' : 's') + ' aberta' + (vagas.length === 1 ? '' : 's') + ' da ' + empresa.nome + ' são canceladas e os candidatos são avisados.'); }
      else { lista.push('A sua empresa não tem vagas abertas.'); }
      lista.push('A página da empresa deixa de aparecer.');
    } else {
      /* Admin: não tem candidaturas nem vagas; perde o acesso ao painel */
      lista.push('Deixa de ter acesso ao painel do admin.');
      lista.push('As ações que fez no painel, com o motivo, ficam registadas.');
    }
    return lista;
  }

  /* Eliminar a conta: desativa já e apaga passados 30 dias */
  function eliminarConta(sessao, motivo) {
    var conta = D.obter('utilizador', sessao.id);
    if (!conta) { return { erro: 'A conta não existe.' }; }
    var agora = new Date();
    var agendada = new Date(agora.getTime() + DIAS_ATE_APAGAR * 86400000).toISOString();

    if (conta.tipo === 'profissional') {
      VO.candidaturas.minhas(sessao).forEach(function (c) {
        if (VO.candidaturas.EM_CURSO.indexOf(c.candidatura.estado) !== -1) { VO.candidaturas.desistir(c.candidatura.id, 'A conta foi eliminada pelo candidato.'); }
      });
      VO.entrevistas.porProfissional(sessao).forEach(function (e) {
        if (e.estado !== 'cancelada' && e.estado !== 'recusada') { VO.entrevistas.cancelar(e, 'A conta foi eliminada pelo candidato.', 'profissional'); }
      });
    } else if (conta.tipo === 'recrutador') {
      var empresa = VO.empresas.porRecrutador(conta.id);
      if (empresa) { VO.vagas.listar(['aberta'], empresa.id).forEach(function (v) { VO.vagas.cancelar(v.id, 'A empresa encerrou a conta na VO.'); }); }
    }
    D.atualizar('utilizador', conta.id, {
      estado: 'eliminacao_agendada', eliminacao: { pedida_em: agora.toISOString(), agendada_para: agendada, motivo: motivo || '' }
    });
    VO.sessao.terminar();
    return { agendada_para: agendada };
  }

  /* Apaga de vez as contas cujos 30 dias já passaram */
  function processarEliminacoes() {
    var agora = Date.now();
    D.listar('utilizador', function (u) { return u.estado === 'eliminacao_agendada'; }).forEach(function (u) {
      var quando = u.eliminacao ? new Date(u.eliminacao.agendada_para).getTime() : 0;
      if (quando > agora) { return; }
      var perfil = VO.perfis.porUtilizador(u.id);
      if (perfil) {
        ['experiencia', 'formacao', 'idioma', 'projeto'].forEach(function (col) { D.removerPor(col, 'perfil_id', perfil.id); });
        D.remover('perfil', perfil.id);
      }
      D.listar('candidatura', function (c) { return c.utilizador_id === u.id; }).forEach(function (c) { D.remover('candidatura', c.id); });
      D.listar('notificacao', function (n) { return n.utilizador_id === u.id; }).forEach(function (n) { D.remover('notificacao', n.id); });
      D.remover('utilizador', u.id);
    });
  }

  /* Ao carregar, apaga as contas cujos 30 dias já passaram */
  processarEliminacoes();

  /* Exportação */
  VO.conta = {
    APOIO: APOIO, DIAS_ATE_APAGAR: DIAS_ATE_APAGAR, preferenciasDe: preferenciasDe,
    guardarAparencia: guardarAparencia, guardarAvisos: guardarAvisos, atualizarContacto: atualizarContacto,
    enviarSugestao: enviarSugestao, consequencias: consequencias, eliminarConta: eliminarConta, processarEliminacoes: processarEliminacoes
  };
})(window.VO = window.VO || {});
