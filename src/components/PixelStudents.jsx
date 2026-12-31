import { useEffect, useState } from 'react';

// 12x16 pixel maps. Legend: k ink outline, p face, c coral scarf,
// s steel coat, l lime mittens/book, y amber beanie.
const STUDENT_A = [
  '...kkkkkk...',
  '..kkkkkkkk..',
  '..kppppppk..',
  '..kpkppkpk..',
  '..kppppppk..',
  '..kppkkppk..',
  '.kcccccccck.',
  '.kssssssssk.',
  '.kssssssssk.',
  '.kssksskssk.',
  '.kssssssssk.',
  '.kssssssssk.',
  'lksssssssskl',
  '.kssssssssk.',
  '...kk..kk...',
  '..kkk..kkk..'
];

const STUDENT_B = [
  '..yyyyyyyy..',
  '..kkkkkkkk..',
  '.kkppppppkk.',
  '.kkpkppkpkk.',
  '.kkppppppkk.',
  '.kkppkkppkk.',
  '.kcccccccck.',
  '.kssssssssk.',
  '.kssssssssk.',
  '.kssssssssk.',
  '.kssllllssk.',
  '.kssllllssk.',
  'lksssssssskl',
  '.kssssssssk.',
  '...kk..kk...',
  '..kkk..kkk..'
];

const PALETTE = {
  k: '#1C1C1A',
  p: '#FFFFFF',
  c: '#E8764F',
  s: '#92BDD3',
  l: '#C4F041',
  y: '#E4A657'
};

const BLINK_ROW_A = '..kpkkkkpk..';
const BLINK_ROW_B = '.kkpkkkkpkk.';

function withRows(base, replacements) {
  return base.map((row, index) => (index in replacements ? replacements[index] : row));
}

// Four frames: idle, blink, idle bob (translate), one arm raised.
function framesFor(base, blinkRow) {
  const blink = withRows(base, { 3: blinkRow });
  const wave = withRows(base, { 8: 'lkssssssssk.', 12: '.ksssssssskl' });
  return [base, blink, base, wave];
}

function Sprite({ rows, size, bob }) {
  const cells = [];
  rows.forEach((row, y) => {
    [...row].forEach((char, x) => {
      const fill = PALETTE[char];
      if (!fill) return;
      cells.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={fill} />);
    });
  });
  return (
    <svg
      viewBox="0 0 12 16"
      className="pixelated"
      style={{ width: size, height: Math.round((size * 16) / 12), transform: bob ? 'translateY(1px)' : 'none' }}
      aria-hidden="true"
      focusable="false"
    >
      {cells}
    </svg>
  );
}

/**
 * Two pixel-art medical students in winter coats, gently toggling between
 * four sprite frames at ~1 FPS. Under prefers-reduced-motion the sprites
 * hold frame 0 statically. Rendered as crisp SVG rects (no image assets,
 * no markup injection).
 */
export default function PixelStudents({ size = 54, className = '' }) {
  const [frame, setFrame] = useState(0);
  const [reduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (reduced) return undefined;
    const id = window.setInterval(() => setFrame((value) => (value + 1) % 4), 1000);
    return () => window.clearInterval(id);
  }, [reduced]);

  const framesA = framesFor(STUDENT_A, BLINK_ROW_A);
  const framesB = framesFor(STUDENT_B, BLINK_ROW_B);
  const bob = frame === 2;

  return (
    <div className={`flex items-end justify-center gap-7 ${className}`} data-testid="pixel-students">
      <Sprite rows={framesA[frame]} size={size} bob={bob} />
      <Sprite rows={framesB[frame]} size={size} bob={bob} />
    </div>
  );
}
