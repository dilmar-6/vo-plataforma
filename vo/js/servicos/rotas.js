/* ==========================================================================
   SERVIÇO DE ROTAS
   O que trata: a lista de endereços da plataforma e a sua conversão para URLs.
                 Cada ecrã é um ficheiro real em paginas/<rota>/index.html, por isso
                 funciona em qualquer servidor estático (inclusive GitHub Pages).
   Onde é usado: todas as páginas (no <head>); todos os links são feitos por aqui.
   O que se pode mudar: para passar aos endereços da tabela de rotas (/login, /admin,
                 ...) quando houver um servidor, basta alterar a função url().
   ========================================================================== */
(function (VO) {
  'use strict';

  /* Endereços da plataforma: nome → ecrã. Adicionar aqui cada ecrã novo. */
  var ROTAS = [
    'login', 'recuperar', 'recuperar/codigo', 'recuperar/passe', 'recuperar/pedido',
    'registo', 'registo/confirmar', 'registo/tipo', 'conta-suspensa',
    'nao-encontrada', 'termos', 'privacidade', 'definicoes', 'denunciar',
    'profissional/passos/1', 'profissional/passos/2', 'profissional/passos/3', 'profissional/passos/4',
    'profissional/passos/5', 'profissional/passos/6', 'profissional/passos/7', 'profissional/passos/8',
    'profissional/passos/9', 'profissional/passos/10', 'profissional/passos/11', 'profissional/passos/12',
    'profissional/passos/13',
    'profissional/inicio', 'profissional/vagas', 'profissional/vagas/detalhe', 'profissional/vagas/candidatar',
    'profissional/candidaturas', 'profissional/candidaturas/detalhe', 'profissional/notificacoes',
    'profissional/perfil', 'profissional/perfil/publico', 'profissional/empresa',
    'recrutador/passos/1', 'recrutador/passos/2', 'recrutador/passos/3', 'recrutador/passos/4',
    'recrutador/passos/5', 'recrutador/passos/6', 'recrutador/passos/7',
    'recrutador/inicio', 'recrutador/vagas', 'recrutador/vagas/nova', 'recrutador/vagas/detalhe',
    'recrutador/candidatos', 'recrutador/candidatos/detalhe', 'recrutador/notificacoes',
    'recrutador/entrevistas', 'recrutador/entrevistas/nova', 'recrutador/perfil',
    'admin'
  ];

  /* Raiz do projeto: deduzida da posição deste ficheiro (…/js/servicos/rotas.js) */
  var raiz = (function () {
    var origem = document.currentScript && document.currentScript.src;
    if (origem) { return origem.replace(/js\/servicos\/rotas\.js.*$/, ''); }
    return document.documentElement.getAttribute('data-raiz') || '';
  })();

  /* Abrir por ficheiro (file://) pede o nome do ficheiro; por servidor basta a pasta */
  var sufixo = window.location.protocol === 'file:' ? 'index.html' : '';

  /* URL de um ecrã, com parâmetros opcionais */
  function url(rota, parametros) {
    var u = raiz + 'paginas/' + rota + '/' + sufixo;
    if (parametros) {
      var pares = [];
      Object.keys(parametros).forEach(function (chave) {
        var v = parametros[chave];
        if (v !== undefined && v !== null && v !== '') {
          pares.push(encodeURIComponent(chave) + '=' + encodeURIComponent(v));
        }
      });
      if (pares.length) { u += '?' + pares.join('&'); }
    }
    return u;
  }

  /* URL de um ficheiro do projeto (imagens, documentos) */
  function recurso(caminho) { return raiz + caminho; }

  /* Navegação */
  function ir(rota, parametros) { window.location.assign(url(rota, parametros)); }
  function trocar(rota, parametros) { window.location.replace(url(rota, parametros)); }

  /* Rota e parâmetros da página atual; rota null se for desconhecida */
  function atual() {
    var bruto = (window.location.search || '').replace(/^\?/, '');
    var parametros = {};
    bruto.split('&').forEach(function (par) {
      if (!par) { return; }
      var partes = par.split('=');
      parametros[decodeURIComponent(partes[0])] = decodeURIComponent((partes[1] || '').replace(/\+/g, ' '));
    });
    var caminho = decodeURIComponent(window.location.pathname);
    var i = caminho.lastIndexOf('/paginas/');
    var rota = null;
    if (i !== -1) {
      var relativo = caminho.slice(i + '/paginas/'.length).replace(/index\.html$/, '').replace(/\/$/, '');
      if (ROTAS.indexOf(relativo) !== -1) { rota = relativo; }
    }
    return { rota: rota, parametros: parametros };
  }

  /* Exportação */
  VO.rotas = { ROTAS: ROTAS, raiz: raiz, url: url, recurso: recurso, ir: ir, trocar: trocar, atual: atual };
})(window.VO = window.VO || {});
