/* ==========================================================================
   PASSOS DO RECRUTADOR (definições para scripts/gerar-paginas.js)
   O que trata: os sete ecrãs de criação da empresa, um por passo, com barra de progresso,
                 "Voltar", "Continuar" e rascunho guardado automaticamente.
   Passos: 1. Logótipo da empresa (pode saltar); 2. Nome da empresa e NIF; 3. Área de
           atividade (seletor inteligente); 4. Província e município; 5. Nome e contacto do
           recrutador; 6. Que profissionais procura (seletor inteligente);
           7. Resumo e envio para verificação.
   ========================================================================== */

const icone = (n, classe) => '<span class="vo-icone' + (classe ? ' ' + classe : '') + '" data-icone="' + n + '" aria-hidden="true"></span>';

/* Corpo de um passo: formulário, linha de rascunho e, se tiver, "Saltar" */
const corpo = (interior, salto) =>
  '    <!-- Formulário do passo -->\n' +
  '    <form class="vo-formulario vo-passo__corpo" id="passo-form" novalidate>\n' +
  '      <div data-alerta hidden></div>' + interior +
  '    </form>\n\n' +
  '    <!-- Guardado automaticamente -->\n' +
  '    <p class="vo-legenda vo-passo__rascunho" data-passo-rascunho role="status" aria-live="polite"></p>\n' +
  (salto ? '    <div class="vo-passo__salto"><button type="button" class="vo-botao vo-botao--fantasma" data-passo-saltar>Saltar este passo</button></div>\n' : '');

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
  molde: 'passo', acesso: 'passos-recrutador', semVoltar: false, sobretitulo: 'Criação da empresa',
  css: [], js: []
};

const n = (numero) => 'js/paginas/recrutador/passos/passo-' + numero + '.js';

module.exports = [
  /* 1 · LOGÓTIPO DA EMPRESA (pode saltar) */
  Object.assign({}, base, {
    rota: 'recrutador/passos/1', semVoltar: true, extras: ['foto'],
    titulo: 'Logótipo da empresa', trata: 'escolha do logótipo, com pré-visualização e ajuste, e opção de saltar.',
    descricao: 'Logótipo da empresa', js: [n(1)],
    texto: 'É assim que os profissionais reconhecem a empresa. Pré-visualize, ajuste e continue.',
    corpo: corpo(
      '      <div class="vo-foto">\n' +
      '        <div class="vo-foto__moldura vo-foto__moldura--empresa vo-foto__moldura--vazia" data-foto-moldura role="button" tabindex="0" aria-labelledby="logo-rotulo" aria-describedby="logo-ajuda">' + icone('empresa') + '<input type="file" accept="image/*" data-foto-entrada></div>\n' +
      '        <p class="vo-rotulo" id="logo-rotulo">Logótipo da empresa</p>\n' +
      '        <div class="vo-foto__ajustes" data-foto-ajustes hidden>\n' +
      '          <div class="vo-campo"><label class="vo-campo__rotulo vo-rotulo" for="foto-zoom">Ampliar e ajustar</label><input type="range" id="foto-zoom" min="1" max="3" step="0.05" value="1" data-foto-zoom></div>\n' +
      '          <div class="vo-foto__acoes"><button type="button" class="vo-botao vo-botao--secundario vo-botao--pequeno" data-foto-remover>Escolher outra</button></div>\n' +
      '        </div>\n' +
      '        <p class="vo-ajuda" id="logo-ajuda">Toque na moldura para escolher o logótipo. Pode ampliar e arrastar para ajustar o enquadramento.</p>\n      </div>\n', true)
  }),

  /* 2 · NOME DA EMPRESA E NIF */
  Object.assign({}, base, {
    rota: 'recrutador/passos/2',
    titulo: 'Nome da empresa e NIF', trata: 'o nome da empresa e o NIF, que a equipa da VO verifica.',
    descricao: 'Nome da empresa e NIF', js: [n(2)],
    texto: 'O NIF é verificado pela equipa da VO antes de a empresa publicar vagas.',
    corpo: corpo(
      campo('nome', 'Nome da empresa', '<input class="vo-controlo" id="nome" name="nome" type="text" autocomplete="organization" maxlength="80" placeholder="Como está registada">') +
      campo('nif', 'NIF', '<input class="vo-controlo vo-numeros" id="nif" name="nif" type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="541718326">', 'Só os algarismos: 9 ou 10.'))
  }),

  /* 3 · ÁREA DE ATIVIDADE */
  Object.assign({}, base, {
    rota: 'recrutador/passos/3', extras: ['seletor', 'mascote'],
    titulo: 'Área de atividade', trata: 'a área de atividade da empresa, com o seletor inteligente.',
    descricao: 'Área de atividade da empresa', js: [n(3)],
    texto: 'Em que área a empresa trabalha. Ajuda a sugerir-lhe profissionais.',
    corpo: corpo(seletor('tipo="area"', 'area-rotulo', 'A área da empresa'))
  }),

  /* 4 · PROVÍNCIA E MUNICÍPIO */
  Object.assign({}, base, {
    rota: 'recrutador/passos/4',
    titulo: 'Província e município', trata: 'onde fica a empresa, conforme a divisão oficial em vigor.',
    descricao: 'Local da empresa', js: [n(4)],
    texto: 'Onde fica a empresa. As vagas aparecem primeiro para quem está perto.',
    corpo: corpo(
      '      <div class="vo-select vo-campo" id="localizacao">\n        <label class="vo-campo__rotulo vo-rotulo" for="provincia">Província</label>\n' +
      '        <select class="vo-controlo" id="provincia" name="provincia"><option value="">Escolha uma província</option></select>' + icone('seta-baixo', 'vo-select__seta') + '\n      </div>\n' +
      '      <div class="vo-select vo-campo" id="localizacao-municipio">\n        <label class="vo-campo__rotulo vo-rotulo" for="municipio">Município</label>\n' +
      '        <select class="vo-controlo" id="municipio" name="municipio"><option value="">Escolha primeiro a província</option></select>' + icone('seta-baixo', 'vo-select__seta') + '\n      </div>\n')
  }),

  /* 5 · NOME E CONTACTO DO RECRUTADOR */
  Object.assign({}, base, {
    rota: 'recrutador/passos/5',
    titulo: 'Nome e contacto do recrutador', trata: 'o nome do recrutador e um contacto (e-mail ou telefone) para a VO o contactar.',
    descricao: 'Nome e contacto do recrutador', js: [n(5)],
    texto: 'É você que trata das vagas e dos candidatos. Deixe um contacto para a VO falar consigo.',
    corpo: corpo(
      campo('nome_recrutador', 'O seu nome', '<input class="vo-controlo" id="nome_recrutador" name="nome_recrutador" type="text" autocomplete="name" maxlength="80" placeholder="Como se chama">') +
      '      <fieldset class="vo-campo">\n' +
      '        <legend class="vo-campo__rotulo vo-rotulo">Contacto do recrutador</legend>\n' +
      '        <div class="vo-segmentado">\n' +
      '          <div class="vo-segmentado__opcoes">\n' +
      '            <label class="vo-segmentado__opcao"><input type="radio" name="metodo" value="email" checked><span class="vo-segmentado__rotulo">' + icone('correio') + 'E-mail</span></label>\n' +
      '            <label class="vo-segmentado__opcao"><input type="radio" name="metodo" value="telefone"><span class="vo-segmentado__rotulo">' + icone('telefone') + 'Telefone</span></label>\n' +
      '          </div>\n' +
      '        </div>\n' +
      '      </fieldset>\n' +
      '      <div class="vo-campo" data-metodo="email">\n' +
      '        <label class="vo-campo__rotulo vo-rotulo" for="recrutador-email">E-mail</label>\n' +
      '        <input class="vo-controlo" id="recrutador-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="nome@email.com">\n' +
      '      </div>\n' +
      '      <div class="vo-campo" data-metodo="telefone" hidden>\n' +
      '        <label class="vo-campo__rotulo vo-rotulo" for="recrutador-telefone">Telefone</label>\n' +
      '        <div class="vo-telefone">\n' +
      '          <span class="vo-telefone__prefixo" aria-hidden="true">+244</span>\n' +
      '          <input class="vo-controlo" id="recrutador-telefone" name="telefone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="9" placeholder="912 345 678" aria-describedby="recrutador-telefone-ajuda">\n' +
      '        </div>\n' +
      '        <p class="vo-ajuda" id="recrutador-telefone-ajuda">9 algarismos, começados por 9.</p>\n' +
      '      </div>\n')
  }),

  /* 6 · QUE PROFISSIONAIS PROCURA */
  Object.assign({}, base, {
    rota: 'recrutador/passos/6', extras: ['seletor', 'mascote'],
    titulo: 'Que profissionais procura', trata: 'as profissões de que a empresa precisa, com o seletor inteligente (várias).',
    descricao: 'Profissionais que a empresa procura', js: [n(6)],
    texto: 'Escolha várias. A VO sugere-lhe profissionais dessas áreas.',
    corpo: corpo(seletor('tipo="profissao" multiple', 'procura-rotulo', 'Profissões que procura'))
  }),

  /* 7 · RESUMO E ENVIO PARA VERIFICAÇÃO */
  Object.assign({}, base, {
    rota: 'recrutador/passos/7', extras: ['mascote'],
    titulo: 'Resumo e envio para verificação', trata: 'rever tudo, editar cada ponto e enviar para a verificação do NIF.',
    descricao: 'Resumo da empresa', css: ['css/paginas/passos/resumo.css'], js: [n(7)],
    rotuloContinuar: 'Enviar para verificação',
    texto: 'Rever os dados da empresa. Pode tocar em "Editar" em qualquer ponto.',
    corpo:
      '    <!-- Resumo: um ponto por linha, com "Editar" -->\n' +
      '    <div class="vo-resumo" data-resumo aria-label="Resumo da empresa"></div>\n\n' +
      '    <p class="vo-legenda vo-passo__rascunho" data-passo-rascunho role="status" aria-live="polite"></p>\n' +
      '    <form id="passo-form" hidden></form>\n'
  })
];
