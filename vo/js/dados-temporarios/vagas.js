/* ==========================================================================
   DADOS TEMPORÁRIOS: VAGAS
   O que trata: vagas das empresas de teste, em vários estados e idades.
   Onde é usado: vagas do profissional e do recrutador; candidatos; Inícios.
   O que se pode mudar: os registos em baixo; retirar ao ligar a base de dados
                 (tabela vaga).
   Nota: salário em kwanzas; nulo significa "A combinar". "destaques" aponta para as
         posições dos requisitos mais importantes.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dadosTemporarios = VO.dadosTemporarios || {};
  var datas = D.datas;

  /* Monta uma vaga */
  function vaga(id, empresa, d) {
    return {
      id: id, empresa_id: empresa, titulo: d.titulo, descricao: d.descricao,
      requisitos: d.requisitos, destaques: d.destaques || [],
      numero_vagas: d.numero_vagas, local: d.local, regime: d.regime, contrato: d.contrato,
      salario: d.salario || null, prazo: d.prazo, estado: d.estado,
      criada_em: d.criada_em, editada_em: d.criada_em, alteracoes: [],
      cancelada_em: d.cancelada_em || null, motivo_cancelamento: d.motivo_cancelamento || null
    };
  }

  var LUANDA = { provincia: 'Luanda', municipio: 'Ingombota' };
  var BENGUELA = { provincia: 'Benguela', municipio: 'Benguela' };

  /* Registo das vagas (tabela vaga) */
  D.vaga = [
    /* Kubico Tecnologia (verificada) */
    vaga(1, 1, {
      titulo: 'Técnico de Suporte Informático',
      descricao: 'Apoio a utilizadores de empresas clientes, manutenção de equipamentos e instalação de redes simples. Trabalho em Luanda, com deslocações ocasionais aos clientes.',
      requisitos: ['Formação em informática ou experiência comprovada', 'Conhecimento de redes simples', 'Atendimento a utilizadores com paciência e clareza'],
      destaques: [0], numero_vagas: 2, local: LUANDA, regime: 'presencial', contrato: 'efetivo', salario: null,
      prazo: datas.diaEmDias(20), estado: 'aberta', criada_em: datas.haDias(1)
    }),
    vaga(2, 1, {
      titulo: 'Programador Web',
      descricao: 'Desenvolvimento e manutenção de sites e sistemas simples para clientes de pequeno e médio tamanho. Trabalho híbrido: três dias no escritório.',
      requisitos: ['HTML, CSS e JavaScript', 'Habituação a trabalhar com prazos', 'Portefólio de trabalhos feitos'],
      destaques: [0], numero_vagas: 1, local: LUANDA, regime: 'hibrido', contrato: 'termo_certo', salario: 250000,
      prazo: datas.diaEmDias(30), estado: 'aberta', criada_em: datas.haDias(12)
    }),
    vaga(3, 1, {
      titulo: 'Assistente Administrativo',
      descricao: 'Organização de ficheiros, atendimento telefónico e apoio à facturação do escritório.',
      requisitos: ['Experiência em escritório', 'Domínio de Excel e Word', 'Sentido de organização'],
      numero_vagas: 1, local: LUANDA, regime: 'presencial', contrato: 'efetivo', salario: 180000,
      prazo: datas.diaEmDias(-4), estado: 'fechada', criada_em: datas.haDias(25)
    }),
    vaga(7, 1, {
      titulo: 'Técnico de Redes',
      descricao: 'Configuração de redes de pequenas empresas, cabeamento estruturado e manutenção de servidores.',
      requisitos: ['Experiência com redes', 'Leitura de esquemas de cabeamento'],
      numero_vagas: 1, local: LUANDA, regime: 'presencial', contrato: 'efetivo', salario: null,
      prazo: datas.diaEmDias(-8), estado: 'fechada', criada_em: datas.haDias(30)
    }),
    /* Sabores da Ilha (verificada) */
    vaga(4, 2, {
      titulo: 'Cozinheiro(a)',
      descricao: 'Preparação do menu regional e pratos do dia, em equipa de quatro pessoas na cozinha.',
      requisitos: ['Experiência mínima de três anos em cozinha', 'Conhecimento de higiene alimentar'],
      destaques: [0], numero_vagas: 1, local: BENGUELA, regime: 'presencial', contrato: 'efetivo', salario: null,
      prazo: datas.diaEmDias(15), estado: 'aberta', criada_em: datas.haDias(6)
    }),
    vaga(5, 2, {
      titulo: 'Empregado(a) de Mesa',
      descricao: 'Serviço de mesa em equipa de seis pessoas, em turnos de dia e de noite.',
      requisitos: ['Experiência em restauração', 'Apresentação cuidada'],
      numero_vagas: 3, local: BENGUELA, regime: 'presencial', contrato: 'termo_certo', salario: null,
      prazo: datas.diaEmDias(10), estado: 'cancelada', criada_em: datas.haDias(5),
      motivo_cancelamento: 'A empresa adiou o reforço da equipa para o próximo trimestre.', cancelada_em: datas.haDias(1)
    }),
    vaga(6, 2, {
      titulo: 'Rececionista de Hotel',
      descricao: 'Receção de hóspedes, reservas e atendimento telefónico, com turno de noite.',
      requisitos: ['Experiência em receção ou atendimento', 'Boa apresentação e pontualidade'],
      destaques: [0], numero_vagas: 1, local: BENGUELA, regime: 'presencial', contrato: 'termo_certo', salario: 180000,
      prazo: datas.diaEmDias(9), estado: 'aberta', criada_em: datas.haDias(3)
    }),
    /* Empresas por verificar: vagas preparadas, ainda não publicadas */
    vaga(8, 3, {
      titulo: 'Pedreiro',
      descricao: 'Trabalhos de alvenaria e betonagem em obra de habitação no Huambo.',
      requisitos: ['Experiência mínima de dois anos em obra', 'Disponibilidade para começar já'],
      numero_vagas: 4, local: { provincia: 'Huambo', municipio: 'Huambo' }, regime: 'presencial', contrato: 'termo_certo',
      prazo: datas.diaEmDias(25), estado: 'rascunho', criada_em: datas.haDias(2)
    }),
    vaga(9, 4, {
      titulo: 'Professor(a) de Ensino Primário',
      descricao: 'Regência de uma turma de terceiro ano, de manhã.',
      requisitos: ['Formação para o ensino primário', 'Experiência com crianças'],
      numero_vagas: 1, local: { provincia: 'Huíla', municipio: 'Lubango' }, regime: 'presencial', contrato: 'efetivo',
      salario: 150000, prazo: datas.diaEmDias(18), estado: 'rascunho', criada_em: datas.haDias(1)
    })
  ];
})(window.VO = window.VO || {});
