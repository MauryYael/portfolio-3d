import { CanvasTexture, SRGBColorSpace } from 'three';

// Textures dessinées dans un canvas : rien à télécharger, mêmes entrées, même image.

function createTexture(width: number, height: number, draw: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (context) draw(context);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

const CODE_LINES = [
  { text: '$ nmap -sV 10.0.0.12', color: '#7ee787' },
  { text: '22/tcp   open  ssh', color: '#c9d1d9' },
  { text: '80/tcp   open  http', color: '#c9d1d9' },
  { text: '443/tcp  open  https', color: '#c9d1d9' },
  { text: '$ sudo ufw enable', color: '#7ee787' },
  { text: 'Firewall is active', color: '#79c0ff' },
  { text: '$ whoami', color: '#7ee787' },
  { text: 'codacut', color: '#ffa657' },
];

/** Écran de terminal : quelques lignes de commandes. */
export function createTerminalTexture() {
  return createTexture(320, 208, (ctx) => {
    ctx.fillStyle = '#0d1520';
    ctx.fillRect(0, 0, 320, 208);
    ctx.fillStyle = '#1b2735';
    ctx.fillRect(0, 0, 320, 22);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((color, index) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(14 + index * 16, 11, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.font = '600 17px ui-monospace, Consolas, monospace';
    CODE_LINES.forEach((line, index) => {
      ctx.fillStyle = line.color;
      ctx.fillText(line.text, 12, 44 + index * 21);
    });
  });
}

/** Façade d'une baie de serveurs : tiroirs et diodes. */
export function createRackTexture() {
  return createTexture(128, 256, (ctx) => {
    ctx.fillStyle = '#1e2633';
    ctx.fillRect(0, 0, 128, 256);
    const ledColors = ['#38bdf8', '#4ade80', '#38bdf8', '#facc15', '#4ade80', '#38bdf8'];
    for (let row = 0; row < 10; row++) {
      const y = 12 + row * 24;
      ctx.fillStyle = '#2c3646';
      ctx.fillRect(10, y, 108, 18);
      ctx.fillStyle = '#3a4659';
      ctx.fillRect(10, y, 108, 3);
      for (let led = 0; led < 3; led++) {
        ctx.fillStyle = ledColors[(row + led * 2) % ledColors.length];
        ctx.fillRect(18 + led * 10, y + 8, 5, 5);
      }
      ctx.fillStyle = '#151c26';
      ctx.fillRect(70, y + 6, 40, 7);
    }
  });
}

/** Panneau d'affichage : bouclier de sécurité et petite courbe. */
export function createShieldBoardTexture() {
  return createTexture(256, 160, (ctx) => {
    ctx.fillStyle = '#5468ff';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(70, 30);
    ctx.lineTo(108, 42);
    ctx.lineTo(108, 82);
    ctx.quadraticCurveTo(108, 118, 70, 132);
    ctx.quadraticCurveTo(32, 118, 32, 82);
    ctx.lineTo(32, 42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5468ff';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(54, 82);
    ctx.lineTo(66, 95);
    ctx.lineTo(88, 68);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    [130, 150, 170, 190, 210, 230].forEach((x, index) => {
      const y = [112, 96, 104, 74, 82, 52][index];
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  });
}

/** Panneau d'affichage : barres de progression façon tableau de bord. */
export function createStatsBoardTexture() {
  return createTexture(256, 160, (ctx) => {
    ctx.fillStyle = '#0d1520';
    ctx.fillRect(0, 0, 256, 160);
    const bars = [0.85, 0.6, 0.95, 0.4];
    const colors = ['#4ade80', '#38bdf8', '#a78bfa', '#facc15'];
    bars.forEach((value, index) => {
      const y = 26 + index * 30;
      ctx.fillStyle = '#1f2b3a';
      ctx.fillRect(24, y, 208, 14);
      ctx.fillStyle = colors[index];
      ctx.fillRect(24, y, 208 * value, 14);
    });
  });
}
