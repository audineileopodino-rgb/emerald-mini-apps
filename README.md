# Emerald Mini Apps — pacote de entrega para implantar na Emerald Agency

Painel completo de mini aplicativos prontos para revenda, construído e
aprovado pelo dono (Audinei Leopoldino) em 27/12/2026, para o Claude
implantar dentro da Emerald Agency com login, banco, pagamento, créditos e
conexões reais. Marca **Emerald Agency** (não é white-label); nunca mostrar
qual modelo de IA trabalha por trás.

## Comece por aqui
1. `MENSAGEM-PARA-O-CLAUDE.txt` — a ordem de serviço, pronta para colar.
2. `ESPECIFICACAO-PARA-O-CLAUDE.md` — as 20 telas do menu, editor, mini app do
   cliente final, dados/ações e o que é demonstração no protótipo.
3. `REGRAS-E-PRECOS.md` — assinatura com créditos (US$ 0,01/crédito, tabela
   fechada), rodapé com CNPJ, campanha só com aprovação, idiomas, qualidade.
4. `CONTEUDO-E-CONTAGENS.md` — manifesto com as contagens conferidas.

## O que tem em cada pasta
- **`painel-codigo-fonte/`** — o painel inteiro funcionando como referência:
  `client/src/App.tsx` (todas as telas/menus/botões), `data.ts` (54 temas,
  15 agentes, produtos premium), `lessons.ts` (roteiros e cenas nos 4
  idiomas), `i18n.ts` (interface PT/ES/EN/IT), `audio-manifest.ts` (616
  trechos), `cover-photos.tsx` + `assets/covers/` (capas cinematográficas),
  `presenter-avatar.tsx`/`presenter-video.ts` + `assets/presenter-*`
  (apresentadora fixa e o **vídeo da aula principal PT**,
  `assets/presenter-principal-pt.mp4`, 58,38 s), `assets/audio/` (16 sprites
  MP3), `server/src/` (ações e schema), `drizzle/` (migrações) e
  `HISTORICO-DE-DECISOES-DO-PROTOTIPO.md`. Sem banco de dados do dono, sem
  build, sem dependências instaladas — só fonte e mídias.
- **`temas-54/`** — `lista-geral.md`/`.csv`, `temas.json` e uma pasta por tema
  (`001-poder-da-oracao/` … `054-saude-do-seu-pet/`) com `dados.json`
  (nomes/descrições nos 4 idiomas e `campos_editaveis` com os **mesmos nomes
  em todos**: nome_do_negocio, marca, titulo, subtitulo, preco,
  texto_do_botao, cor_principal, foto_da_capa, servicos_modulos,
  depoimentos, perguntas_faq, contato, checkout_url, pixel_id) e `capa.webp`
  individual 640×360 recortada do atlas.
- **`aulas-audios-legendas/`** — `README-aulas.md`, `catalogo-trechos.json`
  (616 trechos: texto exato da legenda, sprite, bytes, duração),
  `treinamento/` (5 aulas × 4 idiomas: roteiro, legenda SRT/VTT, MP3 montado;
  principal PT em vídeo) e `mini-apps/estrutura-aulas.json`
  (643 aulas dos 54 temas, cenas e trechos na ordem, 4 idiomas).
- **`apresentadora/`** — roteiro exato e tempos do vídeo da aula principal PT
  e onde estão vídeo, poster e atlas da apresentadora fixa.
- **`agentes-15/`** — `fichas-15-agentes-emerald-agency.md`: fichas de
  treinamento dos 15 agentes (papel, regras, padrão, exemplos) **exatamente
  como foram criadas**, cópia byte a byte para instalar do jeito que estão,
  sem retreinar do zero.

## Números que têm que bater na plataforma
54 temas · 216 versões (× 4 idiomas) · 432 criativos · 648 materiais ·
5 aulas de treinamento · 616 trechos de narração (154/idioma) ·
20 itens de menu · 13 seções do editor · 15 agentes · 8 abas do parceiro premium.

## Avisos honestos
- O protótipo roda fora da plataforma: login, pagamento, créditos, pixel,
  campanha, domínio e assinantes são demonstração sinalizada na tela. Na
  Emerald Agency tudo isso nasce real (lista na especificação).
- O `package.json` do protótipo referencia dependências `file:` do ambiente
  de construção; use os equivalentes públicos/da plataforma.
- Os MP3 `treino-principal-1..4` em PT dentro dos sprites são da versão
  anterior do roteiro: na aula principal PT quem fala é o vídeo.
