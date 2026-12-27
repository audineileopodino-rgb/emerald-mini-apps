import { useEffect, useRef } from "react";
import presenterAtlas from "./assets/presenter-atlas.webp";

/**
 * Apresentadora da Emerald Agency — pessoa fictícia gerada por IA
 * (não parece ninguém real), em estúdio esmeralda cinematográfico.
 * Usada SOMENTE no treinamento.
 *
 * A aula principal em português é VÍDEO GERADO DE VERDADE dela falando
 * (ver presenter-video.ts): boca sincronizada palavra por palavra pela
 * própria geração. Nas aulas/idiomas que o vídeo não cobre (opcionais
 * e ES/EN/IT), ela fica FIXA e bonita, só piscando devagar — decisão
 * do dono em 27 dez 2026 depois de rejeitar a boca animada sobre foto
 * ("tremendo, muito feio"): nada de boca mexendo sem ser vídeo real.
 *
 * - Rosto base estático: sem balanço, sem zoom, sem rotação.
 * - Sobrancelha parada (aprovado pelo dono): a piscada entra só nas
 *   pálpebras (máscaras pequenas em y=192, sobrancelhas fora), 340 ms
 *   a cada 3,6–5,4 s, com entrada/saída suaves — sem flash.
 * - Boca fechada em sorriso o tempo todo: quem narra é a voz da aula.
 */

// Painéis do atlas 3x3 (1800x1800, painéis de 600px). O recorte
// exibido é o centro do painel: x+75, 450x600 (proporção 3:4).
const PANEL = {
  base: [0, 0], // sorriso fechado (repouso)
  blink: [1200, 1200], // olhos fechados (só as pálpebras entram)
} as const;

const W = 450;
const H = 600;

function makeCanvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  return [canvas, canvas.getContext("2d")!];
}

/** Camada das pálpebras fechadas, mascarada só nos olhos. */
function blinkLayer(img: HTMLImageElement): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas();
  const [px, py] = PANEL.blink;
  ctx.drawImage(img, px + 75, py, W, H, 0, 0, W, H);

  const [mask, maskCtx] = makeCanvas();
  // Olhos em y≈180–204; sobrancelhas em y≈155–173, fora da máscara.
  for (const cx of [172, 278]) {
    maskCtx.save();
    maskCtx.translate(cx, 192);
    maskCtx.scale(33, 14);
    const grad = maskCtx.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.72, "rgba(255,255,255,0.98)");
    grad.addColorStop(0.92, "rgba(255,255,255,0.35)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    maskCtx.fillStyle = grad;
    maskCtx.fillRect(-1, -1, 2, 2);
    maskCtx.restore();
  }
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(mask, 0, 0);
  return canvas;
}

export function PresenterAvatar({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let raf = 0;
    let base: HTMLCanvasElement | null = null;
    let blink: HTMLCanvasElement | null = null;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const img = new Image();
    img.src = presenterAtlas;
    img.onload = () => {
      const [canvas, ctx] = makeCanvas();
      ctx.drawImage(img, 75, 0, W, H, 0, 0, W, H);
      base = canvas;
      blink = blinkLayer(img);
    };

    // Piscada lenta: 340 ms de duração, a cada 3,6–5,4 s.
    let blinkCount = 0;
    let nextBlink = performance.now() / 1000 + 2.2;
    let blinkStart = -1;

    const tick = () => {
      raf = window.requestAnimationFrame(tick);
      const canvas = canvasRef.current;
      if (!canvas || !base || !blink) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const now = performance.now() / 1000;

      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(base, 0, 0);

      if (!reduced && now >= nextBlink) {
        blinkStart = now;
        blinkCount += 1;
        const hash = Math.sin(blinkCount * 12.9898) * 43758.5453;
        nextBlink = now + 3.6 + (hash - Math.floor(hash)) * 1.8;
      }
      if (blinkStart > 0 && now - blinkStart < 0.34) {
        const phase = (now - blinkStart) / 0.34;
        const wave = Math.sin(phase * Math.PI);
        // Suaviza entrada e saída: nada de flash.
        ctx.globalAlpha = wave * wave * (3 - 2 * wave) * 0.97;
        ctx.drawImage(blink, 0, 0);
        ctx.globalAlpha = 1;
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      role="img"
      aria-label="Apresentadora realista da Emerald Agency"
      className={`relative shrink-0 overflow-hidden rounded-[1.25rem] bg-[#064e3b] shadow-2xl ring-1 ring-[#f3d97b]/60 ${className ?? ""}`}
    >
      <canvas ref={canvasRef} width={W} height={H} className="absolute inset-0 h-full w-full" />
      <PresenterBadge />
    </div>
  );
}

/** Véu cinematográfico + plaquinha da marca, sobre foto ou vídeo. */
export function PresenterBadge() {
  return (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 to-transparent"
      />
      <span
        aria-hidden
        className="absolute bottom-2 left-2.5 flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-white/95"
      >
        <span className="h-1.5 w-1.5 rotate-45 bg-[#f3d97b]" />
        Emerald Agency
      </span>
    </>
  );
}
