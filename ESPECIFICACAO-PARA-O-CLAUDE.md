# Emerald Mini Apps — especificação para implantar na Emerald Agency

Data: 27/12/2026. Dono: Audinei Leopoldino (Emerald Perfect Technology,
CNPJ 57.601.632/0001-28). Este pacote traz o painel completo já construído e
aprovado em teste pelo dono (protótipo funcional fora da plataforma), os 54
temas com capas, as aulas/áudios/legendas nos 4 idiomas e o vídeo da
apresentadora. Sua tarefa: implantar dentro da Emerald Agency do mesmo
jeito, com servidor, banco, login, pagamento, créditos e conexões reais.

Leia primeiro `README.md` (mapa do pacote) e `REGRAS-E-PRECOS.md` (regras
firmes). O código em `painel-codigo-fonte/` é a referência viva de telas,
menus, botões e textos — navegue por ele antes de programar.

## Entrada na plataforma
Botão **"Emerald Mini Apps"** no menu principal da Emerald Agency. Ao clicar,
abre o painel completo abaixo, já no idioma escolhido na plataforma.
Marca Emerald Agency visível (não é white-label); nunca mostrar qual modelo
de IA trabalha por trás.

## Menu do painel (nesta ordem, 20 itens)
1. **Início** — boas-vindas "Você escolhe o tema. A IA faz o resto.", fluxo de
   5 passos (aula principal → escolher tema → IA coloca a marca → publicar e
   pegar link → aprovar campanha), nível do membro e contadores consistentes
   calculados do catálogo: 216 versões (54 temas × 4 idiomas), 432 criativos,
   648 materiais, 5 aulas curtas de treinamento.
2. **Emerald Mini Apps (catálogo)** — 54 temas × 4 idiomas, busca, filtro por
   categoria (7 categorias) e idioma, capas cinematográficas (pasta
   `temas-54/`), Poder da Oração em destaque. Cada tema: Prévia e
   Personalizar. Prévia em moldura de celular + botão Ampliar (tela cheia no
   notebook) e voltar; visão do dono (aulas abertas) × visão do cliente final
   (aulas com cadeado até a compra).
3. **Meus Apps** — apps salvos/publicados pelo cliente, com link curto.
4. **Editor** — já preenchido pela IA: nome do app, marca do cliente,
   subtítulo, descrição, cor principal, logo/iniciais, preço, pixel do Meta,
   banner de boas-vindas, checkout, upsell/downsell, bônus, link de afiliado;
   prévia ao vivo no celular; publicar com link curto `/m/usuario/nome-do-app`,
   domínio próprio opcional, selo "Feito com Emerald Agency" removível por
   R$ 15/mês. 13 seções internas: Tela inicial, Seus módulos, Aulas em vídeo,
   Plano semanal, Artigos, Áudios, Quiz, E-book, Loja Premium, Notificações,
   Todos os apps (ajustes em massa de cor/preço/selo), Menu e textos,
   Meus arquivos.
5. **Gerar Página** — página de vendas em 1 clique por tema/idioma/preço/
   checkout, com pixel e roteiro de VSL; filtros Todos / Com página / Gerar nova.
6. **Minhas Páginas** — páginas geradas salvas sozinhas, link, status
   (publicada/rascunho) e ações; estado vazio com atalho para gerar.
7. **Funil de Upsells** — principal, upsell 1/2, downsell 1/2, obrigado;
   estruturas completas incluídas, sem cadeado escondido.
8. **Criativos** — 432 criativos (54 temas × 4 idiomas × 2), categorias,
   melhores selecionados pela IA.
9. **Materiais Extras** — 648 materiais (54 × 4 × 3): capas, imagens de
   checkout, entregáveis/e-book, por app e idioma, baixar todos ou individual.
10. **Assinantes** — clientes dos mini apps do membro: contadores, busca/
    filtros, tabela (nome, e-mail, app, status, data), ajustes e mensagens
    automáticas (boas-vindas, lembrete, recuperação etc.).
11. **Campanha com IA** — pixel criado/instalado pela IA, campanha Meta Ads +
    Google Ads preparada pelos agentes, resumo para o cliente aprovar
    orçamento e criativo antes de qualquer gasto; resultados por fonte.
12. **Treinamento rápido** — 1 aula principal curta + 4 opcionais (marca,
    página, funil, campanha/pixel), nos 4 idiomas. Aula principal em PT é o
    vídeo da apresentadora falando (58,38 s, aprovado); nas demais, ela fica
    fixa piscando sem mexer a boca e a narração é o MP3. Sem trilha longa:
    é tudo automático.
13. **Bastidores ao Vivo** — live semanal (quarta, 10h), próxima transmissão,
    replays, lembrete por e-mail.
14. **Comunidade** — grupo e links úteis.
15. **Sua Opinião** — enquete do membro, voto e comentário salvos.
16. **Guia Completo** — passos numerados com tempo estimado, checklist
    marcável com progresso salvo; licença clara (revenda com marca/preço/
    checkout próprios, sem repassar o acervo nem vender acesso à plataforma).
17. **Produtos Premium** — afiliação com central do parceiro em 8 abas:
    Página pronta, Vídeos, Imagens, Anúncios prontos, Marca & áudio, Copies,
    Regras, Ajuda. 6 produtos no catálogo do código (`PREMIUM_PRODUCTS`).
18. **Os 15 Agentes** — máquina geradora: Chefe, Pesquisa, Espião,
    Estrategista, Copywriter, Roteirista, Diretor de Criativo, Imagem, Vídeo,
    Editor, Página de Vendas, Gestor de Campanhas, Analista, Atendimento,
    Revisor. Cada um com papel/ficha (dados em `data.ts`); criação de tema
    novo que entra no catálogo. As **fichas de treinamento dos 15 agentes**
    (papel, regras, padrão e exemplos) vão em
    `agentes-15/fichas-15-agentes-emerald-agency.md`, **exatamente como foram
    criadas** — instalar do jeito que estão, sem retreinar do zero. Quando um
    agente errar, corrige-se a ficha dele.
19. **Ajuda** — central com busca, categorias e FAQ.
20. **Minha Conta** — Informações da Conta (nome, e-mail, plano, 216 mini
    apps inclusos, idiomas), Editar Perfil, Sua URL Pública (trocar usuário,
    copiar), Registrar Domínio, Hospedagem com selo / remover selo R$ 15/mês,
    Alterar Senha. Limpeza automática de domínio/usuário colados.
- Rodapé do menu: seletor de idioma PT/ES/EN/IT (salvo na conta) e Sair.
- Rodapé de todas as telas: ver `REGRAS-E-PRECOS.md` (Política de Privacidade
  e Termos de Uso completos nos 4 idiomas estão em `LEGAL_COPY` no `App.tsx`).
- Celular: barra inferior com Início, Mini Apps, Meus Apps, Campanha e Menu.

## Mini app do cliente final (o produto vendido, ex. R$ 27)
Onboarding personalizado (nome, momento, horário, foco), tela inicial com
conteúdo do dia, plano de 7 dias, módulos com aulas marcáveis, artigos,
áudios guiados, quiz com resultado, progresso salvo, guia, tela premium com
outros temas (upsell interno) e instalação na tela inicial (PWA).
Player de aula limpo: capa sem texto por cima, play grande, selo "Aula X de
Y", título, nome do app, progresso fino dourado, legenda frase por frase
ligável/desligável; durante a reprodução, cena com ícone grande, título e
tópicos com check sincronizados com a voz. Áudio: MP3 único por aula (ver
`aulas-audios-legendas/README-aulas.md`), no idioma do app, sem apresentadora.

## Dados e ações do protótipo (referência para o banco real)
Tabelas em `painel-codigo-fonte/server/src/schema.ts` + migrações em
`drizzle/`: `my_apps`, `lesson_progress`, `funnel_config`,
`account_profile`, `poll_votes`, `generated_pages`, `guide_progress`,
`member_settings`, `custom_themes`. Ações em `server/src/actions.ts`:
getState, saveApp, deleteApp, toggleLesson, saveFunnel, addCustomTheme,
deleteCustomTheme, updateAccount, savePollVote, savePage, updatePageStatus,
deletePage, toggleGuideStep, saveSetting, bulkUpdateApps.
Na plataforma, tudo isolado por cliente/conta, com login real.

## O que é demonstração no protótipo e precisa nascer real
Login e contas, pagamento da assinatura e livro-razão de créditos (tabela em
`REGRAS-E-PRECOS.md`; nunca ilimitado), checkout do cliente, domínio do
cliente, pixel real, campanha gastando de verdade (só com aprovação),
assinantes reais (no protótipo são clientes de demonstração sinalizados),
live/comunidade reais, e-mail transacional, segurança (hash de senha,
criptografia, isolamento por cliente, segredos em cofre, 2FA, limite de
tentativas, backup testado, logs/auditoria antes de cliente pagante).
Onde o protótipo diz "demonstração/simulação", na plataforma é de verdade —
sem selo de demonstração e sem número inventado.

## Tecnologia do protótipo (para adaptar, não copiar cegamente)
React 19 + TypeScript + Tailwind 4 no cliente (`client/src/App.tsx` concentra
as telas; `data.ts` catálogo/agentes/premium; `lessons.ts` roteiros/cenas;
`i18n.ts` tradução da interface; `audio-manifest.ts` trechos; `theme.css`
cores esmeralda/dourado, claro e escuro). O `package.json` do protótipo tem
dependências `file:` do ambiente onde ele foi construído
(`@hatch/space-sdk`, `lucide-react` empacotado) — troque pelos equivalentes
públicos/da plataforma; o SDK do protótipo só serve às ações tipadas e pode
virar as rotas normais da Emerald Agency.
