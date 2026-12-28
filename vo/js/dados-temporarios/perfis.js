/* ==========================================================================
   DADOS TEMPORÁRIOS: PERFIS
   O que trata: perfis dos profissionais de teste e as suas experiências, formações,
                 idiomas e projetos (tabelas perfil, experiencia, formacao, idioma, projeto).
   Onde é usado: serviço de dados (semeado no primeiro arranque); passos e ambiente
                 do profissional; candidatos do recrutador.
   O que se pode mudar: os registos em baixo; retirar ao ligar a base de dados.
   Campos: públicos → nome, nome de utilizador, província, município, área, profissão,
           habilidades, experiência, formação, idiomas, projetos, biografia, disponibilidade.
           privados → telefone, e-mail, data de nascimento, candidaturas e CV.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dadosTemporarios = VO.dadosTemporarios || {};
  var datas = D.datas;

  /* Passos 1 a 13 todos concluídos */
  var PASSOS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

  /* Monta um perfil pronto, com os campos do documento */
  function perfil(id, utilizador, d) {
    return {
      id: id,
      utilizador_id: utilizador,
      nome: d.nome,
      nome_utilizador: d.nome_utilizador,
      data_nascimento: d.data_nascimento,
      provincia: d.provincia,
      municipio: d.municipio,
      foto: null,
      area: d.area,
      profissao: d.profissao,
      habilidades: d.habilidades,
      disponibilidade: d.disponibilidade,
      biografia: d.biografia || '',
      cv: null,
      anos_experiencia: d.anos_experiencia,
      tem_formacao: !!d.tem_formacao,
      vagas_de_interesse: d.vagas_de_interesse,
      empresas_seguidas: d.empresas_seguidas || [],
      pronto: true,
      passo_atual: 13,
      passos_concluidos: PASSOS.slice(),
      perfil_completo_em: datas.haDias(d.dias),
      boas_vindas_vistas: d.boas_vindas_vistas || 5
    };
  }

  /* Registo dos perfis (tabela perfil) */
  D.perfil = [
    perfil(1, 1, {
      nome: 'Ana Domingos', nome_utilizador: 'ana_domingos', data_nascimento: '1997-04-12',
      provincia: 'Luanda', municipio: 'Ingombota', area: 'Tecnologia', profissao: 'Técnico de Suporte Informático',
      habilidades: ['Redes', 'Windows', 'Atendimento ao cliente', 'Manutenção de computadores', 'Excel'],
      disponibilidade: 'tempo_integral', anos_experiencia: '3_5', tem_formacao: true,
      biografia: 'Técnica de suporte informático em Luanda. Gosto de explicar a informática de forma simples e de resolver problemas no dia a dia de quem precisa.',
      vagas_de_interesse: ['Técnico de Suporte Informático', 'Assistente Administrativo', 'Técnico de Redes'],
      empresas_seguidas: [1], dias: 39
    }),
    perfil(2, 2, {
      nome: 'Marta Chiwale', nome_utilizador: 'marta_chiwale', data_nascimento: '1995-11-02',
      provincia: 'Benguela', municipio: 'Benguela', area: 'Hotelaria', profissao: 'Cozinheiro',
      habilidades: ['Higiene alimentar', 'Cozinha regional angolana', 'Serviço de mesa'],
      disponibilidade: 'tempo_parcial', anos_experiencia: '6_10', tem_formacao: true,
      biografia: 'Cozinheira com dez anos de experiência em restaurantes de Benguela. Especialidade em cozinha regional angolana.',
      vagas_de_interesse: ['Cozinheiro', 'Chefe de Cozinha', 'Empregado de Mesa'],
      empresas_seguidas: [2], dias: 37
    }),
    perfil(3, 3, {
      nome: 'Ivo Quissanga', nome_utilizador: 'ivo_quissanga', data_nascimento: '2001-06-20',
      provincia: 'Huambo', municipio: 'Huambo', area: 'Construção', profissao: 'Pedreiro',
      habilidades: ['Alvenaria', 'Betonagem'], disponibilidade: 'freelance', anos_experiencia: 'ainda_nao', tem_formacao: false,
      vagas_de_interesse: ['Pedreiro', 'Serviços gerais de construção'],
      empresas_seguidas: [], dias: 1, boas_vindas_vistas: 0
    }),
    perfil(4, 4, {
      nome: 'Luzia Muenho', nome_utilizador: 'luzia_muenho', data_nascimento: '1999-01-15',
      provincia: 'Huíla', municipio: 'Lubango', area: 'Comércio e Vendas', profissao: 'Vendedor',
      habilidades: ['Atendimento ao cliente', 'Caixa e pagamentos'], disponibilidade: 'tempo_integral',
      anos_experiencia: '1_2', tem_formacao: false, vagas_de_interesse: ['Vendedor', 'Caixa de Supermercado'],
      empresas_seguidas: [], dias: 1, boas_vindas_vistas: 0
    }),
    perfil(5, 5, {
      nome: 'Adão Kamulete', nome_utilizador: 'adao_kamulete', data_nascimento: '1994-08-30',
      provincia: 'Luanda', municipio: 'Cazenga', area: 'Tecnologia', profissao: 'Técnico de Redes',
      habilidades: ['Redes', 'Cabeamento', 'Linux', 'Manutenção de computadores'],
      disponibilidade: 'tempo_integral', anos_experiencia: '3_5', tem_formacao: true,
      biografia: 'Técnico de redes com experiência em cabeamento de escritórios e manutenção de servidores de pequenas empresas.',
      vagas_de_interesse: ['Técnico de Redes', 'Técnico de Suporte Informático'],
      empresas_seguidas: [1], dias: 59
    }),
    perfil(6, 6, {
      nome: 'Pedro Capitango', nome_utilizador: 'pedro_capitango', data_nascimento: '1988-02-09',
      provincia: 'Benguela', municipio: 'Lobito', area: 'Comércio e Vendas', profissao: 'Vendedor',
      habilidades: ['Negociação', 'Atendimento ao cliente', 'Gestão de stock'],
      disponibilidade: 'tempo_integral', anos_experiencia: 'mais_10', tem_formacao: true,
      biografia: 'Vendedor com mais de dez anos de experiência em lojas de Lobito.',
      vagas_de_interesse: ['Vendedor', 'Gerente de Loja'], dias: 54
    }),
    perfil(7, 7, {
      nome: 'Moisés Quivinda', nome_utilizador: 'moises_quivinda', data_nascimento: '2002-12-05',
      provincia: 'Huambo', municipio: 'Caála', area: 'Construção', profissao: 'Carpinteiro',
      habilidades: ['Leitura de desenhos', 'Segurança no trabalho'], disponibilidade: 'freelance',
      anos_experiencia: 'menos_1', tem_formacao: true, vagas_de_interesse: ['Carpinteiro', 'Pedreiro'],
      dias: 29
    }),
    perfil(8, 8, {
      nome: 'Suraia Kiala', nome_utilizador: 'suraia_kiala', data_nascimento: '1996-05-22',
      provincia: 'Luanda', municipio: 'Viana', area: 'Administração', profissao: 'Rececionista',
      habilidades: ['Atendimento telefónico', 'Gestão de agenda', 'Escrita profissional'],
      disponibilidade: 'tempo_integral', anos_experiencia: '1_2', tem_formacao: true,
      vagas_de_interesse: ['Rececionista', 'Rececionista de Hotel', 'Assistente Administrativo'],
      empresas_seguidas: [2], dias: 24
    })
  ];

  /* Experiências (tabela experiencia: perfil_id, funcao, tipo, local, inicio, fim, descricao) */
  D.experiencia = [
    { id: 1, perfil_id: 1, funcao: 'Técnica de Suporte Informático', tipo: 'efetivo', local: 'Multiserviços Luanda', inicio: '2021-03', fim: null, descricao: 'Apoio a utilizadores, manutenção de equipamentos e instalação de redes simples.' },
    { id: 2, perfil_id: 1, funcao: 'Estagiária de Informática', tipo: 'estagio', local: 'Instituto Técnico de Luanda', inicio: '2020-02', fim: '2021-01', descricao: 'Instalação de programas e inventário de equipamento.' },
    { id: 3, perfil_id: 2, funcao: 'Cozinheira', tipo: 'efetivo', local: 'Restaurante Kissuma, Benguela', inicio: '2015-01', fim: null, descricao: 'Preparação de pratos regionais e organização da cozinha.' },
    { id: 4, perfil_id: 5, funcao: 'Técnico de Redes', tipo: 'efetivo', local: 'NetSpace Luanda', inicio: '2019-06', fim: null, descricao: 'Cabeamento estruturado e configuração de redes de pequenas empresas.' }
  ];

  /* Formações (tabela formacao: perfil_id, nivel, curso, instituicao, ano) */
  D.formacao = [
    { id: 1, perfil_id: 1, nivel: 'formacao_profissional', curso: 'Técnico de Informática', instituicao: 'Instituto Técnico de Luanda', ano: '2019' },
    { id: 2, perfil_id: 2, nivel: 'formacao_profissional', curso: 'Cozinha e Pastelaria', instituicao: 'Escola de Hotelaria de Benguela', ano: '2014' },
    { id: 3, perfil_id: 5, nivel: 'licenciatura', curso: 'Engenharia Informática', instituicao: 'Universidade de Luanda', ano: '2018' },
    { id: 4, perfil_id: 6, nivel: 'ensino_secundario', curso: 'Ensino secundário', instituicao: 'Escola do Lobito', ano: '2007' },
    { id: 5, perfil_id: 7, nivel: 'formacao_profissional', curso: 'Carpintaria', instituicao: 'Centro de Formação do Huambo', ano: '2021' },
    { id: 6, perfil_id: 8, nivel: 'ensino_secundario', curso: 'Ensino secundário', instituicao: 'Escola de Viana', ano: '2016' }
  ];

  /* Idiomas (tabela idioma: perfil_id, nome, nivel) */
  D.idioma = [
    { id: 1, perfil_id: 1, nome: 'Português', nivel: 'nativo' },
    { id: 2, perfil_id: 1, nome: 'Inglês', nivel: 'intermedio' },
    { id: 3, perfil_id: 1, nome: 'Francês', nivel: 'basico' },
    { id: 4, perfil_id: 2, nome: 'Português', nivel: 'nativo' },
    { id: 5, perfil_id: 2, nome: 'Inglês', nivel: 'basico' },
    { id: 6, perfil_id: 5, nome: 'Português', nivel: 'nativo' },
    { id: 7, perfil_id: 5, nome: 'Inglês', nivel: 'avancado' },
    { id: 8, perfil_id: 6, nome: 'Português', nivel: 'nativo' },
    { id: 9, perfil_id: 6, nome: 'Umbundu', nivel: 'nativo' }
  ];

  /* Projetos (tabela projeto: perfil_id, titulo, descricao, ligacao) */
  D.projeto = [
    { id: 1, perfil_id: 1, titulo: 'Rede de uma escola primária', descricao: 'Instalação de rede e de dez computadores numa escola de Ingombota.', ligacao: null },
    { id: 2, perfil_id: 5, titulo: 'Inventário de rede', descricao: 'Mapa de equipamentos e ligações de um escritório de oitenta postos.', ligacao: null }
  ];
})(window.VO = window.VO || {});
