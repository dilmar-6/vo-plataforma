/* ==========================================================================
   DADOS TEMPORÁRIOS: ENTREVISTAS
   O que trata: entrevistas das candidaturas de teste, em vários estados.
   Onde é usado: candidaturas do profissional; entrevistas do recrutador.
   O que se pode mudar: os registos em baixo; retirar ao ligar a base de dados
                 (tabela entrevista: id, candidatura_id, data_hora, modalidade,
                 morada_ou_ligacao, estado, contraproposta).
   Estados: proposta, aceite, recusada, contraproposta, contraproposta_aceite,
            outra_data, cancelada.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dadosTemporarios = VO.dadosTemporarios || {};
  var datas = D.datas;

  /* Registo das entrevistas (tabela entrevista) */
  D.entrevista = [
    {
      id: 1, candidatura_id: 1, data_hora: datas.emDias(3, { h: 9, m: 30 }), modalidade: 'presencial',
      morada_ou_ligacao: 'Rua Rainha Ginga, 12, Ingombota, Luanda', estado: 'proposta', contraproposta: null,
      motivo_cancelamento: null, criada_em: datas.haDias(0),
      historico: [{ estado: 'proposta', em: datas.haDias(0), por: 'recrutador', texto: 'Entrevista proposta pela Kubico Tecnologia.' }]
    },
    {
      id: 2, candidatura_id: 5, data_hora: datas.emDias(2, { h: 14, m: 0 }), modalidade: 'online',
      morada_ou_ligacao: 'https://reuniao.vo.ao/sala/4f7a2c', estado: 'aceite', contraproposta: null,
      motivo_cancelamento: null, criada_em: datas.haDias(2),
      historico: [{ estado: 'proposta', em: datas.haDias(2), por: 'recrutador', texto: 'Entrevista proposta pela Sabores da Ilha.' }, { estado: 'aceite', em: datas.haDias(1), por: 'profissional', texto: 'Entrevista aceite pela candidata.' }]
    },
    {
      id: 3, candidatura_id: 7, data_hora: datas.emDias(2, { h: 10, m: 0 }), modalidade: 'online',
      morada_ou_ligacao: 'https://reuniao.vo.ao/sala/8b31de', estado: 'contraproposta', contraproposta: null,
      motivo_cancelamento: null, criada_em: datas.haDias(1),
      historico: [{ estado: 'proposta', em: datas.haDias(1), por: 'recrutador', texto: 'Entrevista proposta pela Kubico Tecnologia.' }, { estado: 'contraproposta', em: datas.haDias(0), por: 'profissional', texto: 'O candidato propôs outra data.' }]
    },
    {
      id: 4, candidatura_id: 6, data_hora: datas.emDias(1, { h: 11, m: 0 }), modalidade: 'presencial',
      morada_ou_ligacao: 'Avenida 17 de Setembro, Benguela', estado: 'cancelada', contraproposta: null,
      motivo_cancelamento: 'A vaga foi cancelada pela empresa.', criada_em: datas.haDias(3),
      historico: [{ estado: 'proposta', em: datas.haDias(3), por: 'recrutador', texto: 'Entrevista proposta pela Sabores da Ilha.' }, { estado: 'cancelada', em: datas.haDias(1), por: 'empresa', texto: 'Entrevista cancelada pela empresa.' }]
    }
  ];

  /* A contraproposta do Adão (entrevista 3): outra data, hora e disponibilidade */
  D.entrevista[2].contraproposta = {
    data_hora: datas.emDias(4, { h: 15, m: 30 }),
    mensagem: 'Só posso depois das 15h, por causa do meu turno atual.'
  };
})(window.VO = window.VO || {});
