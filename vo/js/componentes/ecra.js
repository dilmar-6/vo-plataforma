/* ==========================================================================
   COMPONENTE: ECRÃ
   O que trata: o que toda a página interna faz ao abrir — esperar pelo documento, saber
                 quem tem sessão, escrever avisos no sítio do costume e encher uma zona
                 com os quatro estados (carregamento, vazio, erro e conteúdo).
   Onde é usado: todos os ecrãs dos ambientes, do admin e das páginas comuns.
   O que se pode mudar: os textos por omissão.
   Regras: nenhuma zona fica em branco; se os dados não chegarem, aparece o erro com
               "Tentar de novo"; o aviso do ecrã vai para [data-alerta].
   ========================================================================== */
(function (VO) {
  'use strict';

  var S = VO.sessao;
  var U = VO.ui;
  var Fm = VO.formulario;

  /* Corre quando o documento está pronto */
  function pronto(fn) {
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); }
  }

  /* A sessão iniciada (null se não houver) */
  function sessao() { return S.atual(); }

  /* Onde ficam os avisos do ecrã */
  function zonaAlerta() { return document.querySelector('[data-alerta]'); }

  /* Aviso no topo do conteúdo: "sucesso", "erro" ou "aviso" */
  function alerta(tipo, titulo, texto) {
    var zona = zonaAlerta();
    if (!zona || !Fm) { return; }
    Fm.alerta(zona, tipo, titulo, texto);
    zona.scrollIntoView({ block: 'nearest' });
  }

  /* Limpa o aviso */
  function limparAlerta() {
    var zona = zonaAlerta();
    if (!zona) { return; }
    zona.innerHTML = '';
    zona.hidden = true;
  }

  /* Enche uma zona: carregamento → conteúdo; se falhar, erro com "Tentar de novo" */
  function carregar(zona, obter, desenhar, textos) {
    textos = textos || {};
    if (!zona) { return; }
    function tentar() {
      U.carregando(zona, textos.carregando, textos.carregandoTexto);
      /* Deixa o carregamento desenhar-se antes de ler os dados */
      window.setTimeout(function () {
        try {
          desenhar(obter());
        } catch (erro) {
          U.erro(zona, { titulo: textos.erro, texto: textos.erroTexto, aoTentar: tentar });
          if (window.console && console.error) { console.error(erro); }
        }
      }, 30);
    }
    tentar();
  }

  /* Primeiro nome de uma pessoa */
  function primeiroNome(nome) { var n = String(nome || '').trim().split(/\s+/); return n.length > 1 ? n[0] : (n[0] || ''); }

  /* Lê um ficheiro e devolve o que se guarda: nome, tipo e dados */
  function lerFicheiro(ficheiro) {
    return new Promise(function (resolver, rejeitar) {
      if (!ficheiro) { resolver(null); return; }
      var leitor = new FileReader();
      leitor.onload = function () { resolver({ nome: ficheiro.name, tipo: ficheiro.type || 'application/octet-stream', dados: leitor.result }); };
      leitor.onerror = function () { rejeitar(leitor.error || new Error('Não foi possível ler o ficheiro.')); };
      leitor.readAsDataURL(ficheiro);
    });
  }

  /* Exportação */
  VO.ecra = { pronto: pronto, sessao: sessao, alerta: alerta, limparAlerta: limparAlerta, carregar: carregar,
    primeiroNome: primeiroNome, lerFicheiro: lerFicheiro };
})(window.VO = window.VO || {});
