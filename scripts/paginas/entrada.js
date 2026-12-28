/* ==========================================================================
   ENTRADA DO SITE (definição para scripts/gerar-paginas.js)
   O que trata: o index.html, que serve só de entrada e encaminha para o login ou para
                 o Início da conta com sessão iniciada.
   ========================================================================== */
module.exports = [
  {
    rota: '',
    titulo: 'VO',
    trata: 'a entrada do site: encaminha para a entrada (login) ou para o Início.',
    descricao: 'VO liga empresas a profissionais em Angola.',
    molde: 'entrada',
    leve: true,
    css: ['css/paginas/publicas/entrada.css'],
    js: ['js/paginas/entrada.js']
  }
];
