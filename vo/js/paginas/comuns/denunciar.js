/* ==========================================================================
   DENUNCIAR
   O que trata: denunciar um perfil, uma empresa ou uma vaga — motivo e descrição —
                 e a confirmação do envio.
   Onde é usado: paginas/denunciar/index.html (?tipo=perfil|empresa|vaga&id=…).
   O que se pode mudar: os textos; os motivos em MOTIVOS (js/servicos/denuncias.js).
   Regras: nunca leva mascote; a denúncia fica registada e é tratada pela equipa da VO.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var Fm = VO.formulario;
  var Den = VO.denuncias;

  /* Alvo válido desta página */
  function alvo(pagina) {
    var tipo = pagina.tipo, id = Number(pagina.id);
    if (!tipo || Den.TIPOS[tipo] === undefined || !id) { return null; }
    var a = Den.alvoDe(tipo, id);
    if (!a || a.titulo.indexOf(' ') === -1 && /^\D/.test(a.titulo)) { return null; }
    return { tipo: tipo, id: id, titulo: a.titulo };
  }

  /* Confirmação: sem mascote */
  function sucesso(s) {
    var form = document.getElementById('denuncia-form');
    var zona = document.querySelector('[data-zona="sucesso"]');
    form.hidden = true;
    zona.hidden = false;
    U.sucesso(zona, { mascote: null, titulo: 'Denúncia enviada', texto: 'Ficou registada. A equipa da VO trata-a e toma as medidas que entender.',
      acoes: [{ texto: 'Voltar ao Início', rota: s.tipo === 'admin' ? 'admin' : s.tipo + '/inicio', icone: 'inicio' }] });
    zona.scrollIntoView({ block: 'start' });
    zona.querySelector('a').focus();
  }

  A.pronto(function () {
    var s = A.sessao();
    if (!s) { return; }
    var form = document.getElementById('denuncia-form');
    var a = alvo(R.atual().parametros);

    Den.MOTIVOS.forEach(function (m) {
      var o = document.createElement('option');
      o.value = m.valor; o.textContent = m.texto;
      form.elements.motivo.appendChild(o);
    });
    form.querySelector('[data-voltar]').href = R.url(s.tipo === 'admin' ? 'admin' : s.tipo + '/inicio');

    /* Sem um alvo válido, não há nada a denunciar */
    if (!a) {
      form.hidden = true;
      var zona = document.querySelector('[data-zona="sucesso"]');
      zona.hidden = false;
      U.vazio(zona, { mascote: null, icone: 'denunciar', titulo: 'Não há nada a denunciar', texto: 'Chegue aqui a partir de um perfil, de uma empresa ou de uma vaga.', acoes: [
        { texto: 'Voltar ao Início', rota: s.tipo === 'admin' ? 'admin' : s.tipo + '/inicio', icone: 'inicio' }
      ] });
      return;
    }

    document.querySelector('[data-pagina-cabecalho="denuncia"]').innerHTML =
      '<h1 class="vo-titulo-pagina">Denunciar ' + Den.TIPOS[a.tipo].toLowerCase() + '</h1>' +
      '<p class="vo-texto vo-texto--secundario">Se algo está mal, diga-nos. A equipa da VO trata cada denúncia.</p>';
    form.querySelector('[data-alvo]').textContent = Den.TIPOS[a.tipo] + ': ' + a.titulo;

    Fm.iniciar(form);
    Fm.aoEnviar(form, function () {
      Fm.limparErros(form);
      var r = Den.denunciar({ tipo: a.tipo, id: a.id, utilizador_id: s.id, motivo: form.elements.motivo.value, descricao: form.elements.descricao.value });
      if (r.erro) { Fm.erro(form, r.campo || 'motivo', r.erro); return; }
      sucesso(s);
    });
  });
})(window.VO = window.VO || {});
