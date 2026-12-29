import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

/** Small drawings for the lessons, all built from the same few shapes. */

const C = { red: '#FF6F61', orange: '#FF9F43', yellow: '#FFD640', green: '#8FD15B', leaf: '#4E9F4A', cyan: '#7FDCEB', blue: '#6FA8F5', lav: '#BBA7F7', pink: '#F9A8C9', brown: '#A8683A', crust: '#6E3D1E', cream: '#F6E7C4', white: '#FFFFFF', grey: '#8E8E8E', steel: '#9BA5AD', dark: '#4A4A4A' };

const Line = ({ d, c = C.white, w = 4 }: { d: string; c?: string; w?: number }) => <Path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
const Dot = ({ x, y, r = 4, c = C.white }: { x: number; y: number; r?: number; c?: string }) => <Circle cx={x} cy={y} r={r} fill={c} />;
const At = ({ x, y, s = 1, r = 0, children }: { x: number; y: number; s?: number; r?: number; children: ReactNode }) => <G transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{children}</G>;

const Flame = ({ x, y, s = 1, blue }: { x: number; y: number; s?: number; blue?: boolean }) => (
  <At x={x} y={y} s={s}><Path d="M0-14C7-5 9-1 9 4A9 9 0 0 1-9 4C-9 0-5-3-4-8C-2-6-1-9 0-14Z" fill={blue ? C.blue : C.orange} /><Path d="M0-3C4 1 5 3 5 6A5 5 0 0 1-5 6C-5 3-2 2 0-3Z" fill={blue ? C.cyan : C.yellow} /></At>
);
const Flames = ({ y = 86, s = 0.7 }: { y?: number; s?: number }) => <><Flame x={34} y={y} s={s} /><Flame x={50} y={y} s={s} /><Flame x={66} y={y} s={s} /></>;
const Steam = ({ y = 22, xs = [38, 50, 62] }: { y?: number; xs?: number[] }) => <>{xs.map((x) => <Line key={x} d={`M${x} ${y + 14}q-5-5 0-9t0-9`} c={C.grey} w={3} />)}</>;
const Pan = ({ y = 62 }: { y?: number }) => <><Path d={`M12 ${y}H70L65 ${y + 13}Q64 ${y + 15} 61 ${y + 15}H21Q18 ${y + 15} 17 ${y + 13}Z`} fill={C.steel} /><Rect x={68} y={y} width={26} height={6} rx={3} fill={C.dark} /></>;
const Pot = ({ liquid, y = 40, level = 10 }: { liquid?: string; y?: number; level?: number }) => (
  <><Rect x={8} y={y + 8} width={84} height={7} rx={3.5} fill={C.dark} /><Path d={`M18 ${y}H82V${y + 30}Q82 ${y + 38} 74 ${y + 38}H26Q18 ${y + 38} 18 ${y + 30}Z`} fill={C.steel} />{liquid ? <Path d={`M23 ${y + level}H77V${y + 28}Q77 ${y + 33} 72 ${y + 33}H28Q23 ${y + 33} 23 ${y + 28}Z`} fill={liquid} /> : null}</>
);
const Bubbles = ({ y = 56, c = C.white }: { y?: number; c?: string }) => <><Dot x={34} y={y} r={3} c={c} /><Dot x={46} y={y + 7} r={4} c={c} /><Dot x={58} y={y - 1} r={3} c={c} /><Dot x={68} y={y + 6} r={2.5} c={c} /></>;
const Oven = ({ glow, children }: { glow: string; children?: ReactNode }) => <><Rect x={14} y={14} width={72} height={72} rx={10} fill={C.steel} /><Rect x={22} y={32} width={56} height={44} rx={6} fill={glow} />{[30, 42, 54].map((x) => <Dot key={x} x={x} y={23} r={3} c={C.dark} />)}{children}</>;
const Steak = ({ x = 41, y = 54, s = 1, top = C.crust }: { x?: number; y?: number; s?: number; top?: string }) => <At x={x} y={y} s={s}><Path d="M-22 0C-24-12-8-14 4-12C20-11 26-2 20 5C14 11-20 12-22 0Z" fill={top} /><Path d="M-12-5L-5 4M0-6L7 3M11-5L16 1" stroke="#3D1E0C" strokeWidth={3} strokeLinecap="round" /></At>;
const Leaf = ({ x, y, r = 0, s = 1, c = C.leaf }: { x: number; y: number; r?: number; s?: number; c?: string }) => <At x={x} y={y} r={r} s={s}><Path d="M0-15C12-8 11 8 0 15C-11 8-12-8 0-15Z" fill={c} /><Line d="M0-10V16" c="#2F6B2E" w={2} /></At>;
const Broccoli = ({ x, y, s = 1, c = C.leaf }: { x: number; y: number; s?: number; c?: string }) => <At x={x} y={y} s={s}><Path d="M-5 0H5L6 18H-6Z" fill="#B7DE92" /><Circle cx={-10} cy={-2} r={10} fill={c} /><Circle cx={10} cy={-2} r={10} fill={c} /><Circle cy={-10} r={12} fill={c} /></At>;
const Drop = ({ x, y, s = 1, c = C.blue }: { x: number; y: number; s?: number; c?: string }) => <At x={x} y={y} s={s}><Path d="M0-14C8-3 10 1 10 5A10 10 0 0 1-10 5C-10 1-8-3 0-14Z" fill={c} /><Path d="M-5 5A5 5 0 0 0 0 10" stroke={C.white} strokeWidth={2.5} fill="none" strokeLinecap="round" /></At>;
const Lemon = ({ x, y, r = 26 }: { x: number; y: number; r?: number }) => <At x={x} y={y} s={r / 26}><Circle r={26} fill={C.yellow} /><Circle r={21} fill="#FFF6C9" />{[0, 60, 120, 180, 240, 300].map((a) => <Path key={a} d="M0-3L7-15Q0-20-7-15Z" fill={C.yellow} transform={`rotate(${a})`} />)}</At>;
const Dough = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <At x={x} y={y} s={s}><Path d="M-28 10C-32-10-14-20 2-19C20-18 32-6 28 10C26 18-26 18-28 10Z" fill={C.cream} /><Line d="M-10-6Q0-12 10-7" c="#D9BF86" w={3} /></At>;
const Egg = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <At x={x} y={y} s={s}><Path d="M-24 4C-28-12-10-22 6-19C24-16 28 0 20 12C12 22-20 22-24 4Z" fill={C.white} /><Circle r={11} fill={C.yellow} /></At>;
const Bowl = ({ c, y = 50 }: { c: string; y?: number }) => <><Ellipse cx={50} cy={y} rx={36} ry={9} fill={c} /><Path d={`M14 ${y}C14 ${y + 26} 32 ${y + 36} 50 ${y + 36}C68 ${y + 36} 86 ${y + 26} 86 ${y}C86 ${y + 12} 14 ${y + 12} 14 ${y}Z`} fill={C.steel} /></>;
const Jar = ({ children }: { children: ReactNode }) => <><Rect x={30} y={12} width={40} height={10} rx={3} fill={C.orange} /><Rect x={24} y={24} width={52} height={62} rx={12} fill="#DDF3E0" />{children}</>;
const Shaker = ({ x, y }: { x: number; y: number }) => <At x={x} y={y} r={150}><Rect x={-13} y={-14} width={26} height={34} rx={5} fill={C.white} /><Path d="M-13-14C-13-28 13-28 13-14Z" fill={C.grey} /></At>;
const Chain = ({ c, n = 5 }: { c: string; n?: number }) => <><Line d={`M14 60 ${Array.from({ length: n - 1 }, (_, i) => `L${14 + ((i + 1) * 72) / (n - 1)} ${i % 2 ? 60 : 38}`).join(' ')}`} c={C.grey} w={4} />{Array.from({ length: n }, (_, i) => <Dot key={i} x={14 + (i * 72) / (n - 1)} y={i % 2 ? 38 : 60} r={10} c={c} />)}</>;
const Tongue = ({ c, children }: { c: string; children?: ReactNode }) => <><Path d="M10 30Q50 14 90 30Q50 44 10 30Z" fill="#B23A48" /><Path d="M28 30H72V60A22 26 0 0 1 28 60Z" fill={C.pink} /><Line d="M50 36V66" c="#D9789F" w={3} />{children ?? <Circle cx={50} cy={66} r={10} fill={c} />}</>;

const DRAWINGS: Record<string, ReactNode> = {
  taste: <Tongue c={C.red}><Dot x={39} y={46} c={C.yellow} r={5} /><Dot x={61} y={46} c={C.green} r={5} /><Dot x={41} y={64} c={C.blue} r={5} /><Dot x={59} y={64} c={C.orange} r={5} /></Tongue>,
  aroma: <><Bowl c={C.orange} y={54} /><Line d="M34 44q-8-8 0-16t0-14M50 44q-8-8 0-16t0-14M66 44q-8-8 0-16t0-14" c={C.yellow} /><Leaf x={52} y={53} r={70} s={0.5} /></>,
  texture: <><Path d="M16 66C16 34 84 34 84 66Q84 76 74 76H26Q16 76 16 66Z" fill={C.orange} /><Line d="M28 60L38 50M46 62L56 48M64 62L72 52M36 68L42 63M58 70L64 64" c={C.crust} /><Line d="M18 30L26 38M50 20V32M82 30L74 38" c={C.cyan} /></>,
  sight: <><Path d="M8 50Q50 10 92 50Q50 90 8 50Z" fill={C.white} /><Circle cx={50} cy={50} r={19} fill={C.leaf} /><Circle cx={50} cy={50} r={9} fill="#101010" /><Dot x={56} y={44} r={4} /></>,
  physical: <><Path d="M26 36C40 34 60 40 72 58C78 68 82 78 90 82C70 90 36 80 26 52Z" fill={C.red} /><Path d="M20 32Q30 24 38 36L26 46Q18 42 20 32Z" fill={C.leaf} /><Line d="M24 32Q20 22 12 20" c={C.leaf} /><Flame x={74} y={34} s={1.1} /></>,
  human: <><Circle cx={50} cy={48} r={34} fill={C.orange} /><Dot x={38} y={42} c="#101010" /><Dot x={62} y={42} c="#101010" /><Path d="M34 54H66A16 16 0 0 1 34 54Z" fill="#101010" /><Path d="M78 84C68 76 68 66 78 70C88 66 88 76 78 84Z" fill={C.red} /></>,
  salty: <><Shaker x={56} y={34} /><Dot x={34} y={62} r={3} /><Dot x={26} y={74} r={3} /><Dot x={40} y={78} r={3} /><Dot x={46} y={66} r={3} /><Dot x={32} y={88} r={3} /><Dot x={52} y={86} r={3} /></>,
  sour: <><Lemon x={46} y={48} r={32} /><Drop x={78} y={78} s={0.9} c={C.yellow} /></>,
  sweet: <><Path d="M22 58L50 46L78 58V74L50 88L22 74Z" fill={C.white} /><Path d="M22 58L50 70L78 58M50 70V88" stroke="#D3D3D3" strokeWidth={3} fill="none" /><Path d="M30 14H60Q66 14 64 22L56 44Q50 52 46 40Q40 26 30 24Z" fill={C.orange} /></>,
  bitter: <><Leaf x={34} y={48} r={-24} s={2} c="#2F7A3D" /><Leaf x={64} y={52} r={24} s={2} c={C.leaf} /></>,
  umami: <><Path d="M10 50C10 20 90 20 90 50Q90 58 80 58H20Q10 58 10 50Z" fill={C.brown} /><Path d="M38 58H62L66 82Q66 88 58 88H42Q34 88 34 82Z" fill={C.cream} /><Dot x={34} y={42} r={5} c="#D7A477" /><Dot x={54} y={36} r={6} c="#D7A477" /><Dot x={72} y={46} r={4} c="#D7A477" /></>,
  bake: <Oven glow="#5A2B10"><Path d="M32 68C28 50 40 44 50 44C60 44 72 50 68 68Z" fill={C.orange} /><Line d="M42 52L46 60M54 52L58 60" c={C.crust} w={3} /></Oven>,
  blanch: <><Bowl c={C.cyan} y={54} /><Broccoli x={42} y={42} s={0.9} c={C.green} /><Rect x={58} y={40} width={16} height={16} rx={3} fill="#E4FAFF" transform="rotate(14 66 48)" /><Rect x={24} y={48} width={12} height={12} rx={3} fill="#E4FAFF" /></>,
  bloom: <><Pan /><Ellipse cx={41} cy={62} rx={26} ry={4} fill={C.yellow} /><Dot x={28} y={52} c={C.red} /><Dot x={40} y={44} c={C.orange} /><Dot x={52} y={52} c={C.brown} /><Dot x={34} y={36} r={3} c={C.brown} /><Dot x={50} y={32} r={3} c={C.red} /><Flame x={41} y={90} s={0.6} /></>,
  boil: <><Steam y={14} /><Pot liquid={C.blue} y={38} /><Bubbles y={54} /><Bubbles y={62} /><Flames y={90} s={0.55} /></>,
  braise: <><Path d="M20 34Q50 18 80 34Z" fill={C.red} /><Dot x={50} y={22} r={5} c={C.dark} /><Pot liquid={C.brown} y={38} level={18} /><Steak x={50} y={56} s={0.9} /></>,
  brine: <Jar><Rect x={24} y={38} width={52} height={48} rx={12} fill={C.blue} opacity={0.65} /><Path d="M40 52C56 46 66 56 60 66C52 74 44 70 40 64Z" fill={C.orange} /><Line d="M40 62L33 70" c={C.cream} w={5} /><Dot x={36} y={48} r={2.5} /><Dot x={64} y={48} r={2.5} /><Dot x={58} y={78} r={2.5} /></Jar>,
  broil: <><Rect x={12} y={14} width={76} height={10} rx={5} fill={C.red} /><Line d="M28 32V44M50 32V44M72 32V44" c={C.orange} /><Steak x={50} y={64} s={1.1} /><Rect x={12} y={78} width={76} height={6} rx={3} fill={C.steel} /></>,
  char: <><Path d="M20 60C22 34 40 26 54 30C76 32 82 50 78 64C72 82 26 84 20 60Z" fill={C.red} /><Line d="M54 30Q54 18 64 14" c={C.leaf} w={6} /><Ellipse cx={36} cy={52} rx={7} ry={10} fill="#241008" /><Ellipse cx={60} cy={62} rx={9} ry={7} fill="#241008" /><Ellipse cx={58} cy={42} rx={5} ry={4} fill="#241008" /></>,
  'deep-fry': <><Pot liquid={C.yellow} y={36} level={6} /><Rect x={34} y={40} width={8} height={26} rx={3} fill={C.orange} transform="rotate(-10 38 53)" /><Rect x={48} y={38} width={8} height={28} rx={3} fill={C.orange} /><Rect x={60} y={42} width={8} height={24} rx={3} fill={C.orange} transform="rotate(12 64 54)" /><Bubbles y={62} c="#FFF6C9" /><Flames y={90} s={0.55} /></>,
  deglaze: <><Pan y={66} /><Ellipse cx={41} cy={66} rx={26} ry={4} fill={C.brown} /><At x={58} y={26} r={-125}><Path d="M-8-22H8L10 14Q10 20 4 20H-4Q-10 20-10 14Z" fill="#7B1F3A" /><Rect x={-5} y={-34} width={10} height={14} rx={2} fill="#7B1F3A" /></At><Line d="M30 48V60" c="#C2395F" w={5} /><Steam y={34} xs={[14, 48]} /></>,
  'gluten-window-test': <><Path d="M14 24Q50 34 86 24Q78 50 86 78Q50 66 14 78Q22 50 14 24Z" fill={C.cream} /><Ellipse cx={50} cy={50} rx={22} ry={15} fill="#FFFBEF" /><Circle cx={50} cy={50} r={7} fill={C.yellow} /><Line d="M50 36V39M50 61V64M36 50H39M61 50H64" c={C.yellow} w={3} /></>,
  knead: <><Rect x={8} y={76} width={84} height={8} rx={4} fill={C.brown} /><Dough x={54} y={60} /><Path d="M10 26L36 32Q48 36 46 46Q42 52 32 48L8 42Z" fill="#E8A47C" /></>,
  marinate: <><Rect x={18} y={22} width={64} height={62} rx={10} fill={C.cyan} opacity={0.35} /><Rect x={14} y={16} width={72} height={9} rx={4} fill={C.cyan} /><Path d="M20 56Q50 48 80 56V74Q80 82 72 82H28Q20 82 20 74Z" fill={C.orange} /><Steak x={50} y={60} s={0.95} top={C.red} /><Leaf x={30} y={42} s={0.5} r={30} /><Leaf x={70} y={42} s={0.5} r={-40} /></>,
  microwave: <><Rect x={8} y={24} width={84} height={54} rx={8} fill={C.steel} /><Rect x={16} y={32} width={50} height={38} rx={5} fill="#30363B" /><Line d="M24 44q5-6 10 0t10 0t10 0M24 56q5-6 10 0t10 0t10 0" c={C.yellow} w={3} /><Dot x={79} y={40} r={5} c={C.dark} /><Dot x={79} y={56} r={5} c={C.dark} /></>,
  pickle: <Jar><Rect x={24} y={34} width={52} height={52} rx={12} fill={C.green} opacity={0.45} /><Rect x={32} y={44} width={11} height={34} rx={5.5} fill={C.leaf} /><Rect x={46} y={40} width={11} height={38} rx={5.5} fill={C.leaf} /><Rect x={60} y={46} width={9} height={30} rx={4.5} fill={C.leaf} /></Jar>,
  poach: <><Pot liquid={C.blue} y={38} level={8} /><Egg x={50} y={58} s={0.6} /><Steam y={14} xs={[50]} /></>,
  reduce: <><Pan y={60} /><Ellipse cx={41} cy={60} rx={27} ry={5} fill={C.red} /><Line d="M82 20V46M74 38L82 46L90 38" c={C.cyan} /><Steam y={28} xs={[26, 41, 56]} /><Flame x={41} y={90} s={0.6} /></>,
  roast: <><Rect x={8} y={68} width={84} height={9} rx={4} fill={C.steel} /><Path d="M24 66C20 40 40 32 56 34C76 36 82 52 76 66Z" fill={C.orange} /><Path d="M66 48C80 40 88 46 84 54C80 60 72 58 68 60Z" fill={C.orange} /><Line d="M36 48Q44 40 56 42" c={C.yellow} /><Dot x={16} y={62} r={6} c={C.green} /></>,
  saute: <><Pan y={64} /><Leaf x={30} y={46} s={0.6} r={40} /><Rect x={42} y={30} width={14} height={7} rx={3} fill={C.orange} transform="rotate(-24 49 34)" /><Rect x={48} y={50} width={14} height={7} rx={3} fill={C.red} transform="rotate(16 55 54)" /><Line d="M16 40Q24 18 44 16M44 16L36 12M44 16L38 23" c={C.grey} w={3} /></>,
  sear: <><Pan /><Steak x={41} y={52} /><Steam y={18} xs={[28, 41, 54]} /><Flame x={30} y={90} s={0.6} /><Flame x={52} y={90} s={0.6} /></>,
  'shallow-fry': <><Pan y={62} /><Ellipse cx={41} cy={62} rx={28} ry={6} fill={C.yellow} /><Ellipse cx={41} cy={56} rx={18} ry={9} fill={C.orange} /><Dot x={32} y={54} r={2} c={C.crust} /><Dot x={44} y={52} r={2} c={C.crust} /><Dot x={14} y={42} r={2.5} c={C.yellow} /><Dot x={68} y={44} r={2.5} c={C.yellow} /></>,
  simmer: <><Steam y={16} xs={[42, 58]} /><Pot liquid={C.orange} y={38} /><Dot x={38} y={56} r={2.5} /><Dot x={60} y={60} r={2.5} /><Flame x={50} y={90} s={0.45} blue /></>,
  smoke: <><Path d="M14 56H86A36 28 0 0 1 14 56Z" fill={C.dark} /><Line d="M30 82L22 94M70 82L78 94" c={C.dark} w={5} /><Path d="M14 52A36 26 0 0 1 86 52Z" fill={C.red} /><Line d="M42 22q-6-5 0-10M56 22q-6-5 0-10" c={C.steel} /></>,
  'starch-slurry': <><Path d="M32 22H68L64 80Q63 86 58 86H42Q37 86 36 80Z" fill="#DDEBF2" opacity={0.6} /><Path d="M35 50H65L63 78Q62 84 58 84H42Q38 84 37 78Z" fill={C.white} /><Line d="M72 10L50 70" c={C.steel} w={5} /><Path d="M43 58q7-6 14 0" stroke={C.steel} strokeWidth={3} fill="none" /></>,
  steam: <><Steam y={12} /><Path d="M16 42H84L78 60H22Z" fill={C.brown} /><Broccoli x={38} y={40} s={0.6} /><Broccoli x={60} y={40} s={0.6} /><Path d="M22 62H78V76Q78 84 70 84H30Q22 84 22 76Z" fill={C.steel} /><Path d="M27 72H73V76Q73 80 69 80H31Q27 80 27 76Z" fill={C.blue} /></>,
  'stir-fry': <><Path d="M10 52H78Q74 80 44 80Q14 80 10 52Z" fill={C.dark} /><Rect x={74} y={50} width={20} height={6} rx={3} fill={C.brown} /><Broccoli x={30} y={42} s={0.6} /><Rect x={42} y={36} width={16} height={7} rx={3} fill={C.red} transform="rotate(-20 50 40)" /><Dot x={62} y={46} r={6} c={C.orange} /><Rect x={50} y={20} width={14} height={6} rx={3} fill={C.orange} transform="rotate(30 57 23)" /><Flames y={91} s={0.5} /></>,
  velvet: <><Bowl c={C.white} y={52} /><Rect x={28} y={34} width={24} height={12} rx={6} fill={C.pink} transform="rotate(-14 40 40)" /><Rect x={48} y={36} width={24} height={12} rx={6} fill={C.pink} transform="rotate(12 60 42)" /><Line d="M30 50q8 6 16 0t16 0" c={C.steel} w={3} /></>,
  caramelization: <><Pan y={64} /><Ellipse cx={41} cy={64} rx={27} ry={5} fill={C.orange} /><Rect x={24} y={32} width={14} height={14} rx={2} fill={C.white} /><Rect x={42} y={26} width={14} height={14} rx={2} fill={C.yellow} /><Rect x={36} y={44} width={14} height={14} rx={2} fill={C.brown} /><Flame x={41} y={92} s={0.55} /></>,
  coagulation: <Egg x={50} y={50} s={1.5} />,
  dehydration: <><Path d="M16 62Q50 52 84 62V74Q84 80 78 80H22Q16 80 16 74Z" fill={C.brown} /><Drop x={28} y={38} s={0.7} /><Drop x={50} y={30} s={0.7} /><Drop x={72} y={38} s={0.7} /><Line d="M28 20V12M50 12V6M72 20V12" c={C.cyan} w={3} /></>,
  emulsification: <><Path d="M26 18H74L70 80Q69 88 62 88H38Q31 88 30 80Z" fill="#DDEBF2" opacity={0.35} /><Path d="M29 44H71L69 78Q68 85 62 85H38Q32 85 31 78Z" fill={C.blue} /><Dot x={40} y={56} r={6} c={C.yellow} /><Dot x={56} y={52} r={4} c={C.yellow} /><Dot x={60} y={66} r={7} c={C.yellow} /><Dot x={44} y={72} r={5} c={C.yellow} /></>,
  fermentation: <Jar><Rect x={24} y={42} width={52} height={44} rx={12} fill={C.pink} /><Bubbles y={56} /><Bubbles y={70} /><Dot x={50} y={34} r={3} c={C.pink} /></Jar>,
  gelation: <><Path d="M26 74C22 34 34 24 50 24C66 24 78 34 74 74Z" fill={C.red} opacity={0.9} /><Line d="M36 66V44M50 66V38M64 66V44M34 54H66" c="#FFC2BB" w={3} /><Ellipse cx={50} cy={76} rx={40} ry={7} fill={C.steel} /></>,
  maillard: <><Path d="M20 34Q20 18 36 18H64Q80 18 80 34Q80 42 74 44V76Q74 82 68 82H32Q26 82 26 76V44Q20 42 20 34Z" fill={C.crust} /><Path d="M28 34Q28 26 38 26H62Q72 26 72 34Q72 39 67 40V70Q67 75 62 75H38Q33 75 33 70V40Q28 39 28 34Z" fill={C.orange} /><Dot x={43} y={42} c={C.brown} /><Dot x={57} y={52} c={C.brown} /><Dot x={45} y={62} c={C.brown} /></>,
  alcohol: <><Path d="M30 14H70Q72 48 50 50Q28 48 30 14Z" fill="#DDEBF2" opacity={0.5} /><Path d="M31 26H69Q67 46 50 47Q33 46 31 26Z" fill="#B0244F" /><Line d="M50 50V80M34 84H66" c={C.steel} w={5} /></>,
  carbohydrate: <Chain c={C.yellow} />,
  fat: <><Path d="M14 46L62 34L88 46V66L40 80L14 66Z" fill={C.yellow} /><Path d="M14 46L40 58L88 46M40 58V80" stroke="#DDB21E" strokeWidth={3} fill="none" /><Drop x={74} y={82} s={0.6} c={C.yellow} /></>,
  protein: <><Line d="M12 54C12 22 40 20 40 46C40 76 64 78 64 50C64 26 88 28 88 52" c={C.red} w={9} /><Dot x={12} y={54} r={8} c={C.orange} /><Dot x={40} y={46} r={8} c={C.orange} /><Dot x={64} y={50} r={8} c={C.orange} /><Dot x={88} y={52} r={8} c={C.orange} /></>,
  water: <Drop x={50} y={54} s={2.6} />,
};

export const hasDrawing = (id: string) => id in DRAWINGS;

export function Drawing({ id }: { id: string }) {
  return <Svg width="100%" height="100%" viewBox="0 0 100 100">{DRAWINGS[id]}</Svg>;
}
