/* ==========================================================================
   DADOS TEMPORÁRIOS: CATÁLOGO
   O que trata: áreas, profissões e habilidades do seletor inteligente, e as listas
                 fixas de escolha (anos de experiência, disponibilidade, formação, contrato).
   Onde é usado: seletor inteligente, passos, formulários de vaga e filtros.
   O que se pode mudar: acrescentar ou corrigir profissões e habilidades; retirar ao
                 ligar a base de dados.
   Nota: as 10 áreas iniciais foram indicadas pelo projeto; profissões e habilidades
                 são uma lista inicial a completar.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dadosTemporarios = VO.dadosTemporarios || {};

  /* Áreas com as suas profissões e habilidades */
  var areas = [
    { id: 'tecnologia', nome: 'Tecnologia',
      profissoes: ['Técnico de Suporte Informático', 'Programador', 'Desenvolvedor Web', 'Técnico de Redes', 'Técnico de Sistemas', 'Técnico de Telecomunicações', 'Web Designer'],
      habilidades: ['Redes', 'Windows', 'Atendimento ao cliente', 'HTML e CSS', 'JavaScript', 'Instalação de programas', 'Manutenção de computadores', 'Excel', 'Suporte técnico', 'Linux', 'SQL', 'Cabeamento'] },
    { id: 'design-multimedia', nome: 'Design e Multimédia',
      profissoes: ['Designer Gráfico', 'Editor de Vídeo', 'Fotógrafo', 'Community Manager', 'Ilustrador', 'Motion Designer'],
      habilidades: ['Adobe Photoshop', 'Illustrator', 'Premiere Pro', 'Canva', 'Fotografia', 'Edição de vídeo', 'Desenho', 'Redação para redes sociais', 'Figma'] },
    { id: 'administracao', nome: 'Administração',
      profissoes: ['Assistente Administrativo', 'Rececionista', 'Secretário', 'Gestor de Escritório', 'Assistente de Recursos Humanos', 'Arquivista', 'Assistente Executivo'],
      habilidades: ['Excel', 'Word', 'Organização de ficheiros', 'Atendimento telefónico', 'Escrita profissional', 'PowerPoint', 'Gestão de agenda', 'Facturação'] },
    { id: 'contabilidade-financas', nome: 'Contabilidade e Finanças',
      profissoes: ['Contabilista', 'Assistente Contábil', 'Caixa', 'Tesoureiro', 'Assistente Financeiro', 'Auditor', 'Bancário'],
      habilidades: ['Contabilidade geral', 'Excel avançado', 'Facturação', 'Impostos', 'Conciliação bancária', 'Software contabilístico', 'Orçamentação'] },
    { id: 'saude', nome: 'Saúde',
      profissoes: ['Enfermeiro', 'Auxiliar de Saúde', 'Farmacêutico', 'Técnico de Laboratório', 'Fisioterapeuta', 'Agente de Saúde Comunitário'],
      habilidades: ['Primeiros socorros', 'Farmacologia', 'Electrocardiograma', 'Higiene hospitalar', 'Atendimento ao paciente', 'Vacinação'] },
    { id: 'educacao', nome: 'Educação',
      profissoes: ['Professor de Ensino Primário', 'Professor de Ensino Secundário', 'Educador de Infância', 'Formador', 'Professor de Apoio', 'Coordenador Pedagógico'],
      habilidades: ['Planificação de aulas', 'Pedagogia', 'Gestão de sala', 'Língua Portuguesa', 'Matemática', 'Avaliação de aprendizagem', 'Educação de adultos'] },
    { id: 'construcao', nome: 'Construção',
      profissoes: ['Pedreiro', 'Carpinteiro', 'Eletricista', 'Canalizador', 'Pintor', 'Soldador', 'Engenheiro Civil', 'Projetista', 'Encarregado de Obras'],
      habilidades: ['Alvenaria', 'Betonagem', 'Instalações eléctricas', 'Canalização', 'Leitura de desenhos', 'Soldadura', 'Segurança no trabalho', 'Serralharia'] },
    { id: 'comercio-vendas', nome: 'Comércio e Vendas',
      profissoes: ['Vendedor', 'Gerente de Loja', 'Assistente de Vendas', 'Caixa de Supermercado', 'Promotor de Vendas', 'Comerciante', 'Representante Comercial'],
      habilidades: ['Atendimento ao cliente', 'Caixa e pagamentos', 'Arrumamento de loja', 'Negociação', 'Técnicas de venda', 'Gestão de stock', 'Referenciamento de produtos'] },
    { id: 'hotelaria', nome: 'Hotelaria',
      profissoes: ['Cozinheiro', 'Empregado de Mesa', 'Rececionista de Hotel', 'Camareiro', 'Barman', 'Pasteleiro', 'Chefe de Cozinha'],
      habilidades: ['Higiene alimentar', 'Cozinha regional angolana', 'Serviço de mesa', 'Preparação de cocktails', 'Limpeza de quartos', 'Atendimento a hóspedes', 'Pastelaria'] },
    { id: 'transportes', nome: 'Transportes',
      profissoes: ['Motorista de Ligeiros', 'Motorista de Pesados', 'Mecânico Automóvel', 'Cobrador', 'Estafeta de Entregas', 'Despachante'],
      habilidades: ['Carta de condução pesados', 'Mecânica geral', 'Planeamento de rotas', 'Manutenção de veículos', 'Atendimento a passageiros', 'Carga e descarga'] }
  ];

  /* Listas fixas de escolha: valor → texto que aparece */
  var opcoes = {
    anos_experiencia: [
      { valor: 'ainda_nao', texto: 'Ainda não tenho' },
      { valor: 'menos_1', texto: 'Menos de 1 ano' },
      { valor: '1_2', texto: '1 a 2 anos' },
      { valor: '3_5', texto: '3 a 5 anos' },
      { valor: '6_10', texto: '6 a 10 anos' },
      { valor: 'mais_10', texto: 'Mais de 10 anos' }
    ],
    disponibilidade: [
      { valor: 'freelance', texto: 'Freelance' },
      { valor: 'tempo_integral', texto: 'Tempo integral' },
      { valor: 'tempo_parcial', texto: 'Tempo parcial' }
    ],
    nivel_formacao: [
      { valor: 'formacao_profissional', texto: 'Formação profissional' },
      { valor: 'ensino_secundario', texto: 'Ensino secundário' },
      { valor: 'licenciatura', texto: 'Licenciatura' },
      { valor: 'mestrado', texto: 'Mestrado ou superior' }
    ],
    regime: [
      { valor: 'presencial', texto: 'Presencial' },
      { valor: 'remoto', texto: 'Remoto' },
      { valor: 'hibrido', texto: 'Híbrido' }
    ],
    contrato: [
      { valor: 'efetivo', texto: 'Contrato sem termo (efetivo)' },
      { valor: 'termo_certo', texto: 'Contrato a termo certo' },
      { valor: 'estagio', texto: 'Estágio profissional' },
      { valor: 'prestacao_servicos', texto: 'Prestação de serviços' }
    ],
    nivel_idioma: [
      { valor: 'basico', texto: 'Básico' },
      { valor: 'intermedio', texto: 'Intermédio' },
      { valor: 'avancado', texto: 'Avançado' },
      { valor: 'nativo', texto: 'Língua materna' }
    ],
    tipo_experiencia: [
      { valor: 'efetivo', texto: 'Contrato sem termo' },
      { valor: 'termo_certo', texto: 'Contrato a termo' },
      { valor: 'estagio', texto: 'Estágio' },
      { valor: 'freelance', texto: 'Freelance' }
    ]
  };

  /* Texto de uma lista fixa a partir do valor guardado */
  function textoDe(lista, valor) {
    var encontrado = (opcoes[lista] || []).filter(function (o) { return o.valor === valor; })[0];
    return encontrado ? encontrado.texto : valor;
  }

  /* Todas as profissoes do catalogo (sem repeticoes) */
  function todasProfissoes() {
    var todas = [];
    areas.forEach(function (a) { a.profissoes.forEach(function (p) { if (todas.indexOf(p) === -1) { todas.push(p); } }); });
    return todas;
  }

  /* Todas as habilidades do catalogo (sem repeticoes) */
  function todasHabilidades() {
    var todas = [];
    areas.forEach(function (a) { a.habilidades.forEach(function (h) { if (todas.indexOf(h) === -1) { todas.push(h); } }); });
    return todas;
  }

  /* Exportação */
  D.catalogo = { areas: areas, opcoes: opcoes, textoDe: textoDe, todasProfissoes: todasProfissoes, todasHabilidades: todasHabilidades };
})(window.VO = window.VO || {});
