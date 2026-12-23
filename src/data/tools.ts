/**
 * Kitchen tools, and the words in a recipe's steps that mean you need them.
 * `swap` lists tools that do the same job well enough.
 */
export type Tool = { name: string; needs: RegExp; swap?: string[] };

export const TOOLS: Tool[] = [
  { name: 'Stovetop', needs: /\b(fry|fried|frying|saut[eé](ed|ing)?|simmer(ing)?|boil(ing|ed)?|sear(ed)?|saucepan|skillet|wok|hob|stove|(low|medium|high|gentle) heat)\b/i },
  { name: 'Oven', needs: /\b(oven(?!proof|-proof)|bake|baked|baking (tray|sheet|dish)|roast(ed|ing)?|gas mark|preheat)\b/i },
  { name: 'Microwave', needs: /\bmicrowave\b/i },
  { name: 'Knife and cutting board', needs: /\b(chop(ped)?|slic(e|ed|ing)|dic(e|ed)|minc(e|ed)|cut|cub(e|ed)|halve|carve|julienne)\b/i },
  { name: 'Mixing bowl', needs: /\b(bowl|marinate|marinade|combine the|knead|batter|dough)\b/i },
  { name: 'Frying pan', needs: /\b(frying pan|fry pan|skillet|pan[- ]fry|stir[- ]fry|saut[eé](ed|ing)?|sear|fry|griddle)\b/i, swap: ['Wok', 'Large pot'] },
  { name: 'Saucepan', needs: /\b(saucepan|sauce pan|small pan|medium pan)\b/i, swap: ['Large pot'] },
  { name: 'Large pot', needs: /\b(large (pan|pot|saucepan)|stock ?pot|dutch oven|casserole|big pot|cook the (pasta|spaghetti|noodles)|boil the (pasta|potatoes))\b/i, swap: ['Saucepan'] },
  { name: 'Wok', needs: /\bwok\b/i, swap: ['Frying pan'] },
  { name: 'Baking tray', needs: /\b(baking (tray|sheet)|roasting (tin|tray|pan)|sheet pan|oven tray|cookie sheet)\b/i, swap: ['Baking dish'] },
  { name: 'Baking dish', needs: /\b(baking dish|ovenproof dish|oven-proof dish|casserole dish|pie dish|gratin dish|lasagn[ea] dish)\b/i },
  { name: 'Cake tin', needs: /\b(cake (tin|pan)|loaf (tin|pan)|springform|tart tin|flan tin|(20|23|18|25) ?cm[^.]{0,20}tin)\b/i },
  { name: 'Muffin tin', needs: /\b(muffin (tin|tray|pan)|bun tin|cupcake)\b/i },
  { name: 'Whisk', needs: /\bwhisk(ed|ing)?\b/i, swap: ['Electric mixer'] },
  { name: 'Electric mixer', needs: /\b(electric (mixer|whisk|hand)|hand mixer|stand mixer|dough hook|paddle attachment)\b/i, swap: ['Whisk'] },
  { name: 'Blender or food processor', needs: /\b(blender|blend until|blitz|food processor|liquidi[sz]er|pur[eé]e until|pulse)\b/i },
  { name: 'Sieve or colander', needs: /\b(sieve|colander|strain(er)?|sift|drain)\b/i },
  { name: 'Grater', needs: /\b(grate|grated|grater|zest)\b/i },
  { name: 'Rolling pin', needs: /\b(rolling pin|roll(ed)? (it |the \w+ |the pastry )?out)\b/i },
  { name: 'Peeler', needs: /\b(peel|peeled|peeler)\b/i, swap: ['Knife and cutting board'] },
  { name: 'Masher', needs: /\b(mash|mashed|masher)\b/i },
  { name: 'Grill or broiler', needs: /\b(grill(ed|ing)?|barbecue|bbq|broil(er)?|charcoal)\b/i, swap: ['Oven'] },
  { name: 'Skewers', needs: /\bskewers?\b/i },
  { name: 'Steamer', needs: /\bsteam(er|ed|ing)\b/i },
  { name: 'Slow cooker', needs: /\b(slow cooker|crock ?pot)\b/i, swap: ['Large pot'] },
  { name: 'Pressure cooker', needs: /\b(pressure cooker|instant pot)\b/i },
  { name: 'Air fryer', needs: /\bair[- ]?fryer\b/i, swap: ['Oven'] },
  { name: 'Wire rack', needs: /\b(wire rack|cooling rack)\b/i },
  { name: 'Thermometer', needs: /\bthermometer\b/i },
];

export const TOOL_BY_NAME = new Map(TOOLS.map((t) => [t.name, t]));
