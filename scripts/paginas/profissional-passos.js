/* ==========================================================================
   PASSOS DO PROFISSIONAL (definições para scripts/gerar-paginas.js)
   O que trata: os 13 ecrãs de criação do perfil, um por passo, com barra de progresso,
                 "Voltar", "Continuar" e rascunho guardado automaticamente.
   ========================================================================== */

const icone = (n, classe) => '<span class="vo-icone' + (classe ? ' ' + classe : '') + '" data-icone="' + n + '" aria-hidden="true"></span>';
const MARCA = '<span class="vo-verificacao__marca" aria-hidden="true">' + icone('check') + '</span>';

/* Corpo de um passo: formulário, linha de rascunho e, se tiver, "Saltar" */
const corpo = (interior, salto) =>
  '    <!-- Formulário do passo -->\n' +
  '    <form class="vo-formulario vo-passo__corpo" id="passo-form" novalidate>\n' +
  '      <div data-alerta hidden></div>\n' + interior +
  '    </form>\n\n' +
  '    <!-- Guardado automaticamente -->\n' +
  '    <p class="vo-legenda vo-passo__rascunho" data-passo-rascunho role="status" aria-live="polite"></p>\n' +
  (salto ? '    <div class="vo-passo__salto"><button type="button" class="vo-botao vo-botao--fantasma" data-passo-saltar>Saltar este passo</button></div>\n' : '');

/* Cartão de escolha (radio) */
const escolha = (nome, valor, titulo, texto) =>
  '        <label class="vo-escolha"><input type="radio" name="' + nome + '" value="' + valor + '">' + MARCA +
  '          <span class="vo-escolha__titulo">' + titulo + '</span>' + (texto ? '<span class="vo-escolha__texto">' + texto + '</span>' : '') + '</label>\n';

/* Campo com rótulo */
const campo = (nome, rotulo, controlo, ajuda) =>
  '      <div class="vo-campo">\n        <label class="vo-campo__rotulo vo-rotulo" for="' + nome + '">' + rotulo + '</label>\n' +
  '        ' + controlo + '\n' +
  (ajuda ? '        <p class="vo-ajuda" id="' + nome + '-ajuda">' + ajuda + '</p>\n' : '') + '      </div>\n';

/* Dica com o mascote assistente (64px), para o seletor inteligente */
const dica = (id, texto) =>
  '      <div class="vo-dica">\n        <vo-mascote tipo="assistente" tamanho="dica"></vo-mascote>\n' +
  '        <p class="vo-dica__texto" id="' + id + '">' + texto + '</p>\n      </div>\n';

/* Seletor inteligente dentro de um campo com rótulo */
const seletor = (atributos, rotuloId, rotulo) =>
  '      <div class="vo-campo">\n        <p class="vo-campo__rotulo vo-rotulo" id="' + rotuloId + '">' + rotulo + '</p>\n' +
  '        <vo-seletor-inteligente ' + atributos + ' rotulo-id="' + rotuloId + '" aria-describedby="dica-seletor"></vo-seletor-inteligente>\n' + dica('dica-seletor', 'Toque numa sugestão ou em "Outra" para ver a lista completa. Se não estiver na lista, escreva e toque em "Adicionar".') + '      </div>\n';

const base = {
  molde: 'passo', acesso: 'passos-profissional', semVoltar: false, sobretitulo: 'Criação do perfil',
  css: [], js: []
};

const n = (numero) => 'js/paginas/profissional/passos/passo-' + numero + '.js';

module.exports = [
  /* 1 · FOTO DE PERFIL */
  Object.assign({}, base, {
    rota: 'profissional/passos/1', semVoltar: true, extras: ['foto'],
    titulo: 'Foto de perfil', trata: 'escolha da fotografia de perfil, com pré-visualização, ajuste e opção de saltar.',
    descricao: 'Foto de perfil', js: [n(1)],
    texto: 'Uma fotografia recente ajuda as empresas a conhecê-lo. Pré-visualize, ajuste e continue.',
    corpo: corpo(
      '      <div class="vo-foto">\n' +
      '        <div class="vo-foto__moldura vo-foto__moldura--vazia" data-foto-moldura role="button" tabindex="0" aria-labelledby="foto-rotulo" aria-describedby="foto-ajuda">' + icone('foto') + '<input type="file" accept="image/*" data-foto-entrada></div>\n' +
      '        <p class="vo-rotulo" id="foto-rotulo">A sua fotografia</p>\n' +
      '        <div class="vo-foto__ajustes" data-foto-ajustes hidden>\n' +
      '          <div class="vo-campo"><label class="vo-campo__rotulo vo-rotulo" for="foto-zoom">Ampliar e ajustar</label><input type="range" id="foto-zoom" min="1" max="3" step="0.05" value="1" data-foto-zoom></div>\n' +
      '          <div class="vo-foto__acoes"><button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno" data-foto-remover>Escolher outra</button></div>\n' +
      '        </div>\n' +
      '        <p class="vo-ajuda" id="foto-ajuda">Toque na moldura para escolher uma fotografia do telemóvel ou do computador. Pode ampliar e arrastar para ajustar o enquadramento.</p>\n      </div>\n', true)
  }),

  /* 2 · QUEM É */
  Object.assign({}, base, {
    rota: 'profissional/passos/2',
    titulo: 'Quem é', trata: 'nome e nome de utilizador; avisa se o nome de utilizador já existe.',
    descricao: 'Nome e nome de utilizador', js: [n(2)],
    texto: 'É assim que as empresas o vão ver.',
    corpo: corpo(
      '      <div data-aviso-nome hidden></div>\n' +
      campo('nome', 'Nome completo', '<input class="vo-controlo" id="nome" name="nome" type="text" autocomplete="name" placeholder="Como o escreve nos documentos">', 'Aparece no seu perfil público.') +
      campo('nome_utilizador', 'Nome de utilizador', '<div class="vo-telefone"><span class="vo-telefone__prefixo" aria-hidden="true">@</span><input class="vo-controlo" id="nome_utilizador" name="nome_utilizador" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="30" placeholder="ana_domingos"></div>', 'Letras, números, ponto, hífen ou sublinhado. Sem espaços.'))
  }),

  /* 3 · DATA DE NASCIMENTO */
  Object.assign({}, base, {
    rota: 'profissional/passos/3',
    titulo: 'Data de nascimento', trata: 'data de nascimento; menor de 18 anos não avança.',
    descricao: 'Data de nascimento', css: ['css/paginas/passos/data.css'], js: [n(3)],
    texto: 'Precisamos de confirmar que tem 18 anos ou mais. A data não aparece no seu perfil público.',
    corpo: corpo(
      '      <fieldset class="vo-campo" id="nascimento">\n        <legend class="vo-campo__rotulo vo-rotulo">Data de nascimento</legend>\n' +
      '        <div class="vo-campos vo-campos--data">\n' +
      '          <div class="vo-select"><label class="vo-rotulo vo-visualmente-oculto" for="nascimento-dia">Dia</label><select class="vo-controlo" id="nascimento-dia" name="dia"><option value="">Dia</option></select>' + icone('seta-baixo', 'vo-select__seta') + '</div>\n' +
      '          <div class="vo-select"><label class="vo-rotulo vo-visualmente-oculto" for="nascimento-mes">Mês</label><select class="vo-controlo" id="nascimento-mes" name="mes"><option value="">Mês</option></select>' + icone('seta-baixo', 'vo-select__seta') + '</div>\n' +
      '          <div class="vo-select"><label class="vo-rotulo vo-visualmente-oculto" for="nascimento-ano">Ano</label><select class="vo-controlo" id="nascimento-ano" name="ano"><option value="">Ano</option></select>' + icone('seta-baixo', 'vo-select__seta') + '</div>\n' +
      '        </div>\n      </fieldset>\n')
  }),

  /* 4 · PROVÍNCIA E MUNICÍPIO */
  Object.assign({}, base, {
    rota: 'profissional/passos/4',
    titulo: 'Província e município', trata: 'província e município, conforme a divisão oficial em vigor.',
    descricao: 'Província e município', js: [n(4)],
    texto: 'Onde vive. As vagas perto de si aparecem primeiro.',
    corpo: corpo(
      '      <div class="vo-select vo-campo" id="localizacao">\n        <label class="vo-campo__rotulo vo-rotulo" for="provincia">Província</label>\n' +
      '        <select class="vo-controlo" id="provincia" name="provincia"><option value="">Escolha uma província</option></select>' + icone('seta-baixo', 'vo-select__seta') + '\n      </div>\n' +
      '      <div class="vo-select vo-campo" id="localizacao-municipio">\n        <label class="vo-campo__rotulo vo-rotulo" for="municipio">Município</label>\n' +
      '        <select class="vo-controlo" id="municipio" name="municipio"><option value="">Escolha primeiro a província</option></select>' + icone('seta-baixo', 'vo-select__seta') + '\n      </div>\n')
  }),

  /* 5 · ÁREA PROFISSIONAL */
  Object.assign({}, base, {
    rota: 'profissional/passos/5', extras: ['seletor', 'mascote'],
    titulo: 'Área profissional', trata: 'área profissional com o seletor inteligente.',
    descricao: 'Área profissional', js: [n(5)],
    texto: 'Em que área quer trabalhar? Escolha a que mais se aproxima.',
    corpo: corpo(seletor('tipo="area"', 'area-rotulo', 'Escolha a área'))
  }),

  /* 6 · PROFISSÃO */
  Object.assign({}, base, {
    rota: 'profissional/passos/6', extras: ['seletor', 'mascote'],
    titulo: 'Profissão', trata: 'profissão com o seletor inteligente, relacionada com a área escolhida.',
    descricao: 'Profissão', js: [n(6)],
    texto: 'Qual é a sua profissão ou aquela em que quer trabalhar.',
    corpo: corpo(seletor('tipo="profissao"', 'profissao-rotulo', 'A sua profissão'))
  }),

  /* 7 · FORMAÇÃO */
  Object.assign({}, base, {
    rota: 'profissional/passos/7', extras: ['seletor', 'mascote'],
    titulo: 'Formação', trata: '"Tem formação na área?"; se sim, nível e curso.',
    descricao: 'Formação', js: [n(7)],
    texto: 'A formação não é obrigatória, mas ajuda as empresas a conhecê-lo.',
    corpo: corpo(
      '      <fieldset class="vo-campo" id="tem-formacao">\n        <legend class="vo-campo__rotulo vo-rotulo">Tem formação na área?</legend>\n' +
      '        <div class="vo-escolhas">\n' +
      escolha('tem_formacao', 'sim', 'Sim, tenho formação na área') +
      escolha('tem_formacao', 'nao', 'Não tenho formação na área') +
      '        </div>\n      </fieldset>\n' +
      '      <div class="vo-pilha" data-se-tem-formacao hidden>\n' +
      '        <div class="vo-select vo-campo">\n          <label class="vo-campo__rotulo vo-rotulo" for="nivel">Nível</label>\n' +
      '          <select class="vo-controlo" id="nivel" name="nivel"><option value="">Escolha o nível</option></select>' + icone('seta-baixo', 'vo-select__seta') + '\n        </div>\n' +
      campo('curso', 'Curso', '<input class="vo-controlo" id="curso" name="curso" type="text" list="cursos-sugeridos" placeholder="Ex.: Técnico de Informática"><datalist id="cursos-sugeridos"></datalist>') +
      '      </div>\n')
  }),

  /* 8 · ANOS DE PROFISSÃO */
  Object.assign({}, base, {
    rota: 'profissional/passos/8',
    titulo: 'Anos de profissão', trata: 'anos de experiência na profissão.',
    descricao: 'Anos de profissão', js: [n(8)],
    texto: 'Há quanto tempo trabalha nisso? Contar com o que aprendeu sozinho ou na prática.',
    corpo: corpo(
      '      <fieldset class="vo-campo" id="anos">\n        <legend class="vo-campo__rotulo vo-rotulo">Há quantos anos trabalha nesta profissão?</legend>\n' +
      '        <div class="vo-escolhas vo-escolhas--lista">\n' +
      ['ainda_nao|Ainda não tenho', 'menos_1|Menos de 1 ano', '1_2|1 a 2 anos', '3_5|3 a 5 anos', '6_10|6 a 10 anos', 'mais_10|Mais de 10 anos'].map(function (o) {
        const v = o.split('|'); return escolha('anos_experiencia', v[0], v[1]);
      }).join('') +
      '        </div>\n      </fieldset>\n')
  }),

  /* 9 · HABILIDADES */
  Object.assign({}, base, {
    rota: 'profissional/passos/9', extras: ['seletor', 'mascote'],
    titulo: 'Habilidades', trata: 'várias habilidades com o seletor inteligente.',
    descricao: 'Habilidades', js: [n(9)],
    texto: 'O que sabe fazer bem? Escolha várias, até 10.',
    corpo: corpo(seletor('tipo="habilidade" multiple', 'habilidades-rotulo', 'As suas habilidades'))
  }),

  /* 10 · DISPONIBILIDADE */
  Object.assign({}, base, {
    rota: 'profissional/passos/10',
    titulo: 'Disponibilidade', trata: 'freelance, tempo integral ou tempo parcial.',
    descricao: 'Disponibilidade', js: [n(10)],
    texto: 'Como prefere trabalhar?',
    corpo: corpo(
      '      <fieldset class="vo-campo" id="disponibilidade">\n        <legend class="vo-campo__rotulo vo-rotulo">Disponibilidade</legend>\n' +
      '        <div class="vo-escolhas vo-escolhas--lista">\n' +
      escolha('disponibilidade', 'freelance', 'Freelance', 'Por projeto ou tarefa.') +
      escolha('disponibilidade', 'tempo_integral', 'Tempo integral', 'A tempo inteiro.') +
      escolha('disponibilidade', 'tempo_parcial', 'Tempo parcial', 'Algumas horas por dia ou por semana.') +
      '        </div>\n      </fieldset>\n')
  }),

  /* 11 · QUE VAGAS QUER VER */
  Object.assign({}, base, {
    rota: 'profissional/passos/11', extras: ['seletor', 'mascote'],
    titulo: 'Que vagas quer ver', trata: 'tipos de vaga de interesse, várias escolhas com o seletor inteligente.',
    descricao: 'Que vagas quer ver', js: [n(11)],
    texto: 'Além da sua profissão, que outras vagas lhe interessam? Escolha várias.',
    corpo: corpo(seletor('tipo="interesse" multiple', 'interesses-rotulo', 'Vagas que também lhe interessam'))
  }),

  /* 12 · EMPRESAS A SEGUIR */
  Object.assign({}, base, {
    rota: 'profissional/passos/12', extras: ['mascote'],
    titulo: 'Empresas a seguir', trata: 'sugestões de empresas verificadas para seguir e receber aviso de novas vagas; opção "Saltar".',
    descricao: 'Empresas a seguir', css: ['css/paginas/passos/empresas.css'], js: [n(12)],
    texto: 'Siga empresas para receber aviso quando publicarem vagas novas.',
    corpo: corpo('      <div class="vo-passo__listas" data-lista></div>\n', true)
  }),

  /* 13 · RESUMO */
  Object.assign({}, base, {
    rota: 'profissional/passos/13', extras: ['mascote'],
    titulo: 'Resumo', trata: 'rever tudo, editar cada ponto e "Entrar na VO".',
    descricao: 'Resumo do perfil', css: ['css/paginas/passos/resumo.css'], js: [n(13)], rotuloContinuar: 'Entrar na VO',
    texto: 'Rever o seu perfil. Pode tocar em "Editar" em qualquer ponto.',
    corpo:
      '    <!-- Resumo: um ponto por linha, com "Editar" -->\n' +
      '    <div class="vo-resumo" data-resumo aria-label="Resumo do perfil"></div>\n\n' +
      '    <p class="vo-legenda vo-passo__rascunho" data-passo-rascunho role="status" aria-live="polite"></p>\n' +
      '    <form id="passo-form" hidden></form>\n'
  })
];
