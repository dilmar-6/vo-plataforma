/* ==========================================================================
   COMPONENTE: PASSOS
   O que trata: a armação comum dos passos de criação — barra de progresso, "Voltar",
                 "Continuar", "Saltar", rascunho guardado automaticamente.
   Onde é usado: as páginas de passos em js/paginas/…/passos/ chamam VO.passos.iniciar({...}).
   O que se pode mudar: os textos; os comportamentos por página vêm nas opções.
   Regras: barra de progresso, "Voltar" e um botão principal "Continuar" por ecrã;
           voltar não perde dados; o que se escreve guarda-se sozinho.
   ========================================================================== */
(function (VO) {
  'use strict';

  var U = VO.dom;
  var R = VO.rotas;
  var Fm = VO.formulario;
  var F = VO.formato;

  /* Monta um passo: ver as opções no topo do ficheiro */
  function iniciar(o) {
    var raiz = o.raiz ? (typeof o.raiz === 'string' ? document.querySelector(o.raiz) : o.raiz) : document;
    var form = typeof o.form === 'string' ? document.querySelector(o.form) : o.form;
    var total = o.total;
    var numero = o.numero;

    /* Barra de progresso com "Passo X de N" */
    var barra = raiz.querySelector('[data-passo-progresso]');
    if (barra) { barra.innerHTML = U.progresso((numero / total) * 100, 'Passo ' + numero + ' de ' + total, true); }

    /* Linha do rascunho */
    var rascunho = raiz.querySelector('[data-passo-rascunho]');

    /* Guarda o que está no formulário; em "sério" mostra o erro junto do campo */
    function guardar(serio) {
      if (!o.guardar) { return true; }
      var r = o.guardar(Fm.ler(form), serio);
      if (r && r.erro) {
        if (serio) { Fm.limparErros(form); Fm.erro(form, r.campo, r.erro); }
        return false;
      }
      /* Já respondeu: o erro que estava a mostrar desaparece */
      Fm.limparErros(form);
      if (rascunho) { rascunho.textContent = 'Guardado automaticamente às ' + F.hora(new Date().toISOString()); }
      return true;
    }

    /* Escreveu alguma coisa: guarda sozinho, com uma pequena pausa */
    if (form) {
      Fm.iniciar(form);
      Fm.aoMudar(form, function () { guardar(false); });

      /* Continuar: guarda, marca o passo como feito e avança */
      Fm.aoEnviar(form, function () {
        Fm.limparErros(form);
        if (!guardar(true)) { return; }
        var destino = o.aoConcluir ? o.aoConcluir(Fm.ler(form)) : null;
        if (destino) { R.ir(destino); }
      });
    }

    /* Voltar: guarda antes de sair; no primeiro passo não há "Voltar" */
    var voltar = raiz.querySelector('[data-passo-voltar]');
    if (voltar && o.anterior) {
      voltar.href = R.url(o.anterior);
      voltar.addEventListener('click', function () { guardar(false); });
    } else if (voltar) {
      voltar.remove();
    }

    /* Saltar (só nos passos que o permitem) */
    var saltar = raiz.querySelector('[data-passo-saltar]');
    if (saltar && o.saltar) {
      saltar.addEventListener('click', function (e) {
        e.preventDefault();
        var destino = o.saltar();
        if (destino) { R.ir(destino); }
      });
    } else if (saltar) {
      saltar.remove();
    }

    /* Terminar sessão: o progresso fica guardado para continuar depois */
    var sair = raiz.querySelector('[data-passo-sair]');
    if (sair) {
      sair.addEventListener('click', function () {
        guardar(false);
        VO.sessao.terminar();
        R.trocar('login');
      });
    }

    /* Preenche o formulário com o que já estava guardado */
    if (o.aoCarregar) { o.aoCarregar(); }
  }

  /* Marca o passo como concluído na área indicada e devolve a rota do passo seguinte */
  function avancar(area, registo, numero, total) {
    var atualizado = area === 'profissional' ? VO.perfis.concluirPasso(registo, numero) : VO.empresas.concluirPasso(registo, numero);
    var seguinte = numero < total ? area + '/passos/' + (numero + 1) : null;
    return { registo: atualizado, rota: seguinte };
  }

  /* Exportação */
  VO.passos = { iniciar: iniciar, avancar: avancar };
})(window.VO = window.VO || {});
