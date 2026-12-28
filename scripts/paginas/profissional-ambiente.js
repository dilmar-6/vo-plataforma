/* ==========================================================================
   AMBIENTE DO PROFISSIONAL (definições para scripts/gerar-paginas.js)
   O que trata: os dez ecrãs de que o profissional dispõe depois de criar o perfil:
                 Início, Vagas (com a ficha de cada vaga e a candidatura), Candidaturas
                 (com a ficha e a entrevista), Notificações, Perfil (e o perfil público
                 de cada profissional) e a página de cada empresa.
   Regras: o conteúdo vem dos serviços em js/servicos/; esta página só traz a armação.
   ========================================================================== */

/* Ícone decorativo */
const icone = (n, classe) => '<span class="vo-icone' + (classe ? ' ' + classe : '') + '" data-icone="' + n + '" aria-hidden="true"></span>';

/* Ligação estática para outro ecrã, escrita em caminho relativo */
const para = (de, rota, consulta) => {
  const n = de.split('/').length + 1;
  return '../'.repeat(n) + 'paginas/' + rota + '/index.html' + (consulta ? '?' + consulta : '');
};

/* ── Perfil: peças de que a página precisa ─────────────────────────────────── */

/* Rótulo de campo com a marca de opcional */
const rotulo = (para, nome, opcional) =>
  '      <label class="vo-campo__rotulo vo-rotulo" for="' + para + '">' + nome + (opcional ? ' <span class="vo-campo__opcional">(opcional)</span>' : '') + '</label>\n';

/* Campo de texto, data, mês ou número */
const campoTexto = (prefixo, nome, rotuloTexto, tipo, opcoes) => {
  opcoes = opcoes || {};
  return '    <div class="vo-campo">\n' + rotulo(prefixo + '-' + nome, rotuloTexto, opcoes.opcional) +
    '      <input class="vo-controlo" id="' + prefixo + '-' + nome + '" name="' + nome + '" type="' + (tipo || 'text') + '"' +
    (opcoes.maxlength ? ' maxlength="' + opcoes.maxlength + '"' : '') + (opcoes.atributos || '') + (opcoes.opcional ? '' : ' required') + '>\n    </div>\n';
};

/* Campo de escolha; as opções vêm do catálogo (data-opcoes) */
const campoEscolha = (prefixo, nome, rotuloTexto, lista, opcoes) =>
  '    <div class="vo-campo vo-select">\n' + rotulo(prefixo + '-' + nome, rotuloTexto, opcoes && opcoes.opcional) +
  '      <select class="vo-controlo" id="' + prefixo + '-' + nome + '" name="' + nome + '" data-opcoes="' + lista + '"' + (opcoes && opcoes.opcional ? '' : ' required') + '>\n' +
  '        <option value="">Escolha</option>\n      </select>\n    </div>\n';

/* Campo de texto em várias linhas */
const campoArea = (prefixo, nome, rotuloTexto, linhas, opcoes) => {
  opcoes = opcoes || {};
  return '    <div class="vo-campo">\n' + rotulo(prefixo + '-' + nome, rotuloTexto, opcoes.opcional) +
    '      <textarea class="vo-controlo" id="' + prefixo + '-' + nome + '" name="' + nome + '" rows="' + (linhas || 3) + '" maxlength="' + (opcoes.maxlength || 300) + '"' + (opcoes.opcional ? '' : ' required') + '></textarea>\n    </div>\n';
};

/* Botões de um formulário: Guardar (principal) e Cancelar */
const guardarCancelar =
  '      <div class="vo-formulario__acoes">\n' +
  '        <button type="submit" class="vo-botao vo-botao--principal" data-ao-enviar="A guardar...">Guardar</button>\n' +
  '        <button type="button" class="vo-botao vo-botao--secundario" data-cancelar>Cancelar</button>\n      </div>\n';

/* Secção que só se vê; "Editar" leva ao passo da criação */
const seccaoVer = (id, titulo, passos) =>
  '  <section class="vo-seccao vo-seccao--leve" aria-labelledby="ver-' + id + '-titulo" id="seccao-' + id + '">\n' +
  '    <div class="vo-seccao__cabecalho">\n      <div class="vo-fileira vo-fileira--entre">\n' +
  '        <h2 class="vo-titulo-seccao" id="ver-' + id + '-titulo">' + titulo + '</h2>\n' +
  '        <div class="vo-fileira vo-fileira--apertada">' +
  passos.map(function (p) { return '<a class="vo-botao vo-botao--secundario vo-botao--pequeno" href="' + para('profissional/perfil', 'profissional/passos/' + p.n) + '">' + icone('editar') + p.texto + '</a>'; }).join('') +
  '</div>\n      </div>\n    </div>\n    <div class="vo-cartao"><dl class="vo-dados" data-ver="' + id + '"></dl></div>\n  </section>\n\n';

/* Secção que se edita aqui: o que se vê, "Editar" e o formulário escondido */
const seccaoEditar = (id, titulo, texto, formId, interior, semForm) =>
  '  <section class="vo-seccao vo-perfil-seccao" aria-labelledby="editar-' + id + '-titulo" id="seccao-' + id + '">\n' +
  '    <div class="vo-seccao__cabecalho">\n      <div>\n        <h2 class="vo-titulo-seccao" id="editar-' + id + '-titulo">' + titulo + '</h2>\n' +
  (texto ? '        <p class="vo-texto vo-texto--secundario">' + texto + '</p>\n' : '') +
  '      </div>\n' +
  '      <p><button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno" data-editar="' + id + '" aria-expanded="false"' + (semForm ? '' : ' aria-controls="' + formId + '"') + '>' + icone('editar') + '<span data-editar-rotulo>Editar</span></button></p>\n' +
  '    </div>\n    <div data-vista="' + id + '"></div>\n' +
  (semForm ? '' : '    <form class="vo-formulario" id="' + formId + '" data-formulario="' + id + '" hidden novalidate>\n      <input type="hidden" name="id">\n' + interior + '    </form>\n') +
  '  </section>\n\n';

/* A página do Perfil, por inteiro */
const perfilPagina = () =>
  cabecalhoFixo('O seu perfil', 'É assim que as empresas o encontram. Edite cada ponto; o que é privado nunca aparece nas pesquisas.',
    '<a class="vo-botao vo-botao--secundario vo-botao--pequeno" data-link-publico>' + icone('olho') + 'Ver perfil público</a>') +
  alerta +
  '  <!-- Topo: fotografia, nome, "Perfil X% completo" e o próximo passo -->\n' +
  '  <div data-zona="perfil"></div>\n\n' +
  '  <!-- Dados privados: não aparecem no perfil público nem nas pesquisas -->\n' +
  '  <section class="vo-seccao" aria-labelledby="privados-titulo">\n' +
  '    <div class="vo-seccao__cabecalho">\n      <div>\n        <h2 class="vo-titulo-seccao" id="privados-titulo">Dados privados</h2>\n' +
  '        <p class="vo-texto vo-texto--secundario">Não aparecem no seu perfil público nem nas pesquisas. O seu CV e as suas candidaturas também são privados.</p>\n      </div>\n' +
  '      <p><a class="vo-ligacao" data-link-definicoes>Mudar o telefone ou o e-mail nas Definições</a></p>\n' +
  '    </div>\n    <div class="vo-cartao"><dl class="vo-dados" data-ver="privados"></dl></div>\n  </section>\n\n' +
  seccaoVer('identidade', 'Quem é', [{ n: 1, texto: 'Foto' }, { n: 2, texto: 'Nome' }]) +
  seccaoVer('local', 'Província e município', [{ n: 4, texto: 'Editar' }]) +
  seccaoVer('area', 'Área e profissão', [{ n: 5, texto: 'Área' }, { n: 6, texto: 'Profissão' }]) +
  seccaoVer('anos', 'Anos de profissão', [{ n: 8, texto: 'Editar' }]) +
  seccaoVer('habilidades', 'Habilidades', [{ n: 9, texto: 'Editar' }]) +
  seccaoVer('disponibilidade', 'Disponibilidade', [{ n: 10, texto: 'Editar' }]) +
  seccaoVer('interesses', 'Vagas que quer ver', [{ n: 11, texto: 'Editar' }]) +
  seccaoVer('seguidas', 'Empresas a seguir', [{ n: 12, texto: 'Editar' }]) +
  seccaoEditar('biografia', 'Apresentação', 'Duas ou três linhas sobre si: é o primeiro que a empresa lê.',
    'biografia-form', '      <div data-alerta-form hidden></div>\n' +
      campoArea('biografia', 'biografia', 'Biografia', 5, { maxlength: 400 }) + guardarCancelar) +
  seccaoEditar('experiencia', 'Experiência', 'O que já fez, onde e quando.',
    'experiencia-form', '      <div data-alerta-form hidden></div>\n' +
      campoTexto('experiencia', 'funcao', 'Função', 'text', { maxlength: 80 }) +
      campoEscolha('experiencia', 'tipo', 'Tipo de contrato', 'tipo_experiencia') +
      campoTexto('experiencia', 'local', 'Empresa ou local', 'text', { maxlength: 80, opcional: true }) +
      '    <div class="vo-campos vo-campos--par">\n' +
      campoTexto('experiencia', 'inicio', 'Desde (mês e ano)', 'month') +
      campoTexto('experiencia', 'fim', 'Até (vazio se ainda lá está)', 'month', { opcional: true }) +
      '    </div>\n' + campoArea('experiencia', 'descricao', 'O que fez', 3, { opcional: true }) + guardarCancelar) +
  seccaoEditar('formacao', 'Formação', 'Cursos e graus que tem, do mais recente ao mais antigo.',
    'formacao-form', '      <div data-alerta-form hidden></div>\n' +
      campoEscolha('formacao', 'nivel', 'Nível', 'nivel_formacao') +
      campoTexto('formacao', 'curso', 'Curso', 'text', { maxlength: 80 }) +
      '    <div class="vo-campos vo-campos--par">\n' +
      campoTexto('formacao', 'instituicao', 'Escola ou instituto', 'text', { maxlength: 80, opcional: true }) +
      campoTexto('formacao', 'ano', 'Ano de conclusão', 'number', { opcional: true, atributos: ' min="1950" max="2100" step="1" inputmode="numeric"' }) +
      '    </div>\n' + guardarCancelar) +
  seccaoEditar('idiomas', 'Idiomas', 'Os idiomas que fala e o nível de cada um.',
    'idiomas-form', '      <div data-alerta-form hidden></div>\n' +
      '    <div class="vo-campos vo-campos--par">\n' +
      campoTexto('idiomas', 'nome', 'Idioma', 'text', { maxlength: 40 }) +
      campoEscolha('idiomas', 'nivel', 'Nível', 'nivel_idioma') +
      '    </div>\n' + guardarCancelar) +
  seccaoEditar('projetos', 'Projetos', 'Trabalhos de que se orgulha, com uma ligação se houver.',
    'projetos-form', '      <div data-alerta-form hidden></div>\n' +
      campoTexto('projetos', 'titulo', 'Nome do projeto', 'text', { maxlength: 80 }) +
      campoArea('projetos', 'descricao', 'O que foi e o que fez', 3) +
      campoTexto('projetos', 'ligacao', 'Ligação (começa por https://)', 'url', { opcional: true, maxlength: 200 }) + guardarCancelar) +
  seccaoEditar('cv', 'CV', 'O CV é facultativo nas candidaturas. As empresas só vêem o que enviar com uma candidatura.',
    'cv-form', '      <div data-alerta-form hidden></div>\n' +
      '      <div class="vo-ficheiro">\n' +
      '        <input class="vo-ficheiro__entrada" type="file" id="cv-ficheiro" name="cv" accept=".pdf,.doc,.docx" required aria-labelledby="editar-cv-titulo" aria-describedby="cv-ajuda">\n' +
      '        <label class="vo-ficheiro__botao" for="cv-ficheiro">' + icone('documento') + 'Escolher ficheiro</label>\n' +
      '        <span class="vo-ficheiro__nome" data-ficheiro-nome></span>\n      </div>\n' +
      '      <p class="vo-ajuda" id="cv-ajuda">PDF ou Word, até 2 MB. Guarda-se no seu perfil para enviar com as candidaturas.</p>\n' + guardarCancelar);

/* Tudo o que é comum aos ecrãs do ambiente */
const base = { molde: 'interno', acesso: 'profissional', tipo: 'profissional', css: ['css/paginas/profissional/ambiente.css'] };

/* Cabeçalho da página: o texto é escrito pelo comportamento da página */
const cabecalho = (id, acoes) =>
  '  <header class="vo-cabecalho-pagina">\n' +
  '    <div class="vo-cabecalho-pagina__texto" data-pagina-cabecalho="' + id + '"></div>\n' +
  (acoes ? '    <div class="vo-fileira vo-fileira--apertada">' + acoes + '</div>\n' : '') +
  '  </header>\n\n';

/* Cabeçalho da página com texto fixo */
const cabecalhoFixo = (titulo, texto, acoes) =>
  '  <header class="vo-cabecalho-pagina">\n' +
  '    <div class="vo-cabecalho-pagina__texto">\n' +
  '      <h1 class="vo-titulo-pagina">' + titulo + '</h1>\n' +
  (texto ? '      <p class="vo-texto vo-texto--secundario">' + texto + '</p>\n' : '') +
  '    </div>\n' +
  (acoes ? '    <div class="vo-fileira vo-fileira--apertada">' + acoes + '</div>\n' : '') +
  '  </header>\n\n';

/* Secção de uma página: título, texto, ação no cabeçalho e a zona onde se escreve */
const seccao = (id, titulo, texto, acao) =>
  '  <section class="vo-seccao" aria-labelledby="' + id + '-titulo">\n' +
  '    <div class="vo-seccao__cabecalho">\n      <div class="vo-fileira vo-fileira--entre">\n' +
  '        <h2 class="vo-titulo-seccao" id="' + id + '-titulo">' + titulo + '</h2>\n' +
  (acao ? '        ' + acao + '\n' : '') +
  '      </div>\n' +
  (texto ? '      <p class="vo-texto vo-texto--secundario">' + texto + '</p>\n' : '') +
  '    </div>\n' +
  '    <div data-zona="' + id + '"></div>\n  </section>\n\n';

/* Zona de avisos, escondida até haver algo a dizer */
const alerta = '  <div data-alerta hidden></div>\n\n';

/* Abas com filtro: ligações para a mesma página com ?filtro= */
const abas = (rota, itens) =>
  '  <nav class="vo-abas" aria-label="Filtro" data-abas="' + rota + '">\n' +
  itens.map(function (i) { return '    <a href="' + para(rota, rota, i.valor ? 'filtro=' + i.valor : '') + '" data-aba="' + i.valor + '">' + i.texto + '</a>\n'; }).join('') +
  '  </nav>\n\n';

/* Lista de escolhas com rótulo */
const select = (nome, rotulo, opcoes, ajuda) =>
  '    <div class="vo-campo vo-select">\n' +
  '      <label class="vo-campo__rotulo vo-rotulo" for="' + nome + '">' + rotulo + '</label>\n' +
  '      <select class="vo-controlo" id="' + nome + '" name="' + nome + '"' + (ajuda ? ' aria-describedby="' + nome + '-ajuda"' : '') + '>\n' +
  opcoes.map(function (o) { return '        <option value="' + o.valor + '">' + o.texto + '</option>\n'; }).join('') +
  '      </select>\n' +
  (ajuda ? '      <p class="vo-ajuda" id="' + nome + '-ajuda">' + ajuda + '</p>\n' : '') +
  '    </div>\n';

module.exports = [
  Object.assign({}, base, {
    /* ── Início ──────────────────────────────────────────────────────────── */
    rota: 'profissional/inicio', titulo: 'Início', ativo: 'inicio', extras: ['mascote'],
    trata: 'o primeiro Início e os seguintes: boas-vindas, "Perfil X% completo", próximo passo, vagas e empresas sugeridas e candidaturas.',
    descricao: 'O seu Início na VO: perfil, vagas para si, empresas e candidaturas.',
    js: ['js/componentes/seguir.js', 'js/paginas/profissional/inicio.js'],
    corpo:
      cabecalho('inicio') +
      alerta +
      seccao('perfil', 'O seu perfil', '') +
      seccao('vagas', 'Vagas para si', '', '<a class="vo-ligacao" data-link-vagas>Ver todas as vagas</a>') +
      seccao('empresas', 'Empresas sugeridas', 'Siga as empresas de que gosta: recebe aviso quando publicarem vagas novas.') +
      seccao('candidaturas', 'As suas candidaturas', '', '<a class="vo-ligacao" data-link-candidaturas>Ver todas</a>')
  }),

  Object.assign({}, base, {
    /* ── Vagas ───────────────────────────────────────────────────────────── */
    rota: 'profissional/vagas', titulo: 'Vagas', ativo: 'vagas', extras: ['mascote'],
    trata: 'a lista de vagas abertas com pesquisa e filtro, e a pesquisa de empresas e de profissionais.',
    descricao: 'Vagas abertas na VO, com pesquisa por título, empresa e local.',
    js: ['js/componentes/seguir.js', 'js/paginas/profissional/vagas.js'],
    corpo:
      cabecalhoFixo('Vagas abertas', 'Procure por título, empresa ou local. Seguindo uma empresa, recebe aviso quando publicar vagas novas.') +
      alerta +
      '  <form class="vo-pesquisa-vagas" data-pesquisa-form novalidate>\n' +
      '    <div class="vo-pesquisa vo-campo">\n' +
      '      <label class="vo-rotulo vo-visualmente-oculto" for="termo">Procurar vagas</label>\n' +
      icone('pesquisa') + '      <input class="vo-controlo" type="search" id="termo" name="termo" placeholder="Título, empresa ou local" autocomplete="off">\n    </div>\n' +
      select('provincia', 'Província', [{ valor: '', texto: 'Todas as províncias' }], '') +
      '    <button type="submit" class="vo-botao vo-botao--secundario">' + icone('pesquisa') + 'Procurar</button>\n  </form>\n\n' +
      abas('profissional/vagas', [{ valor: '', texto: 'Vagas' }, { valor: 'empresas', texto: 'Empresas' }, { valor: 'profissionais', texto: 'Profissionais' }]) +
      '  <div data-zona="lista"></div>\n'
  }),

  Object.assign({}, base, {
    /* ── Ficha de uma vaga ────────────────────────────────────────────────── */
    rota: 'profissional/vagas/detalhe', titulo: 'Vaga', ativo: 'vagas',
    trata: 'a ficha de uma vaga: descrição, requisitos, condições, empresa e candidatura.',
    descricao: 'Detalhes de uma vaga na VO.',
    js: ['js/componentes/seguir.js', 'js/paginas/profissional/vaga-detalhe.js'],
    corpo: alerta + '  <div data-zona="vaga"></div>\n'
  }),

  Object.assign({}, base, {
    /* ── Candidatura a uma vaga ───────────────────────────────────────────── */
    rota: 'profissional/vagas/candidatar', titulo: 'Candidatar-se', ativo: 'vagas', extras: ['mascote'],
    trata: 'o formulário de candidatura, com CV facultativo, e a confirmação do envio.',
    descricao: 'Candidatar-se a uma vaga na VO.',
    js: ['js/paginas/profissional/candidatar.js'],
    corpo:
      cabecalho('candidatura') +
      '  <form class="vo-formulario vo-estreito" id="candidatura-form" novalidate>\n' +
      alerta +
      '    <!-- Formulário: o que a empresa recebe -->\n' +
      '    <div class="vo-campo">\n' +
      '      <label class="vo-campo__rotulo vo-rotulo" for="apresentacao">Fale de si em poucas linhas</label>\n' +
      '      <textarea class="vo-controlo" id="apresentacao" name="apresentacao" rows="5" maxlength="600" required aria-describedby="apresentacao-ajuda"></textarea>\n' +
      '      <p class="vo-ajuda" id="apresentacao-ajuda">O que já fez, o que sabe fazer e porque quer esta vaga. Até 600 caracteres.</p>\n    </div>\n' +
      '    <div class="vo-campo">\n' +
      '      <label class="vo-campo__rotulo vo-rotulo" for="inicio">Quando pode começar</label>\n' +
      '      <input class="vo-controlo" type="date" id="inicio" name="inicio" required>\n    </div>\n' +
      '    <!-- CV: facultativo; quem não tem pode candidatar-se só com o formulário -->\n' +
      '    <div class="vo-campo">\n' +
      '      <span class="vo-campo__rotulo vo-rotulo" id="cv-rotulo">CV (facultativo)</span>\n' +
      '      <div class="vo-ficheiro">\n' +
      '        <input class="vo-ficheiro__entrada" type="file" id="cv" name="cv" accept=".pdf,.doc,.docx" aria-labelledby="cv-rotulo" aria-describedby="cv-ajuda">\n' +
      '        <label class="vo-ficheiro__botao" for="cv">' + icone('documento') + 'Escolher ficheiro</label>\n' +
      '        <span class="vo-ficheiro__nome" data-ficheiro-nome></span>\n      </div>\n' +
      '      <p class="vo-ajuda" id="cv-ajuda">PDF ou Word, até 2 MB. Se não tiver CV, pode candidatar-se só com o formulário.</p>\n    </div>\n' +
      '    <p class="vo-aviso-vaga">' + icone('aviso', 'vo-icone--p') + 'Nunca pague para se candidatar</p>\n\n' +
      '    <!-- Enviar: um só botão principal -->\n' +
      '    <div class="vo-formulario__acoes">\n' +
      '      <button type="submit" class="vo-botao vo-botao--principal" data-ao-enviar="A enviar...">' + icone('enviar') + 'Enviar candidatura</button>\n' +
      '      <a class="vo-botao vo-botao--secundario" data-voltar>' + icone('voltar') + 'Voltar à vaga</a>\n    </div>\n  </form>\n\n' +
      '  <!-- Confirmação do envio -->\n  <div data-zona="sucesso" hidden></div>\n'
  }),

  Object.assign({}, base, {
    /* ── Candidaturas ─────────────────────────────────────────────────────── */
    rota: 'profissional/candidaturas', titulo: 'Candidaturas', ativo: 'candidaturas', extras: ['mascote'],
    trata: 'a lista das candidaturas do profissional, com o estado de cada uma e a marcação das entrevistas.',
    descricao: 'Acompanhe as suas candidaturas na VO.',
    js: ['js/paginas/profissional/candidaturas.js'],
    corpo:
      cabecalhoFixo('As suas candidaturas', 'Acompanhe o estado de cada candidatura. Quando há entrevista, é aqui que responde.') +
      alerta +
      abas('profissional/candidaturas', [{ valor: '', texto: 'Todas' }, { valor: 'curso', texto: 'Em curso' }, { valor: 'terminadas', texto: 'Terminadas' }]) +
      '  <div data-zona="lista"></div>\n'
  }),

  Object.assign({}, base, {
    /* ── Ficha de uma candidatura ─────────────────────────────────────────── */
    rota: 'profissional/candidaturas/detalhe', titulo: 'Candidatura', ativo: 'candidaturas', extras: ['dialogo', 'mascote'],
    trata: 'uma candidatura: o que foi enviado, o histórico, a entrevista (aceitar, recusar ou propor outra data) e desistir.',
    descricao: 'Detalhes de uma candidatura na VO.',
    js: ['js/paginas/profissional/candidatura-detalhe.js'],
    corpo: alerta + '  <div data-zona="candidatura"></div>\n'
  }),

  Object.assign({}, base, {
    /* ── Notificações ─────────────────────────────────────────────────────── */
    rota: 'profissional/notificacoes', titulo: 'Notificações', ativo: 'notificacoes', extras: ['mascote'],
    trata: 'os avisos recebidos dentro da plataforma, com a opção de marcar todos como lidos.',
    descricao: 'As suas notificações na VO.',
    js: ['js/paginas/profissional/notificacoes.js'],
    corpo:
      cabecalhoFixo('Avisos', 'Tudo o que a VO e as empresas lhe comunicaram, o mais recente primeiro.',
        '<button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno" data-marcar-todas hidden>' + icone('check') + 'Marcar todas como lidas</button>') +
      alerta +
      '  <div data-zona="lista"></div>\n'
  }),

  Object.assign({}, base, {
    /* ── Perfil (o seu) ────────────────────────────────────────────────────── */
    rota: 'profissional/perfil', titulo: 'Perfil', ativo: 'perfil', extras: ['mascote'],
    trata: 'o perfil do profissional: o que se vê de fora, os dados privados, e a edição de cada ponto (passos e secções).',
    descricao: 'O seu perfil na VO.',
    js: ['js/paginas/profissional/perfil.js'],
    corpo: perfilPagina()
  }),

  Object.assign({}, base, {
    /* ── Perfil público de um profissional ────────────────────────────────── */
    rota: 'profissional/perfil/publico', titulo: 'Perfil público', ativo: 'vagas',
    trata: 'a página de um profissional, só com o que é público; ver não dá acesso à conta.',
    descricao: 'Perfil público de um profissional na VO.',
    js: ['js/paginas/profissional/perfil-publico.js'],
    corpo: alerta + '  <div data-zona="perfil"></div>\n'
  }),

  Object.assign({}, base, {
    /* ── Página de uma empresa ────────────────────────────────────────────── */
    rota: 'profissional/empresa', titulo: 'Empresa', ativo: 'vagas', extras: ['mascote'],
    trata: 'a página de uma empresa: quem é, seguidores, seguir e vagas abertas.',
    descricao: 'Página de uma empresa na VO.',
    js: ['js/componentes/seguir.js', 'js/paginas/profissional/empresa.js'],
    corpo:
      alerta +
      '  <div data-zona="empresa"></div>\n' +
      seccao('vagas', 'Vagas abertas', '', '')
  })
];
