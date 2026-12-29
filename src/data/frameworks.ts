import type { RawRecipe } from '../types.ts';

/**
 * A framework is a dish as a set of parts with rough amounts. You choose what goes in
 * each part, and the method stays the same.
 */
export type Part = {
  name: string;
  /** Why it is there, and how much. */
  note: string;
  /** Most you can choose. 1 means pick one. */
  max: number;
  options: { measure: string; name: string }[];
};

export type Framework = {
  id: string;
  title: string;
  category: string;
  servings: number;
  minutes: number;
  about: string;
  ratio: string;
  parts: Part[];
  steps: string[];
  tips: string[];
  tools: string[];
  lessons: string[];
  /** Parts, by number, that name a variation: "Stir fry with shrimp and broccoli". */
  named: number[];
};

const part = (name: string, max: number, note: string, options: string): Part => ({
  name, max, note,
  options: options.split(';').map((o) => {
    const [measure, food] = o.split('|').map((x) => x.trim());
    return { measure, name: food };
  }),
});

export const FRAMEWORKS: Framework[] = [
  {
    id: 'stir-fry', title: 'Stir fry', category: 'Weeknight', servings: 2, minutes: 25,
    about: 'Small pieces, high heat and a glossy sauce. Use up whatever vegetables you have.',
    ratio: 'About 1 part protein to 2 parts vegetables, with 1/4 cup of sauce for two people.',
    parts: [
      part('Protein', 1, 'Slice it thinly so it cooks in minutes.', '12 oz | chicken thighs; 12 oz | flank steak; 12 oz | shrimp; 12 oz | pork tenderloin; 14 oz | firm tofu'),
      part('Vegetables', 3, 'Choose two or three. Mix something crunchy with something leafy.', '2 cups | broccoli; 1 | red bell peppers; 1 cup | snap peas; 1 | carrots; 1 cup | shiitake mushrooms; 2 cups | bok choy; 1 cup | green beans; 2 cups | napa cabbage'),
      part('Aromatics', 3, 'These go in for the last 30 seconds before the sauce.', '3 cloves | garlic; 1 tbsp | fresh ginger; 3 | green onions; 1 | red chilies'),
      part('Salty and savory', 1, 'The base of the sauce.', '3 tbsp | soy sauce; 2 tbsp | oyster sauce; 2 tbsp | hoisin sauce; 3 tbsp | black bean sauce'),
      part('Sweet or sour', 2, 'Balances the salt.', '1 tbsp | brown sugar; 1 tbsp | honey; 1 tbsp | rice vinegar; 1 | limes'),
      part('Thickener', 1, 'Makes the sauce cling.', '2 tsp | cornstarch'),
      part('Cooking oil', 1, 'Choose one that can take high heat.', '2 tbsp | canola oil; 2 tbsp | avocado oil'),
      part('Serve with', 1, 'Something plain to catch the sauce.', '3/4 cup | jasmine rice; 3/4 cup | brown rice; 6 oz | egg noodles; 6 oz | rice noodles'),
    ],
    steps: ['Start the rice or noodles first.', 'Cut the protein and vegetables into small, even pieces. Mix the sauce and thickener with 3 tablespoons of water.', 'Heat half the oil in a wok or large frying pan until it shimmers. Brown the protein until cooked through, then take it out.', 'Add the rest of the oil. Cook the vegetables from hardest to softest until just tender.', 'Stir in the aromatics for 30 seconds.', 'Return the protein, pour in the sauce and toss for 1 minute until glossy.'],
    tips: ['Cook in batches if the pan looks full.', 'Toss the sliced meat with a little extra cornstarch first to keep it silky.'],
    tools: ['Stovetop', 'Wok', 'Saucepan', 'Knife and cutting board', 'Mixing bowl'], lessons: ['stir-fry', 'velvet', 'starch-slurry'], named: [0, 1],
  },
  {
    id: 'grain-bowl', title: 'Grain bowl', category: 'Meal prep', servings: 2, minutes: 35,
    about: 'A warm base, a protein, something cooked, something raw and a punchy sauce. Great for lunches ahead.',
    ratio: 'Per bowl: 1 cup cooked grain, a palm of protein, 2 cups of vegetables and 2 tablespoons of sauce.',
    parts: [
      part('Grain', 1, 'Cook extra. It keeps for about 4 days in the fridge.', '3/4 cup | quinoa; 3/4 cup | brown rice; 3/4 cup | farro; 3/4 cup | couscous'),
      part('Protein', 1, 'Hot or cold both work.', '12 oz | chicken breasts; 10 oz | salmon; 1 can | chickpeas; 14 oz | firm tofu; 4 | eggs'),
      part('Roasted vegetable', 2, 'Adds sweetness and brown edges.', '1 | sweet potatoes; 2 cups | cauliflower; 2 cups | broccoli; 2 cups | brussels sprouts; 2 | carrots'),
      part('Raw and crunchy', 2, 'Keeps it fresh.', '1/2 | cucumbers; 1 cup | red cabbage; 1 cup | cherry tomatoes; 4 | radishes; 2 cups | arugula'),
      part('Sauce', 1, 'Thin with water or lemon until it drizzles.', '1/4 cup | tahini; 1/4 cup | greek yogurt; 1/4 cup | hummus; 3 tbsp | pesto; 2 tbsp | miso paste'),
      part('Acid', 1, 'Wakes everything up.', '1 | lemons; 1 | limes; 2 tbsp | red wine vinegar'),
      part('Topping', 2, 'Something rich or crunchy.', '1 | avocados; 1/4 cup | feta; 2 tbsp | sunflower seeds; 2 tbsp | almonds; 1/4 cup | kimchi'),
      part('Oil', 1, 'For roasting.', '1 1/2 tbsp | olive oil'),
    ],
    steps: ['Cook the grain as the packet says.', 'Heat the oven to 425°F (220°C). Toss the roasting vegetables with oil and salt and roast for 20 to 25 minutes.', 'Season and cook the protein. Chicken should reach 165°F (74°C).', 'Slice the raw vegetables.', 'Whisk the sauce with the acid and enough water to make it pourable. Taste for salt.', 'Build the bowls: grain, protein, vegetables, sauce, topping.'],
    tips: ['Pack the sauce separately if you are taking it to work.', 'Season each part, not just the sauce.'],
    tools: ['Stovetop', 'Oven', 'Saucepan', 'Baking tray', 'Knife and cutting board', 'Mixing bowl'], lessons: ['roast', 'texture', 'sour'], named: [1, 2],
  },
  {
    id: 'tacos', title: 'Tacos', category: 'Weeknight', servings: 3, minutes: 30,
    about: 'Something rich, something sharp, something crunchy and something creamy in a warm tortilla.',
    ratio: 'About 2 to 3 tablespoons of filling per small tortilla, and 3 tacos each.',
    parts: [
      part('Tortilla', 1, 'Warm them until they bend without cracking.', '9 | corn tortillas; 6 | flour tortillas; 9 | taco shells'),
      part('Filling', 1, 'The main event.', '1 lb | ground beef; 1 lb | chicken thighs; 1 lb | skirt steak; 1 lb | cod; 1 lb | shrimp; 2 cans | black beans; 1 lb | ground turkey'),
      part('Seasoning', 2, 'Bloom it in the fat.', '2 tbsp | taco seasoning; 1 tbsp | chili powder; 2 tsp | cumin; 1 tsp | smoked paprika'),
      part('Crunch', 2, 'Raw and cold against the hot filling.', '2 cups | green cabbage; 2 cups | romaine lettuce; 1/2 | white onions; 4 | radishes'),
      part('Sharp', 2, 'Cuts through the richness.', '1/2 cup | fresh salsa; 1/4 cup | pickles; 2 | limes; 1/2 cup | salsa verde'),
      part('Creamy', 2, 'Cools the heat.', '1 | avocados; 1/3 cup | sour cream; 1/2 cup | queso fresco; 1/2 cup | cheddar'),
      part('Finish', 2, 'Fresh aroma at the end.', '1/2 cup | fresh cilantro; 1 | jalapeños; 1 tbsp | hot sauce'),
      part('Oil', 1, 'For the pan.', '1 tbsp | avocado oil; 1 tbsp | vegetable oil'),
    ],
    steps: ['Slice the crunchy and fresh toppings. Put them out in small bowls.', 'Heat the oil in a large frying pan over medium-high heat. Brown the filling.', 'Add the seasoning and a splash of water. Cook until the filling is done and saucy.', 'Warm the tortillas in a dry pan for 30 seconds a side. Keep them in a towel.', 'Fill, then finish with something sharp, something creamy and something fresh.'],
    tips: ['Season whole cuts, sear them, then slice across the grain.', 'Quick-pickled red onion is worth the 30 minutes.'],
    tools: ['Stovetop', 'Frying pan', 'Knife and cutting board', 'Mixing bowl'], lessons: ['bloom', 'sour', 'pickle'], named: [1],
  },
  {
    id: 'sheet-pan', title: 'Sheet pan dinner', category: 'Weeknight', servings: 3, minutes: 45,
    about: 'Everything on one tray. The trick is starting the slow things first.',
    ratio: '1 1/2 lb protein to 2 lb vegetables, with 3 tablespoons of oil.',
    parts: [
      part('Protein', 1, 'Similar-sized pieces cook evenly.', '1.5 lb | chicken thighs; 1.5 lb | chicken drumsticks; 1 lb | salmon; 1 lb | italian sausage; 1.5 lb | pork chops'),
      part('Slow vegetable', 2, 'Goes in first.', '1 lb | baby potatoes; 1 lb | sweet potatoes; 4 | carrots; 3 cups | butternut squash'),
      part('Quick vegetable', 2, 'Goes in for the last 15 minutes.', '8 oz | asparagus; 2 | red bell peppers; 2 cups | broccoli; 1 | zucchini; 1 | red onions; 8 oz | green beans'),
      part('Fat', 1, 'Helps everything brown.', '3 tbsp | olive oil; 3 tbsp | avocado oil'),
      part('Seasoning', 2, 'Be generous.', '1 tbsp | italian seasoning; 2 tsp | smoked paprika; 1 tbsp | cajun seasoning; 2 tsp | garlic powder; 1 tbsp | dijon mustard'),
      part('Finish', 2, 'Add after it comes out.', '1 | lemons; 1/4 cup | parmesan; 1/4 cup | fresh parsley; 1/4 cup | feta'),
    ],
    steps: ['Heat the oven to 425°F (220°C) with the tray inside.', 'Cut slow vegetables into 1 inch pieces. Toss with half the oil, salt and seasoning, and roast for 15 minutes.', 'Season the protein with the rest. Add it to the tray. If using salmon, wait and add it with the quick vegetables.', 'After 10 to 15 minutes, add the quick vegetables. Roast for about 15 minutes more.', 'Check the protein: chicken and poultry sausage 165°F (74°C), pork sausage 160°F (71°C), pork chops and salmon 145°F (63°C).', 'Finish with something bright and serve from the tray.'],
    tips: ['Use two trays if food is touching.', 'Heating the tray first helps the bottoms brown.'],
    tools: ['Oven', 'Baking tray', 'Knife and cutting board', 'Mixing bowl'], lessons: ['roast', 'maillard', 'caramelization'], named: [0, 1],
  },
  {
    id: 'curry', title: 'Weeknight curry', category: 'Comfort', servings: 4, minutes: 40,
    about: 'Aromatics, spice, something to simmer and a creamy sauce. Not one country’s dish, but a pattern many share.',
    ratio: '1 lb of protein to 3 cups of sauce, and 2 tablespoons of spice.',
    parts: [
      part('Protein', 1, 'Thighs and chickpeas are hard to overcook.', '1 lb | chicken thighs; 1 lb | lamb shoulder; 1 lb | shrimp; 2 cans | chickpeas; 14 oz | firm tofu; 8 oz | paneer'),
      part('Aromatics', 3, 'Cook the onion until it is golden.', '1 | yellow onions; 4 cloves | garlic; 1 tbsp | fresh ginger; 1 | jalapeños'),
      part('Spice', 2, 'Bloom it in the oil.', '2 tbsp | curry powder; 1 tbsp | garam masala; 3 tbsp | red curry paste; 3 tbsp | green curry paste; 1 tsp | turmeric; 2 tsp | cumin'),
      part('Tomato or tang', 1, 'Gives body and sharpness.', '1 can | canned diced tomatoes; 2 tbsp | tomato paste; 1 tbsp | tamarind paste'),
      part('Creamy', 1, 'Softens the spice.', '1 can | coconut milk; 1/2 cup | heavy cream; 3/4 cup | plain yogurt'),
      part('Vegetables', 2, 'Add greens at the very end.', '3 cups | spinach; 2 cups | cauliflower; 1 cup | frozen peas; 1 | red bell peppers; 2 | yukon gold potatoes'),
      part('Oil', 1, 'For the onions and spices.', '2 tbsp | vegetable oil; 2 tbsp | coconut oil; 2 tbsp | butter'),
      part('Serve with', 1, 'To soak up the sauce.', '1 1/4 cups | basmati rice; 1 1/4 cups | jasmine rice; 4 | pita bread'),
    ],
    steps: ['Start the rice, if using.', 'Cook the onion in the oil over medium heat for 8 to 10 minutes, until golden. Add the other aromatics for 1 minute.', 'Stir in the spices for 1 minute, until they smell strong.', 'Add the tomato or tang and scrape the pan. Cook until thick.', 'Add the protein and any firm vegetables with the creamy part and a cup of water. Simmer gently until cooked: about 20 minutes for chicken, 90 for lamb shoulder, 4 for shrimp.', 'Stir in quick greens. Taste for salt and finish with lemon or lime.'],
    tips: ['Stir yogurt in off the heat so it doesn’t split.', 'It tastes better the next day.'],
    tools: ['Stovetop', 'Large pot', 'Saucepan', 'Knife and cutting board'], lessons: ['bloom', 'simmer', 'aroma'], named: [0, 5],
  },
  {
    id: 'soup', title: 'Hearty soup', category: 'Comfort', servings: 4, minutes: 45,
    about: 'Build a base, add liquid, simmer, then brighten. Leave it chunky or blend it smooth.',
    ratio: '1 lb of vegetables to 6 cups of liquid.',
    parts: [
      part('Base', 3, 'Cook these slowly. This is where the flavor starts.', '1 | yellow onions; 2 | carrots; 2 | celery; 1 | leeks; 4 cloves | garlic'),
      part('Main vegetable', 2, 'The star.', '1 lb | butternut squash; 1 | cauliflower; 1 lb | russet potatoes; 8 oz | cremini mushrooms; 1 can | canned diced tomatoes; 4 cups | kale'),
      part('Body', 1, 'Makes it a meal.', '1 cup | red lentils; 1 can | cannellini beans; 1 cup | orzo; 12 oz | chicken thighs; 3/4 cup | farro'),
      part('Liquid', 1, 'Good stock helps, but water works with enough salt.', '6 cups | chicken stock; 6 cups | vegetable stock; 6 cups | beef stock'),
      part('Umami', 1, 'One spoonful adds depth.', '2 tbsp | tomato paste; 1 tbsp | soy sauce; 1 tbsp | miso paste; 1/4 cup | parmesan'),
      part('Herbs', 2, 'Tough ones early, soft ones late.', '1 tsp | dried thyme; 2 | bay leaves; 1/4 cup | fresh parsley; 2 tbsp | fresh dill'),
      part('Finish', 2, 'Acid or richness at the end.', '1 | lemons; 1 tbsp | red wine vinegar; 1/4 cup | heavy cream; 2 tbsp | pesto'),
      part('Fat', 1, 'For the base.', '2 tbsp | olive oil; 2 tbsp | butter'),
    ],
    steps: ['Chop the base and cook it in the fat with a pinch of salt for 10 minutes, until soft.', 'Stir in the umami for 1 minute. If using miso or parmesan, save it for the end.', 'Add the main vegetable, body, tough herbs and liquid.', 'Simmer until everything is tender, 20 to 40 minutes. Chicken should reach 165°F (74°C), then shred it.', 'Blend all, some or none of it.', 'Stir in the finish and soft herbs. Taste for salt and acid.'],
    tips: ['Too thin? Mash some of the vegetables against the pot.', 'Pasta keeps drinking the liquid, so cook it separately if you want leftovers.'],
    tools: ['Stovetop', 'Large pot', 'Knife and cutting board'], lessons: ['simmer', 'umami', 'saute'], named: [1, 2],
  },
  {
    id: 'fried-rice', title: 'Fried rice', category: 'Weeknight', servings: 2, minutes: 20,
    about: 'The best use of leftover rice. Cold, dry grains fry. Fresh, wet ones steam.',
    ratio: '4 cups cooked rice, 2 eggs, 1 1/2 cups of extras and 2 tablespoons of sauce.',
    parts: [
      part('Rice', 1, 'Cook it ahead and chill it. The amount here is uncooked.', '1 1/4 cups | jasmine rice; 1 1/4 cups | white rice; 1 1/4 cups | brown rice'),
      part('Egg', 1, 'Scrambled first, folded in last.', '2 | eggs'),
      part('Protein', 1, 'Leftovers are ideal.', '6 oz | ham; 6 oz | shrimp; 6 oz | rotisserie chicken; 4 | bacon; 6 oz | firm tofu; 1 cup | edamame'),
      part('Vegetables', 3, 'Dice them small.', '3/4 cup | frozen peas; 1 | carrots; 1/2 cup | frozen corn; 1 cup | green cabbage; 1 cup | kimchi'),
      part('Aromatics', 3, 'Whites early, greens at the end.', '3 | green onions; 3 cloves | garlic; 2 tsp | fresh ginger'),
      part('Sauce', 2, 'Pour it around the edge of the pan.', '2 tbsp | soy sauce; 1 tbsp | oyster sauce; 1 tbsp | gochujang; 1 tbsp | sriracha'),
      part('Oil', 2, 'Neutral oil to fry, sesame to finish.', '2 tbsp | canola oil; 1 tsp | sesame oil'),
    ],
    steps: ['Break up the cold rice with your hands.', 'Scramble the eggs in a little oil over high heat, then take them out.', 'Cook the protein and firm vegetables until browned and hot.', 'Add the aromatics for 30 seconds.', 'Add the rest of the oil and the rice. Press it flat, leave it for a minute, then toss. Repeat until some grains are crisp.', 'Stir in the sauce, eggs and green onion.'],
    tips: ['Chill cooked rice within 1 hour and use it within a day or so, because rice left warm can make you ill.', 'No leftover rice? Spread fresh rice on a tray and chill it for 30 minutes.'],
    tools: ['Stovetop', 'Wok', 'Saucepan', 'Knife and cutting board'], lessons: ['stir-fry', 'dehydration', 'maillard'], named: [2, 3],
  },
  {
    id: 'frittata', title: 'Frittata', category: 'Breakfast', servings: 4, minutes: 30,
    about: 'A baked omelette that takes any cooked vegetable, cheese or leftover you have.',
    ratio: '8 eggs, 1/3 cup dairy, 2 cups of cooked fillings and 3/4 cup of cheese.',
    parts: [
      part('Eggs', 1, 'The base.', '8 | eggs'),
      part('Dairy', 1, 'The richer it is, the more tender the eggs.', '1/3 cup | heavy cream; 1/3 cup | milk; 1/3 cup | greek yogurt'),
      part('Vegetables', 2, 'Cook them first so they don’t leak water.', '3 cups | spinach; 1 cup | cremini mushrooms; 1 | red bell peppers; 1 | zucchini; 1 cup | asparagus; 1 cup | cherry tomatoes'),
      part('Something savory', 1, 'Optional but good.', '4 | bacon; 4 oz | italian sausage; 4 oz | ham; 3 oz | smoked salmon'),
      part('Onion', 1, 'Cook until soft.', '1/2 | yellow onions; 2 | shallots; 4 | green onions; 1 | leeks'),
      part('Cheese', 1, 'Half inside, half on top.', '3/4 cup | cheddar; 3/4 cup | feta; 3/4 cup | goat cheese; 3/4 cup | swiss cheese'),
      part('Herbs', 1, 'Fresh and soft.', '2 tbsp | chives; 2 tbsp | fresh basil; 2 tbsp | fresh dill'),
      part('Fat', 1, 'For the pan.', '1 tbsp | olive oil; 1 tbsp | butter'),
    ],
    steps: ['Heat the oven to 375°F (190°C).', 'Whisk the eggs, dairy, half the cheese and 3/4 teaspoon of salt.', 'In a 10 inch oven-safe pan, cook the savory part and onion, then the vegetables, until any water is gone.', 'Pour in the eggs. Stir once, then leave over medium heat for 2 minutes until the edge sets.', 'Top with the rest of the cheese. Bake for 12 to 15 minutes, until the middle just stops wobbling.', 'Rest for 5 minutes, add herbs and slice.'],
    tips: ['Good hot, warm or cold for up to 4 days.', 'Check that your pan’s handle can go in the oven.'],
    tools: ['Oven', 'Stovetop', 'Frying pan', 'Mixing bowl', 'Whisk', 'Knife and cutting board'], lessons: ['coagulation', 'saute', 'water'], named: [2, 5],
  },
  {
    id: 'pasta', title: 'Pan sauce pasta', category: 'Weeknight', servings: 4, minutes: 25,
    about: 'The sauce comes together in the pan while the pasta boils. Starchy water ties it together.',
    ratio: '1 lb of pasta, 1/4 cup of fat, 1 cup of pasta water and 1 cup of cheese.',
    parts: [
      part('Pasta', 1, 'Long shapes for smooth sauces, short ones for chunky.', '1 lb | spaghetti; 1 lb | penne; 1 lb | fusilli'),
      part('Fat', 2, 'The start of the sauce.', '1/4 cup | olive oil; 3 tbsp | butter; 4 oz | pancetta'),
      part('Aromatics', 2, 'Low heat, so the garlic doesn’t burn.', '5 cloves | garlic; 2 | shallots; 1/2 tsp | red pepper flakes; 4 | anchovies'),
      part('Main', 2, 'What it is about.', '2 cups | cherry tomatoes; 8 oz | cremini mushrooms; 3 cups | kale; 12 oz | italian sausage; 12 oz | shrimp; 1 can | crushed tomatoes; 1 | broccoli'),
      part('Cheese', 1, 'Add it off the heat so it melts smoothly.', '1 cup | parmesan; 1 cup | pecorino; 3/4 cup | ricotta; 4 oz | goat cheese'),
      part('Finish', 2, 'Fresh or sharp.', '1 | lemons; 1/2 cup | fresh basil; 1/4 cup | fresh parsley; 1/2 cup | panko breadcrumbs'),
    ],
    steps: ['Boil a big pot of salted water. Cook the pasta for 2 minutes less than the packet says.', 'Meanwhile, cook the main in the fat until browned.', 'Turn the heat down and add the aromatics for 1 minute.', 'Scoop out 1 1/2 cups of pasta water, then drain the pasta.', 'Add the pasta and 1 cup of the water to the pan. Toss over medium heat for 2 minutes, until the sauce clings.', 'Take off the heat and toss in the cheese and finish. Loosen with more water if needed.'],
    tips: ['Never rinse the pasta. The starch is what makes the sauce.', 'Take shrimp out once pink and add it back at the end.'],
    tools: ['Stovetop', 'Large pot', 'Frying pan', 'Knife and cutting board', 'Sieve or colander'], lessons: ['emulsification', 'boil', 'gelation'], named: [3],
  },
  {
    id: 'big-salad', title: 'Big salad', category: 'Fresh', servings: 2, minutes: 20,
    about: 'A salad that counts as dinner has leaves, protein, crunch, something creamy and a dressing you like.',
    ratio: '3 cups of leaves, a palm of protein and 2 tablespoons of dressing each.',
    parts: [
      part('Leaves', 2, 'Mix soft and crisp.', '1 | romaine lettuce; 6 cups | mixed greens; 4 cups | kale; 4 cups | arugula'),
      part('Protein', 1, 'Warm protein on cold leaves is lovely.', '12 oz | chicken breasts; 2 cans | canned tuna; 12 oz | sirloin steak; 4 | eggs; 1 can | chickpeas; 8 oz | salmon'),
      part('Vegetables and fruit', 3, 'For color and bite.', '1 | cucumbers; 1 cup | cherry tomatoes; 1 | carrots; 1/4 | red onions; 1 | apples; 1 cup | strawberries; 1 cup | corn'),
      part('Creamy', 1, 'Rounds out the acid.', '1 | avocados; 1/2 cup | feta; 1/2 cup | goat cheese; 1/3 cup | blue cheese'),
      part('Crunch', 1, 'Add right before eating.', '1/4 cup | walnuts; 1/4 cup | almonds; 1/4 cup | sunflower seeds; 1 cup | tortilla chips; 2 slices | sourdough'),
      part('Dressing', 1, 'Or make the vinaigrette framework.', '1/4 cup | vinaigrette dressing; 1/4 cup | ranch dressing; 3 tbsp | olive oil'),
      part('Acid', 1, 'If you are using plain oil.', '1 | lemons; 1 tbsp | balsamic vinegar; 1 tbsp | red wine vinegar'),
    ],
    steps: ['Wash the leaves and dry them very well.', 'Season and cook the protein. Rest it, then slice.', 'Cut the vegetables. Rub kale with a little oil and salt to soften it.', 'Toss the leaves and vegetables with the dressing and a pinch of salt.', 'Top with the protein, creamy part and crunch.'],
    tips: ['Wet leaves make dressing slide off.', 'Salt the salad itself. It makes a big difference.'],
    tools: ['Stovetop', 'Frying pan', 'Knife and cutting board', 'Mixing bowl'], lessons: ['texture', 'bitter', 'emulsification'], named: [1, 3],
  },
  {
    id: 'braise', title: 'Slow braise', category: 'Comfort', servings: 6, minutes: 200,
    about: 'Turns the cheapest, toughest cuts into the most tender dinner of the week. Mostly waiting.',
    ratio: '3 lb of meat, 1 lb of vegetables and 2 to 3 cups of liquid.',
    parts: [
      part('Meat', 1, 'Pick a tough cut with some fat. Lean cuts dry out.', '3 lb | chuck roast; 3 lb | short ribs; 3 lb | pork shoulder; 3 lb | lamb shoulder; 3 lb | brisket; 3 lb | chicken thighs'),
      part('Aromatics', 3, 'They melt into the sauce.', '2 | yellow onions; 3 | carrots; 2 | celery; 6 cloves | garlic'),
      part('Umami', 1, 'Brown it in the pot.', '3 tbsp | tomato paste; 2 tbsp | soy sauce; 4 | anchovies; 2 tbsp | miso paste'),
      part('Acid or wine', 1, 'To deglaze.', '1 1/2 cups | red wine; 1 bottle | beer; 1 can | canned diced tomatoes; 2 tbsp | balsamic vinegar'),
      part('Liquid', 1, 'Halfway up the meat, no more.', '2 cups | beef stock; 2 cups | chicken stock'),
      part('Herbs and spice', 2, 'Sturdy ones for long cooking.', '4 sprigs | fresh thyme; 2 | bay leaves; 2 sprigs | fresh rosemary; 1 tbsp | smoked paprika; 1 tbsp | cumin'),
      part('Fat', 1, 'For browning.', '2 tbsp | vegetable oil'),
      part('Serve with', 1, 'Something soft for the sauce.', '2 lb | yukon gold potatoes; 1 1/2 cups | grits; 1 lb | egg noodles'),
    ],
    steps: ['Heat the oven to 325°F (165°C). Dry and salt the meat.', 'Brown it well on all sides in a heavy, oven-safe pot. Take it out.', 'Cook the aromatics for 8 minutes, then the umami for 2.', 'Pour in the acid or wine and scrape up the brown bits. Let it bubble for 3 minutes.', 'Add the liquid, herbs and meat. Cover and cook in the oven until a fork slides in easily: about 1 hour for chicken thighs, 2 1/2 to 3 1/2 for beef, pork or lamb.', 'Skim the fat. Simmer the sauce to thicken it, then taste for salt and acid.'],
    tips: ['Even better made the day before.', 'If the meat is still tough, it needs more time, not less.'],
    tools: ['Oven', 'Stovetop', 'Large pot', 'Knife and cutting board'], lessons: ['braise', 'sear', 'deglaze'], named: [0],
  },
  {
    id: 'vinaigrette', title: 'Vinaigrette', category: 'Sauce', servings: 6, minutes: 5,
    about: 'Learn this once and you never need to buy dressing again.',
    ratio: '3 parts oil to 1 part acid. Go to 2 to 1 if you like it sharp.',
    parts: [
      part('Oil', 1, 'Three parts.', '1/2 cup | olive oil; 1/2 cup | avocado oil'),
      part('Acid', 1, 'One part.', '3 tbsp | lemon juice; 3 tbsp | red wine vinegar; 3 tbsp | balsamic vinegar; 3 tbsp | rice vinegar; 3 tbsp | apple cider vinegar'),
      part('Emulsifier', 1, 'Holds the oil and acid together.', '2 tsp | dijon mustard; 1 tbsp | tahini; 1 tbsp | mayonnaise; 1 tbsp | miso paste'),
      part('Sweet', 1, 'Just enough to soften the edge.', '1 tsp | honey; 1 tsp | maple syrup'),
      part('Aromatics', 2, 'Let them sit in the acid for 5 minutes first.', '1 | shallots; 1 clove | garlic; 1 tbsp | chives; 1 tbsp | fresh dill; 1 tsp | dried oregano'),
    ],
    steps: ['Mix the aromatics and acid with 1/2 teaspoon of salt. Wait for 5 minutes.', 'Whisk in the emulsifier and the sweet part.', 'Whisk in the oil in a thin stream until creamy. Or shake it all in a jar.', 'Taste it on a leaf, not a spoon, and adjust.'],
    tips: ['Keeps for about a week in the fridge, or 3 days with fresh garlic.', 'Shake again before using.'],
    tools: ['Mixing bowl', 'Whisk', 'Knife and cutting board'], lessons: ['emulsification', 'sour', 'fat'], named: [1],
  },
];

export const FRAMEWORK_BY_ID = new Map(FRAMEWORKS.map((f) => [f.id, f]));

/** Chosen option numbers for each part, by part number. */
export type Choices = number[][];

/** A sensible starting version: the first option of each part, or the first two where several are allowed. */
export const defaultChoices = (f: Framework): Choices => f.parts.map((p) => (p.max === 1 || p.options.length === 1 ? [0] : [0, 1]));

/** Turns choices into a normal recipe, so it gets macros, planning, groceries and cook mode. */
export function toRecipe(f: Framework, choices: Choices, id: string, title?: string): RawRecipe {
  const picked = f.parts.flatMap((p, i) => (choices[i] ?? []).map((o) => p.options[o]).filter(Boolean));
  return {
    id, title: title ?? f.title, category: f.category, servings: f.servings, minutes: f.minutes,
    ingredients: [...picked.map((o) => ({ ...o })), { measure: 'to taste', name: 'salt' }],
    steps: f.steps, tools: f.tools, source: 'variation', framework: f.id,
  };
}
