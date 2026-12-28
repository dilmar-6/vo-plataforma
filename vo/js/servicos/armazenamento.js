/* ==========================================================================
   SERVIÇO DE ARMAZENAMENTO
   O que trata: guardar e ler dados no navegador (localStorage), com recurso em memória
                 quando o navegador não permite guardar.
   Onde é usado: todos os serviços que guardam algo (dados, sessão, rascunhos, tema).
   O que se pode mudar: nada por agora; a base de dados substituirá este serviço.
   Nota: tudo o que aqui fica é local e temporário; apaga-se ao limpar o navegador.
   ========================================================================== */
(function (VO) {
  'use strict';

  var PREFIXO = 'vo:';
  var memoria = {};

  /* Verifica se o navegador deixa guardar */
  var disponivel = (function () {
    try {
      localStorage.setItem(PREFIXO + 'teste', '1');
      localStorage.removeItem(PREFIXO + 'teste');
      return true;
    } catch (e) { return false; }
  })();

  /* Lê um valor (JSON); devolve "porDefeito" se não existiar ou estiver corrompido */
  function ler(chave, porDefeito) {
    var texto = null;
    try {
      texto = disponivel ? localStorage.getItem(PREFIXO + chave) : memoria[chave];
    } catch (e) { texto = null; }
    if (texto === null || texto === undefined) { return porDefeito === undefined ? null : porDefeito; }
    try { return JSON.parse(texto); } catch (e) { return porDefeito === undefined ? null : porDefeito; }
  }

  /* Guarda um valor (JSON) */
  function guardar(chave, valor) {
    var texto = JSON.stringify(valor);
    try {
      if (disponivel) { localStorage.setItem(PREFIXO + chave, texto); }
      else { memoria[chave] = texto; }
    } catch (e) { /* armazenamento cheio: mantém-se em memória */ memoria[chave] = texto; }
  }

  /* Apaga uma chave */
  function remover(chave) {
    try {
      if (disponivel) { localStorage.removeItem(PREFIXO + chave); }
    } catch (e) { /* ignorar */ }
    delete memoria[chave];
  }

  /* Apaga tudo o que é da VO (sessão, dados, rascunhos, tema) */
  function limparTudo() {
    var apagar = [];
    try {
      Object.keys(localStorage).forEach(function (chave) {
        if (chave.indexOf(PREFIXO) === 0) { apagar.push(chave); }
      });
    } catch (e) { /* ignorar */ }
    apagar.forEach(function (chave) { localStorage.removeItem(chave); });
    memoria = {};
  }

  /* Exportação */
  VO.armazenamento = { ler: ler, guardar: guardar, remover: remover, limparTudo: limparTudo, disponivel: disponivel };
})(window.VO = window.VO || {});
