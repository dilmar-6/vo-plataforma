/* ==========================================================================
   SERVIÇO DE AVISOS (notificações)
   O que trata: avisos dentro da plataforma e o registo dos envios por e-mail e SMS.
   Onde é usado: Notificações, contadores do cabeçalho e do menu, todos os serviços.
   O que se pode mudar: os canais por tipo de conta.
   Regras: avisos na plataforma e por e-mail; SMS para confirmar a conta e, para quem
           só tem telefone, também para entrevistas. Nesta fase o envio de e-mail e
           SMS é simulado (nada sai do navegador) e apenas fica registado.
   ========================================================================== */
(function (VO) {
  'use strict';

  var D = VO.dados;

  /* Canais disponíveis para um utilizador, conforme o contacto e as suas escolhas */
  function canaisDe(utilizadorId, extra) {
    var u = D.obter('utilizador', utilizadorId);
    if (!u) { return []; }
    var prefs = u.preferencias && u.preferencias.avisos ? u.preferencias.avisos : {};
    var canais = [];
    if (prefs.plataforma !== false) { canais.push('plataforma'); }
    if (u.email && prefs.email !== false) { canais.push('email'); }
    if (u.telefone && (!u.email || (extra && extra.indexOf('sms') !== -1)) && prefs.sms !== false) { canais.push('sms'); }
    return canais;
  }

  /* Cria um aviso; guarda para onde leva e por que canais "saiu" */
  function notificar(utilizadorId, d) {
    var canais = canaisDe(utilizadorId, d.canais);
    if (canais.indexOf('plataforma') === -1) { return null; }
    return D.criar('notificacao', {
      utilizador_id: utilizadorId, tipo: d.tipo || 'estado', titulo: d.titulo, texto: d.texto || '',
      ligacao: { rota: d.rota || '', parametros: d.parametros || {} },
      lida_em: null, canais: canais
    });
  }

  /* Avisos de um utilizador, o mais recente primeiro */
  function listar(utilizadorId) {
    return D.listar('notificacao', function (n) { return n.utilizador_id === utilizadorId; })
      .sort(function (a, b) { return new Date(b.criada_em) - new Date(a.criada_em); });
  }

  /* Quantos ainda não foram lidos */
  function naoLidas(utilizadorId) {
    return D.listar('notificacao', function (n) { return n.utilizador_id === utilizadorId && !n.lida_em; }).length;
  }

  /* Marca um aviso como lido e devolve para onde ele leva */
  function marcarLida(id) {
    var n = D.obter('notificacao', id);
    if (n && !n.lida_em) { n = D.atualizar('notificacao', id, { lida_em: new Date().toISOString() }); }
    return n;
  }

  /* Marca todos os avisos de um utilizador como lidos */
  function marcarTodas(utilizadorId) {
    listar(utilizadorId).forEach(function (n) { if (!n.lida_em) { D.atualizar('notificacao', n.id, { lida_em: new Date().toISOString() }); } });
  }

  /* Exportação */
  VO.avisos = { notificar: notificar, listar: listar, naoLidas: naoLidas, marcarLida: marcarLida, marcarTodas: marcarTodas, canaisDe: canaisDe };
})(window.VO = window.VO || {});
