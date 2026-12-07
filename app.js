"use strict";

/* ============================================================
   Analisador de Currículo com IA (local)
   A "inteligência" é 100% local: normalização de texto,
   extração de palavras-chave da vaga (sem stopwords pt-BR),
   correspondência exata e por início de palavra, e pontuação
   ponderada. Nenhuma API externa é chamada.
   ============================================================ */

/* ---------- Exemplos embutidos ---------- */

var EXEMPLO_CURRICULO = [
  "Maria Fernanda Costa",
  "Analista de Logística | Uberaba - MG",
  "E-mail: maria.fernanda.costa@email.com | Telefone: (34) 99999-1234",
  "LinkedIn: linkedin.com/in/mariafernandacosta",
  "",
  "RESUMO PROFISSIONAL",
  "Profissional com 5 anos de experiência em logística e operações, com foco em controle de estoque, expedição e atendimento ao cliente. Facilidade com planilhas, sistemas de gestão e trabalho em equipe.",
  "",
  "EXPERIÊNCIA PROFISSIONAL",
  "Analista de Logística — Transportadora Vale do Rio (2022 - atual)",
  "- Controle de estoque e inventário mensal, reduzindo divergências em 30%.",
  "- Emissão de notas fiscais e documentos de transporte (CT-e).",
  "- Atendimento a clientes e transportadoras por telefone, e-mail e WhatsApp.",
  "- Elaboração de planilhas de controle em Excel e relatórios semanais.",
  "",
  "Auxiliar Administrativo — Comércio Central Ltda. (2020 - 2022)",
  "- Organização de arquivos, cadastro de clientes e apoio ao setor financeiro.",
  "- Atendimento ao público e agendamento de entregas.",
  "",
  "FORMAÇÃO",
  "Tecnólogo em Logística — Universidade de Uberaba (concluído em 2021).",
  "Curso de Excel Intermediário — 40 horas.",
  "",
  "HABILIDADES",
  "Excel, Pacote Office, controle de estoque, inventário, atendimento ao cliente, organização, comunicação, trabalho em equipe."
].join("\n");

var EXEMPLO_VAGA = [
  "Vaga: Assistente de Logística — Uberaba/MG (presencial)",
  "",
  "SOBRE A VAGA",
  "Buscamos profissional para atuar no centro de distribuição, apoiando as rotinas de recebimento, armazenagem, separação e expedição de mercadorias.",
  "",
  "RESPONSABILIDADES",
  "- Recebimento e conferência de mercadorias e notas fiscais;",
  "- Controle de estoque, inventário rotativo e endereçamento de produtos;",
  "- Separação (picking) e expedição de pedidos;",
  "- Lançamentos e consultas no sistema ERP da empresa;",
  "- Elaboração de planilhas e relatórios em Excel;",
  "- Apoio à roteirização de entregas e contato com transportadoras.",
  "",
  "REQUISITOS",
  "- Ensino médio completo (desejável curso técnico ou superior em Logística);",
  "- Experiência anterior em logística, estoque ou expedição;",
  "- Conhecimento em Excel e Pacote Office;",
  "- Conhecimento em sistema ERP (diferencial: SAP ou Totvs);",
  "- Boa comunicação, organização e trabalho em equipe;",
  "- CNH categoria B será um diferencial.",
  "",
  "BENEFÍCIOS",
  "Vale-transporte, vale-refeição, plano de saúde e convênio com farmácia."
].join("\n");

/* ---------- Stopwords pt-BR ---------- */

var STOPWORDS = new Set([
  "a", "o", "e", "de", "do", "da", "dos", "das", "em", "no", "na", "nos", "nas",
  "um", "uma", "uns", "umas", "por", "pelo", "pela", "pelos", "pelas", "para",
  "com", "sem", "sob", "sobre", "ao", "aos", "as", "os", "que", "se", "como",
  "mais", "muito", "muita", "ja", "tambem", "ser", "estar", "ter", "foi", "sao",
  "era", "seu", "sua", "seus", "suas", "meu", "minha", "este", "esta", "isso",
  "esse", "essa", "aquele", "aquela", "ou", "mas", "nem", "pois", "quando",
  "onde", "qual", "quais", "quem", "lhe", "lhes", "nos", "vos", "ele", "ela",
  "eles", "elas", "eu", "voce", "voces", "ao", "ante", "apos", "ate", "desde",
  "entre", "contra", "perante", "durante", "mediante", "segundo", "conforme",
  "exceto", "salvo", "fora", "dentro", "fora", "bem", "mal", "sim", "nao",
  "vaga", "empresa", "profissional", "profissionais", "atuar", "atuacao",
  "buscamos", "procuramos", "desejavel", "diferencial", "sera", "serao",
  "responsabilidades", "requisitos", "beneficios", "sobre", "candidato",
  "candidata", "trabalho", "equipe", "atividades", "funcao", "cargo",
  "oportunidade", "contratacao", "regime", "clt", "pj", "presencial",
  "hibrido", "remoto", "local", "horario", "segunda", "sexta", "anos", "ano",
  "experiencia", "conhecimento", "conhecimentos", "habilidade", "habilidades",
  "boa", "bom", "boas", "bons", "grande", "novo", "nova", "outros", "outras",
  "outro", "outra", "demais", "cada", "todo", "toda", "todos", "todas",
  "pode", "podem", "deve", "devem", "fazer", "realizar", "garantir",
  "apoiar", "apoio", "area", "areas", "setor", "processo", "processos",
  "dia", "dias", "rotina", "rotinas", "demandas", "necessario", "necessaria"
]);

/* Termos compostos relevantes: mantidos juntos na extração */
var TERMOS_COMPOSTOS = [
  "pacote office", "controle de estoque", "trabalho em equipe",
  "atendimento ao cliente", "ensino medio", "ensino superior",
  "power bi", "google sheets", "notas fiscais", "nota fiscal",
  "banco de dados", "gestao de estoque", "cadeia de suprimentos"
];

/* ---------- Normalização ---------- */

function normalizar(texto) {
  return (texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove acentos (marcas combinantes)
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenizar(textoNormalizado) {
  if (!textoNormalizado) return [];
  return textoNormalizado.split(" ").filter(function (t) { return t.length > 0; });
}

/* ---------- Extração de palavras-chave da vaga ---------- */

function extrairPalavrasChave(textoVaga) {
  var normalizado = normalizar(textoVaga);
  var encontradas = {};

  // 1) termos compostos aparecem primeiro (valem como uma palavra-chave)
  TERMOS_COMPOSTOS.forEach(function (termo) {
    var termoNorm = normalizar(termo);
    if (normalizado.indexOf(termoNorm) !== -1) {
      encontradas[termoNorm] = termo;
    }
  });

  // 2) palavras individuais relevantes (frequência na vaga)
  var frequencia = {};
  tokenizar(normalizado).forEach(function (token) {
    if (token.length < 3) return;
    if (STOPWORDS.has(token)) return;
    if (/^\d+$/.test(token)) return;
    frequencia[token] = (frequencia[token] || 0) + 1;
  });

  var palavras = Object.keys(frequencia).sort(function (a, b) {
    if (frequencia[b] !== frequencia[a]) return frequencia[b] - frequencia[a];
    return b.length - a.length;
  });

  // evita duplicar palavra já coberta por um termo composto encontrado
  var cobertas = {};
  Object.keys(encontradas).forEach(function (chave) {
    chave.split(" ").forEach(function (p) { cobertas[p] = true; });
  });

  var lista = Object.keys(encontradas).map(function (chave) {
    return { termo: chave, exibicao: encontradas[chave] };
  });

  palavras.forEach(function (palavra) {
    if (lista.length >= 30) return;
    if (cobertas[palavra]) return;
    lista.push({ termo: palavra, exibicao: palavra });
  });

  return lista;
}

/* ---------- Matching ---------- */

/*
 * Considera a palavra-chave presente se:
 *  - o termo (ou sua forma normalizada) aparece exatamente no currículo, ou
 *  - alguma palavra do currículo começa com o início da palavra-chave
 *    (ex.: "logistica" casa com "logisticas"; "estoque" casa com "estoques").
 */
function termoPresente(termo, curriculoNormalizado, tokensCurriculo) {
  if (!termo) return false;
  if (termo.indexOf(" ") !== -1) {
    return curriculoNormalizado.indexOf(termo) !== -1;
  }
  for (var i = 0; i < tokensCurriculo.length; i++) {
    var token = tokensCurriculo[i];
    if (token === termo) return true;
    if (termo.length >= 5 && token.indexOf(termo.slice(0, termo.length - 1)) === 0) return true;
    if (token.length >= 5 && termo.indexOf(token.slice(0, token.length - 1)) === 0) return true;
  }
  return false;
}

/* ---------- Checagem de seções ---------- */

function checarSecoes(curriculoOriginal, curriculoNormalizado) {
  var temEmail = /[^\s@]+@[^\s@]+\.[^\s@]{2,}/.test(curriculoOriginal);
  var temTelefone = /\(?\d{2}\)?\s?9?\d{4}[-.\s]?\d{4}/.test(curriculoOriginal);

  function contemAlgum(lista) {
    return lista.some(function (palavra) {
      return curriculoNormalizado.indexOf(normalizar(palavra)) !== -1;
    });
  }

  return [
    {
      nome: "Contato (e-mail e telefone)",
      ok: temEmail && temTelefone,
      detalhe: temEmail && temTelefone
        ? "E-mail e telefone encontrados."
        : "Faltou " + (!temEmail && !temTelefone ? "e-mail e telefone" : (!temEmail ? "e-mail" : "telefone")) + "."
    },
    {
      nome: "Experiência profissional",
      ok: contemAlgum(["experiência", "experiencia profissional", "trajetória", "histórico profissional"]),
      detalhe: "Seção de experiência identificada."
    },
    {
      nome: "Formação / escolaridade",
      ok: contemAlgum(["formação", "formacao", "graduação", "ensino", "curso", "faculdade", "universidade", "tecnólogo", "tecnico"]),
      detalhe: "Formação ou cursos identificados."
    },
    {
      nome: "Habilidades / competências",
      ok: contemAlgum(["habilidades", "competências", "competencias", "conhecimentos", "qualificações", "qualificacoes"]),
      detalhe: "Seção de habilidades identificada."
    },
    {
      nome: "Resumo / objetivo profissional",
      ok: contemAlgum(["resumo", "objetivo", "sobre mim", "perfil profissional"]),
      detalhe: "Resumo ou objetivo identificado."
    }
  ];
}

/* ---------- Análise principal ---------- */

var PESO_PALAVRAS = 70; // palavras-chave: até 70 pontos
var PESO_SECOES = 30;   // seções do currículo: até 30 pontos

function analisar(curriculo, vaga) {
  var curriculoNorm = normalizar(curriculo);
  var tokensCurriculo = tokenizar(curriculoNorm);
  var palavrasChave = extrairPalavrasChave(vaga);

  var presentes = [];
  var ausentes = [];
  palavrasChave.forEach(function (item) {
    if (termoPresente(item.termo, curriculoNorm, tokensCurriculo)) {
      presentes.push(item);
    } else {
      ausentes.push(item);
    }
  });

  var secoes = checarSecoes(curriculo, curriculoNorm);
  var secoesOk = secoes.filter(function (s) { return s.ok; }).length;

  var pontosPalavras = palavrasChave.length === 0
    ? 0
    : (presentes.length / palavrasChave.length) * PESO_PALAVRAS;
  var pontosSecoes = (secoesOk / secoes.length) * PESO_SECOES;
  var pontuacao = Math.round(pontosPalavras + pontosSecoes);

  var sugestoes = gerarSugestoes(ausentes, secoes, pontuacao);

  return {
    pontuacao: pontuacao,
    presentes: presentes,
    ausentes: ausentes,
    secoes: secoes,
    sugestoes: sugestoes,
    totalPalavras: palavrasChave.length
  };
}

function gerarSugestoes(ausentes, secoes, pontuacao) {
  var sugestoes = [];

  if (ausentes.length > 0) {
    var principais = ausentes.slice(0, 6).map(function (i) { return i.exibicao; }).join(", ");
    sugestoes.push("Inclua no currículo, se você tiver essa experiência, os termos que a vaga pede e que não foram encontrados: " + principais + ". Use as mesmas palavras da vaga (sistemas de recrutamento buscam por elas).");
  }

  secoes.forEach(function (secao) {
    if (!secao.ok) {
      if (secao.nome.indexOf("Contato") === 0) {
        sugestoes.push("Adicione seus dados de contato no topo do currículo: e-mail profissional e telefone/WhatsApp atualizados.");
      } else if (secao.nome.indexOf("Experiência") === 0) {
        sugestoes.push("Crie uma seção de \"Experiência Profissional\" com cargo, empresa, período e principais atividades/resultados de cada função.");
      } else if (secao.nome.indexOf("Formação") === 0) {
        sugestoes.push("Inclua sua formação: escolaridade, cursos técnicos/superiores e cursos complementares relevantes para a vaga.");
      } else if (secao.nome.indexOf("Habilidades") === 0) {
        sugestoes.push("Adicione uma seção de \"Habilidades\" listando ferramentas, sistemas e competências ligadas à vaga.");
      } else if (secao.nome.indexOf("Resumo") === 0) {
        sugestoes.push("Escreva um resumo profissional de 3 a 4 linhas no início, destacando sua experiência mais relevante para esta vaga.");
      }
    }
  });

  if (pontuacao >= 75) {
    sugestoes.push("Compatibilidade alta! Antes de enviar, revise se os resultados estão quantificados (números, prazos, volumes) — isso diferencia o currículo na entrevista.");
  } else if (pontuacao >= 45) {
    sugestoes.push("Compatibilidade média: priorize incluir as palavras-chave ausentes nas descrições das suas experiências, mostrando onde você já usou cada uma.");
  } else {
    sugestoes.push("Compatibilidade baixa: adapte o currículo para esta vaga específica — reorganize as experiências mais parecidas com a função para o topo e use o vocabulário da descrição da vaga.");
  }

  sugestoes.push("Dica geral: personalize o currículo para cada vaga em vez de enviar o mesmo arquivo para todas — é isso que os sistemas de triagem (ATS) avaliam.");

  return sugestoes;
}

/* ---------- Relatório em texto ---------- */

function gerarRelatorio(resultado) {
  var linhas = [];
  linhas.push("RELATÓRIO — ANALISADOR DE CURRÍCULO IA");
  linhas.push("Data: " + new Date().toLocaleString("pt-BR"));
  linhas.push("");
  linhas.push("COMPATIBILIDADE: " + resultado.pontuacao + "%");
  linhas.push("");
  linhas.push("PALAVRAS-CHAVE PRESENTES (" + resultado.presentes.length + " de " + resultado.totalPalavras + "):");
  linhas.push(resultado.presentes.length ? resultado.presentes.map(function (i) { return "- " + i.exibicao; }).join("\n") : "- (nenhuma)");
  linhas.push("");
  linhas.push("PALAVRAS-CHAVE AUSENTES (" + resultado.ausentes.length + "):");
  linhas.push(resultado.ausentes.length ? resultado.ausentes.map(function (i) { return "- " + i.exibicao; }).join("\n") : "- (nenhuma)");
  linhas.push("");
  linhas.push("SEÇÕES DO CURRÍCULO:");
  resultado.secoes.forEach(function (s) {
    linhas.push((s.ok ? "[OK] " : "[FALTA] ") + s.nome);
  });
  linhas.push("");
  linhas.push("SUGESTÕES DE MELHORIA:");
  resultado.sugestoes.forEach(function (s, idx) {
    linhas.push((idx + 1) + ". " + s);
  });
  linhas.push("");
  linhas.push("Observação: análise local por pontuação e correspondência de palavras-chave, sem uso de APIs externas.");
  return linhas.join("\n");
}

/* ---------- Interface ---------- */

function iniciarInterface() {
  var inputCurriculo = document.getElementById("input-curriculo");
  var inputVaga = document.getElementById("input-vaga");
  var contadorCurriculo = document.getElementById("contador-curriculo");
  var contadorVaga = document.getElementById("contador-vaga");
  var secaoResultados = document.getElementById("resultados");
  var ultimoResultado = null;
  var ultimoRelatorio = "";

  function atualizarContadores() {
    contadorCurriculo.textContent = inputCurriculo.value.length;
    contadorVaga.textContent = inputVaga.value.length;
  }
  inputCurriculo.addEventListener("input", atualizarContadores);
  inputVaga.addEventListener("input", atualizarContadores);

  document.getElementById("btn-exemplo-curriculo").addEventListener("click", function () {
    inputCurriculo.value = EXEMPLO_CURRICULO;
    atualizarContadores();
    inputCurriculo.focus();
  });

  document.getElementById("btn-exemplo-vaga").addEventListener("click", function () {
    inputVaga.value = EXEMPLO_VAGA;
    atualizarContadores();
    inputVaga.focus();
  });

  document.getElementById("btn-analisar").addEventListener("click", function () {
    var curriculo = inputCurriculo.value.trim();
    var vaga = inputVaga.value.trim();

    if (curriculo.length < 30 || vaga.length < 30) {
      alert("Cole o texto do currículo e o texto da vaga (ou use os botões \"Carregar exemplo\") antes de analisar.");
      return;
    }

    ultimoResultado = analisar(curriculo, vaga);
    ultimoRelatorio = gerarRelatorio(ultimoResultado);
    exibirResultado(ultimoResultado);
  });

  document.getElementById("btn-baixar").addEventListener("click", function () {
    if (!ultimoRelatorio) return;
    var blob = new Blob([ultimoRelatorio], { type: "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "relatorio-curriculo.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });

  document.getElementById("btn-copiar").addEventListener("click", function () {
    if (!ultimoRelatorio) return;
    var feedback = document.getElementById("feedback-copia");
    function mostrarFeedback(msg) {
      feedback.textContent = msg;
      feedback.classList.remove("hidden");
      setTimeout(function () { feedback.classList.add("hidden"); }, 3000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ultimoRelatorio).then(function () {
        mostrarFeedback("Relatório copiado! ✅");
      }).catch(function () {
        mostrarFeedback("Não foi possível copiar automaticamente neste navegador.");
      });
    } else {
      mostrarFeedback("Cópia automática não suportada neste navegador — use \"Baixar relatório\".");
    }
  });

  function exibirResultado(resultado) {
    var valor = document.getElementById("score-valor");
    var rotulo = document.getElementById("score-rotulo");
    var fill = document.getElementById("progresso-fill");
    var progresso = document.getElementById("progresso");

    secaoResultados.classList.remove("hidden");

    // animação do número
    var atual = 0;
    var alvo = resultado.pontuacao;
    valor.textContent = "0";
    var intervalo = setInterval(function () {
      atual += Math.max(1, Math.round(alvo / 25));
      if (atual >= alvo) { atual = alvo; clearInterval(intervalo); }
      valor.textContent = atual;
    }, 30);

    rotulo.textContent = alvo >= 75
      ? "de compatibilidade — currículo bem alinhado à vaga 🎉"
      : alvo >= 45
        ? "de compatibilidade — dá para melhorar com ajustes"
        : "de compatibilidade — currículo precisa de adaptação";

    fill.className = "progress-fill " + (alvo >= 75 ? "alto" : alvo >= 45 ? "medio" : "baixo");
    progresso.setAttribute("aria-valuenow", alvo);
    // força o navegador a aplicar a transição a partir de 0%
    fill.style.width = "0%";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { fill.style.width = alvo + "%"; });
    });

    preencherChips("chips-presentes", "sem-presentes", resultado.presentes, "chip-presente", "✓ ");
    preencherChips("chips-ausentes", "sem-ausentes", resultado.ausentes, "chip-ausente", "✗ ");

    var listaSecoes = document.getElementById("lista-secoes");
    listaSecoes.innerHTML = "";
    resultado.secoes.forEach(function (secao) {
      var li = document.createElement("li");
      var marca = document.createElement("span");
      marca.className = secao.ok ? "ok" : "falta";
      marca.textContent = secao.ok ? "✓" : "✗";
      li.appendChild(marca);
      li.appendChild(document.createTextNode(secao.nome + (secao.ok ? "" : " — " + secao.detalhe)));
      listaSecoes.appendChild(li);
    });

    var listaSugestoes = document.getElementById("lista-sugestoes");
    listaSugestoes.innerHTML = "";
    resultado.sugestoes.forEach(function (sugestao) {
      var li = document.createElement("li");
      li.textContent = sugestao;
      listaSugestoes.appendChild(li);
    });

    secaoResultados.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function preencherChips(idChips, idVazio, itens, classe, prefixo) {
    var cont = document.getElementById(idChips);
    var vazio = document.getElementById(idVazio);
    cont.innerHTML = "";
    itens.forEach(function (item) {
      var chip = document.createElement("span");
      chip.className = "chip " + classe;
      chip.textContent = prefixo + item.exibicao;
      cont.appendChild(chip);
    });
    vazio.classList.toggle("hidden", itens.length > 0);
  }

  atualizarContadores();
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarInterface);
  } else {
    iniciarInterface();
  }
}

/* Exporta as funções puras para testes em Node (não afeta o navegador) */
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    normalizar: normalizar,
    extrairPalavrasChave: extrairPalavrasChave,
    termoPresente: termoPresente,
    checarSecoes: checarSecoes,
    analisar: analisar,
    gerarRelatorio: gerarRelatorio,
    EXEMPLO_CURRICULO: EXEMPLO_CURRICULO,
    EXEMPLO_VAGA: EXEMPLO_VAGA
  };
}
