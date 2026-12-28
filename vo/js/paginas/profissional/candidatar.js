/* ==========================================================================
   CANDIDATURA A UMA VAGA
   O que trata: o formulário de candidatura (falar de si, quando pode começar e, se quiser,
                 o CV) e a confirmação do envio.
   Onde é usado: paginas/profissional/vagas/candidatar/index.html (?id=).
   O que se pode mudar: os textos e os limites em BAIXO.
   Regras: só a vagas abertas e uma vez por vaga; o CV é facultativo — quem não tem CV
           candidata-se só com o formulário; o envio impede o duplo clique.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var Fi = VO.ficha;
  var Fm = VO.formulario;
  var F = VO.formato;
  var V = VO.validacao;

  /* Limites do formulário e do ficheiro */
  var MINIMO_APRESENTACAO = 40;
  var TIPOS_CV = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  var TAMANHO_CV = 2 * 1024 * 1024; /* 2 MB */

  /* O CV escolhido, já lido (ou null) */
  var cv = null;

  /* Confirmação do envio */
  function confirmada(v) {
    var form = document.getElementById('candidatura-form');
    var zona = document.querySelector('[data-zona="sucesso"]');
    form.hidden = true;
    zona.hidden = false;
    U.sucesso(zona, {
      titulo: 'Candidatura enviada',
      texto: (v.empresa ? 'A ' + v.empresa.nome : 'A empresa') + ' recebeu a sua candidatura a ' + v.titulo + '. Acompanhe o estado em Candidaturas.',
      acoes: [
        { texto: 'Ver as suas candidaturas', rota: 'profissional/candidaturas', icone: 'ficheiros', classes: 'vo-botao--principal' },
        { texto: 'Explorar mais vagas', rota: 'profissional/vagas', icone: 'vaga' }
      ]
    });
    zona.scrollIntoView({ block: 'start' });
    zona.querySelector('a').focus();
  }

  /* Lê o CV e valida-o; devolve o erro, se houver */
  async function lerCv() {
    var entrada = document.getElementById('cv');
    var ficheiro = entrada.files && entrada.files[0];
    if (!ficheiro) { cv = null; return null; }
    var nome = (ficheiro.name || '').toLowerCase();
    var extensao = nome.endsWith('.pdf') || nome.endsWith('.doc') || nome.endsWith('.docx');
    if (TIPOS_CV.indexOf(ficheiro.type) === -1 && !extensao) { return 'Escolha um CV em PDF ou Word.'; }
    if (ficheiro.size > TAMANHO_CV) { return 'O CV tem de ter até 2 MB.'; }
    try { cv = await A.lerFicheiro(ficheiro); } catch (erro) { return 'Não foi possível ler o ficheiro. Tente outro.'; }
    return null;
  }

  /* Envia: valida, lê o CV e guarda a candidatura */
  async function enviar() {
    var sessao = A.sessao();
    var form = document.getElementById('candidatura-form');
    var vaga = form._vaga;
    Fm.limparErros(form);
    var dados = Fm.ler(form);
    var erro = null;
    if (!dados.apresentacao || dados.apresentacao.trim().length < MINIMO_APRESENTACAO) {
      Fm.erro(form, 'apresentacao', 'Escreva pelo menos ' + MINIMO_APRESENTACAO + ' caracteres, para a empresa saber quem é.');
      erro = true;
    }
    if (!V.dataValida(dados.inicio)) {
      Fm.erro(form, 'inicio', 'Escolha quando pode começar.');
      erro = true;
    }
    if (erro) { return; }
    var erroCv = await lerCv();
    if (erroCv) { Fm.erro(form, 'cv', erroCv); return; }

    var perfil = VO.perfis.porUtilizador(sessao.id);
    var r = VO.candidaturas.candidatar(sessao, vaga, {
      nome: perfil ? perfil.nome : '', apresentacao: dados.apresentacao.trim(), inicio: dados.inicio
    }, cv);
    if (r.erro) {
      A.alerta('aviso', 'Não foi possível enviar', r.erro + (r.candidatura ? ' Veja a sua candidatura em Candidaturas.' : ''));
      return;
    }
    confirmada(vaga);
  }

  A.pronto(function () {
    var sessao = A.sessao();
    if (!sessao) { return; }
    var id = Number(R.atual().parametros.id);
    var vaga = id ? VO.vagas.obter(id) : null;
    var form = document.getElementById('candidatura-form');

    /* O cabeçalho fala da vaga e o botão "Voltar" leva à ficha */
    var voltar = form.querySelector('[data-voltar]');
    if (vaga) { voltar.href = R.url('profissional/vagas/detalhe', { id: vaga.id }); }
    else { voltar.href = R.url('profissional/vagas'); }

    /* Sem vaga, fechada ou já com candidatura em curso: avisa e não mostra o formulário */
    var teste = vaga ? VO.permissoes.podeCandidatar(sessao, vaga) : { pode: false, motivo: 'Esta vaga não existe.' };
    if (!teste.pode) {
      form.hidden = true;
      var zona = document.querySelector('[data-zona="sucesso"]');
      zona.hidden = false;
      U.vazio(zona, { titulo: 'Não pode candidatar-se a esta vaga', texto: teste.motivo, acoes: [
        teste.candidatura ? { texto: 'Ver a sua candidatura', rota: 'profissional/candidaturas/detalhe', parametros: { id: teste.candidatura.id }, icone: 'ficheiros' } : null,
        { texto: 'Ver vagas abertas', rota: 'profissional/vagas', icone: 'vaga' }
      ].filter(Boolean) });
      document.querySelector('[data-pagina-cabecalho="candidatura"]').innerHTML =
        '<h1 class="vo-titulo-pagina">Candidatura</h1>';
      return;
    }

    document.querySelector('[data-pagina-cabecalho="candidatura"]').innerHTML =
      Fi.cabecalho({ sobretitulo: vaga.empresa ? vaga.empresa.nome + ' · ' + VO.cartoes.localDe(vaga.local) : '', titulo: 'Candidatar-se a ' + vaga.titulo,
        texto: 'A empresa recebe este formulário e, se quiser, o seu CV. O seu perfil atual também pode ser consultado.' });

    /* A data mínima é hoje */
    var hoje = new Date();
    var inicio = document.getElementById('inicio');
    inicio.min = hoje.getFullYear() + '-' + String(hoje.getMonth() + 1).padStart(2, '0') + '-' + String(hoje.getDate()).padStart(2, '0');

    form._vaga = vaga;
    Fm.iniciar(form);
    Fm.aoEnviar(form, enviar);
  });

})(window.VO = window.VO || {});
