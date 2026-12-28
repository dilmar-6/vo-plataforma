/* ==========================================================================
   DADOS TEMPORÁRIOS: UTILIZADORES
   O que trata: as contas de demonstração e de apoio, uma por tipo e meio de acesso.
   Onde é usado: serviço de dados (semeado no primeiro arranque); login e registo.
   O que se pode mudar: os registos em baixo; retirar ao ligar a base de dados
                 (tabela utilizador).
   ATENÇÃO: as palavras-passe estão em texto simples porque o login é simulado.
            Os acessos dizem-se no chat, nunca no site.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dadosTemporarios = VO.dadosTemporarios || {};
  var datas = D.datas;

  /* Palavra-passe única das contas de demonstração e de apoio */
  var PALAVRA_PASSE = 'BoasVindas26';

  /* Preferências por omissão: tema igual ao dispositivo e todos os avisos ligados */
  function preferencias() {
    return { tema: 'dispositivo', avisos: { plataforma: true, email: true, sms: true } };
  }

  /* Monta uma conta: id, tipo, e-mail ou telefone, estado e há quantos dias foi criada */
  function conta(id, tipo, contacto, estado, dias, extra) {
    var c = {
      id: id,
      tipo: tipo,
      email: contacto.email || null,
      telefone: contacto.telefone || null,
      palavra_passe: PALAVRA_PASSE,
      estado: estado,
      codigo: '482913',
      confirmado_em: estado === 'por_confirmar' ? null : datas.haDias(dias),
      criado_em: datas.haDias(dias),
      preferencias: preferencias(),
      suspensao: null,
      eliminacao: null
    };
    if (extra) { Object.keys(extra).forEach(function (k) { c[k] = extra[k]; }); }
    return c;
  }

  /* Registo dos utilizadores (tabela utilizador: id, tipo, email, telefone, estado, criado_em) */
  D.utilizador = [
    /* Profissionais com perfil completo: candidaturas e entrevistas */
    conta(1, 'profissional', { email: 'ana.domingos@gmail.com' }, 'ativa', 40),
    conta(2, 'profissional', { telefone: '923456789' }, 'ativa', 38),
    /* Profissionais acabados de criar: painel vazio */
    conta(3, 'profissional', { email: 'novo.profissional@gmail.com' }, 'ativa', 1),
    conta(4, 'profissional', { telefone: '934567891' }, 'ativa', 1),
    /* Profissionais de apoio: aparecem em candidaturas e pesquisas */
    conta(5, 'profissional', { email: 'adao.kamulete@gmail.com' }, 'ativa', 60),
    conta(6, 'profissional', { telefone: '923112233' }, 'ativa', 55),
    conta(7, 'profissional', { email: 'moises.quivinda@gmail.com' }, 'ativa', 30),
    conta(8, 'profissional', { telefone: '923223344' }, 'ativa', 25),
    /* Contas por confirmar: aviso e reenvio do código */
    conta(9, 'profissional', { email: 'helena.cassoma@gmail.com' }, 'por_confirmar', 2, { tipo: null }),
    conta(10, 'profissional', { telefone: '923334455' }, 'por_confirmar', 1, { tipo: null }),
    /* Contas suspensas: explicação e contacto de apoio */
    conta(11, 'profissional', { email: 'nelson.kamulete@gmail.com' }, 'ativa', 70, {
      estado: 'suspensa',
      suspensao: { motivo: 'Informação falsa no perfil, confirmada pela equipa da VO.', em: datas.haDias(6) }
    }),
    conta(12, 'profissional', { telefone: '923445566' }, 'ativa', 64, {
      estado: 'suspensa',
      suspensao: { motivo: 'Várias denúncias confirmadas de pedidos de pagamento a candidatos.', em: datas.haDias(12) }
    }),
    /* Recrutadores com empresa verificada */
    conta(13, 'recrutador', { email: 'recrutador@kubico.ao' }, 'ativa', 41),
    conta(14, 'recrutador', { telefone: '923556677' }, 'ativa', 50),
    /* Recrutadores por verificar: preparam vagas, mas não publicam */
    conta(15, 'recrutador', { email: 'rh@massangue.ao' }, 'ativa', 4),
    conta(16, 'recrutador', { telefone: '923667788' }, 'ativa', 3),
    /* Administradores: painel em endereço separado */
    conta(17, 'admin', { email: 'admin@vo.ao' }, 'ativa', 90, { nome: 'Administrador da VO' }),
    conta(18, 'admin', { telefone: '923778899' }, 'ativa', 90, { nome: 'Administradora da VO' })
  ];

  /* Exposição dos valores que os outros ficheiros de dados podem precisar */
  D.palavraPasseDeDemonstracao = PALAVRA_PASSE;
})(window.VO = window.VO || {});
