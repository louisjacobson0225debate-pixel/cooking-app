import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { Recipe } from '../types.ts';

/** A drawn bowl for recipes without a photo, filled with that recipe's own ingredients. */

type Shape = 'leaf' | 'slice' | 'egg' | 'chunk' | 'bean' | 'floret' | 'stick' | 'ring';

const LOOK: Record<string, [Shape, string, string]> = {
  chicken: ['chunk', '#BFBFBF', '#848484'], turkey: ['chunk', '#868686', '#5F5F5F'], beef: ['chunk', '#515151', '#333333'],
  'ground beef': ['chunk', '#515151', '#333333'], pork: ['chunk', '#B0B0B0', '#7E7E7E'], salmon: ['chunk', '#A7A7A7', '#D1D1D1'],
  tuna: ['chunk', '#BCBCBC', '#939393'], tofu: ['chunk', '#EAEAEA', '#BABABA'], tortillas: ['chunk', '#D2D2D2', '#9D9D9D'],
  potatoes: ['chunk', '#D0D0D0', '#A1A1A1'], feta: ['chunk', '#FDFDFD', '#DCDCDC'], cheddar: ['chunk', '#BDBDBD', '#9C9C9C'],
  eggs: ['egg', '#FFFFFF', '#BFBFBF'], spinach: ['leaf', '#616161', '#444444'], 'fresh herbs': ['leaf', '#828282', '#5D5D5D'],
  cabbage: ['leaf', '#C6C6C6', '#9B9B9B'], 'green beans': ['stick', '#8C8C8C', '#676767'], 'green onions': ['ring', '#979797', '#EEEEEE'],
  broccoli: ['floret', '#717171', '#525252'], tomatoes: ['slice', '#727272', '#B9B9B9'], 'canned tomatoes': ['slice', '#727272', '#B9B9B9'],
  lemon: ['slice', '#D1D1D1', '#EFEFEF'], lime: ['slice', '#A5A5A5', '#E4E4E4'], cucumber: ['slice', '#8C8C8C', '#EBEBEB'],
  onions: ['ring', '#949494', '#ECECEC'], carrots: ['stick', '#9F9F9F', '#808080'], 'bell peppers': ['stick', '#727272', '#555555'],
  avocado: ['slice', '#8F8F8F', '#E5E5E5'], beans: ['bean', '#3B3B3B', '#646464'], chickpeas: ['bean', '#C9C9C9', '#A0A0A0'],
  lentils: ['bean', '#929292', '#727272'], corn: ['bean', '#CFCFCF', '#ADADAD'], peas: ['bean', '#9E9E9E', '#797979'],
  berries: ['bean', '#464646', '#6C6C6C'], bananas: ['ring', '#E5E5E5', '#CACACA'], apples: ['slice', '#6B6B6B', '#F4F4F4'],
};

const BASE: Record<string, string> = {
  rice: '#F7F7F7', pasta: '#D3D3D3', noodles: '#DFDFDF', oats: '#D3D3D3', yogurt: '#FDFDFD',
  'coconut milk': '#BFBFBF', stock: '#A8A8A8', beans: '#989898', eggs: '#D6D6D6', potatoes: '#E2E2E2',
};

const TILES = ['#E4E4E4', '#C6C6C6', '#A3A3A3', '#1C1C1C'];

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
      return <><Path d="M-2.5 2H2.5L3.5 12H-3.5Z" fill="#B4B4B4" /><Circle cx={-6} cy={-1} r={6} fill={main} /><Circle cx={6} cy={-1} r={6} fill={main} /><Circle cy={-6} r={7} fill={main} /><Circle cx={-2} cy={-7} r={1.6} fill={detail} /><Circle cx={4} cy={-3} r={1.6} fill={detail} /><Circle cx={-6} cy={-1} r={1.6} fill={detail} /></>;
    case 'stick':
      return <>{[-5, 0, 5].map((y, i) => <Rect key={y} x={-12 + i * 2} y={y - 1.8} width={22} height={3.8} rx={1.9} fill={i === 1 ? detail : main} />)}</>;
    case 'ring':
      return <><Circle cx={-4} cy={-3} r={7} fill={detail} stroke={main} strokeWidth={2} /><Circle cx={6} cy={4} r={5} fill={detail} stroke={main} strokeWidth={2} /></>;
  }
}

export function Bowl({ recipe }: { recipe: Recipe }) {
  const pantry = [...new Set(recipe.ingredients.map((i) => i.pantry))];
  const looks = pantry.map((p) => LOOK[p]).filter(Boolean).slice(0, 5);
  const base = pantry.map((p) => BASE[p]).find(Boolean) ?? '#E6E6E6';
  const seed = [...recipe.id].reduce((n, c) => n + c.charCodeAt(0), 0);
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
      <Rect x={-150} y={-150} width={400} height={400} fill={TILES[seed % TILES.length]} />
      <Circle cx={51} cy={54} r={41} fill="#1C1C1C" opacity={0.14} />
      <Circle cx={50} cy={50} r={41} fill="#FFFFFF" />
      <Circle cx={50} cy={50} r={35} fill="#2E2E2E" />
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
