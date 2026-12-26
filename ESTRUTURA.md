# Esqueleto Ellie Devlog — estrutura sugerida

Esqueleto enxuto para entregar ao agente no Sprite. Não é o projeto pronto:
é o ponto de partida para ele construir dentro do repo público `fly-io-agent`.

```
fly-io-agent/
├── README.md                  # já escrito (cara de hackathon, em inglês)
├── src/
│   ├── fetch_commits.*        # lê commits via conector GitHub OU examples/sample-commits.json
│   ├── generate_devlog.*      # monta o prompt e chama o LLM (conector Claude)
│   ├── narrate.*              # TTS do devlog (Deepgram se houver conector; fallback simples)
│   └── serve.*                # serve a página brega + devlog do dia + áudio
├── prompts/
│   └── devlog-prompt.md       # já escrito (voz da Ellie Maria)
├── examples/
│   └── sample-commits.json    # já escrito (commits fictícios e seguros p/ demo)
├── public/
│   └── index.html             # página do suéter feio: pisca-pisca, devlog, play
└── output/
    └── devlog-AAAA-MM-DD.md   # devlogs gerados (+ .mp3 da narração)
```

## Decisões que o agente pode tomar sozinho

- Linguagem/stack: o que for mais rápido no Sprite (Python ou Node, sem framework pesado).
- Como servir a página: servidor estático mínimo basta.
- Formato interno entre etapas: JSON/markdown simples.

## Decisões que são do Gabriel

- Quais títulos de commit reais (se algum) entram na demo — padrão é só os fictícios.
- Postar a demo e enviar a inscrição.
- Qualquer gasto ou upgrade de plano (padrão: Free).

## Regra de ouro

O repo privado do jogo nunca aparece: nem código, nem prints, nem histórico.
Só commits de exemplo ou títulos que o Gabriel aprovar explicitamente.
