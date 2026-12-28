/* ==========================================================================
   SERVIÇO DE SESSÃO
   O que trata: quem tem sessão iniciada, de que tipo, o estado do perfil e para onde
                 cada conta deve ir depois do login.
   Onde é usado: sessao-guarda.js (guardas de acesso), cabeçalho, menu, login, Definições.
   O que se pode mudar: pouco; a base de dados substituirá o início de sessão.
   Regras: cada conta tem um único tipo e vê apenas os seus próprios dados; "Terminar
           sessão" limpa a sessão; perfil incompleto volta ao passo onde parou.
   ========================================================================== */
(function (VO) {
  'use strict';

  var D = VO.dados;
  var Z = VO.armazenamento;
  var CHAVE = 'sessao';

  /* Último passo de cada tipo */
  var ULTIMO_PASSO = { profissional: 13, recrutador: 7 };

  /* Perfil do profissional (registo perfil) */
  function perfilDe(conta) {
    return D.listar('perfil', function (p) { return p.utilizador_id === conta.id; })[0] || null;
  }

  /* Empresa do recrutador (registo empresa) */
  function empresaDe(conta) {
    return D.listar('empresa', function (e) { return e.recrutador_id === conta.id; })[0] || null;
  }

  /* Nome a mostrar para uma conta */
  function nomeDe(conta) {
    var p, e;
    if (conta.tipo === 'admin') { return conta.nome || 'Administrador'; }
    if (conta.tipo === 'profissional') { p = perfilDe(conta); return p && p.nome ? p.nome : 'Profissional'; }
    if (conta.tipo === 'recrutador') { e = empresaDe(conta); return e && e.nome_recrutador ? e.nome_recrutador : 'Recrutador'; }
    return 'Utilizador';
  }

  /* A sessão iniciada: {id, tipo, estado, nome}; null se não houver */
  function atual() {
    var s = Z.ler(CHAVE, null);
    if (!s) { return null; }
    var conta = D.obter('utilizador', s.utilizador_id);
    if (!conta || conta.estado !== 'ativa' || !conta.tipo) { terminar(); return null; }
    return { id: conta.id, tipo: conta.tipo, estado: conta.estado, nome: nomeDe(conta) };
  }

  /* Inicia a sessão de uma conta ativa */
  function iniciar(id) {
    Z.guardar(CHAVE, { utilizador_id: id, iniciada_em: new Date().toISOString() });
  }

  /* Termina a sessão: o botão de voltar não reabre a área */
  function terminar() { Z.remover(CHAVE); }

  /* Estado do perfil: pronto (podia entrar no Início) e passo onde parou */
  function estadoPerfil(conta) {
    var registo = conta.tipo === 'profissional' ? perfilDe(conta) : empresaDe(conta);
    var ultimo = ULTIMO_PASSO[conta.tipo] || 1;
    if (!registo) { return { pronto: false, passo: 1, ultimo: ultimo, registo: null }; }
    var passo = Math.min(Math.max(Number(registo.passo_atual) || 1, 1), ultimo);
    return { pronto: registo.pronto === true, passo: passo, ultimo: ultimo, registo: registo };
  }

  /* Rota de um passo */
  function passoDe(tipo, passo) { return tipo + '/passos/' + passo; }

  /* Para onde a conta deve ir depois do login: admin → painel; perfil incompleto →
     o passo onde parou; perfil pronto → o Início do seu tipo */
  function inicioDe(sessao) {
    if (sessao.tipo === 'admin') { return 'admin'; }
    var conta = D.obter('utilizador', sessao.id);
    var estado = estadoPerfil(conta);
    return estado.pronto ? sessao.tipo + '/inicio' : passoDe(sessao.tipo, estado.passo);
  }

  /* A rota é da área deste tipo de conta? (profissional/..., recrutador/..., admin) */
  function eDaArea(rota, tipo) { return typeof rota === 'string' && rota.split('/')[0] === tipo; }

  /* Exportação */
  VO.sessao = {
    atual: atual, iniciar: iniciar, terminar: terminar, estadoPerfil: estadoPerfil,
    inicioDe: inicioDe, passoDe: passoDe, perfilDe: perfilDe, empresaDe: empresaDe,
    nomeDe: nomeDe, eDaArea: eDaArea, ULTIMO_PASSO: ULTIMO_PASSO
  };
})(window.VO = window.VO || {});
