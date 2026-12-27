// Capas fotográficas cinematográficas originais geradas por IA para os 54
// temas (27 dez 2026): cena realista do nicho, luz de anúncio, sem texto na
// imagem, sem rosto identificável e sem antes-e-depois. As 54 fotos vivem
// recortadas em 6 atlas WebP 3x3 (1920x1080, células 640x360) para não
// estourar o limite de arquivos publicáveis; o título continua na faixa
// legível abaixo da foto. Tema novo dos agentes usa a foto genérica da
// categoria. A cor escolhida no editor entra como véu sutil sobre a foto e
// continua mandando na faixa do título.

import atlas0 from "./assets/covers/atlas-0.webp";
import atlas1 from "./assets/covers/atlas-1.webp";
import atlas2 from "./assets/covers/atlas-2.webp";
import atlas3 from "./assets/covers/atlas-3.webp";
import atlas4 from "./assets/covers/atlas-4.webp";
import atlas5 from "./assets/covers/atlas-5.webp";

const ATLASES = [atlas0, atlas1, atlas2, atlas3, atlas4, atlas5];

/** Posição de cada tema na sequência dos atlas (9 fotos por atlas). */
const COVER_INDEX: Record<string, number> = {
  "poder-da-oracao": 0,
  "anti-ansiedade": 1,
  "sono-profundo": 2,
  "gratidao-diaria": 3,
  "meditacao-guiada": 4,
  "foco-e-disciplina": 5,
  "inteligencia-emocional": 6,
  "mente-prospera": 7,
  "pilates-em-casa": 8,
  "treino-15-minutos": 9,
  "barriga-chapada": 10,
  "yoga-iniciantes": 11,
  "alongamento-diario": 12,
  "postura-e-coluna": 13,
  "corrida-do-zero": 14,
  "forca-em-casa": 15,
  "mobilidade-40-mais": 16,
  "receitas-fit": 17,
  "marmitas-da-semana": 18,
  "doces-sem-acucar": 19,
  "air-fryer-facil": 20,
  "paes-artesanais": 21,
  "comida-de-verdade": 22,
  "sucos-e-shakes": 23,
  "churrasco-em-casa": 24,
  "maquiagem-do-zero": 25,
  "unhas-em-gel": 26,
  "cabelo-em-casa": 27,
  "sobrancelhas-perfeitas": 28,
  "barbeiro-profissional": 29,
  "estetica-facial": 30,
  "manicure-lucrativa": 31,
  "fotografia-celular": 32,
  "renda-com-instagram": 33,
  "vendas-no-whatsapp": 34,
  "afiliados-do-zero": 35,
  "anuncios-que-vendem": 36,
  "loja-online": 37,
  "copy-que-converte": 38,
  "produtos-digitais": 39,
  "financas-pessoais": 40,
  "bebe-dormindo-bem": 41,
  "introducao-alimentar": 42,
  "criancas-sem-tela": 43,
  "organizacao-da-casa": 44,
  "relacionamento-forte": 45,
  "idosos-ativos": 46,
  "filhos-estudiosos": 47,
  "adestramento-canino": 48,
  "gatos-felizes": 49,
  "alimentacao-natural-pet": 50,
  "filhote-sem-estresse": 51,
  "truques-com-seu-cao": 52,
  "saude-do-seu-pet": 53,
};

/** Foto genérica por categoria para temas novos criados pelos agentes. */
const CATEGORY_FALLBACK: Record<string, string> = {
  "Mente e espiritualidade": "poder-da-oracao",
  "Saúde e forma": "yoga-iniciantes",
  "Culinária": "receitas-fit",
  "Beleza e profissões": "maquiagem-do-zero",
  "Renda e marketing": "produtos-digitais",
  "Família": "organizacao-da-casa",
  "Pets": "adestramento-canino",
};

export function CoverPhoto({ slug, category }: { slug: string; category: string }) {
  const fallback = CATEGORY_FALLBACK[category] ?? "poder-da-oracao";
  const index = COVER_INDEX[slug] ?? COVER_INDEX[fallback] ?? 0;
  const atlas = ATLASES[Math.floor(index / 9)] ?? atlas0;
  const pos = index % 9;
  const x = (pos % 3) * 640;
  const y = Math.floor(pos / 3) * 360;
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox={`${x} ${y} 640 360`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      focusable="false"
    >
      <image href={atlas} width="1920" height="1080" />
    </svg>
  );
}
