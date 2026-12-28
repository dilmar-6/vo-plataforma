/* ==========================================================================
   DADOS TEMPORÁRIOS: DENÚNCIAS E PEDIDOS À EQUIPA
   O que trata: denúncias de perfis, empresas e vagas, e pedidos à equipa da VO
                 (transferência do acesso, telefone perdido, sugestões), para testar o
                 painel do admin.
   Onde é usado: painel do admin (Denúncias e Pedidos); Definições (sugestões).
   O que se pode mudar: os registos em baixo; retirar ao ligar a base de dados.
   Campos: ver js/servicos/denuncias.js e js/servicos/admin.js.
   ========================================================================== */
(function (VO) {
  'use strict';
  var D = VO.dadosTemporarios = VO.dadosTemporarios || {};
  var datas = D.datas;

  /* Monta uma denúncia */
  function denuncia(id, tipo, alvoId, alvoTitulo, donoId, utilizador, motivo, descricao, estado, nota, haDias) {
    return {
      id: id, tipo: tipo, alvo_id: alvoId, alvo_titulo: alvoTitulo, dono_id: donoId, utilizador_id: utilizador,
      motivo: motivo, descricao: descricao || '', estado: estado, decisao: estado === 'pendente' ? null : estado,
      nota: nota || '', criada_em: datas.haDias(haDias)
    };
  }

  /* Monta um pedido */
  function pedido(id, tipo, campos, haDias, estado, nota) {
    return Object.assign({ id: id, tipo: tipo, estado: estado || 'pendente', nota: nota || '', criado_em: datas.haDias(haDias) }, campos);
  }

  D.denuncia = [
    /* Marta Chiwale (2) denuncia a vaga "Rececionista de Hotel" (Sabores da Ilha): pediu pagamento */
    denuncia(1, 'vaga', 6, 'Rececionista de Hotel', 14, 2, 'pedido_pagamento', 'No contacto por telefone, pediram 3 000 Kz para marcar a entrevista.', 'pendente', '', 0),
    /* Suraia Kiala (8) denuncia o perfil de um profissional por informação falsa */
    denuncia(2, 'perfil', 3, 'Ivo Quissanga', 3, 8, 'informacao_falsa', 'Diz ter cinco anos de experiência e acabou de criar a conta.', 'pendente', '', 2),
    /* Moisés Quivinda (7) denuncia a vaga "Pedreiro" (Massangue) por publicidade */
    denuncia(3, 'vaga', 8, 'Pedreiro', 15, 7, 'spam', 'A descrição é só publicidade de outra empresa.', 'atendida', 'Vaga retirada e a empresa foi avisada.', 6),
    /* Luzia Muenho (4) denuncia o perfil de Adão Kamulete (5), arquivada sem razão */
    denuncia(4, 'perfil', 5, 'Adão Kamulete', 5, 4, 'assedio', '', 'arquivada', 'Sem indícios; arquivada.', 9)
  ];

  D.pedido = [
    /* Ernesto Kiwewe (13) pede a transferência do acesso da Kubico */
    pedido(1, 'transferencia', { empresa_id: 1, utilizador_id: 13, motivo: 'Vou para outra empresa em fevereiro.', contacto_novo: 'luanda.rh@kubico.ao' }, 1),
    /* Helena Cassoma (9) perdeu o telefone com que se registou */
    pedido(2, 'telefone_perdido', { nome: 'Helena Cassoma', email: 'helena.cassoma@gmail.com', descricao: 'Perdi o número 923334455 e queria continuar a conta com este e-mail.' }, 3),
    /* Ivo Quissanga (3) deixou uma sugestão */
    pedido(3, 'sugestao', { utilizador_id: 3, texto: 'Gostava de ver vagas de estágio à parte.' }, 4, 'resolvido', 'Em estudo para a próxima versão.')
  ];
})(window.VO = window.VO || {});
