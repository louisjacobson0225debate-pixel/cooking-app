import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { Recipe } from '../types.ts';

/** A drawn bowl for recipes without a photo, filled with that recipe's own ingredients. */

type Shape = 'leaf' | 'slice' | 'egg' | 'chunk' | 'bean' | 'floret' | 'stick' | 'ring';

const LOOK: Record<string, [Shape, string, string]> = {
  chicken: ['chunk', '#E9B872', '#B9783A'], turkey: ['chunk', '#B9774A', '#8A5230'], beef: ['chunk', '#7E4030', '#54271D'],
  'ground beef': ['chunk', '#7E4030', '#54271D'], pork: ['chunk', '#DDA27E', '#B06F4C'], salmon: ['chunk', '#F78B66', '#FBC3AC'],
  tuna: ['chunk', '#DDB0A2', '#B98676'], tofu: ['chunk', '#F6EAC9', '#D8B878'], tortillas: ['chunk', '#EFCF97', '#C99652'],
  potatoes: ['chunk', '#EFD07C', '#C99F42'], feta: ['chunk', '#FFFDF6', '#E3DCC6'], cheddar: ['chunk', '#FFB733', '#E09120'],
  eggs: ['egg', '#FFFFFF', '#FFBE1A'], spinach: ['leaf', '#2F8048', '#1D5C31'], 'fresh herbs': ['leaf', '#4FA552', '#2F7A3D'],
  cabbage: ['leaf', '#B7D98A', '#86B25A'], 'green beans': ['stick', '#5FAE55', '#3E8439'], 'green onions': ['ring', '#6DB85C', '#E9F4D8'],
  broccoli: ['floret', '#3F9150', '#2A6B39'], tomatoes: ['slice', '#E5452F', '#F9A08F'], 'canned tomatoes': ['slice', '#E5452F', '#F9A08F'],
  lemon: ['slice', '#FFD92E', '#FFF3B0'], lime: ['slice', '#8CC63F', '#DDF0B8'], cucumber: ['slice', '#5FAE55', '#E3F3D3'],
  onions: ['ring', '#C27BA0', '#F6E6EF'], carrots: ['stick', '#F58A2C', '#D46A12'], 'bell peppers': ['stick', '#E5452F', '#B92E1B'],
  avocado: ['slice', '#7FA83B', '#E6EFB0'], beans: ['bean', '#5A2E2B', '#8A5450'], chickpeas: ['bean', '#E9C681', '#C79C50'],
  lentils: ['bean', '#E5793C', '#C05A22'], corn: ['bean', '#FFD23F', '#E5AE12'], peas: ['bean', '#7CC04B', '#569A2B'],
  berries: ['bean', '#6B2D62', '#97508C'], bananas: ['ring', '#FFE79A', '#F3CC55'], apples: ['slice', '#D9402C', '#FFF4D6'],
};

const BASE: Record<string, string> = {
  rice: '#FBF7EA', pasta: '#F6D27C', noodles: '#F4DFA8', oats: '#E6D2A8', yogurt: '#FFFDF7',
  'coconut milk': '#F2B957', stock: '#E79A4A', beans: '#C98B5A', eggs: '#FFD766', potatoes: '#F3E3B4',
};

const TILES = ['#DDF25A', '#F7B93B', '#F4836B', '#A9D8BE'];

// [x, y, turn] around a 100 by 100 tile, back to front.
const SPOTS = [[38, 34, 20], [61, 33, 140], [30, 52, 75], [70, 51, 200], [50, 47, 10], [40, 67, 110], [61, 67, 50]];

function Piece({ shape, main, detail }: { shape: Shape; main: string; detail: string }) {
  switch (shape) {
    case 'leaf':
      return <><Path d="M0-13C10-8 10 7 0 13C-10 7-10-8 0-13Z" fill={main} /><Path d="M0-9V10M0-3L4-6M0-3L-4-6M0 4L4 1M0 4L-4 1" stroke={detail} strokeWidth={1.2} fill="none" /></>;
    case 'slice':
      return <><Circle r={10.5} fill={main} /><Circle r={8} fill={detail} />{[0, 60, 120, 180, 240, 300].map((a) => <Path key={a} d="M0-1.5L2.6-6.6Q0-8-2.6-6.6Z" fill={main} transform={`rotate(${a})`} />)}</>;
    case 'egg':
      return <><Path d="M-12 1C-13-8-4-13 4-11C13-9 14 1 10 7C5 13-10 12-12 1Z" fill={main} /><Circle cx={0} cy={0} r={5.6} fill={detail} /></>;
    case 'chunk':
      return <><Rect x={-11} y={-8} width={22} height={16} rx={5} fill={main} /><Path d="M-6-4L-1 4M0-4L5 4" stroke={detail} strokeWidth={2} strokeLinecap="round" /></>;
    case 'bean':
      return <>{[[-6, -5, 20], [5, -6, 80], [-1, 2, 140], [8, 4, 10], [-8, 6, 60]].map(([x, y, r]) => <G key={x} transform={`translate(${x} ${y}) rotate(${r})`}><Ellipse rx={5} ry={3.7} fill={main} /><Ellipse cx={-1} cy={-1} rx={2} ry={1} fill={detail} /></G>)}</>;
    case 'floret':
      return <><Path d="M-2.5 2H2.5L3.5 12H-3.5Z" fill="#9CCB7C" /><Circle cx={-6} cy={-1} r={6} fill={main} /><Circle cx={6} cy={-1} r={6} fill={main} /><Circle cy={-6} r={7} fill={main} /><Circle cx={-2} cy={-7} r={1.6} fill={detail} /><Circle cx={4} cy={-3} r={1.6} fill={detail} /><Circle cx={-6} cy={-1} r={1.6} fill={detail} /></>;
    case 'stick':
      return <>{[-5, 0, 5].map((y, i) => <Rect key={y} x={-12 + i * 2} y={y - 1.8} width={22} height={3.8} rx={1.9} fill={i === 1 ? detail : main} />)}</>;
    case 'ring':
      return <><Circle cx={-4} cy={-3} r={7} fill={detail} stroke={main} strokeWidth={2} /><Circle cx={6} cy={4} r={5} fill={detail} stroke={main} strokeWidth={2} /></>;
  }
}

export function Bowl({ recipe }: { recipe: Recipe }) {
  const pantry = [...new Set(recipe.ingredients.map((i) => i.pantry))];
  const looks = pantry.map((p) => LOOK[p]).filter(Boolean).slice(0, 5);
  const base = pantry.map((p) => BASE[p]).find(Boolean) ?? '#F3E6C8';
  const seed = [...recipe.id].reduce((n, c) => n + c.charCodeAt(0), 0);
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
      <Rect x={-150} y={-150} width={400} height={400} fill={TILES[seed % TILES.length]} />
      <Circle cx={51} cy={54} r={41} fill="#14201A" opacity={0.14} />
      <Circle cx={50} cy={50} r={41} fill="#FFFFFF" />
      <Circle cx={50} cy={50} r={35} fill="#0F3D2E" />
      <Circle cx={50} cy={50} r={33} fill={base} />
      {looks.length
        ? SPOTS.map(([x, y, turn], i) => {
            const [shape, main, detail] = looks[i % looks.length];
            return <G key={i} transform={`translate(${x} ${y}) rotate(${shape === 'egg' ? 0 : turn})`}><Piece shape={shape} main={main} detail={detail} /></G>;
          })
        : null}
    </Svg>
  );
}
