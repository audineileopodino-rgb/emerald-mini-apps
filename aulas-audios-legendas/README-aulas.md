# Aulas, áudios e legendas — 4 idiomas (PT/ES/EN/IT)

- **Treinamento rápido**: 1 aula principal + 4 opcionais curtinhas, nos 4 idiomas.
  Pasta `treinamento/{pt,es,en,it}/`: roteiro `.txt`, legenda `.srt` e `.vtt` e
  áudio `.mp3` já montado (arquivo único por aula) — 19 MP3.
  A exceção é a **aula principal em português**: quem fala é o vídeo da
  apresentadora (58,38 s); ver `treinamento/pt/treino-principal-VIDEO.txt`.
  Nas outras aulas/idiomas do treinamento, a apresentadora fica fixa bonita
  piscando devagar, **sem mexer a boca**, e quem narra é o MP3.
- **Aulas dos mini apps**: 643 aulas somando os 54 temas (9–15 por tema),
  estrutura completa em `mini-apps/estrutura-aulas.json` (cenas, tópicos, ícones e
  trechos na ordem, nos 4 idiomas). Sem apresentadora: voz + cenas ilustradas.
- **Trechos de narração**: 616 no total (154 por idioma), catalogados em
  `catalogo-trechos.json` com texto exato da legenda, sprite, posição em bytes e
  duração. Os sprites (16 MP3) estão em
  `painel-codigo-fonte/client/src/assets/audio/{pt,es,en,it}-{0..3}.mp3`.
- **Regra do player**: montar UM MP3 por aula colando as fatias dos trechos e tocar
  esse arquivo só; legenda frase por frase sincronizada pela duração acumulada.
  Nunca trocar de arquivo a cada trecho (pausa no navegador) e nunca usar a voz
  do aparelho do cliente.
- Voz feminina em todas as aulas/idiomas (conferida); combina com a apresentadora.
