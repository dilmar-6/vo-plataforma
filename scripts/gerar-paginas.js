/* ==========================================================================
   GERADOR DE PÁGINAS HTML (ferramenta de trabalho, não faz parte do site)
   O que trata: escreve, com a mesma armação, os ficheiros finais paginas/<rota>/index.html:
                 cabeçalho com os estilos e os serviços por esta ordem, guarda de acesso,
                 marca, menu e o conteúdo próprio de cada ecrã.
   Onde é usado: node scripts/gerar-paginas.js (quando se acrescenta ou muda um ecrã).
   O que se pode mudar: as listas de ficheiros comuns em baixo; os ecrãs vivem em
                 scripts/paginas/*.js.
   Nota: cada página gerada não tem CSS nem JavaScript dentro; só ligações a ficheiros.
   ========================================================================== */
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..', 'vo');

/* Sempre síncronos: rotas e armazenamento (o tema vem ligado antes, à parte) */
const BASE_SYNC = ['js/servicos/rotas.js', 'js/servicos/armazenamento.js']; // tema.js já vem ligado antes, à parte
/* Regras: dados temporários antes de dados.js; sessão antes da guarda. Nas páginas com
   guarda de acesso correm antes de desenhar; nas públicas correm depois (defer). */
const DADOS = ['datas', 'localidades', 'catalogo', 'utilizadores', 'perfis', 'empresas', 'vagas', 'candidaturas', 'entrevistas', 'notificacoes', 'denuncias-pedidos']
  .map(function (f) { return 'js/dados-temporarios/' + f + '.js'; });
const REGRAS = DADOS.concat(['js/servicos/dados.js', 'js/servicos/validacao.js', 'js/servicos/autenticacao-simulada.js', 'js/servicos/sessao.js']);

/* Serviços e componentes comuns, carregados depois (defer) */
const SERVICOS = ['formato', 'estados', 'permissoes', 'perfis', 'vagas', 'candidaturas', 'entrevistas', 'empresas', 'avisos', 'denuncias', 'admin', 'conta']
  .map(function (f) { return 'js/servicos/' + f + '.js'; });
/* O mascote faz parte da base: qualquer ecrã pode cair num estado vazio, de erro ou de
   sucesso, que leva o mascote «dúvida» ou «sucesso»; só aparece onde a página o pedir */
const COMPONENTES_BASE = ['icones', 'dom', 'ui', 'formulario', 'contacto', 'cartoes', 'ficha', 'ecra', 'avisos-lista', 'mascote'].map(function (f) { return 'js/componentes/' + f + '.js'; });

/* Estilos base e de componentes, na ordem de dependência */
/* fonte-embed: a Space Grotesk em base64, para carregar sem servidor */
const CSS_BASE = ['fonte-embed', 'reset', 'variaveis', 'tema-escuro', 'tipografia', 'layout'].map(function (f) { return 'css/base/' + f + '.css'; });
const CSS_COMP_BASE = ['icone', 'logotipo', 'avatar', 'botoes', 'formularios', 'cartoes', 'etiquetas', 'alertas', 'progresso', 'estados', 'listas', 'ficha', 'mascote']
  .map(function (f) { return 'css/componentes/' + f + '.css'; });

/* Extras por molde: [css de componente, js de componente] */
const EXTRA = {
  menu: ['menu', 'menu'], cabecalho: ['header', 'cabecalho'], mascote: ['mascote', 'mascote'],
  seletor: ['seletor-inteligente', 'seletor-inteligente'], dialogo: ['dialogo', 'dialogo'],
  passos: ['passos', 'passos'], foto: ['foto', 'foto']
};

/* Moldes de página */
const MOLDES = {
  /* Ecrã de entrada: login, registo, recuperação */
  publico: function (ctx) {
    return '<body class="vo-app">\n  <a class="vo-saltar" href="#conteudo">Saltar para o conteúdo</a>\n\n' + ctx.corpo + '\n</body>';
  },
  /* Ecrã interno: cabeçalho em cima, conteúdo ao centro, menu em baixo ou à esquerda */
  interno: function (ctx) {
    return '<body class="vo-app">\n' +
      '  <!-- Atalho de acessibilidade -->\n  <a class="vo-saltar" href="#conteudo">Saltar para o conteúdo</a>\n\n' +
      '  <!-- Estrutura do ambiente: cabeçalho, conteúdo e menu -->\n' +
      '  <div class="vo-estrutura">\n' +
      '    <vo-cabecalho titulo="' + ctx.titulo + '"></vo-cabecalho>\n\n' +
      '    <main class="vo-conteudo" id="conteudo" tabindex="-1">\n' + ctx.corpo + '\n    </main>\n\n' +
      '    <vo-menu' + (ctx.tipo ? ' tipo="' + ctx.tipo + '"' : '') + (ctx.ativo ? ' ativo="' + ctx.ativo + '"' : '') + '></vo-menu>\n' +
      '  </div>\n' +
      (ctx.scriptsExtra || '') + '\n</body>';
  },
  /* Entrada (index.html): só a marca e "A abrir"; o encaminhamento está em js/paginas/entrada.js */
  entrada: function (ctx) {
    return '<body class="vo-app">\n  <main class="vo-entrada" id="conteudo" tabindex="-1">\n' +
      '    <!-- Enquanto encaminha, mostra a marca -->\n' +
      '    <vo-logotipo></vo-logotipo>\n' +
      '    <p class="vo-legenda" role="status">A abrir a VO...</p>\n' +
      '    <noscript><p class="vo-texto">A VO precisa de JavaScript para abrir. Ative-o e recarregue a página.</p></noscript>\n' +
      '  </main>\n</body>';
  },
  /* Passo de criação: marca, sair, progresso, título, formulário e navegação */
  passo: function (ctx) {
    return '<body class="vo-app">\n' +
      '  <a class="vo-saltar" href="#conteudo">Saltar para o conteúdo</a>\n\n' +
      '  <main class="vo-passo" id="conteudo" tabindex="-1">\n' +
      '    <!-- Topo: marca e terminar sessão -->\n' +
      '    <div class="vo-passo__topo">\n' +
      '      <vo-logotipo></vo-logotipo>\n' +
      '      <button type="button" class="vo-botao vo-botao--fantasma vo-botao--pequeno" data-passo-sair>Terminar sessão</button>\n' +
      '    </div>\n\n' +
      '    <!-- Progresso: "Passo X de N" -->\n' +
      '    <div data-passo-progresso></div>\n\n' +
      '    <header class="vo-passo__cabecalho">\n' +
      '      <p class="vo-sobretitulo">' + (ctx.sobretitulo || 'VO') + '</p>\n' +
      '      <h1 class="vo-titulo-pagina">' + ctx.titulo + '</h1>\n' +
      (ctx.texto ? '      <p class="vo-texto vo-texto--secundario">' + ctx.texto + '</p>\n' : '') +
      '    </header>\n\n' +
      ctx.corpo + '\n' +
      (ctx.navegacao === false ? '' :
        '\n    <!-- Navegação: Voltar e Continuar -->\n' +
        '    <nav class="vo-passo__navegacao" aria-label="Navegação do passo">\n' +
        (ctx.semVoltar ? '' : '      <a class="vo-botao vo-botao--secundario" data-passo-voltar>' + ctx.icone('voltar') + ' Voltar</a>\n') +
        '      <button class="vo-botao vo-botao--principal" type="submit" form="' + (ctx.form || 'passo-form') + '" data-ao-enviar="A guardar...">' + (ctx.rotuloContinuar || 'Continuar') + ' ' + ctx.icone('avancar') + '</button>\n' +
        '    </nav>\n') +
      '  </main>\n</body>';
  }
};

/* Sem repetições, na ordem em que aparecem */
function unicos(lista) { return lista.filter(function (f, i) { return lista.indexOf(f) === i; }); }

/* Monta e escreve uma página */
function pagina(d) {
  /* index.html é a raiz do site; os outros ecrãs ficam em paginas/<rota>/ */
  const naRaiz = d.rota === '';
  const profundidade = naRaiz ? 0 : d.rota.split('/').length + 1;
  const raiz = '../'.repeat(profundidade);
  /* Passos: sempre o componente de passos; ecrã interno: sempre o menu e o cabeçalho */
  const extras = (d.extras || []).concat(d.molde === 'passo' ? ['passos'] : [], d.molde === 'interno' ? ['menu', 'cabecalho'] : []);
  const cssPaginas = d.css || [];
  /* Página leve (a entrada): só o essencial para encaminhar */
  const cssComp = d.leve ? ['css/componentes/icone.css', 'css/componentes/logotipo.css']
    : unicos(CSS_COMP_BASE.concat(extras.map(function (x) { return 'css/componentes/' + EXTRA[x][0] + '.css'; }), cssPaginas));
  const jsComp = unicos(COMPONENTES_BASE.concat(extras.map(function (x) { return 'js/componentes/' + EXTRA[x][1] + '.js'; }), ['js/componentes/logotipo.js']));
  const comGuarda = !!d.acesso && d.acesso !== 'publico';
  const sync = comGuarda ? BASE_SYNC.concat(REGRAS) : BASE_SYNC;
  const servicos = d.leve ? [] : SERVICOS;
  const defer = (comGuarda ? [] : REGRAS).concat(servicos, d.leve ? ['js/componentes/logotipo.js'] : jsComp, d.js || []);
  const linhas = function (lista, modelo) { return lista.map(function (f) { return '  ' + modelo.replace('{F}', f); }).join('\n'); };

  const html = '<!-- ==========================================================================\n' +
    '     ' + (naRaiz ? 'ENTRADA DO SITE' : d.titulo.toUpperCase() + ' (' + d.rota + ')') + '\n' +
    '     O que trata: ' + d.trata + '\n' +
    '     Onde é usado: ' + (d.rota ? 'ecrã ' + d.rota : 'raiz do site (index.html)') + '.\n' +
    '     O que se pode mudar: os textos desta página; o comportamento em ' + (d.js || []).join(', ') + ';\n' +
    '                 os estilos em ' + (cssPaginas.length ? cssPaginas.join(', ') : 'componentes partilhados') + '.\n' +
    '     Gerado por scripts/gerar-paginas.js; não tem CSS nem JavaScript dentro.\n' +
    '     ========================================================================== -->\n' +
    '<!DOCTYPE html>\n<html lang="pt" data-raiz="' + raiz + '" data-acesso="' + (d.acesso || 'publico') + '">\n<head>\n' +
    '  <meta charset="utf-8">\n' +
    '  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
    '  <meta name="description" content="' + d.descricao + '">\n' +
    '  <title>' + (naRaiz ? 'VO' : d.titulo + ' · VO') + '</title>\n\n' +
    '  <!-- Ícone do separador (muda com o tema); a fonte vem em css/base/fonte-embed.css -->\n' +
    '  <link rel="icon" href="' + raiz + 'assets/logotipos/logo_vo_black.svg" type="image/svg+xml" data-logotipo>\n' +
    '\n' +
    '  <!-- Tema: aplicado antes de a página aparecer -->\n' +
    '  <script src="' + raiz + 'js/servicos/tema.js"></script>\n\n' +
    '  <!-- Estilos base -->\n' + linhas(CSS_BASE, '<link rel="stylesheet" href="{RAIZ}{F}">').replace(/\{RAIZ\}/g, raiz) + '\n\n' +
    '  <!-- Componentes reutilizáveis -->\n' + linhas(cssComp, '<link rel="stylesheet" href="{RAIZ}{F}">').replace(/\{RAIZ\}/g, raiz) + '\n\n' +
    '  <!-- Serviços: aplicam as guardas de acesso antes de a página aparecer -->\n' +
    linhas(sync, '<script src="{RAIZ}{F}"></script>').replace(/\{RAIZ\}/g, raiz) + '\n' +
    (comGuarda ? '  <script src="' + raiz + 'js/servicos/sessao-guarda.js"></script>\n' : '') + '\n' +
    '  <!-- Serviços, componentes e comportamento desta página -->\n' +
    linhas(defer, '<script src="{RAIZ}{F}" defer></script>').replace(/\{RAIZ\}/g, raiz) + '\n' +
    '</head>\n' +
    MOLDES[d.molde]({
      corpo: d.corpo, titulo: d.titulo, texto: d.texto, tipo: d.tipo, ativo: d.ativo || '', form: d.form || '',
      semVoltar: d.semVoltar, navegacao: d.navegacao, rotuloContinuar: d.rotuloContinuar, sobretitulo: d.sobretitulo,
      sobretitulo: d.sobretitulo,
      icone: function (n) { return '<span class="vo-icone" data-icone="' + n + '" aria-hidden="true"></span>'; }
    }) + '\n</html>\n';

  const ficheiro = naRaiz ? path.join(RAIZ, 'index.html') : path.join(RAIZ, 'paginas', d.rota, 'index.html');
  fs.mkdirSync(path.dirname(ficheiro), { recursive: true });
  fs.writeFileSync(ficheiro, html, 'utf8');
  return ficheiro;
}

/* Lê todos os módulos de páginas e escreve as páginas */
const modulo = process.argv[2] || '';
let escritas = 0;
fs.readdirSync(path.join(__dirname, 'paginas')).filter(function (f) { return /\.js$/.test(f) && (!modulo || f.indexOf(modulo) !== -1); }).forEach(function (f) {
  require(path.join(__dirname, 'paginas', f)).forEach(function (d) { pagina(d); escritas += 1; });
});
console.log('Escritas ' + escritas + ' páginas em ' + path.join(RAIZ, 'paginas'));
