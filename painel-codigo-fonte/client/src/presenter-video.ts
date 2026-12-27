import presenterVideoPt from "./assets/presenter-principal-pt.mp4";
import presenterPosterPt from "./assets/presenter-principal-pt-poster.webp";

/**
 * Vídeo gerado de verdade da apresentadora falando a aula principal do
 * treinamento em português (decisão do dono, 27 dez 2026: "tenta vídeo
 * gerado de verdade" — a boca animada sobre foto foi removida).
 *
 * Gerado em 6 trechos de ~10 s na mesma sessão (mesma mulher fictícia do
 * atlas, mesma voz feminina), um por pedaço do roteiro, e montado num
 * MP4 único de 58,4 s com cortes nas pausas entre frases. Roteiro
 * falado = texto de treino-principal-1..4 em lessons.ts (enxutado para
 * caber nos trechos sem cortar a última palavra de nenhum).
 *
 * Conferência trecho a trecho (silêncio medido no áudio + quadros a
 * cada 1 s): a fala termina com margem em todos os trechos
 * (9,35/9,50/9,77/9,36/9,71/9,02 s de 10 s), boca formando as palavras,
 * piscada natural, sobrancelha calma; um ruído depois da palavra final
 * do último trecho foi cortado na montagem — o vídeo termina em
 * silêncio limpo após "curtinhas.".
 *
 * Onde o vídeo não cobre (aulas opcionais e ES/EN/IT), a apresentadora
 * fica fixa piscando (presenter-avatar.tsx) e quem narra é o áudio
 * gravado da aula. Para gerar vídeo dessas também, é preciso nova
 * rodada de geração (limite de 6 vídeos por pedido já usado aqui).
 */
export interface PresenterVideo {
  src: string;
  poster: string;
  /** Duração real do MP4 montado, em segundos. */
  duration: number;
  /** Segundo em que cada cena começa, medido nas pausas reais da fala. */
  sceneStarts: number[];
}

export const PRESENTER_VIDEO_PT: PresenterVideo = {
  src: presenterVideoPt,
  poster: presenterPosterPt,
  duration: 58.38,
  // Cena 2 começa no "Passo um" (dentro do 2º trecho), cena 3 no
  // "Passo dois" (4º trecho) e cena 4 no "Passo três" (5º trecho).
  sceneStarts: [0, 16.97, 29.25, 42.03],
};
