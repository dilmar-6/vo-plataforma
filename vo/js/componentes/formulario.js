/* ==========================================================================
   COMPONENTE: FORMULÁRIOS
   O que trata: comportamentos comuns — mostrar/ocultar palavra-passe, cartões de escolha,
                 nome do ficheiro escolhido, erros junto ao campo, alertas e o envio sem
                 duplo clique.
   Onde é usado: todos os formulários da plataforma.
   O que se pode mudar: os textos por omissão do envio.
   Regras: Enter envia; ao enviar mostra "A enviar..." (ou o texto do botão) e impede
           o duplo clique; o erro aparece junto ao campo com ícone e texto.
   ========================================================================== */
(function (VO) {
  'use strict';

  var U = VO.dom;

  /* Marca de um alerta dentro de um formulário */
  function alertaHtml(tipo, titulo, texto) {
    var icone = { erro: 'alerta', aviso: 'aviso', sucesso: 'sucesso', info: 'info' }[tipo] || 'info';
    return '<div class="vo-alerta vo-alerta--' + tipo + '" role="' + (tipo === 'erro' ? 'alert' : 'status') + '">' + U.icone(icone, 'vo-alerta__icone') +
      '<div class="vo-alerta__conteudo">' + (titulo ? '<p class="vo-alerta__titulo">' + U.esc(titulo) + '</p>' : '') +
      '<p class="vo-alerta__texto">' + U.esc(texto) + '</p></div></div>';
  }

  /* Mostra ou escreve um alerta num elemento; null limpa */
  function alerta(el, tipo, titulo, texto) {
    if (!el) { return; }
    el.innerHTML = tipo ? alertaHtml(tipo, titulo, texto) : '';
    el.hidden = !tipo;
  }

  /* Campo a partir do nome ou do próprio elemento */
  function campoDe(form, referencia) {
    var el = typeof referencia === 'string' ? form.elements[referencia] : referencia;
    if (!el) { return null; }
    if (el instanceof RadioNodeList) { el = el[0]; }
    return el;
  }

  /* Valor de um campo do formulário */
  function valor(form, nome) {
    var el = form.elements[nome];
    if (!el) { return undefined; }
    if (el instanceof RadioNodeList) { for (var i = 0; i < el.length; i += 1) { if (el[i].checked) { return el[i].value; } } return ''; }
    return el.type === 'checkbox' ? el.checked : el.value;
  }

  /* Todos os valores de um formulário, por nome */
  function ler(form) {
    var dados = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) { return; }
      dados[el.name] = valor(form, el.name);
    });
    return dados;
  }

  /* Erro junto ao campo: fica a vermelho e recebe a mensagem; o foco vai ao campo */
  function erro(form, referencia, mensagem) {
    var el = campoDe(form, referencia);
    if (!el) { return; }
    var campo = el.closest('.vo-campo') || el.parentElement;
    campo.classList.add('vo-campo--erro');
    el.setAttribute('aria-invalid', 'true');
    var antigo = campo.querySelector('.vo-erro-campo');
    if (antigo) { antigo.remove(); }
    var linha = U.elemento('<p class="vo-erro-campo">' + U.icone('alerta', 'vo-icone--p') + '<span>' + U.esc(mensagem) + '</span></p>');
    linha.id = (el.id || 'campo') + '-erro';
    campo.appendChild(linha);
    el.setAttribute('aria-describedby', linha.id);
    if (el.type !== 'hidden') { el.focus(); }
  }

  /* Limpa os erros e os alertas de um formulário; com "referencia", só os desse campo */
  function limparErros(form, referencia) {
    var caixa = referencia ? campoDe(form, referencia) : null;
    if (caixa) {
      var campo = caixa.closest('.vo-campo') || caixa.parentElement;
      campo.classList.remove('vo-campo--erro');
      campo.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
      campo.querySelectorAll('.vo-erro-campo').forEach(function (e) { e.remove(); });
      return;
    }
    form.querySelectorAll('.vo-campo--erro').forEach(function (c) { c.classList.remove('vo-campo--erro'); });
    form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
    form.querySelectorAll('.vo-erro-campo').forEach(function (e) { e.remove(); });
    var alertas = form.querySelector('[data-alerta]');
    if (alertas) { alertas.innerHTML = ''; alertas.hidden = true; }
  }

  /* Ligação interna: os erros de um campo desaparecem assim que se responde */
  function limparAoMudar(form) {
    if (form.dataset.errosLigados === '1') { return; }
    form.dataset.errosLigados = '1';
    form.addEventListener('input', function (e) { if (e.target.name) { limparErros(form, e.target.name); } });
    form.addEventListener('change', function (e) { if (e.target.name) { limparErros(form, e.target.name); } });
  }

  /* Liga os comportamentos comuns dos elementos dentro de uma raiz */
  function iniciar(raiz) {
    raiz = raiz || document;

    /* Em formulários: o erro de um campo desaparece logo que se responde */
    var formularios = [];
    if (raiz.matches && raiz.matches('form')) { formularios.push(raiz); }
    raiz.querySelectorAll('form').forEach(function (f) { formularios.push(f); });
    formularios.forEach(limparAoMudar);

    /* Mostrar/ocultar palavra-passe: mantém o que foi escrito */
    raiz.querySelectorAll('[data-acao="mostrar-senha"]').forEach(function (botao) {
      if (botao.dataset.ligado) { return; }
      botao.dataset.ligado = '1';
      botao.addEventListener('click', function () {
        var campo = document.getElementById(botao.getAttribute('aria-controls'));
        if (!campo) { return; }
        var mostrar = campo.type === 'password';
        campo.type = mostrar ? 'text' : 'password';
        botao.setAttribute('aria-pressed', mostrar ? 'true' : 'false');
        botao.setAttribute('aria-label', mostrar ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe');
        campo.focus();
      });
    });

    /* Cartões de escolha (radio ou checkbox): a marca acompanha a escolha */
    raiz.querySelectorAll('.vo-escolha input, .vo-escolha-grande input').forEach(function (input) {
      var rotulo = input.closest('.vo-escolha, .vo-escolha-grande');
      var atualizar = function () {
        rotulo.classList.toggle('vo-escolha--marcada', input.checked);
        var grupo = rotulo.parentElement;
        if (input.type === 'radio' && input.checked && grupo) {
          grupo.querySelectorAll('.vo-escolha, .vo-escolha-grande').forEach(function (outro) {
            if (outro !== rotulo) { outro.classList.remove('vo-escolha--marcada'); }
          });
        }
      };
      input.addEventListener('change', atualizar);
      atualizar();
    });

    /* Ficheiro escolhido: mostra o nome */
    raiz.querySelectorAll('.vo-ficheiro input[type="file"]').forEach(function (input) {
      var nome = input.closest('.vo-ficheiro').querySelector('.vo-ficheiro__nome');
      input.addEventListener('change', function () {
        var f = input.files && input.files[0];
        if (nome) { nome.textContent = f ? f.name + ' (' + Math.ceil(f.size / 1024) + ' KB)' : ''; }
        input.dispatchEvent(new CustomEvent('vo:ficheiro', { bubbles: true }));
      });
    });

    /* Enter envia o formulário; um Enter num botão de tipo diferente não envia */
    raiz.querySelectorAll('form[data-enter-envia]').forEach(function (form) {
      form.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'textarea') {
          var botao = form.querySelector('button[type="submit"], [type="submit"]');
          if (botao) { e.preventDefault(); botao.click(); }
        }
      });
    });
  }

  /* Envio sem duplo clique: bloqueia, mostra o texto do botão e chama a função */
  function aoEnviar(form, aoSubmeter) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.dataset.ocupado === '1') { return; }
      var botao = form.querySelector('[type="submit"]:not([disabled])') || form.querySelector('.vo-botao--principal');
      var rotulo = botao ? botao.dataset.aoEnviar || 'A enviar...' : 'A enviar...';
      var original = botao ? botao.innerHTML : '';
      form.dataset.ocupado = '1';
      if (botao) {
        botao.setAttribute('aria-busy', 'true');
        botao.setAttribute('aria-disabled', 'true');
        botao.innerHTML = U.icone('carregando') + ' ' + U.esc(rotulo);
      }
      var terminar = function () {
        delete form.dataset.ocupado;
        if (botao) {
          botao.removeAttribute('aria-busy');
          botao.removeAttribute('aria-disabled');
          botao.innerHTML = original;
        }
      };
      try {
        var r = aoSubmeter(form);
        if (r && typeof r.then === 'function') { r.then(terminar, terminar); } else { terminar(); }
      } catch (err) {
        terminar();
        throw err;
      }
    });
  }

  /* Chama a função quando algo muda no formulário, com uma pequena pausa (rascunhos) */
  function aoMudar(form, fn, pausa) {
    limparAoMudar(form);
    var temporizador = null;
    var executar = function () { temporizador = null; fn(); };
    var aoEscrever = function (e) {
      if (temporizador) { clearTimeout(temporizador); }
      temporizador = setTimeout(executar, e.type === 'input' ? (pausa === undefined ? 500 : pausa) : 150);
    };
    form.addEventListener('input', aoEscrever);
    form.addEventListener('change', aoEscrever);
  }

  /* Exportação */
  VO.formulario = {
    alertaHtml: alertaHtml, alerta: alerta, valor: valor, ler: ler, erro: erro, limparErros: limparErros,
    iniciar: iniciar, aoEnviar: aoEnviar, aoMudar: aoMudar
  };
})(window.VO = window.VO || {});
