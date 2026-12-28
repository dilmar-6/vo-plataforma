/* ==========================================================================
   DADOS TEMPORÁRIOS: NOTIFICAÇÕES
   O que trata: avisos dentro da plataforma para os utilizadores de teste.
   Onde é usado: Notificações do profissional e do recrutador; contadores do cabeçalho.
   O que se pode mudar: os registos em baixo; retirar ao ligar a base de dados.
   Campos: ligacao (ecrã para onde o aviso leva), lida_em, canais (onde também foi
           enviado: plataforma, email, sms — envio simulado).
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dadosTemporarios = VO.dadosTemporarios || {};
  var datas = D.datas;

  /* Monta uma notificação */
  function aviso(id, utilizador, tipo, titulo, texto, rota, parametros, lidaHaDias, criadaHaDias) {
    return {
      id: id, utilizador_id: utilizador, tipo: tipo, titulo: titulo, texto: texto,
      ligacao: { rota: rota, parametros: parametros || {} },
      lida_em: lidaHaDias === null ? null : datas.haDias(lidaHaDias),
      criada_em: datas.haDias(criadaHaDias), canais: ['plataforma', 'email']
    };
  }

  /* Registo das notificações */
  D.notificacao = [
    /* Ana Domingos (1) */
    aviso(1, 1, 'entrevista', 'Kubico Tecnologia propôs uma entrevista', 'Escolha aceitar, recusar ou propor outra data.', 'profissional/candidaturas/detalhe', { id: 1 }, null, 0),
    aviso(2, 1, 'estado', 'A sua candidatura a Programador Web está em análise', 'A Kubico Tecnologia começou a analisar a sua candidatura.', 'profissional/candidaturas/detalhe', { id: 2 }, 7, 8),
    aviso(3, 1, 'vaga', 'Kubico Tecnologia alterou a vaga Técnico de Suporte Informático', 'A empresa atualizou a descrição da vaga a que se candidatou.', 'profissional/vagas/detalhe', { id: 1 }, null, 1),
    aviso(4, 1, 'estado', 'Resultado da candidatura a Assistente Administrativo', 'A Kubico Tecnologia não selecionou a sua candidatura. Obrigado por ter candidatado.', 'profissional/candidaturas/detalhe', { id: 3 }, 4, 4),
    /* Marta Chiwale (2) */
    aviso(5, 2, 'entrevista', 'Entrevista confirmada com a Sabores da Ilha', 'A entrevista de cozinha está marcada. Verifique dia e hora.', 'profissional/candidaturas/detalhe', { id: 5 }, 1, 1),
    aviso(6, 2, 'vaga', 'A vaga Empregado(a) de Mesa foi cancelada', 'A Sabores da Ilha cancelou a vaga a que se candidatou.', 'profissional/candidaturas/detalhe', { id: 6 }, null, 1),
    /* Adão Kamulete (5) */
    aviso(7, 5, 'entrevista', 'Kubico Tecnologia propôs uma entrevista', 'Responda à proposta quando puder.', 'profissional/candidaturas/detalhe', { id: 7 }, 1, 1),
    /* Ernesto Kiwewe (13), recrutador da Kubico */
    aviso(8, 13, 'candidato', 'Nova candidatura de Ana Domingos', 'Candidatura recebida para Técnico de Suporte Informático.', 'recrutador/candidatos/detalhe', { id: 1 }, null, 1),
    aviso(9, 13, 'entrevista', 'Adão Kamulete propôs outra data de entrevista', 'O candidato enviou uma contraproposta de data e hora.', 'recrutador/entrevistas', {}, null, 0),
    aviso(10, 13, 'candidato', 'Adão Kamulete desistiu da candidatura', 'A candidatura a Programador Web foi desistida pelo candidato.', 'recrutador/candidatos/detalhe', { id: 8 }, null, 2),
    /* Vanessa Kituxe (14), recrutadora da Sabores da Ilha */
    aviso(11, 14, 'candidato', 'Nova candidatura de Suraia Kiala', 'Candidatura recebida para Rececionista de Hotel.', 'recrutador/candidatos/detalhe', { id: 9 }, null, 0),
    aviso(12, 14, 'entrevista', 'Marta Chiwale aceitou a entrevista', 'A entrevista de cozinha está confirmada.', 'recrutador/entrevistas', {}, 1, 1)
  ];
})(window.VO = window.VO || {});
