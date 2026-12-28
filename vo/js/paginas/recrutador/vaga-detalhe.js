/* ==========================================================================
   FICHA DE UMA VAGA (para o recrutador)
   O que trata: a ficha de uma vaga da empresa — dados, candidatos e ações: editar, publicar
                 (se a empresa estiver verificada), fechar e cancelar (com confirmação e motivo).
   Onde é usado: paginas/recrutador/vagas/detalhe/index.html (?id=).
   O que se pode mudar: os textos.
   Regras: só publica com a empresa verificada; requisitos editáveis nas primeiras 48 horas;
           cancelar pede confirmação e motivo, e os candidatos são avisados.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var C = VO.cartoes;
  var Fi = VO.ficha;
  var F = VO.formato;
  var E = VO.estados;

  function textoDe(lista, valor) { return C.textoDe(lista, valor); }

  /* Ações conforme o estado da vaga */
  function acoes(v, verificada) {
    var editar = '<a class="vo-botao vo-botao--principal" href="' + R.url('recrutador/vagas/nova', { id: v.id }) + '">' + U.icone('editar') + 'Editar vaga</a>';
    if (v.estado === 'rascunho') {
      return (verificada ? '<button type="button" class="vo-botao vo-botao--principal" data-publicar>' + U.icone('enviar') + 'Publicar vaga</button>' : '') +
        '<a class="vo-botao ' + (verificada ? 'vo-botao--secundario' : 'vo-botao--principal') + '" href="' + R.url('recrutador/vagas/nova', { id: v.id }) + '">' + U.icone('editar') + 'Editar vaga</a>';
    }
    if (v.estado === 'aberta') {
      return editar +
        '<button type="button" class="vo-botao vo-botao--secundario" data-fechar>' + U.icone('fechar') + 'Fechar vaga</button>' +
        '<button type="button" class="vo-botao vo-botao--perigo" data-cancelar>' + U.icone('recusar') + 'Cancelar vaga</button>';
    }
    return '';
  }

  function desenhar(v) {
    var s = A.sessao();
    var e = VO.empresas.porRecrutador(s.id);
    var verificada = VO.permissoes.podePublicar(e);
    var zona = document.querySelector('[data-zona="vaga"]');
    if (!v || v.empresa_id !== e.id) {
      zona.closest('.vo-conteudo, main').querySelectorAll('.vo-seccao').forEach(function (x) { x.hidden = true; });
      U.vazio(zona, { titulo: 'Vaga não encontrada', texto: 'Veja as vagas da empresa.', acoes: [{ texto: 'Ver vagas', rota: 'recrutador/vagas', icone: 'vaga' }] });
      return;
    }
    var restantes = VO.vagas.horasRestantes(v);
    var nota = v.estado === 'cancelada'
      ? 'Cancelada' + (v.motivo_cancelamento ? ': ' + v.motivo_cancelamento : '') + '. Os candidatos foram avisados.'
      : (v.estado === 'fechada'
        ? 'Fechada: deixou de aceitar candidaturas. As que já chegaram continuam aqui.'
        : (v.estado === 'rascunho' && !verificada
        ? 'Preparada: só pode ser publicada depois de a equipa da VO verificar o NIF.'
        : (VO.permissoes.podeEditarRequisitos(v) ? 'Pode alterar os requisitos durante mais ' + restantes + ' horas. Depois, só a descrição e o prazo.' : 'Os requisitos já não podem ser alterados (passaram as 48 horas). Ainda pode mudar a descrição e o prazo.')));
    U.mostrar(zona, '<article class="vo-ficha">' +
      Fi.cabecalho({
        sobretitulo: e.nome + (v.local ? ' · ' + C.localDe(v.local) : ''),
        titulo: v.titulo,
        etiquetas: [E.etiqueta('vaga', v.estado)],
        texto: 'Criada ' + F.haQuanto(v.criada_em) + ' · alterada ' + F.haQuanto(v.editada_em || v.criada_em) + (typeof v.candidatos === 'number' ? ' · ' + v.candidatos + (v.candidatos === 1 ? ' candidatura' : ' candidaturas') : ''),
        acoes: acoes(v, verificada) + Fi.voltar('recrutador/vagas', null, 'Voltar às vagas')
      }) +
      '<div class="vo-nota" role="note">' + U.icone('relogio') + '<p class="vo-texto">' + U.esc(nota) + '</p></div>' +
      Fi.grupo('Descrição', Fi.textoLongo(v.descricao), 2) +
      (v.requisitos && v.requisitos.length ? Fi.grupo('Requisitos', Fi.requisitos(v.requisitos, v.destaques), 2) : '') +
      Fi.grupo('Condições', Fi.dados([
        { rotulo: 'Salário', valor: F.dinheiro(v.salario), html: '<strong>' + U.esc(F.dinheiro(v.salario)) + '</strong>' + (v.salario ? '' : ' (não indicado)') },
        { rotulo: 'Candidaturas até', valor: v.prazo ? F.data(v.prazo) + ' (' + F.emQuanto(v.prazo) + ')' : 'Enquanto a vaga estiver aberta' },
        { rotulo: 'Local', valor: v.local ? [v.local.municipio, v.local.provincia].filter(Boolean).join(', ') : '' },
        { rotulo: 'Modalidade', valor: textoDe('regime', v.regime) },
        { rotulo: 'Tipo de contrato', valor: textoDe('contrato', v.contrato) },
        { rotulo: 'Lugares', valor: v.numero_vagas }
      ]), 2) +
      '</article>');

    /* Publicar, fechar ou cancelar */
    var publicar = zona.querySelector('[data-publicar]');
    if (publicar) {
      publicar.addEventListener('click', function () {
        var r = VO.vagas.publicar(v.id);
        if (r.erro) { A.alerta('aviso', 'Não foi possível publicar', r.erro); return; }
        A.limparAlerta();
        montar();
      });
    }
    var fechar = zona.querySelector('[data-fechar]');
    if (fechar) {
      fechar.addEventListener('click', async function () {
        var r = await VO.dialogo.confirmar({ titulo: 'Fechar esta vaga?', texto: 'Deixa de aceitar candidaturas. As candidaturas já recebidas continuam aqui.', confirmar: 'Fechar vaga' });
        if (r.confirmado) { VO.vagas.fechar(v.id); montar(); }
      });
    }
    var cancelar = zona.querySelector('[data-cancelar]');
    if (cancelar) {
      cancelar.addEventListener('click', async function () {
        var r = await VO.dialogo.confirmar({ titulo: 'Cancelar esta vaga?', texto: 'As candidaturas e as entrevistas em curso são avisadas do cancelamento.', motivo: { rotulo: 'Motivo do cancelamento', obrigatorio: true }, confirmar: 'Cancelar vaga', perigo: true });
        if (!r.confirmado) { return; }
        var res = VO.vagas.cancelar(v.id, r.motivo);
        if (res.erro) { A.alerta('erro', 'Não foi possível cancelar', res.erro); return; }
        A.limparAlerta();
        montar();
      });
    }

    /* Candidatos a esta vaga */
    var zonaC = document.querySelector('[data-zona="candidatos"]');
    var lista = VO.candidaturas.porVaga(v.id).sort(function (a, b) { return new Date(b.candidatura.criada_em) - new Date(a.candidatura.criada_em); });
    document.querySelector('[data-link-marcar]').href = R.url('recrutador/entrevistas/nova');
    if (!lista.length) {
      U.vazio(zonaC, { titulo: 'Ainda não há candidatos a esta vaga', texto: v.estado === 'aberta' ? 'Assim que alguém se candidatar, aparece aqui.' : 'Esta vaga não aceita mais candidaturas.' });
      return;
    }
    var entrevistas = VO.entrevistas.porEmpresa(e.id);
    U.mostrar(zonaC, '<div class="vo-lista">' + lista.map(function (m) {
      return C.candidato(m, { entrevista: entrevistas.filter(function (x) { return x.candidatura_id === m.candidatura.id; })[0] });
    }).join('') + '</div>');
  }

  function montar() {
    var id = Number(R.atual().parametros.id);
    A.carregar(document.querySelector('[data-zona="vaga"]'), function () { return id ? VO.vagas.obter(id) : null; }, desenhar);
  }

  A.pronto(function () {
    if (!A.sessao()) { return; }
    montar();
  });
})(window.VO = window.VO || {});
