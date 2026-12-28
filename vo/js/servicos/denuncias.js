/* ==========================================================================
   SERVIÇO DE DENÚNCIAS
   O que trata: denunciar um perfil, uma empresa ou uma vaga, e o tratamento pela VO.
   Onde é usado: página Denunciar (comum a todos); painel do admin.
   O que se pode mudar: a lista de motivos em MOTIVOS.
   Regras: nunca leva mascote; fica registada e é tratada pela equipa da VO.
   ========================================================================== */
(function (VO) {
  'use strict';

  var D = VO.dados;

  /* Motivos possíveis */
  var MOTIVOS = [
    { valor: 'informacao_falsa', texto: 'Informação falsa' },
    { valor: 'pedido_pagamento', texto: 'Pediu dinheiro para candidatar ou contratar' },
    { valor: 'conteudo_ofensivo', texto: 'Conteúdo ofensivo ou inadequado' },
    { valor: 'assedio', texto: 'Assédio ou discriminação' },
    { valor: 'spam', texto: 'Publicidade ou mensagens em massa' },
    { valor: 'outro', texto: 'Outro motivo' }
  ];

  /* Nomes do que se denuncia */
  var TIPOS = { perfil: 'Perfil', empresa: 'Empresa', vaga: 'Vaga' };

  /* Título e dono do que foi denunciado, para o admin saber do que se trata */
  function alvoDe(tipo, id) {
    if (tipo === 'perfil') {
      var p = VO.perfis.porUtilizador(id);
      return { titulo: p ? p.nome : ('Utilizador ' + id), dono_id: Number(id) };
    }
    if (tipo === 'empresa') {
      var e = D.obter('empresa', id);
      return { titulo: e ? e.nome : ('Empresa ' + id), dono_id: e ? e.recrutador_id : null, empresa_id: Number(id) };
    }
    var v = VO.vagas.obter(id);
    return { titulo: v ? v.titulo : ('Vaga ' + id), dono_id: v && v.empresa ? v.empresa.recrutador_id : null, vaga_id: Number(id), empresa_id: v ? v.empresa_id : null };
  }

  /* Regista uma denúncia */
  function denunciar(d) {
    if (TIPOS[d.tipo] === undefined) { return { erro: 'Não é possível denunciar isso.' }; }
    if (!d.motivo) { return { erro: 'Escolha o motivo da denúncia.', campo: 'motivo' }; }
    var alvo = alvoDe(d.tipo, d.id);
    return D.criar('denuncia', {
      tipo: d.tipo, alvo_id: Number(d.id), alvo_titulo: alvo.titulo, dono_id: alvo.dono_id,
      utilizador_id: d.utilizador_id, motivo: d.motivo, descricao: (d.descricao || '').trim(),
      estado: 'pendente', decisao: null, nota: '', criada_em: new Date().toISOString()
    });
  }

  /* Denúncias por estado */
  function listar(estados) {
    return D.listar('denuncia', function (x) { return !estados || estados.indexOf(x.estado) !== -1; })
      .sort(function (a, b) { return new Date(b.criada_em) - new Date(a.criada_em); });
  }

  /* Tratamento: "atendida" (toma-se medidas), "arquivada" (sem razão), com nota */
  function resolver(id, decisao, nota) {
    var d = D.obter('denuncia', id);
    if (!d) { return { erro: 'A denúncia não existe.' }; }
    if (!nota || !nota.trim()) { return { erro: 'Escreva uma nota sobre a decisão, para ficar registada.', campo: 'nota' }; }
    var atualizada = D.atualizar('denuncia', id, { estado: decisao === 'atendida' ? 'atendida' : 'arquivada', nota: nota.trim(), resolvida_em: new Date().toISOString() });
    VO.admin.registar('denuncia', decisao === 'atendida' ? 'denuncia_atendida' : 'denuncia_arquivada', 'Denúncia de ' + TIPOS[d.tipo].toLowerCase() + ': ' + d.alvo_titulo, nota.trim(), { denuncia_id: Number(id) });
    return { denuncia: atualizada };
  }

  /* Exportação */
  VO.denuncias = { MOTIVOS: MOTIVOS, TIPOS: TIPOS, alvoDe: alvoDe, denunciar: denunciar, listar: listar, resolver: resolver };
})(window.VO = window.VO || {});
