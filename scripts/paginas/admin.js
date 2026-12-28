/* ==========================================================================
   PAINEL DO ADMIN (definição para scripts/gerar-paginas.js)
   O que trata: o painel do admin — Utilizadores, verificação de empresas, moderação de vagas,
                 Denúncias, Estatísticas, Pedidos à equipa e o Registo de tudo o que se fez.
   Regras: bloquear ou remover pede motivo e fica registado; nunca mostra mascote.
   ========================================================================== */

const icone = (n, classe) => '<span class="vo-icone' + (classe ? ' ' + classe : '') + '" data-icone="' + n + '" aria-hidden="true"></span>';

/* Abas superiores: uma por secção; ?secao= escolhe */
const SECCOES = [
  ['utilizadores', 'Utilizadores'], ['empresas', 'Empresas'], ['vagas', 'Vagas'], ['denuncias', 'Denúncias'],
  ['estatisticas', 'Estatísticas'], ['pedidos', 'Pedidos'], ['registo', 'Registo']
];

/* Secção do painel: começa escondida; o comportamento mostra a pedida */
const seccao = (id, interior) => '  <section class="vo-painel-seccao" data-secao="' + id + '" aria-labelledby="seccao-' + id + '-titulo" hidden>\n  ' + interior + '</section>\n\n';

/* Barra de pesquisa com seletor */
const pesquisa = (rotulo, opcoes) =>
  '  <form class="vo-filtros" data-filtro="' + opcoes.nome + '" novalidate>\n' +
  '    <div class="vo-pesquisa vo-campo"><label class="vo-rotulo vo-visualmente-oculto" for="' + opcoes.nome + '-termo">' + rotulo + '</label>' +
  icone('pesquisa') + '<input class="vo-controlo" type="search" id="' + opcoes.nome + '-termo" name="termo" autocomplete="off"></div>\n' +
  opcoes.selects.map(function (s) {
    return '    <div class="vo-campo vo-select"><label class="vo-campo__rotulo vo-rotulo" for="' + opcoes.nome + '-' + s.nome + '">' + s.rotulo + '</label>' +
      '<select class="vo-controlo" id="' + opcoes.nome + '-' + s.nome + '" name="' + s.nome + '"><option value="">' + (s.todas || 'Todos') + '</option>' +
      s.opcoes.map(function (o) { return '<option value="' + o.valor + '">' + o.texto + '</option>'; }).join('') + '</select>' + icone('seta-baixo', 'vo-select__seta') + '</div>\n';
  }).join('') +
  '  </form>\n\n';

module.exports = [{
  rota: 'admin', molde: 'interno', acesso: 'admin', tipo: 'admin', titulo: 'Admin',
  trata: 'o painel do admin: utilizadores, verificação de empresas, moderação de vagas, denúncias, estatísticas, pedidos e registo.',
  descricao: 'Painel de administração da VO.',
  css: ['css/paginas/admin/admin.css'],
  js: ['js/paginas/admin/painel.js'],
  extras: ['dialogo'],
  corpo:
    '  <header class="vo-cabecalho-pagina">\n    <div class="vo-cabecalho-pagina__texto">\n' +
    '      <h1 class="vo-titulo-pagina">Painel do admin</h1>\n' +
    '      <p class="vo-texto vo-texto--secundario">Bloquear, remover, verificar ou retirar: pede sempre motivo e fica registado.</p>\n    </div>\n  </header>\n\n' +
    '  <div data-alerta hidden></div>\n\n' +
    '  <!-- Abas do painel -->\n' +
    '  <nav class="vo-abas" aria-label="Secções do painel" data-abas>\n' +
    SECCOES.map(function (s) { return '    <a href="index.html?secao=' + s[0] + '" data-aba="' + s[0] + '">' + s[1] + '</a>\n'; }).join('') +
    '  </nav>\n\n' +
    seccao('utilizadores',
      '<h2 class="vo-visualmente-oculto" id="seccao-utilizadores-titulo">Utilizadores</h2>\n' +
      pesquisa('Procurar utilizador', { nome: 'u', selects: [{ nome: 'tipo', rotulo: 'Tipo', opcoes: [{ valor: 'profissional', texto: 'Profissionais' }, { valor: 'recrutador', texto: 'Recrutadores' }, { valor: 'admin', texto: 'Admins' }] },
        { nome: 'estado', rotulo: 'Situação', todas: 'Todas', opcoes: [{ valor: 'ativa', texto: 'Ativas' }, { valor: 'por_confirmar', texto: 'Por confirmar' }, { valor: 'suspensa', texto: 'Suspensas' }] }] }) +
      '  <div data-zona="utilizadores"></div>') +
    seccao('empresas',
      '<nav class="vo-abas vo-abas--dentro" aria-label="Estado da verificação" data-sub-abas="empresas">\n' +
      ['|Todas', 'em_verificacao|Por verificar', 'verificada|Verificadas', 'recusada|Recusadas'].map(function (s) { var p = s.split('|'); return '    <button type="button" class="vo-botao" data-sub="' + p[0] + '">' + p[1] + '</button>\n'; }).join('') +
      '  </nav>\n  <div data-zona="empresas"></div>') +
    seccao('vagas',
      '<nav class="vo-abas vo-abas--dentro" aria-label="Estado das vagas" data-sub-abas="vagas">\n' +
      ['|Todas', 'aberta|Publicadas', 'rascunho|Preparadas', 'cancelada|Canceladas ou retiradas', 'fechada|Fechadas'].map(function (s) { var p = s.split('|'); return '    <button type="button" class="vo-botao" data-sub="' + p[0] + '">' + p[1] + '</button>\n'; }).join('') +
      '  </nav>\n  <div data-zona="vagas"></div>') +
    seccao('denuncias',
      '<nav class="vo-abas vo-abas--dentro" aria-label="Estado das denúncias" data-sub-abas="denuncias">\n' +
      ['pendente|Por tratar', 'atendida|Atendidas', 'arquivada|Arquivadas', '|Todas'].map(function (s) { var p = s.split('|'); return '    <button type="button" class="vo-botao" data-sub="' + p[0] + '">' + p[1] + '</button>\n'; }).join('') +
      '  </nav>\n  <div data-zona="denuncias"></div>') +
    seccao('estatisticas', '  <div data-zona="estatisticas"></div>') +
    seccao('pedidos',
      '<nav class="vo-abas vo-abas--dentro" aria-label="Estado dos pedidos" data-sub-abas="pedidos">\n' +
      ['pendente|Por tratar', 'resolvido|Tratados', '|Todos'].map(function (s) { var p = s.split('|'); return '    <button type="button" class="vo-botao" data-sub="' + p[0] + '">' + p[1] + '</button>\n'; }).join('') +
      '  </nav>\n  <div data-zona="pedidos"></div>') +
    seccao('registo', '  <div data-zona="registo"></div>')
}];
