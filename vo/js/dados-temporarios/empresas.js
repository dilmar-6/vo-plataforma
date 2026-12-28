/* ==========================================================================
   DADOS TEMPORÁRIOS: EMPRESAS
   O que trata: empresas dos recrutadores de teste e o estado da verificação.
   Onde é usado: passos e ambiente do recrutador; página da empresa para o profissional.
   O que se pode mudar: os registos em baixo; retirar ao ligar a base de dados
                 (tabela empresa).
   Campos para além da tabela proposta (a confirmar com a equipa): estado_verificacao,
           nome_recrutador, contacto_recrutador, profissionais_procura, seguidores.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dadosTemporarios = VO.dadosTemporarios || {};
  var datas = D.datas;

  /* Registo das empresas (tabela empresa: id, recrutador_id, nome, nif, area, localizacao, logotipo, verificada) */
  D.empresa = [
    {
      id: 1, recrutador_id: 13, nome: 'Kubico Tecnologia, Lda.', nif: '541718326', area: 'Tecnologia',
      localizacao: { provincia: 'Luanda', municipio: 'Ingombota' }, logotipo: null,
      verificada: true, estado_verificacao: 'verificada', verificada_em: datas.haDias(35), criada_em: datas.haDias(40),
      nome_recrutador: 'Ernesto Kiwewe', contacto_recrutador: 'recrutador@kubico.ao',
      profissionais_procura: ['Técnico de Suporte Informático', 'Programador', 'Técnico de Redes'],
      apresentacao: 'Empresa de serviços informáticos em Luanda: suporte a empresas, redes e desenvolvimento de sistemas.',
      seguidores: [1, 5], pronto: true, passo_atual: 7, passos_concluidos: [1, 2, 3, 4, 5, 6, 7], boas_vindas_vistas: 5
    },
    {
      id: 2, recrutador_id: 14, nome: 'Sabores da Ilha, Lda.', nif: '541720418', area: 'Hotelaria',
      localizacao: { provincia: 'Benguela', municipio: 'Benguela' }, logotipo: null,
      verificada: true, estado_verificacao: 'verificada', verificada_em: datas.haDias(44), criada_em: datas.haDias(49),
      nome_recrutador: 'Vanessa Kituxe', contacto_recrutador: '923556677',
      profissionais_procura: ['Cozinheiro', 'Empregado de Mesa', 'Rececionista de Hotel'],
      apresentacao: 'Restaurante familiar na beira-mar de Benguela, com doze anos de serviço.',
      seguidores: [2, 8], pronto: true, passo_atual: 7, passos_concluidos: [1, 2, 3, 4, 5, 6, 7], boas_vindas_vistas: 5
    },
    {
      id: 3, recrutador_id: 15, nome: 'Massangue Construção, Lda.', nif: '541733902', area: 'Construção',
      localizacao: { provincia: 'Huambo', municipio: 'Huambo' }, logotipo: null,
      verificada: false, estado_verificacao: 'em_verificacao', verificada_em: null, criada_em: datas.haDias(4),
      nome_recrutador: 'Francisco Camuenho', contacto_recrutador: 'rh@massangue.ao',
      profissionais_procura: ['Pedreiro', 'Carpinteiro', 'Encarregado de Obras'],
      apresentacao: 'Empreiteira de edifícios de habitação no planalto.',
      seguidores: [], pronto: true, passo_atual: 7, passos_concluidos: [1, 2, 3, 4, 5, 6, 7], boas_vindas_vistas: 0
    },
    {
      id: 4, recrutador_id: 16, nome: 'Escola Futuro Brilhante', nif: '541740117', area: 'Educação',
      localizacao: { provincia: 'Huíla', municipio: 'Lubango' }, logotipo: null,
      verificada: false, estado_verificacao: 'em_verificacao', verificada_em: null, criada_em: datas.haDias(3),
      nome_recrutador: 'Domingas Bengue', contacto_recrutador: '923667788',
      profissionais_procura: ['Professor de Ensino Primário', 'Educador de Infância'],
      apresentacao: 'Escola primária privada com cento e vinte alunos.',
      seguidores: [], pronto: true, passo_atual: 7, passos_concluidos: [1, 2, 3, 4, 5, 6, 7], boas_vindas_vistas: 0
    }
  ];
})(window.VO = window.VO || {});
