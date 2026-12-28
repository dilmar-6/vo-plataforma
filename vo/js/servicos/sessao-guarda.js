/* ==========================================================================
   GUARDA DE ACESSO
   O que trata: a separação de contas. Antes de desenhar a página, verifica se quem
                 chega pode estar ali; se não puder, é levada para o sítio certo.
   Onde é usado: todas as páginas internas, no <head>, logo depois dos serviços.
                 A página declara o acesso em <html data-acesso="...">:
                   publico     → toda a gente
                   visitante    → só sem sessão (login, registo)
                   profissional | recrutador → só contas desse tipo, com perfil pronto
                   passos-profissional | passos-recrutador → só contas desse tipo
                   admin        → só administradores
                   interno      → qualquer conta com sessão (Definições, denunciar)
   Regras: abrir o endereço de uma área alheia devolve a pessoa ao seu início; sem
           sessão, qualquer área interna leva ao login; o botão de voltar não reabre
           a área depois de terminar sessão.
   ========================================================================== */
(function (VO) {
  'use strict';

  var R = VO.rotas;

  /* Esconde a página e muda para outra sem deixar esta no histórico */
  function redirecionar(rota, parametros) {
    document.documentElement.style.visibility = 'hidden';
    R.trocar(rota, parametros);
  }

  /* Verifica o acesso desta página; true se pode ficar, false se foi encaminhada */
  function verificar() {
    var acesso = document.documentElement.getAttribute('data-acesso') || 'publico';
    if (acesso === 'publico') { return true; }

    var pagina = R.atual();
    var sessao = VO.sessao.atual();

    /* Visitante: quem já tem sessão vai para o seu início */
    if (acesso === 'visitante') {
      if (sessao) { redirecionar(VO.sessao.inicioDe(sessao)); return false; }
      return true;
    }

    /* Sem sessão iniciada: qualquer área interna leva ao login, lembrando o destino */
    if (!sessao) {
      var parametros = Object.assign({}, pagina.parametros);
      if (pagina.rota) { parametros.destino = pagina.rota; }
      redirecionar('login', parametros);
      return false;
    }

    /* Administradores: só o painel admin e as páginas comuns */
    if (sessao.tipo === 'admin' || acesso === 'admin') {
      if ((acesso === 'admin' || acesso === 'interno') && sessao.tipo === 'admin') { return true; }
      redirecionar(VO.sessao.inicioDe(sessao));
      return false;
    }

    /* Área de outro tipo de conta: devolve a pessoa ao seu início */
    /* A área é o tipo de conta: "passos-profissional" e "profissional" são a mesma */
    var area = acesso.replace('passos-', '').split('-')[0];
    if (area !== 'interno' && sessao.tipo !== area) {
      redirecionar(VO.sessao.inicioDe(sessao));
      return false;
    }

    /* Perfil incompleto volta ao passo onde parou; pronto, ao Início do seu tipo */
    if (area !== 'interno') {
      var conta = VO.dados.obter('utilizador', sessao.id);
      var estado = VO.sessao.estadoPerfil(conta);
      var ePassos = acesso.indexOf('passos-') === 0;
      if (ePassos && estado.pronto) { redirecionar(sessao.tipo + '/inicio'); return false; }
      if (!ePassos && !estado.pronto) { redirecionar(VO.sessao.passoDe(sessao.tipo, estado.passo)); return false; }
    }
    return true;
  }

  /* Ao voltar com o botão do navegador (página em memória), a guarda corre outra vez */
  window.addEventListener('pageshow', function (evento) {
    if (evento.persisted && verificar()) { document.documentElement.style.visibility = ''; }
  });

  /* Corre já, antes de desenhar a página */
  if (!verificar()) { return; }
})(window.VO = window.VO || {});
