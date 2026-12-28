/* ==========================================================================
   COMPONENTE: SEGUIR EMPRESA
   O que trata: os botões "Seguir" e "A seguir" (deixar de seguir) de uma empresa.
   Onde é usado: Início, Vagas (aba Empresas), ficha de vaga e página da empresa.
   O que se pode mudar: os textos dos botões.
   Regras: quem segue uma empresa recebe aviso quando ela publicar vagas novas
               (js/servicos/empresas.js); numa lista de empresas os botões são
               secundários, para não haver mais do que um botão principal por ecrã.
   ========================================================================== */
(function (VO) {
  'use strict';

  var U = VO.dom;
  var S = VO.sessao;

  /* Desenha um botão conforme se segue ou não */
  function desenhar(botao, seguindo) {
    var principal = botao.hasAttribute('data-principal') && !seguindo;
    botao.setAttribute('data-acao', seguindo ? 'deixar-seguir' : 'seguir');
    botao.className = 'vo-botao vo-botao--pequeno ' + (principal ? 'vo-botao--principal' : 'vo-botao--secundario');
    botao.innerHTML = U.icone(seguindo ? 'seguindo' : 'seguir') + (seguindo ? ' A seguir' : ' Seguir');
    botao.setAttribute('aria-pressed', seguindo ? 'true' : 'false');
    botao.setAttribute('aria-label', seguindo ? 'Deixar de seguir a empresa' : 'Seguir a empresa');
  }

  /* Liga todos os botões de seguir dentro de uma raiz */
  function ligar(raiz) {
    raiz = raiz || document;
    var sessao = S.atual();
    if (!sessao || sessao.tipo !== 'profissional') { return; }

    /* Atualiza todos os botões da mesma empresa e avisa a página (contadores) */
    function refrescar(empresaId) {
      var seguindo = VO.empresas.segue(sessao, empresaId);
      raiz.querySelectorAll('[data-acao="seguir"][data-empresa="' + empresaId + '"], [data-acao="deixar-seguir"][data-empresa="' + empresaId + '"]').forEach(function (b) {
        desenhar(b, seguindo);
      });
      raiz.dispatchEvent(new CustomEvent('vo:seguir', { bubbles: true, detail: { empresaId: Number(empresaId), seguindo: seguindo } }));
    }

    raiz.querySelectorAll('[data-acao="seguir"][data-empresa], [data-acao="deixar-seguir"][data-empresa]').forEach(function (botao) {
      if (botao.dataset.ligado) { return; }
      botao.dataset.ligado = '1';
      var empresaId = botao.getAttribute('data-empresa');
      desenhar(botao, VO.empresas.segue(sessao, empresaId));
      botao.addEventListener('click', function () {
        try {
          if (VO.empresas.segue(sessao, empresaId)) { VO.empresas.deixarDeSeguir(sessao, empresaId); } else { VO.empresas.seguir(sessao, empresaId); }
          refrescar(empresaId);
        } catch (erro) {
          var zona = raiz.querySelector('[data-alerta]');
          if (zona && VO.formulario) { VO.formulario.alerta(zona, 'erro', 'Não foi possível guardar', 'Verifique a ligação e tente de novo.'); }
        }
      });
    });
  }

  /* Exportação */
  VO.seguir = { ligar: ligar, desenhar: desenhar };
})(window.VO = window.VO || {});
