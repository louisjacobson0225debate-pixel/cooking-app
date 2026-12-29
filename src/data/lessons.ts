/** The Fundamentals: short lessons on flavor, taste, techniques, reactions and molecules. */

export type SectionId = 'flavor' | 'taste' | 'technique' | 'reaction' | 'molecule';

export type Lesson = {
  id: string;
  section: SectionId;
  title: string;
  /** What it is, in a sentence or three. */
  about: string;
  /** What to do, or what to look for, one line each. */
  points: string[];
  /** The one thing to remember. */
  remember: string;
  /** Lessons to read next. */
  see: string[];
  /** Finds recipes that use it, from their steps. */
  recipes?: RegExp;
  /** Finds ingredients that show it off, by the app's item names. */
  foods?: string[];
};

export const SECTIONS: { id: SectionId; title: string; about: string; pointsTitle: string }[] = [
  { id: 'flavor', title: 'Flavor', pointsTitle: 'Use it', about: 'Flavor is more than what your tongue picks up. Your nose, eyes, sense of touch and memories all add to it. These six parts explain why one plate of food is better than another.' },
  { id: 'taste', title: 'The five tastes', pointsTitle: 'Use it', about: 'Your tongue senses five basic tastes. When a dish seems flat or too strong, one of these is usually the fix.' },
  { id: 'technique', title: 'Techniques', pointsTitle: 'How to do it', about: 'A technique is a way of changing food with heat, salt, acid, water or your hands. Learn a few well and you can cook without a recipe.' },
  { id: 'reaction', title: 'Reactions', pointsTitle: 'Make it happen', about: 'Reactions are what happens inside the food while you cook. Knowing them tells you why a step works, and what to change when it doesn’t.' },
  { id: 'molecule', title: 'Molecules', pointsTitle: 'In the kitchen', about: 'All food is built mostly from a few kinds of molecule. Which ones an ingredient has decides how it cooks.' },
];

type Row = [id: string, title: string, about: string, points: string[], remember: string, see: string, find?: RegExp | string];

const FLAVOR: Row[] = [
  ['taste', 'Taste', 'What your tongue senses: sweet, sour, salty, bitter and umami. Most good dishes balance at least two or three.',
    ['Taste as you go, not only at the end.', 'Flat? Add a pinch of salt first, then a squeeze of lemon.', 'Too sharp? A little sugar or fat rounds it off.', 'Too salty? Add more of everything else, or something bland like rice or potato.'],
    'Season in small steps and taste after each one.', 'salty sour umami'],
  ['aroma', 'Aroma', 'Most of what we call flavor is really smell. Aromas rise from the food and travel up the back of your nose as you chew.',
    ['Warm garlic, onion and spices in fat to spread their aroma through the dish.', 'Add delicate herbs like basil and cilantro at the end, because heat drives their aroma off.', 'Grate citrus zest over the finished plate.', 'Serve hot food hot. Cold food smells of less.'],
    'Hardy aromatics go in early, delicate ones go in last.', 'bloom fat maillard'],
  ['texture', 'Texture', 'How food feels: crisp, creamy, chewy, juicy. Contrast keeps you interested bite after bite.',
    ['Give soft dishes something crunchy, like toasted nuts or breadcrumbs.', 'Dry food well before browning it so it crisps.', 'Keep crisp toppings apart until you serve.', 'Cut vegetables the same size so they soften together.'],
    'Ask what is missing: something crisp, or something creamy?', 'dehydration gelation deep-fry'],
  ['sight', 'Sight', 'You start judging food before the first bite. Color tells you about freshness, ripeness and browning.',
    ['Cook until golden brown, not just until hot.', 'Finish with something fresh and bright.', 'Stop green vegetables while they are still vivid.', 'Leave a little empty space on the plate.'],
    'Brown means flavor. Bright means fresh.', 'maillard blanch'],
  ['physical', 'Physical', 'Some sensations are felt, not tasted: the burn of chili, the cool of mint, the tingle of bubbles, the drying grip of strong tea.',
    ['Add chili a little at a time. You can’t take it out.', 'Calm the burn with dairy or sugar. Water only spreads it.', 'Use mint, cucumber or yogurt to cool a hot dish.', 'Think about serving temperature as part of the dish.'],
    'Spicy is a feeling, not a taste.', 'taste fat'],
  ['human', 'Human', 'Memory, mood and company change how food tastes. A dish from childhood can beat a perfect one from a restaurant.',
    ['Cook what the people at the table love.', 'Keep notes on the dishes you repeat.', 'Slow down for the first few bites.', 'Eat with someone when you can.'],
    'The best version of a dish is the one that means something to you.', 'aroma sight'],
];

const TASTE: Row[] = [
  ['salty', 'Salty', 'Salt does more than taste salty. In small amounts it makes other flavors stronger and quiets bitterness.',
    ['Season in layers: a little at each stage of cooking.', 'Salt meat ahead of time, from 40 minutes up to a day, so it soaks in.', 'Salt pasta water well, since the pasta drinks it.', 'Hold back when using soy sauce, parmesan, olives or stock.'],
    'If a dish tastes dull, try salt first.', 'brine umami water', 'salt,soy sauce,feta,parmesan,olives,capers,anchovies,bacon'],
  ['sour', 'Sour', 'Sourness comes from acid. It wakes up rich or heavy food and makes flavors taste clearer.',
    ['Finish soups, stews and beans with a squeeze of lemon or a splash of vinegar.', 'Pair acid with fat, as in a vinaigrette.', 'Add it near the end, since long cooking dulls fresh citrus.', 'Too sour? Add a little sugar, fat or salt.'],
    'If a dish tastes heavy, try acid.', 'pickle marinate emulsification', 'lemons,limes,plain yogurt,rice vinegar,apple cider vinegar,kimchi,buttermilk,tamarind paste'],
  ['sweet', 'Sweet', 'Sweetness balances sour, salty and hot flavors, even in savory cooking.',
    ['Add a pinch of sugar to a sharp tomato sauce.', 'Cook onions or carrots slowly to bring out their own sugar.', 'Balance chili and vinegar with a little honey.', 'Roast vegetables until the edges brown.'],
    'Sweet is a balancer, not just for dessert.', 'caramelization roast carbohydrate', 'honey,brown sugar,maple syrup,carrots,sweet potatoes,yellow onions,corn'],
  ['bitter', 'Bitter', 'Bitterness adds depth and keeps sweet or rich food from becoming dull. Too much is unpleasant, so it needs balance.',
    ['Pair bitter greens with fat, salt and something sweet.', 'Salt lowers bitterness better than sugar alone.', 'Stop garlic and spices before they burn, because burning tastes harshly bitter.', 'Use coffee, cocoa or char in small amounts.'],
    'A little bitterness makes richness interesting.', 'char fat salty', 'kale,arugula,brussels sprouts,dark chocolate,cocoa powder,radishes'],
  ['umami', 'Umami', 'Umami is the deep, savory, mouth-filling taste of broth, aged cheese, mushrooms and soy sauce. It comes from glutamate, found in many foods that are ripe, aged, dried or fermented.',
    ['Stir a spoonful of soy sauce, miso or tomato paste into soups and stews.', 'Fry tomato paste in oil until it darkens to make it stronger.', 'Combine sources. Mushrooms or anchovies with parmesan taste more savory together than apart.', 'Many umami foods are salty, so taste before you add salt.'],
    'If a dish tastes thin, try umami.', 'salty fermentation maillard protein', 'soy sauce,miso paste,parmesan,tomato paste,shiitake mushrooms,anchovies,fish sauce,oyster sauce,sun-dried tomatoes,kimchi'],
];

const TECHNIQUE: Row[] = [
  ['bake', 'Bake', 'Cooking with the dry, steady heat of an oven. Usually said of doughs, batters and casseroles.', ['Heat the oven fully before the food goes in.', 'Use the middle rack for even heat.', 'Keep the door shut early on so cakes don’t sink.', 'Check a few minutes before the recipe says.'], 'Your oven may run hot or cold. A cheap oven thermometer tells you.', 'roast maillard gelation', /\bbak(e|ed|ing)\b/i],
  ['blanch', 'Blanch', 'A quick dip in boiling salted water, then into ice water to stop the cooking. Keeps vegetables bright and crisp.', ['Boil plenty of salted water.', 'Cook green vegetables for 1 to 3 minutes, until bright.', 'Move them straight into ice water.', 'Drain and dry well.'], 'The ice bath matters as much as the boil.', 'boil sight', /\bblanch|ice(d)? water\b/i],
  ['bloom', 'Bloom', 'Warming spices in fat before adding liquid. Many spice aromas dissolve in fat, so they spread through the whole dish.', ['Warm oil over medium heat.', 'Add spices and stir for 30 to 60 seconds.', 'When they smell strong, add onions, tomatoes or liquid to cool the pan.', 'Whole spices can take a little longer than ground.'], 'Go by smell. Once it smells toasty, move on.', 'aroma fat saute', /\b(until fragrant|add the (spices|cumin|curry)|fry the spices)\b/i],
  ['boil', 'Boil', 'Cooking in water at a full, rolling bubble, 212°F (100°C) at sea level. Best for pasta, potatoes and blanching.', ['Use a big pot so the water comes back to the boil fast.', 'Salt the water.', 'Start potatoes in cold water so they cook evenly.', 'Turn it down for meat, which a hard boil can toughen.'], 'Boiling is for starch. Simmering is for almost everything else.', 'simmer gelation water', /\bboil(ed|ing)?\b/i],
  ['braise', 'Braise', 'Browning tough meat, then cooking it slowly, partly covered in liquid, until it falls apart.', ['Dry, salt and brown the meat well.', 'Soften onions and garlic in the same pot.', 'Add liquid to come about halfway up the meat.', 'Cover and cook gently, on the stove or at 300 to 325°F (150 to 165°C), for 2 to 4 hours.'], 'Done means fork-tender, not a set time.', 'sear deglaze gelation', /\b(brais|cover and (cook|simmer)|slow cook)/i],
  ['brine', 'Brine', 'Soaking or rubbing food with salt ahead of cooking. The salt seasons the inside and helps meat hold on to its juices.', ['Dry brine: about 1 teaspoon kosher salt per pound, uncovered in the fridge.', 'Wet brine: about 1/4 cup kosher salt per quart of cold water.', 'Leave chicken pieces for 1 to 4 hours, or a whole bird overnight.', 'Pat dry before cooking.'], 'Always brine in the fridge.', 'salty protein marinate', /\bbrin(e|ed|ing)\b/i],
  ['broil', 'Broil', 'Strong heat from directly above, like an upside-down grill. Browns the top of food in minutes.', ['Set a rack 4 to 6 inches below the heat.', 'Heat the broiler for 5 minutes.', 'Use thin or already-cooked food.', 'Stay and watch. It goes from brown to burnt quickly.'], 'Never walk away from a broiler.', 'maillard char', /\b(broil|under the grill|hot grill)\b/i],
  ['char', 'Char', 'Letting the surface blacken in spots over very high heat, for smoky, slightly bitter flavor.', ['Use a grill, a dry cast iron pan or a gas flame.', 'Dry the food and use very little oil.', 'Leave it still until dark spots form.', 'Great for peppers, corn, scallions and tortillas.'], 'You want black spots, not a black crust.', 'bitter smoke sear', /\b(char(red)?|blacken(ed)?|barbecue|chargrill)\b/i],
  ['deep-fry', 'Deep fry', 'Cooking food fully covered in hot oil. Water in the food turns to steam and escapes, leaving a crisp crust.', ['Fill a deep, heavy pot no more than halfway.', 'Heat the oil to 350 to 375°F (175 to 190°C) and check with a thermometer.', 'Dry the food, then fry in small batches.', 'Drain on a rack and salt right away.'], 'Never put water on an oil fire. Turn off the heat and cover the pot with a lid.', 'dehydration shallow-fry texture', /\bdeep[- ]?(fat )?(fry|fried|frying)|oil for (deep )?frying\b/i],
  ['deglaze', 'Deglaze', 'Adding liquid to a hot pan to loosen the browned bits stuck to it. Those bits are the start of a great sauce.', ['Take out the food and pour off extra fat.', 'Add a splash of stock, wine or water.', 'Scrape the bottom with a wooden spoon.', 'Bubble until it thickens slightly, then stir in cold butter.'], 'Brown bits are flavor. Black bits are burnt, so leave those out.', 'sear reduce maillard', /\b(deglaze|scrap(e|ing) (up|the bottom))/i],
  ['gluten-window-test', 'Gluten window test', 'A check that bread dough is kneaded enough. Good dough stretches thin without tearing.', ['Pinch off a small ball of dough.', 'Stretch it slowly between your fingers.', 'If light shows through a thin sheet, it is ready.', 'If it tears early, knead for 2 more minutes and test again.'], 'Let dough rest for 10 minutes if it keeps springing back.', 'knead protein', /\bknead/i],
  ['knead', 'Knead', 'Working dough to build gluten, the stretchy network that traps gas and gives bread its chew.', ['Push the dough away with the heel of your hand.', 'Fold it back over and turn it.', 'Repeat for about 8 to 12 minutes by hand.', 'Stop when it is smooth and springy.'], 'Sticky dough usually needs more kneading, not more flour.', 'gluten-window-test fermentation protein', /\bknead/i],
  ['marinate', 'Marinate', 'Soaking food in a flavorful mix before cooking. Salt goes deep. Most other flavors stay near the surface.', ['Mix salt, acid, oil and aromatics.', 'Give fish 15 to 30 minutes, chicken 1 to 8 hours.', 'Go easy on acid, which can turn meat mushy.', 'Wipe off extra marinade so the food browns.'], 'Throw out used marinade, or boil it before serving.', 'brine sour', /\bmarinat|marinade\b/i],
  ['microwave', 'Microwave', 'Heats the water inside food. Fast and good for steaming vegetables, melting and reheating, but it won’t brown.', ['Cover food loosely to trap steam.', 'Use half power for meat and leftovers.', 'Stir or turn halfway.', 'Let it stand for a minute so the heat evens out.'], 'Think of it as a quick steamer.', 'steam water', /\bmicrowave\b/i],
  ['pickle', 'Pickle', 'Keeping vegetables in acid and salt. Quick pickles are ready in an hour and brighten rich food.', ['Slice vegetables thinly.', 'Heat equal parts vinegar and water with salt and a little sugar.', 'Pour over the vegetables in a clean jar.', 'Cool, then chill for at least an hour.'], 'Quick pickles must stay in the fridge. Use them within about 2 weeks.', 'sour salty fermentation', /\bpickl/i],
  ['poach', 'Poach', 'Gentle cooking in liquid with barely a bubble, around 160 to 180°F (70 to 82°C). Ideal for eggs, fish and chicken breast.', ['Season the liquid well.', 'Heat until it shivers but doesn’t boil.', 'Lower the food in gently.', 'For eggs, cook for about 3 to 4 minutes.'], 'If it is bubbling hard, it is too hot.', 'simmer coagulation', /\bpoach/i],
  ['reduce', 'Reduce', 'Simmering a liquid so water leaves and flavor gets stronger and thicker.', ['Use a wide pan so steam escapes fast.', 'Simmer with the lid off.', 'Stir more often as it thickens.', 'It is ready when it coats the back of a spoon.'], 'Salt after reducing. Salt gets stronger too.', 'deglaze water umami', /\b(reduce(d|s)?|until thick(ened)?|simmer uncovered)\b/i],
  ['roast', 'Roast', 'High, dry oven heat for meat and vegetables, usually 400°F (200°C) or more, for brown edges and tender middles.', ['Dry the food and coat it lightly in oil.', 'Spread it out with space between pieces.', 'Turn once, halfway.', 'Rest meat for 5 to 15 minutes before cutting.'], 'A crowded tray steams. Use two trays.', 'maillard caramelization bake', /\broast/i],
  ['saute', 'Sauté', 'Quick cooking in a little fat over medium-high heat, moving the food often.', ['Heat the pan, then the fat, then add the food.', 'Cut pieces small and even.', 'Don’t fill the pan more than one layer deep.', 'Add garlic last, for 30 seconds, so it doesn’t burn.'], 'Listen for a steady sizzle.', 'sear stir-fry bloom', /\bsaut[eé]|soften the onion|fry the onion/i],
  ['sear', 'Sear', 'Browning the outside of food in a very hot pan. It builds flavor. It does not seal in juices, which is a myth.', ['Pat the food very dry.', 'Heat a heavy pan until the oil shimmers.', 'Lay the food in and leave it alone.', 'Turn when it lets go easily and is deep brown.'], 'If it sticks, it usually isn’t ready to turn.', 'maillard deglaze', /\b(sear|brown the (meat|beef|chicken|lamb|pork)|browned (all over|on all sides))/i],
  ['shallow-fry', 'Shallow fry', 'Frying in oil that comes partway up the food. Crisp like deep frying, with much less oil.', ['Pour in about 1/4 to 1/2 inch of oil.', 'Heat to about 350°F (175°C). A breadcrumb should sizzle at once.', 'Fry one side, then turn once.', 'Drain on a rack.'], 'Lay food in away from you so oil doesn’t splash at you.', 'deep-fry dehydration', /\bshallow[- ]fr|fry (for|until) .{0,30}(each side|golden)/i],
  ['simmer', 'Simmer', 'Cooking in liquid with small, steady bubbles, about 185 to 205°F (85 to 96°C). For soups, stews, beans and sauces.', ['Bring it to the boil, then turn it down.', 'Look for a few bubbles breaking at a time.', 'Skim foam if you want a clear broth.', 'Lid on keeps liquid in. Lid off thickens it.'], 'Boil to start, simmer to finish.', 'boil braise reduce', /\bsimmer/i],
  ['smoke', 'Smoke', 'Slow cooking with wood smoke, which adds aroma and color while low heat makes tough cuts tender.', ['Hold the smoker or grill at 225 to 275°F (107 to 135°C).', 'Keep the food away from direct flame.', 'Aim for thin, bluish smoke, not thick white.', 'Cook by thermometer, not by the clock.'], 'Only smoke outdoors, with wood meant for cooking.', 'char aroma gelation', /\b(smok(e|er|ing)\b(?!d paprika))/i],
  ['starch-slurry', 'Starch slurry', 'Cornstarch mixed with cold water, stirred into hot liquid to thicken it in seconds.', ['Mix equal parts cornstarch and cold water.', 'Stir the simmering sauce and pour it in slowly.', 'Bubble for about 1 minute until glossy.', 'About 1 tablespoon of cornstarch thickens 1 cup into a sauce.'], 'Never add dry cornstarch to hot liquid. It clumps.', 'gelation carbohydrate velvet', /\b(corn ?(starch|flour).{0,60}water|slurry)\b/i],
  ['steam', 'Steam', 'Cooking in hot water vapor. Gentle and quick, and food keeps its shape, color and more of its vitamins.', ['Bring an inch of water to the boil.', 'Set the food above it, not in it.', 'Cover with a tight lid.', 'Start checking vegetables after 3 minutes.'], 'Lift the lid away from you. Steam burns.', 'blanch microwave water', /\bsteam/i],
  ['stir-fry', 'Stir fry', 'Fast cooking of small pieces over the highest heat, always moving.', ['Cut everything and mix the sauce before you start.', 'Get the wok or pan very hot.', 'Cook the meat first and take it out.', 'Cook vegetables hardest to softest, then bring it all together with the sauce.'], 'Cook in batches. A cool pan stews the food.', 'velvet saute starch-slurry', /\bstir[- ]?fr/i],
  ['velvet', 'Velvet', 'Coating thin slices of meat in cornstarch before cooking so they stay silky and juicy. A classic of Chinese cooking.', ['Slice the meat thinly across the grain.', 'Mix with soy sauce, a little cornstarch and oil. Egg white is optional.', 'Rest for 15 to 30 minutes.', 'Cook quickly in hot oil or simmering water, then finish in the stir fry.'], 'It makes lean, cheap cuts tender.', 'stir-fry protein starch-slurry', /\b(corn ?(starch|flour)).{0,80}(chicken|beef|pork)|(chicken|beef|pork).{0,80}corn ?(starch|flour)/i],
];

const REACTION: Row[] = [
  ['caramelization', 'Caramelization', 'Sugar breaking down and browning in high heat. It turns from plainly sweet to nutty, toasty and a little bitter. Table sugar starts at around 320 to 340°F (160 to 170°C).', ['Use dry heat, since water holds the temperature down.', 'Go by color: pale gold is mild, deep amber is strong.', 'Take it off just before the color you want. It keeps cooking.', 'Add cream or butter carefully, because it will bubble up.'], 'It needs sugar and heat. No protein involved.', 'sweet maillard carbohydrate'],
  ['coagulation', 'Coagulation', 'Proteins unfolding and linking up as they heat, turning from liquid or soft to firm. It is why eggs set and meat firms up.', ['Cook eggs gently for soft curds.', 'Use a thermometer for meat: chicken 165°F (74°C), ground meat 160°F (71°C), whole cuts of beef and pork 145°F (63°C) with a 3 minute rest.', 'Warm eggs slowly with a little hot liquid before adding them to a soup.', 'Take food off early. The heat carries on.'], 'Too much heat squeezes water out, which makes food tough and dry.', 'protein poach'],
  ['dehydration', 'Dehydration', 'Water leaving food. The surface dries, and then it can crisp and brown.', ['Pat food dry with paper towels.', 'Salt vegetables like zucchini and squeeze out the water.', 'Leave space in the pan so steam can escape.', 'Leave chicken uncovered in the fridge overnight for crisp skin.'], 'Food won’t brown well until its surface is dry.', 'water maillard deep-fry'],
  ['emulsification', 'Emulsification', 'Mixing two things that don’t want to mix, like oil and water, into something smooth. Mayonnaise, vinaigrette and pan sauces are emulsions.', ['Start with an emulsifier, such as mustard, egg yolk or starchy pasta water.', 'Add the fat slowly while whisking.', 'Keep butter sauces warm, not boiling.', 'If it splits, whisk in a spoonful of water.'], 'Go slowly at first, then faster once it thickens.', 'fat water sour'],
  ['fermentation', 'Fermentation', 'Yeast or bacteria eating sugars and making acid, gas or alcohol. It gives us bread, yogurt, kimchi, soy sauce and beer.', ['Give bread dough time. A slow rise in the fridge tastes better.', 'Warmth speeds it up and cold slows it down.', 'Weigh salt carefully for fermented vegetables and follow a tested recipe.', 'Throw out anything fuzzy or that smells rotten.'], 'Time is an ingredient.', 'sour umami knead alcohol'],
  ['gelation', 'Gelation', 'Liquid getting trapped in a web of starch or gelatin and turning thick or set. It thickens gravy and gives stew its rich body.', ['Simmer flour or cornstarch until the sauce thickens and the raw taste goes.', 'Cook tough cuts slowly so their collagen turns to gelatin.', 'Cool a stew to see it. Good stock sets like jelly.', 'Save starchy pasta water for sauces.'], 'Thickening takes heat and a little time.', 'starch-slurry braise carbohydrate protein'],
  ['maillard', 'Maillard reaction', 'Protein and sugar reacting on a hot, dry surface to make hundreds of new flavors. It is the brown crust on steak, toast, cookies and roast coffee. It speeds up above about 280°F (140°C).', ['Dry the surface.', 'Use high heat and a hot pan.', 'Don’t crowd the pan.', 'Leave the food alone long enough to brown.'], 'Wet food can’t get much hotter than boiling water, so dry it first.', 'sear roast dehydration caramelization'],
];

const MOLECULE: Row[] = [
  ['alcohol', 'Alcohol', 'Dissolves flavors that water can’t and carries aromas to your nose. It boils at 173°F (78°C), lower than water.', ['Add wine early and let it bubble so the sharp edge goes.', 'Use it to deglaze.', 'Take the pan off the flame before you pour in spirits.', 'Some always stays behind, even after long cooking.'], 'A little helps aroma. Too much tastes harsh.', 'deglaze aroma fermentation', 'white wine,red wine,beer,mirin'],
  ['carbohydrate', 'Carbohydrate', 'Sugars, starches and fiber. Sugars sweeten and brown, starches thicken, and fiber gives vegetables their structure.', ['Rinse rice for separate grains.', 'Use starch to thicken sauces.', 'Cook vegetables until their fiber softens.', 'Watch sugary sauces, which burn fast.'], 'Starch drinks up water and swells as it cooks.', 'gelation caramelization sweet', 'white rice,russet potatoes,all-purpose flour,oats,sandwich bread,granulated sugar'],
  ['fat', 'Fat', 'Carries flavor, moves heat into food and adds richness. It gets far hotter than water, so it can brown and crisp.', ['Cook with neutral oil at high heat and finish with olive oil or butter.', 'If oil smokes, it is too hot. Take it off the heat.', 'Balance fat with acid.', 'Bloom spices in it.'], 'Fat carries flavors that water leaves behind.', 'bloom emulsification deep-fry', 'butter,olive oil,vegetable oil,avocados,bacon,heavy cream,salmon'],
  ['protein', 'Protein', 'Long, folded chains in meat, fish, eggs, dairy and beans. Heat, acid and salt unfold them and make them firm up.', ['Cook lean cuts quickly and stop on time.', 'Cook tough cuts low and slow.', 'Rest meat before slicing.', 'Slice across the grain for tender bites.'], 'Lean and quick, or tough and slow.', 'coagulation maillard brine', 'chicken breasts,sirloin steak,eggs,cod,firm tofu,black beans,greek yogurt'],
  ['water', 'Water', 'Most fresh food is mostly water. It keeps food juicy, but while it is on the surface it stops browning.', ['Dry food to brown it, and add water to soften it.', 'Cover the pan to keep water in. Uncover to drive it off.', 'Use a splash to rescue a sauce that is too thick.', 'Salt draws water out of vegetables.'], 'Controlling water is half of cooking.', 'dehydration steam reduce', 'cucumbers,zucchini,tomatoes,button mushrooms,spinach'],
];

const build = (section: SectionId, rows: Row[]): Lesson[] =>
  rows.map(([id, title, about, points, remember, see, find]) => ({
    id, section, title, about, points, remember,
    see: see.split(' '),
    recipes: find instanceof RegExp ? find : undefined,
    foods: typeof find === 'string' ? find.split(',') : undefined,
  }));

export const LESSONS: Lesson[] = [
  ...build('flavor', FLAVOR), ...build('taste', TASTE), ...build('technique', TECHNIQUE), ...build('reaction', REACTION), ...build('molecule', MOLECULE),
];
export const LESSON_BY_ID = new Map(LESSONS.map((l) => [l.id, l]));
