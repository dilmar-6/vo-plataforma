/* ==========================================================================
   GERADOR DO REGISTO DE ÍCONES (ferramenta de trabalho, não faz parte do site)
   O que trata: extrai do pacote oficial lucide-static o conteúdo SVG dos ícones
                 usados na VO e escreve vo/js/componentes/icones.js.
   Onde é usado: node scripts/gerar-icones.js (só quando se acrescentam ícones).
   O que se pode mudar: o mapa NOME → ícone Lucide em baixo.
   ========================================================================== */
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const PACOTE = '/tmp/vo-lucide/package';
const SAIDA = path.join(RAIZ, 'vo/js/componentes/icones.js');

/* Nomes portugueses usados nos ecrãs → nomes dos ficheiros Lucide */
const MAPA = {
  'check': 'check', 'seta-baixo': 'chevron-down', 'seta-direita': 'chevron-right', 'seta-esquerda': 'chevron-left',
  'avancar': 'arrow-right', 'voltar': 'arrow-left', 'carregando': 'loader-circle',
  'pesquisa': 'search', 'alerta': 'circle-alert', 'aviso': 'triangle-alert', 'info': 'info',
  'sucesso': 'circle-check', 'correio': 'mail', 'telefone': 'phone', 'olho': 'eye', 'olho-fechado': 'eye-off',
  'local': 'map-pin', 'relogio': 'clock', 'ficheiros': 'files', 'sem-rede': 'wifi-off', 'atualizar': 'refresh-cw',
  'monitor': 'monitor', 'sol': 'sun', 'lua': 'moon', 'fechar': 'x', 'menu': 'menu', 'notificacoes': 'bell',
  'definicoes': 'settings', 'sair': 'log-out', 'utilizador': 'user', 'utilizadores': 'users', 'empresa': 'building-2',
  'vaga': 'briefcase', 'documento': 'file-text', 'calendario': 'calendar', 'calendario-confirmado': 'calendar-check',
  'calendario-cancelado': 'calendar-x', 'online': 'video', 'foto': 'camera', 'imagem': 'image', 'carregar': 'upload',
  'eliminar': 'trash-2', 'denunciar': 'flag', 'verificada': 'shield-check', 'por-verificar': 'shield-alert',
  'editar': 'pencil', 'adicionar': 'plus', 'filtro': 'filter', 'inicio': 'house', 'enviar': 'send', 'destaque': 'star',
  'seguir': 'user-plus', 'seguindo': 'user-check', 'painel': 'layout-dashboard', 'estatisticas': 'chart-column',
  'sugestao': 'message-square', 'bloquear': 'lock', 'desbloquear': 'lock-open', 'proibido': 'ban', 'lista': 'list',
  'ligacao': 'link', 'idioma': 'globe', 'formacao': 'graduation-cap', 'dica': 'lightbulb', 'ajuda': 'circle-help',
  'recusar': 'circle-x', 'descarregar': 'download', 'chave': 'key', 'telemovel': 'smartphone', 'caixa': 'inbox',
  'mais': 'ellipsis', 'partilhar': 'share-2', 'nome': 'id-card', 'data': 'calendar-days', 'experiencia': 'briefcase-business',
  'projeto': 'folder-open', 'biografia': 'text', 'cv': 'file-check', 'dominio': 'layers', 'checkbox': 'square-check'
};

const cabecalho = `/* ==========================================================================
   ÍCONES (Lucide)
   O que trata: registo único dos ícones usados na plataforma e a sua inserção.
   Onde é usado: todas as páginas, através de <span data-icone="nome"> ou de
                 VO.icones.svg(nome). Os desenhos vêm do pacote Lucide (ISC).
   O que se pode mudar: acrescentar ou renomear ícones no objeto CAMINHOS.
   Este ficheiro é gerado por scripts/gerar-icones.js; não editar à mão.
   ========================================================================== */
(function (VO) {
  'use strict';

  /* CAMINHOS DOS ÍCONES: nome usado nos ecrãs → desenho SVG (24x24, traço atual) */
  var CAMINHOS = {
`;

const rodape = `
  };

  /* Atributos comuns a todos os ícones */
  var ATRIBUTOS = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';

  /* Devolve a marcação SVG de um ícone; se não existir, devolve vazio. */
  function svg(nome) {
    var desenho = CAMINHOS[nome];
    if (!desenho) { return ''; }
    return '<svg ' + ATRIBUTOS + '>' + desenho + '</svg>';
  }

  /* Preenche os elementos [data-icone] dentro de um elemento raiz. */
  function renderizar(raiz) {
    var alvo = raiz && raiz.querySelectorAll ? raiz : document;
    var pendentes = alvo.querySelectorAll('[data-icone]:not([data-icone-renderizado])');
    for (var i = 0; i < pendentes.length; i += 1) {
      var el = pendentes[i];
      var marca = svg(el.getAttribute('data-icone'));
      if (marca) { el.innerHTML = marca; }
      el.setAttribute('data-icone-renderizado', 'true');
    }
  }

  /* Insere automaticamente os ícones de tudo o que for aparecendo na página. */
  function observar() {
    if (!window.MutationObserver) { return; }
    var observador = new MutationObserver(function () { renderizar(document.body); });
    observador.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { renderizar(); observar(); });
  } else {
    renderizar(); observar();
  }

  /* Exportação */
  VO.icones = { svg: svg, renderizar: renderizar, nomes: Object.keys(CAMINHOS) };
})(window.VO = window.VO || {});
`;

let corpo = '';
const emFalta = [];
Object.keys(MAPA).forEach(function (nome) {
  const ficheiro = path.join(PACOTE, 'icons', MAPA[nome] + '.svg');
  if (!fs.existsSync(ficheiro)) { emFalta.push(MAPA[nome]); return; }
  let svg = fs.readFileSync(ficheiro, 'utf8');
  const inicio = svg.indexOf('>', svg.indexOf('<svg')) + 1;
  const fim = svg.lastIndexOf('</svg>');
  let interior = svg.slice(inicio, fim).replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').trim();
  corpo += '    ' + JSON.stringify(nome) + ": '" + interior + "',\n";
});

const pacote = JSON.parse(fs.readFileSync(path.join(PACOTE, 'package.json'), 'utf8'));
fs.writeFileSync(SAIDA, cabecalho + corpo + rodape, 'utf8');
console.log('Escritos', Object.keys(MAPA).length - emFalta.length, 'ícones de lucide-static', pacote.version);
console.log(emFalta.length ? 'EM FALTA: ' + emFalta.join(', ') : 'Sem ícones em falta.');
