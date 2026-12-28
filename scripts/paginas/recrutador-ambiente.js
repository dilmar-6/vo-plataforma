/* ==========================================================================
   AMBIENTE DO RECRUTADOR (definições para scripts/gerar-paginas.js)
   O que trata: os ecrãs de que o recrutador dispõe depois de criar a empresa — Início,
                 Vagas (lista, criar ou editar, ficha), Candidatos (lista e ficha),
                 Entrevistas (lista e marcação), Perfil e Notificações.
   Regras: o conteúdo vem dos serviços em js/servicos/; esta página só traz a armação.
   ========================================================================== */

/* Ícone decorativo */
const icone = (n, classe) => '<span class="vo-icone' + (classe ? ' ' + classe : '') + '" data-icone="' + n + '" aria-hidden="true"></span>';

/* Ligação estática para outro ecrã, escrita em caminho relativo */
const para = (de, rota, consulta) => {
  const n = de.split('/').length + 1;
  return '../'.repeat(n) + 'paginas/' + rota + '/index.html' + (consulta ? '?' + consulta : '');
};

/* Tudo o que é comum aos ecrãs do ambiente */
const base = { molde: 'interno', acesso: 'recrutador', tipo: 'recrutador', css: ['css/paginas/recrutador/ambiente.css'] };

/* Cabeçalho da página com texto fixo */
const cabecalhoFixo = (titulo, texto, acoes) =>
  '  <header class="vo-cabecalho-pagina">\n' +
  '    <div class="vo-cabecalho-pagina__texto">\n' +
  '      <h1 class="vo-titulo-pagina">' + titulo + '</h1>\n' +
  (texto ? '      <p class="vo-texto vo-texto--secundario">' + texto + '</p>\n' : '') +
  '    </div>\n' +
  (acoes ? '    <div class="vo-fileira vo-fileira--apertada">' + acoes + '</div>\n' : '') +
  '  </header>\n\n';

/* Zona de avisos, escondida até haver algo a dizer */
const alerta = '  <div data-alerta hidden></div>\n\n';

/* Secção de uma página */
const seccao = (id, titulo, texto, acao) =>
  '  <section class="vo-seccao" aria-labelledby="' + id + '-titulo">\n' +
  '    <div class="vo-seccao__cabecalho">\n      <div class="vo-fileira vo-fileira--entre">\n' +
  '        <h2 class="vo-titulo-seccao" id="' + id + '-titulo">' + titulo + '</h2>\n' +
  (acao ? '        ' + acao + '\n' : '') +
  '      </div>\n' +
  (texto ? '      <p class="vo-texto vo-texto--secundario">' + texto + '</p>\n' : '') +
  '    </div>\n' +
  '    <div data-zona="' + id + '"></div>\n  </section>\n\n';

/* Abas com filtro */
const abas = (rota, itens) =>
  '  <nav class="vo-abas" aria-label="Filtro" data-abas="' + rota + '">\n' +
  itens.map(function (i) { return '    <a href="' + para(rota, rota, i.valor ? 'filtro=' + i.valor : '') + '" data-aba="' + i.valor + '">' + i.texto + '</a>\n'; }).join('') +
  '  </nav>\n\n';

/* Campo de texto */
const campoTexto = (nome, rotuloTexto, tipo, opcoes) => {
  opcoes = opcoes || {};
  return '    <div class="vo-campo">\n' +
  '      <label class="vo-campo__rotulo vo-rotulo" for="' + nome + '">' + rotuloTexto + (opcoes.opcional ? ' <span class="vo-campo__opcional">(opcional)</span>' : '') + '</label>\n' +
  '      <input class="vo-controlo' + (opcoes.numeros ? ' vo-numeros' : '') + '" id="' + nome + '" name="' + nome + '" type="' + (tipo || 'text') + '"' +
  (opcoes.maxlength ? ' maxlength="' + opcoes.maxlength + '"' : '') + (opcoes.atributos || '') + (opcoes.opcional ? '' : ' required') + '>\n' +
  (opcoes.ajuda ? '      <p class="vo-ajuda" id="' + nome + '-ajuda">' + opcoes.ajuda + '</p>\n' : '') +
  '    </div>\n';
};

/* Campo de escolha (as opções são postas pelo comportamento da página) */
const campoEscolha = (nome, rotuloTexto, opcional, opcoes) =>
  '    <div class="vo-campo vo-select">\n' +
  '      <label class="vo-campo__rotulo vo-rotulo" for="' + nome + '">' + rotuloTexto + (opcional ? ' <span class="vo-campo__opcional">(opcional)</span>' : '') + '</label>\n' +
  '      <select class="vo-controlo" id="' + nome + '" name="' + nome + '" data-opcoes="' + (opcoes || '') + '"' + (opcional ? '' : ' required') + '>\n        <option value="">Escolha</option>\n      </select>\n' + icone('seta-baixo', 'vo-select__seta') + '\n    </div>\n';

module.exports = [
  Object.assign({}, base, {
    /* ── Início ──────────────────────────────────────────────────────────── */
    rota: 'recrutador/inicio', titulo: 'Início', ativo: 'inicio', extras: ['mascote'],
    trata: 'o Início do recrutador: estado da verificação, "Criar primeira vaga", números e últimos candidatos, com sugestão de profissionais por área.',
    descricao: 'O seu Início na VO: verificação, vagas, candidatos e entrevistas.',
    js: ['js/paginas/recrutador/inicio.js'],
    corpo:
      '  <header class="vo-cabecalho-pagina">\n    <div class="vo-cabecalho-pagina__texto" data-pagina-cabecalho="inicio"></div>\n' +
      '    <div class="vo-fileira vo-fileira--apertada"><a class="vo-botao vo-botao--principal" data-link-nova>' + icone('adicionar') + 'Criar vaga</a></div>\n  </header>\n\n' +
      alerta +
      seccao('verificacao', 'Verificação da empresa', '') +
      seccao('numeros', 'Números', '', '<a class="vo-botao vo-botao--secundario vo-botao--pequeno" data-link-candidatos>' + icone('utilizadores') + 'Ver candidatos</a>') +
      seccao('candidatos', 'Últimos candidatos', '', '<a class="vo-ligacao" data-link-candidatos>Ver todos</a>') +
      seccao('sugestoes', 'Profissionais na área da empresa', 'Perfis públicos de profissionais da área da empresa e das profissões que procura.')
  }),

  Object.assign({}, base, {
    /* ── Vagas (lista) ───────────────────────────────────────────────────── */
    rota: 'recrutador/vagas', titulo: 'Vagas', ativo: 'vagas', extras: ['mascote'],
    trata: 'a lista das vagas da empresa, com o estado de cada uma e o número de candidaturas.',
    descricao: 'As vagas da sua empresa na VO.',
    js: ['js/paginas/recrutador/vagas.js'],
    corpo:
      cabecalhoFixo('As vagas da empresa', 'Crie, edite, publique ou feche. O recrutador destaca os requisitos mais importantes.',
        '<a class="vo-botao vo-botao--principal" data-link-nova>' + icone('adicionar') + 'Criar vaga</a>') +
      alerta +
      abas('recrutador/vagas', [{ valor: '', texto: 'Todas' }, { valor: 'aberta', texto: 'Abertas' }, { valor: 'rascunho', texto: 'Preparadas' }, { valor: 'outras', texto: 'Fechadas e canceladas' }]) +
      '  <div data-zona="lista"></div>\n'
  }),

  Object.assign({}, base, {
    /* ── Criar ou editar uma vaga ────────────────────────────────────────── */
    rota: 'recrutador/vagas/nova', titulo: 'Vaga', ativo: 'vagas', extras: ['mascote'],
    trata: 'criar uma vaga (ou editar): título, descrição, requisitos com destaques, número de vagas, local, modalidade, contrato, prazo e salário opcional.',
    descricao: 'Criar ou editar uma vaga na VO.',
    js: ['js/paginas/recrutador/vaga-formulario.js'],
    corpo:
      '  <header class="vo-cabecalho-pagina">\n    <div class="vo-cabecalho-pagina__texto" data-pagina-cabecalho="vaga"></div>\n  </header>\n\n' +
      '  <form class="vo-formulario" id="vaga-form" novalidate>\n' +
      alerta +
      '    <!-- Dados gerais -->\n' +
      campoTexto('titulo', 'Título da vaga', 'text', { maxlength: 80, atributos: ' autocomplete="off" placeholder="Por exemplo: Técnico de Suporte Informático"' }) +
      '    <div class="vo-campo">\n      <label class="vo-campo__rotulo vo-rotulo" for="descricao">Descrição</label>\n' +
      '      <textarea class="vo-controlo" id="descricao" name="descricao" rows="6" maxlength="1500" required aria-describedby="descricao-ajuda"></textarea>\n' +
      '      <p class="vo-ajuda" id="descricao-ajuda">O que se faz, com quem e onde. Até 1500 caracteres.</p>\n    </div>\n\n' +
      '    <!-- Requisitos: um por linha; os destacados aparecem primeiro aos candidatos -->\n' +
      '    <fieldset class="vo-campo" id="requisitos"><legend class="vo-campo__rotulo vo-rotulo">Requisitos</legend>\n' +
      '      <p class="vo-ajuda" id="requisitos-ajuda">Escreva um requisito em cada linha. Marque "Importante" nos que não podem faltar.</p>\n' +
      '      <div class="vo-pilha" data-requisitos aria-describedby="requisitos-ajuda"></div>\n' +
      '      <div><button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno" data-requisito-novo>' + icone('mais') + 'Acrescentar requisito</button></div>\n' +
      '      <p class="vo-nota" data-requisitos-bloco hidden role="note">' + icone('relogio') + '<span>Os requisitos só podem ser alterados nas primeiras 48 horas depois de a vaga ser criada. Ainda pode mudar a descrição e o prazo.</span></p>\n' +
      '    </fieldset>\n\n' +
      '    <div class="vo-campos vo-campos--par">\n' +
      campoTexto('numero_vagas', 'Número de vagas', 'number', { atributos: ' min="1" max="99" step="1" inputmode="numeric"' }) +
      campoTexto('salario', 'Salário (Kz)', 'number', { opcional: true, numeros: true, atributos: ' min="1" step="any" inputmode="decimal"', ajuda: 'Deixe vazio para "A combinar".' }) +
      '    </div>\n\n' +
      '    <div class="vo-campos vo-campos--par">\n' +
      '      <div class="vo-select vo-campo">\n        <label class="vo-campo__rotulo vo-rotulo" for="provincia">Província</label>\n' +
      '        <select class="vo-controlo" id="provincia" name="provincia"><option value="">Escolha uma província</option></select>' + icone('seta-baixo', 'vo-select__seta') + '\n      </div>\n' +
      '      <div class="vo-select vo-campo">\n        <label class="vo-campo__rotulo vo-rotulo" for="municipio">Município</label>\n' +
      '        <select class="vo-controlo" id="municipio" name="municipio"><option value="">Escolha primeiro a província</option></select>' + icone('seta-baixo', 'vo-select__seta') + '\n      </div>\n    </div>\n\n' +
      '    <div class="vo-campos vo-campos--par">\n' +
      campoEscolha('regime', 'Modalidade', false, 'regime') +
      campoEscolha('contrato', 'Tipo de contrato', false, 'contrato') +
      '    </div>\n\n' +
      campoTexto('prazo', 'Candidaturas até', 'date', { opcional: true, ajuda: 'Se não indicar, a vaga aceita candidaturas enquanto estiver aberta.' }) +
      '\n    <div class="vo-formulario__acoes">\n' +
      '      <button type="submit" class="vo-botao vo-botao--principal" data-ao-enviar="A guardar...">' + icone('enviar') + '<span data-rotulo-enviar>Publicar vaga</span></button>\n' +
      '      <a class="vo-botao vo-botao--secundario" data-voltar>' + icone('voltar') + 'Voltar às vagas</a>\n    </div>\n  </form>\n\n' +
      '  <div data-zona="sucesso" hidden></div>\n'
  }),

  Object.assign({}, base, {
    /* ── Ficha de uma vaga (para o recrutador) ───────────────────────────── */
    rota: 'recrutador/vagas/detalhe', titulo: 'Vaga', ativo: 'vagas', extras: ['dialogo'],
    trata: 'a ficha de uma vaga da empresa: dados, candidatos e ações — editar, publicar, fechar ou cancelar (com motivo).',
    descricao: 'Detalhes de uma vaga da sua empresa na VO.',
    js: ['js/paginas/recrutador/vaga-detalhe.js'],
    corpo: alerta + '  <div data-zona="vaga"></div>\n' + seccao('candidatos', 'Candidatos a esta vaga', '', '<a class="vo-ligacao" data-link-marcar>Marcar entrevista</a>')
  }),

  Object.assign({}, base, {
    /* ── Candidatos (lista) ──────────────────────────────────────────────── */
    rota: 'recrutador/candidatos', titulo: 'Candidatos', ativo: 'candidatos', extras: ['mascote'],
    trata: 'a lista de candidatos das vagas da empresa, por vaga e por estado; ninguém é excluído automaticamente.',
    descricao: 'Candidatos às vagas da sua empresa na VO.',
    js: ['js/paginas/recrutador/candidatos.js'],
    corpo:
      cabecalhoFixo('Candidatos', 'Toda a gente que se candidatou às vagas da empresa. A decisão é sempre sua.') +
      alerta +
      '  <form class="vo-filtros" data-filtro-form novalidate>\n' +
      '    <div class="vo-pesquisa vo-campo">\n      <label class="vo-rotulo vo-visualmente-oculto" for="termo">Procurar candidato</label>\n' +
      icone('pesquisa') + '      <input class="vo-controlo" type="search" id="termo" name="termo" placeholder="Nome do candidato" autocomplete="off">\n    </div>\n' +
      campoEscolha('vaga', 'Vaga', true, 'vagas') +
      campoEscolha('estado', 'Estado', true, 'estados') +
      '  </form>\n\n' +
      '  <div data-zona="lista"></div>\n'
  }),

  Object.assign({}, base, {
    /* ── Ficha de um candidato ───────────────────────────────────────────── */
    rota: 'recrutador/candidatos/detalhe', titulo: 'Candidato', ativo: 'candidatos', extras: ['dialogo'],
    trata: 'a ficha de um candidato: o perfil atual, o formulário e o CV enviados, o percurso, a entrevista e a decisão.',
    descricao: 'Detalhes de um candidato na VO.',
    js: ['js/paginas/recrutador/candidato-detalhe.js'],
    corpo: alerta + '  <div data-zona="candidato"></div>\n'
  }),

  Object.assign({}, base, {
    /* ── Entrevistas ──────────────────────────────────────────────────────── */
    rota: 'recrutador/entrevistas', titulo: 'Entrevistas', ativo: 'entrevistas', extras: ['mascote'],
    trata: 'a lista das entrevistas da empresa, por estado; responde-se a contrapropostas na ficha de cada candidato.',
    descricao: 'Entrevistas marcadas pela sua empresa na VO.',
    js: ['js/paginas/recrutador/entrevistas.js'],
    corpo:
      cabecalhoFixo('Entrevistas', 'Marque, veja a resposta do candidato e responda a contrapropostas. Não há chat nesta fase.',
        '<a class="vo-botao vo-botao--principal" data-link-nova>' + icone('calendario') + 'Marcar entrevista</a>') +
      alerta +
      abas('recrutador/entrevistas', [{ valor: '', texto: 'Todas' }, { valor: 'responder', texto: 'À espera de resposta' }, { valor: 'contraproposta', texto: 'Contrapropostas' }, { valor: 'confirmada', texto: 'Confirmadas' }, { valor: 'terminada', texto: 'Terminadas' }]) +
      '  <div data-zona="lista"></div>\n'
  }),

  Object.assign({}, base, {
    /* ── Marcar uma entrevista ────────────────────────────────────────────── */
    rota: 'recrutador/entrevistas/nova', titulo: 'Marcar entrevista', ativo: 'entrevistas',
    trata: 'marcar uma entrevista: candidato, data, hora e modalidade — presencial (morada) ou online (ligação).',
    descricao: 'Marcar uma entrevista na VO.',
    js: ['js/paginas/recrutador/entrevista-nova.js'],
    corpo:
      cabecalhoFixo('Marcar entrevista', 'O candidato recebe um aviso e pode aceitar, recusar ou propor outra data. Salário não se negoceia na plataforma.') +
      '  <form class="vo-formulario vo-estreito" id="entrevista-form" novalidate>\n' +
      alerta +
      campoEscolha('candidatura', 'Candidato', false, 'candidaturas') +
      '    <div class="vo-campos vo-campos--par">\n' +
      campoTexto('data', 'Data', 'date') +
      campoTexto('hora', 'Hora', 'time') +
      '    </div>\n' +
      '    <fieldset class="vo-campo">\n      <legend class="vo-campo__rotulo vo-rotulo">Modalidade</legend>\n' +
      '      <div class="vo-escolhas vo-escolhas--dois">\n' +
      '        <label class="vo-escolha"><input type="radio" name="modalidade" value="presencial" checked><span class="vo-verificacao__marca" aria-hidden="true">' + icone('check') + '</span><span class="vo-escolha__titulo">Presencial</span><span class="vo-escolha__texto">A empresa recebe o candidato numa morada.</span></label>\n' +
      '        <label class="vo-escolha"><input type="radio" name="modalidade" value="online"><span class="vo-verificacao__marca" aria-hidden="true">' + icone('check') + '</span><span class="vo-escolha__titulo">Online</span><span class="vo-escolha__texto">Por uma ligação (começa por https://).</span></label>\n' +
      '      </div>\n    </fieldset>\n' +
      '    <div class="vo-campo" data-modalidade="presencial">\n      <label class="vo-campo__rotulo vo-rotulo" for="morada_ou_ligacao">Morada da entrevista</label>\n' +
      '      <input class="vo-controlo" id="morada_ou_ligacao" name="morada_ou_ligacao" type="text" maxlength="160" placeholder="Rua, número, município, província">\n    </div>\n' +
      '    <div class="vo-campo" data-modalidade="online" hidden>\n      <label class="vo-campo__rotulo vo-rotulo" for="ligacao">Ligação da entrevista</label>\n' +
      '      <input class="vo-controlo" id="ligacao" name="ligacao" type="url" maxlength="200" placeholder="https://…">\n' +
      '      <p class="vo-ajuda" id="ligacao-ajuda">A ligação de uma chamada (Zoom, Meet, Teams…).</p>\n    </div>\n' +
      '    <div class="vo-formulario__acoes">\n' +
      '      <button type="submit" class="vo-botao vo-botao--principal" data-ao-enviar="A marcar...">' + icone('calendario') + 'Marcar entrevista</button>\n' +
      '      <a class="vo-botao vo-botao--secundario" data-voltar>' + icone('voltar') + 'Voltar</a>\n    </div>\n  </form>\n\n' +
      '  <div data-zona="sucesso" hidden></div>\n'
  }),

  Object.assign({}, base, {
    /* ── Perfil da empresa ────────────────────────────────────────────────── */
    rota: 'recrutador/perfil', titulo: 'Perfil', ativo: 'perfil', extras: ['mascote'],
    trata: 'a empresa como os profissionais a veem, o estado da verificação e a edição de cada ponto.',
    descricao: 'O perfil da sua empresa na VO.',
    js: ['js/paginas/recrutador/perfil.js'],
    corpo: alerta + '  <div data-zona="perfil"></div>\n'
  }),

  Object.assign({}, base, {
    /* ── Notificações ─────────────────────────────────────────────────────── */
    rota: 'recrutador/notificacoes', titulo: 'Notificações', ativo: '', extras: ['mascote'],
    trata: 'os avisos recebidos — novos candidatos, respostas às entrevistas —, o mais recente primeiro.',
    descricao: 'As suas notificações na VO.',
    js: ['js/paginas/recrutador/notificacoes.js'],
    corpo:
      cabecalhoFixo('Avisos', 'Tudo o que a VO e os candidatos lhe comunicaram, o mais recente primeiro.',
        '<button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno" data-marcar-todas hidden></button>') +
      alerta +
      '  <div data-zona="lista"></div>\n'
  })
];
