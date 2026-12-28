/* ==========================================================================
   CRIAR OU EDITAR UMA VAGA
   O que trata: o formulário da vaga — título, descrição, requisitos (com os que a empresa
                 destaca como importantes), número de vagas, local, modalidade, tipo de
                 contrato, prazo e salário opcional — e a confirmação.
   Onde é usado: paginas/recrutador/vagas/nova/index.html (?id= para editar).
   O que se pode mudar: os textos e MAXIMO.
   Regras: salário vazio = "A combinar"; requisitos editáveis só nas primeiras 48 horas
           (depois só descrição e prazo), com os candidatos avisados; só publica com a
           empresa verificada — sem ela, a vaga fica preparada.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var U = VO.ui;
  var A = VO.ecra;
  var Fm = VO.formulario;
  var CAT = VO.dadosTemporarios.catalogo;
  var LOC = VO.dadosTemporarios.localidades;

  var MAXIMO = 15;

  /* Uma linha de requisito: texto, "Importante" e remover */
  function linha(n, desabilitado) {
    var dis = desabilitado ? ' disabled' : '';
    return '<div class="vo-requisito-linha">' +
      '<div class="vo-campo"><label class="vo-campo__rotulo vo-rotulo" for="requisito-' + n + '">Requisito ' + n + '</label>' +
        '<input class="vo-controlo" id="requisito-' + n + '" name="requisito" type="text" maxlength="160" autocomplete="off"' + dis + '></div>' +
      '<label class="vo-verificacao"><input type="checkbox" name="importante"' + dis + '><span class="vo-verificacao__marca" aria-hidden="true">' + U.icone('check') + '</span><span class="vo-verificacao__texto">Importante</span></label>' +
      '<button type="button" class="vo-botao-icone vo-botao-icone--contorno" data-requisito-remover aria-label="Remover o requisito" title="Remover"' + dis + '>' + U.icone('fechar') + '</button>' +
    '</div>';
  }

  /* Renumerar as linhas e só deixar remover quando há mais do que uma */
  function renumerar(zona) {
    var linhas = zona.querySelectorAll('.vo-requisito-linha');
    linhas.forEach(function (el, i) {
      el.querySelector('label[for]').setAttribute('for', 'requisito-' + (i + 1));
      el.querySelector('label[for]').textContent = 'Requisito ' + (i + 1);
      el.querySelector('input[type="text"]').id = 'requisito-' + (i + 1);
      el.querySelector('[data-requisito-remover]').hidden = linhas.length <= 1;
    });
  }

  /* O que se escreveu nos requisitos (as linhas vazias não contam) */
  function lerRequisitos(zona) {
    var textos = [], destaques = [];
    zona.querySelectorAll('.vo-requisito-linha').forEach(function (el) {
      var t = el.querySelector('input[type="text"]').value.trim();
      if (!t) { return; }
      if (el.querySelector('input[type="checkbox"]').checked) { destaques.push(textos.length); }
      textos.push(t);
    });
    return { requisitos: textos, destaques: destaques };
  }

  /* Confirmação do envio */
  function sucesso(vaga, modo, verificada) {
    var form = document.getElementById('vaga-form');
    var zona = document.querySelector('[data-zona="sucesso"]');
    form.hidden = true;
    zona.hidden = false;
    var o = modo === 'editar'
      ? { titulo: 'Alterações guardadas', texto: 'A vaga ' + vaga.titulo + ' está atualizada.' }
      : (verificada
        ? { titulo: 'Vaga publicada', texto: 'A vaga ' + vaga.titulo + ' já aparece nas pesquisas dos profissionais. Enquanto estiver aberta, recebe candidaturas.' }
        : { titulo: 'Vaga preparada', texto: 'A vaga ' + vaga.titulo + ' está guardada. Só é publicada depois de a equipa da VO verificar o NIF da empresa; até lá pode editá-la.' });
    U.sucesso(zona, Object.assign(o, { acoes: [
      { texto: 'Ver a vaga', rota: 'recrutador/vagas/detalhe', parametros: { id: vaga.id }, icone: 'vaga', classes: 'vo-botao--principal' },
      { texto: 'Ver as vagas', rota: 'recrutador/vagas' }
    ] }));
    zona.scrollIntoView({ block: 'start' });
    zona.querySelector('a').focus();
  }

  A.pronto(function () {
    var s = A.sessao();
    if (!s) { return; }
    var form = document.getElementById('vaga-form');
    var e = VO.empresas.porRecrutador(s.id);
    var id = Number(R.atual().parametros.id) || null;
    var vaga = id ? VO.vagas.obter(id) : null;
    if (vaga && vaga.empresa_id !== e.id) { vaga = null; }
    var modo = vaga ? 'editar' : 'novo';
    var verificada = VO.permissoes.podePublicar(e);
    var zonaRequisitos = form.querySelector('[data-requisitos]');

    /* O rótulo do botão principal e a explicação, conforme a empresa e o modo */
    var rotulo = form.querySelector('[data-rotulo-enviar]');
    rotulo.textContent = modo === 'editar' ? 'Guardar alterações' : (verificada ? 'Publicar vaga' : 'Guardar vaga preparada');
    if (modo === 'novo' && !verificada) {
      A.alerta('aviso', 'A empresa ainda não está verificada', 'A vaga fica preparada e só pode ser publicada depois de a equipa da VO verificar o NIF.');
    }
    document.querySelector('[data-pagina-cabecalho="vaga"]').innerHTML =
      '<h1 class="vo-titulo-pagina">' + (vaga ? 'Editar a vaga ' + U.esc(vaga.titulo) : 'Criar vaga') + '</h1>' +
      '<p class="vo-texto vo-texto--secundario">O que escrever aqui é o que os profissionais veem. Marque "Importante" nos requisitos que não podem faltar.</p>';
    form.querySelector('[data-voltar]').href = R.url('recrutador/vagas');

    /* Listas do catálogo e divisão oficial */
    ['regime', 'contrato'].forEach(function (nome) {
      CAT.opcoes[nome].forEach(function (o) {
        var option = document.createElement('option');
        option.value = o.valor; option.textContent = o.texto;
        form.elements[nome].appendChild(option);
      });
    });
    var provincia = form.elements.provincia, municipio = form.elements.municipio;
    provincia.innerHTML = '<option value="">Escolha uma província</option>' + LOC.nomesDeProvincias().map(function (n) { return '<option value="' + n + '">' + n + '</option>'; }).join('');
    function carregarMunicipios(escolhido) {
      municipio.innerHTML = '<option value="">' + (provincia.value ? 'Escolha um município' : 'Escolha primeiro a província') + '</option>' +
        LOC.municipiosDe(provincia.value).map(function (m) { return '<option value="' + m + '"' + (m === escolhido ? ' selected' : '') + '>' + m + '</option>'; }).join('');
      municipio.disabled = !provincia.value;
    }
    provincia.addEventListener('change', function () { carregarMunicipios(); });

    /* Requisitos: os da vaga (ou uma linha vazia); depois das 48 horas ficam bloqueados */
    var podeRequisitos = !vaga || VO.permissoes.podeEditarRequisitos(vaga);
    var lista = vaga ? vaga.requisitos : [''];
    zonaRequisitos.innerHTML = lista.map(function () { return linha(0, !podeRequisitos); }).join('');
    zonaRequisitos.querySelectorAll('.vo-requisito-linha').forEach(function (el, i) {
      el.querySelector('input[type="text"]').value = lista[i];
      el.querySelector('input[type="checkbox"]').checked = vaga && (vaga.destaques || []).map(Number).indexOf(i) !== -1;
    });
    var bloco = form.querySelector('[data-requisitos-bloco]');
    /* O texto da nota está no <span> por baixo do ícone (que também é um <span>) */
    var textoBloco = function (b) { return b.querySelector('span:not(.vo-icone)'); };
    if (vaga) {
      if (podeRequisitos) {
        bloco.hidden = false;
        textoBloco(bloco).textContent = 'Pode alterar os requisitos durante mais ' + VO.vagas.horasRestantes(vaga) + ' horas (as primeiras 48 horas). Depois só a descrição e o prazo.';
      } else {
        bloco.hidden = false;
        textoBloco(bloco).textContent = 'Os requisitos já não podem ser alterados: passaram as 48 horas depois de a vaga ser criada. Ainda pode mudar a descrição e o prazo.';
      }
    }
    form.querySelector('[data-requisito-novo]').hidden = !podeRequisitos;
    form.querySelector('[data-requisito-novo]').addEventListener('click', function () {
      if (zonaRequisitos.querySelectorAll('.vo-requisito-linha').length >= MAXIMO) { return; }
      zonaRequisitos.insertAdjacentHTML('beforeend', linha(0, false));
      renumerar(zonaRequisitos);
      zonaRequisitos.querySelector('.vo-requisito-linha:last-child input[type="text"]').focus();
    });
    zonaRequisitos.addEventListener('click', function (ev) {
      var remover = ev.target.closest('[data-requisito-remover]');
      if (remover && !remover.disabled && zonaRequisitos.querySelectorAll('.vo-requisito-linha').length > 1) {
        remover.closest('.vo-requisito-linha').remove();
        renumerar(zonaRequisitos);
      }
    });
    renumerar(zonaRequisitos);

    /* Valores guardados (ou o local da empresa, numa vaga nova) */
    var local = vaga ? vaga.local : e.localizacao;
    if (local && local.provincia) { provincia.value = local.provincia; }
    carregarMunicipios(local ? local.municipio : null);
    if (vaga) {
      form.elements.titulo.value = vaga.titulo;
      form.elements.descricao.value = vaga.descricao;
      form.elements.numero_vagas.value = vaga.numero_vagas;
      form.elements.regime.value = vaga.regime;
      form.elements.contrato.value = vaga.contrato;
      form.elements.prazo.value = vaga.prazo || '';
      form.elements.salario.value = vaga.salario === null ? '' : vaga.salario;
    } else {
      form.elements.numero_vagas.value = 1;
    }
    var hoje = new Date(); hoje.setDate(hoje.getDate() + 1);
    form.elements.prazo.min = hoje.toISOString().slice(0, 10);

    Fm.iniciar(form);
    Fm.aoEnviar(form, function () {
      Fm.limparErros(form);
      var d = Fm.ler(form);
      var r = lerRequisitos(zonaRequisitos);
      var dados = {
        titulo: d.titulo, descricao: d.descricao, requisitos: r.requisitos, destaques: r.destaques,
        numero_vagas: d.numero_vagas, local: { provincia: d.provincia, municipio: d.municipio },
        regime: d.regime, contrato: d.contrato, prazo: d.prazo || null, salario: d.salario
      };
      var resposta = vaga ? VO.vagas.atualizar(vaga.id, dados) : VO.vagas.criar(e, dados);
      if (resposta.erro) {
        var campo = resposta.campo === 'local' ? (d.provincia ? 'municipio' : 'provincia') : resposta.campo;
        if (campo === 'requisitos') { Fm.erro(form, zonaRequisitos.querySelector('input[type="text"]'), resposta.erro); }
        else { Fm.erro(form, campo, resposta.erro); }
        return;
      }
      A.limparAlerta();
      sucesso(resposta.vaga, modo, verificada);
    });
  });
})(window.VO = window.VO || {});
