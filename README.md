# Analisador de Currículo IA 📄🔍

Aplicativo web instalável (**PWA**) que analisa a compatibilidade de um currículo com a descrição de uma vaga — direto no celular, **sem internet depois da primeira visita e sem enviar os dados para nenhum servidor**.

![Tipo](https://img.shields.io/badge/tipo-PWA-blue) ![Stack](https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20JavaScript%20puro-green) ![Dependências](https://img.shields.io/badge/depend%C3%AAncias-zero-brightgreen)

## O problema que resolve

Quem está procurando emprego costuma enviar **o mesmo currículo para todas as vagas** — e a maioria das empresas usa sistemas de triagem (ATS) que filtram currículos por **palavras-chave** antes de um humano ler qualquer coisa. Resultado: currículos bons são descartados só porque não usam o vocabulário da vaga.

Este app ajuda o candidato a, em menos de um minuto e pelo celular:

1. Colar o currículo e a descrição da vaga;
2. Ver a **% de compatibilidade** com uma barra visual;
3. Descobrir quais **palavras-chave da vaga estão presentes** e quais **estão faltando** no currículo;
4. Conferir se as **seções essenciais** existem (contato, experiência, formação, habilidades);
5. Receber **sugestões práticas de melhoria** e baixar um **relatório em .txt**.

## Como a análise funciona

- **Normalização** do texto (minúsculas e remoção de acentos), para "Logística" e "logistica" serem tratados como o mesmo termo;
- **Extração de palavras-chave da vaga**, removendo *stopwords* em português (artigos, preposições etc.) e reconhecendo termos compostos como "pacote office" e "controle de estoque";
- **Correspondência (matching)** exata e por início de palavra, para reconhecer variações como "estoque/estoques";
- **Pontuação ponderada**: as palavras-chave valem até 70 pontos e as seções do currículo, até 30 — total de 0 a 100%.

## Tecnologias

- **HTML5, CSS3 e JavaScript puro** (sem frameworks, sem bibliotecas, sem build);
- **PWA**: `manifest.json` + **Service Worker** (`sw.js`) com cache de todos os arquivos do app → **funciona offline** e pode ser **instalado na tela inicial** do celular como um app;
- Interface **mobile-first**: layout em coluna, botões grandes pensados para toque, design responsivo;
- Relatório gerado no navegador com **Blob + download** e opção de **copiar para a área de transferência**.

## 📱 Como instalar no celular

> Para instalar, o app precisa estar **hospedado** (por exemplo, no **GitHub Pages**) ou **servido na rede local** (ex.: abrir pelo IP do computador na mesma Wi-Fi). Abrindo o arquivo `index.html` direto do armazenamento do celular, as funções de análise funcionam normalmente para testar, mas o navegador não oferece a instalação.

### Android (Chrome)

1. Abra o endereço do app no **Chrome**;
2. Toque no menu **⋮** (três pontinhos);
3. Toque em **"Instalar app"** (ou **"Adicionar à tela inicial"**);
4. Confirme em **Instalar** — o ícone aparece na tela inicial e o app abre em tela cheia, como um aplicativo nativo.

### iPhone (Safari)

1. Abra o endereço do app no **Safari**;
2. Toque em **Compartilhar** (quadrado com seta para cima);
3. Toque em **"Adicionar à Tela de Início"**;
4. Confirme em **Adicionar** — o app passa a abrir em tela cheia a partir do ícone.

Depois de instalado e aberto uma vez, o app **funciona offline** (o service worker guarda todos os arquivos no aparelho).

### Como publicar no GitHub Pages (para poder instalar)

1. Suba esta pasta para um repositório no GitHub;
2. No repositório: **Settings → Pages → Source: `main` / `(root)` → Save**;
3. Acesse o endereço gerado (`https://seu-usuario.github.io/nome-do-repo/`) no celular e siga os passos acima.

## 🎤 Como demonstrar ao vivo para recrutadores

1. Abra o app instalado no celular (ou o endereço no navegador) e mostre que ele abre como um app, em tela cheia;
2. Toque em **"Carregar exemplo"** nas duas áreas — o app já vem com um currículo e uma vaga fictícios realistas;
3. Toque em **"Analisar compatibilidade"** e mostre a porcentagem, a barra animada e os chips verdes (presentes) e vermelhos (ausentes);
4. Mostre a checagem de seções e as sugestões, e toque em **"Baixar relatório (.txt)"** para gerar o arquivo na hora;
5. Ative o **modo avião** e recarregue o app para provar que ele funciona **100% offline**, e explique que nenhum dado sai do aparelho.

## Estrutura de arquivos

```
analisador-curriculo-ia/
├── index.html      # Interface mobile-first (currículo, vaga, resultado)
├── app.js          # Lógica da análise + exemplos embutidos + relatório
├── style.css       # Design profissional responsivo (mobile-first)
├── manifest.json   # Manifesto do PWA (nome, cores, ícones, standalone)
├── sw.js           # Service worker: cache de todo o app para uso offline
├── icon-192.png    # Ícone do app 192×192
├── icon-512.png    # Ícone do app 512×512
└── README.md       # Este arquivo
```

## Nota honesta sobre a "IA"

A "IA" deste projeto é **inteligência local por pontuação e correspondência de palavras-chave** — não há chamadas a APIs externas nem modelos de linguagem: toda a análise (normalização, extração de termos, matching e score) roda em JavaScript puro no próprio aparelho. É uma simulação simplificada do que os sistemas de triagem (ATS) fazem, feita para fins de aprendizado e portfólio.

O projeto foi **desenvolvido com apoio de ferramentas de IA**, com revisão, testes e validação do funcionamento (sintaxe do JavaScript, validade do manifesto, cache offline e geração dos ícones) feitos durante o desenvolvimento.

## Autor

**Erick Wilker** — Uberaba/MG
GitHub: [github.com/ErickWilker](https://github.com/ErickWilker)
