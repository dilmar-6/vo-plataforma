/* ==========================================================================
   SERVIÇO DE DADOS
   O que trata: leitura e escrita de todos os registos da plataforma. É o ÚNICO sítio
                 que toca nos dados; os ecrãs pedem sempre aos serviços.
   Onde é usado: todos os serviços (candidaturas, vagas, avisos, admin...).
   O que se pode mudar: ao ligar a base de dados, substituir o interior deste ficheiro
                 (listar, obter, criar, atualizar, remover) pela ligação real; os nomes
                 das coleções são os da tabela "Para os colegas: base de dados".
   Nesta fase: os dados falsos de js/dados-temporarios/ são copiados para o
                 armazenamento do navegador no primeiro arranque (semear(), chamada no
                 fim deste ficheiro) e depois alterados lá.
   ========================================================================== */
(function (VO) {
  'use strict';

  var Z = VO.armazenamento;
  var CHAVE_VERSAO = 'dados:versao';

  /* Mudar o número para forçar uma nova cópia dos dados temporários */
  var VERSAO = 2;

  /* Coleções: os nomes são os registos propostos para a base de dados */
  var COLECOES = [
    'utilizador', 'perfil', 'experiencia', 'formacao', 'idioma', 'projeto',
    'empresa', 'vaga', 'candidatura', 'entrevista', 'notificacao',
    'denuncia', 'pedido', 'registo_admin'
  ];
  var cache = {};

  /* Copia os dados temporários para o armazenamento, se ainda não tiverem sido copiados */
  function semear() {
    if (Z.ler(CHAVE_VERSAO) === VERSAO) { return false; }
    COLECOES.forEach(function (col) {
      var inicial = (VO.dadosTemporarios[col] || []).map(function (reg) { return JSON.parse(JSON.stringify(reg)); });
      Z.guardar('dados:' + col, inicial);
    });
    Z.guardar(CHAVE_VERSAO, VERSAO);
    cache = {};
    return true;
  }

  /* Carrega uma coleção para a memória (uma só vez) */
  function carregar(col) {
    if (!(col in cache)) { cache[col] = Z.ler('dados:' + col, []); }
    return cache[col];
  }

  /* Grava uma coleção */
  function gravar(col) { Z.guardar('dados:' + col, cache[col]); }

  /* Lista os registos de uma coleção; opcionalmente só os que passam no filtro */
  function listar(col, filtro) {
    var lista = carregar(col);
    return filtro ? lista.filter(filtro) : lista.slice();
  }

  /* Devolve um registo pelo id (aceita id em texto, vindo do endereço) */
  function obter(col, id) {
    return carregar(col).filter(function (reg) { return String(reg.id) === String(id); })[0] || null;
  }

  /* Cria um registo novo com o próximo id e a data de criação */
  function criar(col, registo) {
    var lista = carregar(col);
    var max = lista.reduce(function (m, reg) { return Math.max(m, Number(reg.id) || 0); }, 0);
    var novo = Object.assign({}, registo);
    novo.id = max + 1;
    if (!novo.criado_em) { novo.criado_em = new Date().toISOString(); }
    lista.push(novo);
    gravar(col);
    return novo;
  }

  /* Altera campos de um registo; devolve o registo ou null se não existir */
  function atualizar(col, id, alteracoes) {
    var reg = obter(col, id);
    if (!reg) { return null; }
    Object.keys(alteracoes).forEach(function (campo) { reg[campo] = alteracoes[campo]; });
    gravar(col);
    return reg;
  }

  /* Apaga um registo */
  function remover(col, id) {
    cache[col] = carregar(col).filter(function (reg) { return String(reg.id) !== String(id); });
    gravar(col);
  }

  /* Apaga um registo pelo campo (ex.: perfil de um utilizador) */
  function removerPor(col, campo, valor) {
    cache[col] = carregar(col).filter(function (reg) { return reg[campo] !== valor; });
    gravar(col);
  }

  /* Primeira utilização: copia os dados temporários para o armazenamento local */
  semear();

  /* Exportação */
  VO.dados = {
    semear: semear, listar: listar, obter: obter, criar: criar,
    atualizar: atualizar, remover: remover, removerPor: removerPor, COLECOES: COLECOES
  };
})(window.VO = window.VO || {});
