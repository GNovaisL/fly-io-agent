# Ellie Devlog — pacote de resgate Hack-mas (29/12)

O repo `GNovaisL/fly-io-agent` seguia só com o esqueleto de 26/12 e a meta de
envio é 31/12. Este pacote é um MVP funcional e testado que **não depende do
login do Claude Code no Sprite**: é só Node puro, sem dependências.

## O que já funciona

- `node server.mjs` sobe a página brega (suéter, pisca-pisca, Comic Sans) com
  o devlog gerado e botão de narração (TTS do navegador, pt-BR, voz aguda).
- Sem nenhuma variável: lê os commits fictícios de `examples/` e gera o devlog
  por template em pt-BR — a demo nunca morre.
- Com `GITHUB_REPO=GNovaisL/fly-io-agent`: lê commits reais do repo público
  pela API pública do GitHub, sem expor repo privado. Isso **não** é o
  conector GitHub dos Sprites e não deve ser descrito como tal na submissão.
- Com `ANTHROPIC_BASE_URL` apontando para o gateway do conector Claude dos
  Sprites: o devlog sai escrito pelo Claude no tom da Ellie
  (`prompts/devlog-prompt.md`). Essa chamada é a integração que cumpre o
  requisito de usar pelo menos um conector. Se o gateway falhar, cai no
  template sozinho — útil como contingência, mas a demo/submissão deve mostrar
  a página com “gerado via Claude via conector Sprites”, não o fallback.

## Rodar no Sprite (5 min, sem Claude Code)

```bash
git clone https://github.com/GNovaisL/fly-io-agent && cd fly-io-agent
# copie server.mjs, examples/ e prompts/ deste pacote para a raiz
sprite-env connectors find anthropic   # descubra a URL do gateway
ANTHROPIC_BASE_URL=<url-do-gateway> ANTHROPIC_API_KEY=sprites \
GITHUB_REPO=GNovaisL/fly-io-agent PORT=8080 node server.mjs
```

Validado em 29/12 no Sprite `ellie-maria-sprite`: o conector usado é o
**Anthropic (chave de API)**, porque o saldo comprado da organização estava
zerado e o crédito promocional do Max não paga uso via linked billing — o
conector Claude (linked billing) retornava 402. Com a chave de API guardada
pela Fly.io no conector, a chamada sai pelo gateway, a chave nunca entra no
Sprite e o crédito promocional paga. Modelo padrão: `claude-sonnet-5-6`
(`claude-sonnet-4-5` não existe mais e retorna 404).

As variáveis valem **só para o processo do app** — nunca exporte no shell do
Claude Code (assinatura ≠ API cobrada por uso, como já corrigimos em 26/12).
`max_tokens` já está limitado a 600 por geração.

## Roteiro da demo (60–90s)

1. (0–10s) "Meu agente pessoal é a Ellie Maria, minha cachorra. Ela lê os
   commits do meu jogo e escreve o devlog para os testadores."
2. (10–35s) Mostra os commits entrando (repo público na tela) e a página
   gerando o devlog.
3. (35–60s) Aperta o play e deixa a narração rodar sobre a interface brega.
4. (60–90s) "Roda num Sprite da Fly.io e usa o conector Anthropic dos
   Sprites para escrever o devlog, sem a chave entrar no Sprite. O suéter é
   de propósito." Mostra o selo “gerado via Claude via conector Sprites” e
   fecha no pisca-pisca.

## Texto do post (ajuste a rede)

> 🐶🎄 Meu agente do #HackMas da @flydotio é a Ellie Maria, minha cachorra:
> ela lê os commits do meu jogo num Sprite, escreve o devlog para os
> testadores e narra de suéter natalino. Interface brega de propósito.
> Código: https://github.com/GNovaisL/fly-io-agent

## Checklist de envio (meta 31/12)

- [x] Subir `server.mjs` + `examples/` + `prompts/` no `fly-io-agent`
- [x] Rodar no Sprite com o gateway do conector e conferir 1 devlog do Claude,
      com a página mostrando “gerado via Claude via conector Sprites”
      (validado em 29/12, serviço `http` com URL própria e narração ok)
- [ ] Gravar a demo pelo roteiro acima e postar marcando @flydotio
- [ ] Formulário: link do código + link da demo + 2 frases
- [ ] Prazo final: antes da meia-noite PST de 01/01/2027 (~04h59 de 02/01 em Fortaleza)

Fora do escopo continua valendo: sem login, sem multiusuário, sem repo
privado, plano Free até o fim.
