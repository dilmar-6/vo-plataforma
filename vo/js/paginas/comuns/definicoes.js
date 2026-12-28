/* ==========================================================================
   DEFINIÇÕES
   O que trata: aparência (tema), notificações, dados da conta (contacto e palavra-passe),
                 transferência do acesso (só recrutador), sugestões e eliminar conta.
   Onde é usado: paginas/definicoes/index.html (qualquer conta com sessão).
   O que se pode mudar: os textos.
   Regras: o tema e os avisos aplicam-se de imediato; um só formulário aberto de cada vez
           (com o único botão principal); eliminar desativa já e apaga passados 30 dias,
           explicando antes o que acontece às candidaturas; nunca mostra mascote.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;
  var D = VO.dados;
  var U = VO.ui;
  var A = VO.ecra;
  var Fi = VO.ficha;
  var Fm = VO.formulario;
  var F = VO.formato;
  var S = VO.sessao;

  function conta() { var s = A.sessao(); return s ? D.obter('utilizador', s.id) : null; }

  /* Os dados de acesso que se vêm */
  function dadosDaConta(c) {
    var zona = document.querySelector('[data-zona="dados"]');
    zona.innerHTML = Fi.dados([
      { rotulo: 'E-mail', valor: c.email || '—', html: c.email ? U.esc(c.email) : 'Não indicado' },
      { rotulo: 'Telefone', valor: c.telefone ? 't' : '', html: c.telefone ? '<span class="vo-numeros">+244 ' + U.esc(c.telefone) + '</span>' : 'Não indicado' }
    ]) || '<p class="vo-texto vo-texto--secundario">Sem contacto indicado.</p>';
  }

  /* Fecha todos os formulários abertos */
  function fechar() {
    document.querySelectorAll('[data-formulario]').forEach(function (form) {
      form.hidden = true;
      form.reset();
      Fm.limparErros(form);
    });
    document.querySelectorAll('[data-editar]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }

  /* Abre um formulário (e fecha os outros) */
  function abrir(id) {
    var alvo = document.querySelector('[data-formulario="' + id + '"]');
    var jaAberto = alvo && !alvo.hidden;
    fechar();
    if (jaAberto) { return; }
    alvo.hidden = false;
    var botao = document.querySelector('[data-editar="' + id + '"]');
    if (botao) { botao.setAttribute('aria-expanded', 'true'); }
    alvo.scrollIntoView({ block: 'center' });
    var primeiro = alvo.querySelector('input:not([type="hidden"]), textarea');
    if (primeiro) { primeiro.focus(); }
  }

  /* Avisos: mostra os canais que a conta tem e liga os interruptores */
  function avisos(c) {
    var zona = document.querySelector('[data-avisos-opcoes]');
    var prefs = VO.conta.preferenciasDe(c).avisos;
    function linha(valor) { return zona.querySelector('input[value="' + valor + '"]'); }
    linha('email').closest('label').hidden = !c.email;
    linha('sms').closest('label').hidden = !c.telefone;
    linha('email').checked = prefs.email !== false;
    linha('sms').checked = prefs.sms !== false;
    zona.addEventListener('change', function () {
      VO.conta.guardarAvisos(c, { plataforma: true, email: linha('email').checked, sms: linha('sms').checked });
      A.alerta('sucesso', 'Avisos guardados', 'Aplicam-se a partir do próximo aviso.');
    });
  }

  /* Liga um formulário: guardar com validação, e "Cancelar" fecha */
  function ligar(id, guardar, aoGuardar) {
    var form = document.querySelector('[data-formulario="' + id + '"]');
    Fm.iniciar(form);
    form.querySelector('[data-cancelar]').addEventListener('click', fechar);
    Fm.aoEnviar(form, function () {
      Fm.limparErros(form);
      var r = guardar(Fm.ler(form), form);
      if (r && r.erro) { if (r.campo) { Fm.erro(form, r.campo, r.erro); } else { A.alerta('erro', 'Não foi possível guardar', r.erro); } return; }
      A.alerta('sucesso', r.titulo, r.texto);
      if (aoGuardar) { aoGuardar(); }
      fechar();
    });
  }

  /* Eliminar a conta: explica, pede confirmação e motivo */
  async function eliminar(s) {
    var r = await VO.dialogo.confirmar({
      titulo: 'Eliminar a sua conta?',
      texto: 'A conta desativa-se de imediato e é apagada passados 30 dias. Não pode candidatar-se nem publicar vagas entretanto.',
      motivo: { rotulo: 'Motivo (para a equipa da VO)', obrigatorio: false },
      confirmar: 'Eliminar conta', perigo: true
    });
    if (!r.confirmado) { return; }
    var res = VO.conta.eliminarConta(s, r.motivo);
    if (res.erro) { A.alerta('erro', 'Não foi possível eliminar', res.erro); return; }
    R.trocar('login');
  }

  A.pronto(function () {
    var s = A.sessao();
    var c = conta();
    if (!s || !c) { return; }

    /* Terminar sessão (para quem só tem a barra de baixo) */
    document.querySelector('[data-sair]').addEventListener('click', function () { S.terminar(); R.trocar('login'); });

    /* Aparência: a escolha aplica-se já e fica guardada na conta */
    document.querySelectorAll('[data-tema-opcao]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (!radio.checked) { return; }
        VO.conta.guardarAparencia(c, radio.value);
        A.alerta('sucesso', 'Aparência guardada', VO.tema.nomes[radio.value] + ' — aplica-se a toda a VO.');
      });
    });

    avisos(c);
    dadosDaConta(c);

    /* Dados da conta */
    ligar('contacto', function (d) {
      var r = VO.conta.atualizarContacto(c, { email: d.email, telefone: d.telefone });
      if (r.erro) { r.campo = r.campo || 'email'; return r; }   /* sem contacto: o erro vai para o e-mail */
      return { titulo: 'Contacto guardado', texto: 'É com este contacto que entra na VO.' };
    }, function () { dadosDaConta(c); avisos(c); });
    document.querySelector('[data-editar="contacto"]').addEventListener('click', function () {
      var form = document.querySelector('[data-formulario="contacto"]');
      form.elements.email.value = c.email || '';
      form.elements.telefone.value = c.telefone || '';
      abrir('contacto');
    });

    ligar('passe', function (d) {
      if (d.nova !== d.confirmar) { return { campo: 'confirmar', erro: 'A nova palavra-passe não é igual nos dois campos.' }; }
      var r = VO.autenticacao.alterarPalavraPasse(c, d.atual, d.nova);
      if (r.erro) { return r; }
      return { titulo: 'Palavra-passe mudada', texto: 'Use a nova palavra-passe da próxima vez que entrar.' };
    });
    document.querySelector('[data-editar="passe"]').addEventListener('click', function () { abrir('passe'); });

    /* Transferir o acesso: só faz sentido para quem recruta */
    var secAcesso = document.getElementById('acesso');
    var atalhoAcesso = document.querySelector('[data-atalho="acesso"]');
    if (c.tipo === 'recrutador') {
      secAcesso.hidden = false;
      ligar('acesso', function (d) {
        var empresa = VO.empresas.porRecrutador(c.id);
        var r = VO.autenticacao.pedirTransferencia(empresa, { motivo: d.motivo, contacto_novo: d.contacto_novo });
        if (r.erro) { return r; }
        return { titulo: 'Pedido enviado', texto: 'A equipa da VO contacta quem vai recrutar e dá-lhe o acesso.' };
      });
      document.querySelector('[data-editar="acesso"]').addEventListener('click', function () { abrir('acesso'); });
    } else {
      secAcesso.hidden = true;
      if (atalhoAcesso) { atalhoAcesso.closest('li').hidden = true; }
    }

    /* Sugestões */
    ligar('sugestao', function (d) {
      var r = VO.conta.enviarSugestao(c, d.sugestao);
      if (r.erro) { return r; }
      return { titulo: 'Sugestão enviada', texto: 'Obrigado. A equipa da VO lê todas as sugestões.' };
    });
    document.querySelector('[data-editar="sugestao"]').addEventListener('click', function () { abrir('sugestao'); });

    /* Eliminar conta: o que acontece, antes de confirmar */
    var lista = VO.conta.consequencias(s);
    document.querySelector('[data-zona="consequencias"]').innerHTML =
      '<p class="vo-texto"><strong>O que acontece se eliminar a conta:</strong></p><ul class="vo-consequencias">' +
      lista.map(function (t) { return '<li>' + U.esc(t) + '</li>'; }).join('') + '</ul>' +
      '<p class="vo-texto vo-texto--secundario">A conta desativa-se de imediato e apaga-se passados 30 dias. A sua decisão fica registada.</p>';
    document.querySelector('[data-eliminar]').addEventListener('click', function () { eliminar(s); });

    /* Ao chegar com #seccao (vindo de outra página), abre essa secção */
    var alvo = (window.location.hash || '').replace('#', '');
    if (alvo && document.querySelector('[data-editar="' + alvo + '"]')) { abrir(alvo); }
  });
})(window.VO = window.VO || {});
