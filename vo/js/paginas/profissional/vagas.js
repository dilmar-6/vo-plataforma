/* ==========================================================================
   VAGAS DO PROFISSIONAL
   O que trata: a lista de vagas abertas, com pesquisa por título, empresa ou local e filtro
                 por província; e as abas de pesquisa de empresas e de profissionais.
   Onde é usado: paginas/profissional/vagas/index.html (?filtro=empresas|profissionais).
   O que se pode mudar: os textos; a ordenação vem de js/servicos/vagas.js.
   Regras: só vagas abertas; sem resultado mostra "Não encontrámos nada"; o profissional
           vê perfis públicos e empresas verificadas, nunca as contas.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var C = VO.cartoes;
  var Fm = VO.formulario;
  var LOC = VO.dadosTemporarios.localidades;

  var ABAS = ['', 'empresas', 'profissionais'];

  /* Aba atual: ?filtro=empresas ou ?filtro=profissionais; por omissão, vagas */
  function abaAtual() {
    var pagina = R.atual();
    var f = pagina.parametros.filtro || '';
    return ABAS.indexOf(f) !== -1 ? f : '';
  }

  /* Marca a aba atual e esconde o filtro de província fora das vagas */
  function marcarAbas(aba) {
    document.querySelectorAll('[data-aba]').forEach(function (a) {
      if (a.getAttribute('data-aba') === aba) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
    });
    var provincia = document.getElementById('provincia');
    if (provincia) { provincia.closest('.vo-campo').hidden = aba !== ''; }
    var termo = document.getElementById('termo');
    if (termo) { termo.placeholder = aba === 'empresas' ? 'Nome da empresa ou área' : (aba === 'profissionais' ? 'Nome, profissão ou habilidade' : 'Título, empresa ou local'); }
  }

  /* Enche a lista conforme a aba */
  function listar() {
    var zona = document.querySelector('[data-zona="lista"]');
    var aba = abaAtual();
    var form = document.querySelector('[data-pesquisa-form]');
    var termo = (document.getElementById('termo').value || '').trim();
    var provincia = document.getElementById('provincia').value;

    A.carregar(zona, function () {
      if (aba === 'empresas') { return VO.empresas.pesquisar(termo).slice(0, 30); }
      if (aba === 'profissionais') { return VO.perfis.pesquisar(termo).slice(0, 30); }
      return VO.vagas.pesquisar(termo, provincia ? { provincia: provincia } : null).slice(0, 30);
    }, function (lista) {
      if (!lista.length) {
        if (termo || provincia) { U.semResultados(zona, termo); } else {
          U.vazio(zona, { titulo: aba === 'empresas' ? 'Ainda não há empresas verificadas' : (aba === 'profissionais' ? 'Ainda não há profissionais com o perfil criado' : 'Ainda não há vagas abertas'),
            texto: 'Entretanto, complete o seu perfil e siga empresas: recebe um aviso assim que houver novidade.',
            acoes: [{ texto: 'Completar o perfil', rota: 'profissional/perfil', icone: 'editar' }] });
        }
        return;
      }
      if (aba === 'empresas') {
        U.mostrar(zona, '<div class="vo-pilha">' + lista.map(function (e) { return C.empresa(e, { rota: 'profissional/empresa' }); }).join('') + '</div>');
        VO.seguir.ligar(zona);
        return;
      }
      if (aba === 'profissionais') {
        U.mostrar(zona, '<div class="vo-pilha">' + lista.map(function (p) { return C.perfil(p); }).join('') + '</div>');
        return;
      }
      U.mostrar(zona, '<div class="vo-pilha">' + lista.map(function (v) { return C.vaga(v); }).join('') + '</div>');
    });
  }

  A.pronto(function () {
    var sessao = A.sessao();
    if (!sessao) { return; }

    /* Filtro de província: a divisão oficial em vigor */
    var select = document.getElementById('provincia');
    LOC.nomesDeProvincias().forEach(function (nome) {
      var o = document.createElement('option');
      o.value = nome; o.textContent = nome;
      select.appendChild(o);
    });

    var form = document.querySelector('[data-pesquisa-form]');
    Fm.iniciar(form);
    Fm.aoEnviar(form, function () { listar(); document.getElementById('conteudo').scrollIntoView({ block: 'start' }); });
    Fm.aoMudar(form, function () { listar(); }, 350);

    marcarAbas(abaAtual());
    listar();
  });
})(window.VO = window.VO || {});
