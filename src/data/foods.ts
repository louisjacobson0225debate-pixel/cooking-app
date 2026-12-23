/**
 * Approximate nutrition per 100 g. Rounded, typical values: good for comparing meals,
 * not for medical use.
 *
 * Each line: pantry item | names it matches | kcal,protein,carbs,fat | grams each | grams per cup
 * "Pantry item" is what you tick on My kitchen, so several foods can share one.
 */
const TABLE = `
chicken|chicken breast,chicken breasts|120,22.5,0,2.6|175|140
chicken|chicken thigh,chicken thighs,chicken leg,chicken legs,chicken drumstick,chicken drumsticks,chicken|175,19,0,11|130|140
chicken|whole chicken|215,18.6,0,15|1300|140
ground beef|ground beef,minced beef,beef mince,lean minced beef,mince|215,18.6,0,15|250|225
beef|beef,chuck roast,beef brisket,braising steak,stewing beef,beef fillet,beef shin,steak,sirloin steak,rump steak,flank steak|190,21,0,11|225|225
beef|beef kidney,ox kidney|100,17,0.3,3|200|225
pork|pork,pork shoulder,pork belly,pork chop,pork chops,pork loin,pork tenderloin,minced pork,ground pork,pork mince|220,18,0,16|170|225
bacon|bacon,streaky bacon,pancetta,lardons,bacon lardons|400,13,1,38|20|200
ham|ham,jamón ibérico,parma ham,prosciutto|145,19,1.5,6|25|140
sausage|sausage,sausages,italian sausage,chorizo,kielbasa,andouille sausage|310,15,3,27|75|140
lamb|lamb,lamb mince,minced lamb,lamb leg,lamb shoulder,lamb loin chops,lamb kidney,goat meat|235,17.5,0,18|150|225
duck|duck,duck legs,duck breast|210,18,0,15|250|140
turkey|turkey,turkey mince,ground turkey,turkey breast|140,20,0,7|200|225
salmon|salmon,smoked salmon,salmon fillet,salmon fillets|205,20.5,0,13|150|200
tuna|tuna,canned tuna,tinned tuna|116,26,0,1|145|150
white fish|white fish,trout,trout fillets,cod,barramundi,haddock,white fish fillets,monkfish,tilapia,sea bass,red snapper,halibut,pollock,fish|85,18.5,0,1|150|200
shrimp|shrimp,shrimps,prawns,prawn,king prawns,raw king prawns,tiger prawns|90,20,0.5,1|12|145
mussels|mussels,clams,squid,scallops,oysters|85,14,4,2|15|150
sardines and anchovies|anchovies,anchovy,anchovy fillet,anchovy fillets,sardines,mackerel,kipper|200,24,0,11|5|150
eggs|egg,egg wash,eggs,free-range eggs,beaten egg,free-range egg|143,12.6,0.7,9.5|50|240
eggs|egg yolk,egg yolks|322,16,3.6,26.5|18|240
eggs|egg white,egg whites|52,11,0.7,0.2|33|240
tofu|tofu,firm tofu,silken tofu|125,13,2.5,7.5|350|250
milk|milk,whole milk,semi-skimmed milk,skimmed milk|61,3.2,4.8,3.3|0|244
buttermilk|buttermilk|45,3.3,4.8,1.5|0|244
cream|cream,heavy cream,double cream,whipping cream,single cream,clotted cream,fresh cream|340,2.8,2.8,36|0|238
sour cream|sour cream,creme fraiche,crème fraîche,crème fraiche|200,2.5,4.5,19|0|230
yogurt|yogurt,yoghurt,natural yoghurt,plain yogurt,full fat yogurt|61,3.5,4.7,3.3|0|245
yogurt|greek yogurt,greek yoghurt|95,9,4,5|0|245
butter|butter,unsalted butter,salted butter,ghee|717,0.9,0.1,81|0|227
butter|margarine,lard,suet,shortening|750,0.2,0.5,83|0|205
cheddar|cheddar,cheddar cheese,cheese,grated cheese,shredded cheese,gruyere,gruyère,monterey jack,colby jack cheese,cheese curds,brie,manchego,queso fresco,gouda|400,24,2.5,33|28|113
mozzarella|mozzarella,mozzarella balls,shredded mozzarella|280,22,2.5,21|125|113
parmesan|parmesan,parmesan cheese,parmigiano-reggiano,pecorino,grana padano|400,36,4,27|0|90
feta|feta,feta cheese,goats cheese,goat cheese,halloumi|270,15,4,22|200|150
cream cheese|cream cheese,mascarpone|345,6,5,34|0|232
ricotta|ricotta,cottage cheese,paneer|170,11,4,12|0|246
rice|rice,basmati rice,long grain rice,white rice,jasmine rice,brown rice,arborio rice,sushi rice,paella rice|360,7,79,0.7|0|185
pasta|pasta,spaghetti,penne,penne rigate,macaroni,fettuccine,linguine,linguine pasta,farfalle,bowtie pasta,rigatoni,lasagne sheets,lasagna,lasagna sheets,tagliatelle,pappardelle pasta,orzo|365,13,74,1.5|18|100
noodles|noodles,egg noodles,rice noodles,udon noodles,ramen noodles,rice stick noodles,rice vermicelli,soba noodles|355,9,75,2|90|100
couscous|couscous,bulgur wheat,bulgur|375,12.8,77,0.6|0|173
quinoa|quinoa|368,14,64,6|0|170
oats|oats,rolled oats,porridge oats,oatmeal|385,13.5,67,6.5|0|85
flour|flour,plain flour,all purpose flour,all-purpose flour,self-raising flour,bread flour,wholemeal flour,strong white bread flour|364,10.3,76,1|0|125
cornstarch|cornstarch,corn flour,cornflour,potato starch,starch,tapioca|381,0.3,91,0.1|0|128
cornmeal|cornmeal,polenta,semolina|362,8,77,3.5|0|157
bread|bread,white bread,crusty bread,sourdough,baguette,naan,naan bread,pita bread,bread rolls,buns,burger buns,english muffins,brioche|265,9,49,3.2|45|45
breadcrumbs|breadcrumbs,bread crumbs,panko breadcrumbs|390,13,72,5|0|100
tortillas|tortilla,tortillas,flour tortilla,flour tortillas,corn tortillas,taco shells|300,8,50,8|45|50
puff pastry|puff pastry,shortcrust pastry,filo pastry,phyllo dough,pastry,pie crust|480,6.5,42,32|320|150
potatoes|potato,potatoes,floury potatoes,small potatoes,baby potatoes,new potatoes,charlotte potatoes|77,2,17.5,0.1|175|150
sweet potatoes|sweet potato,plantain,breadfruit,cassava,yuca,sweet potatoes,yam|86,1.6,20,0.1|150|133
onions|onion,onions,red onion,red onions,white onion,yellow onion,brown onion,spanish onion|40,1.1,9.3,0.1|130|160
onions|shallot,shallots,challots|72,2.5,17,0.1|30|160
green onions|green onion,green onions,spring onion,spring onions,scallions,scallion,chives|32,1.8,7.3,0.2|15|100
leeks|leek,leeks|61,1.5,14,0.3|150|90
garlic|garlic,garlic clove,garlic cloves,minced garlic,clove garlic|149,6.4,33,0.5|4|136
ginger|ginger,root ginger,fresh ginger,ginger paste|80,1.8,18,0.8|15|96
carrots|carrot,carrots|41,0.9,9.6,0.2|70|125
celery|celery,celery stick,celery sticks|16,0.7,3,0.2|45|100
bell peppers|red pepper,green pepper,yellow pepper,bell pepper,bell peppers,peppers,red bell pepper,red peppers,green bell pepper|28,1,6,0.3|130|150
chilies|chili,chilli,chillies,red chilli,red chillies,green chilli,green chillies,chilies,jalapeno,jalapeño,green chili,red chili,scotch bonnet,thai green chilli|40,1.9,8.8,0.4|15|100
tomatoes|tomato,tomatoes,plum tomatoes,cherry tomatoes,grape tomatoes,baby plum tomatoes|18,0.9,3.9,0.2|110|180
canned tomatoes|canned tomatoes,chopped tomatoes,tinned tomatoes,tinned tomatos,enchilada sauce,crushed tomatoes,diced tomatoes,passata,tomato sauce|28,1.3,5.5,0.2|400|240
tomato paste|tomato paste,tomato puree,tomato purée,sun-dried tomatoes|85,4.3,19,0.5|0|262
broccoli|broccoli,tenderstem broccoli|34,2.8,6.6,0.4|300|90
cauliflower|cauliflower|25,1.9,5,0.3|575|107
cabbage|cabbage,red cabbage,savoy cabbage,brussels sprouts,bok choy,bean sprouts,mung bean sprouts,bamboo shoot,fennel,fennel bulb,celeriac,pak choi,sauerkraut|27,1.4,6,0.1|700|89
spinach|spinach,baby spinach|23,2.9,3.6,0.4|0|30
lettuce|lettuce,romaine lettuce,salad leaves,rocket,arugula,iceberg lettuce,watercress|16,1.2,3,0.2|400|40
kale|kale,collard greens,swiss chard|42,3.5,6,1|0|65
mushrooms|mushroom,mushrooms,chestnut mushrooms,button mushrooms,shiitake mushrooms,wild mushrooms|22,3.1,3.3,0.3|18|75
zucchini|zucchini,courgette,courgettes|17,1.2,3.1,0.3|200|124
eggplant|eggplant,aubergine,egg plants,eggplants|25,1,6,0.2|350|82
cucumber|cucumber,cucumbers|15,0.7,3.6,0.1|300|104
squash|butternut squash,squash,pumpkin|40,1,10,0.1|900|140
corn|corn,sweetcorn,corn kernels|90,3.2,19,1.3|100|155
peas|peas,frozen peas,petite peas,sugar snap peas,snow peas|80,5.4,14,0.4|0|145
green beans|green beans,french beans,runner beans,asparagus,okra|31,1.8,7,0.2|6|110
avocado|avocado,avocados|160,2,8.5,14.7|150|150
beetroot|beetroot,beets,turnip,turnips,swede,parsnip,parsnips,radish,daikon|45,1.3,10,0.2|120|135
chickpeas|chickpeas,chick peas,garbanzo beans|140,7.5,22,2.5|240|165
lentils|lentils,red lentils,green lentils,french lentils,brown lentils|350,24,62,1.5|0|190
beans|beans,soya bean,kidney beans,black beans,cannellini beans,haricot beans,butter beans,pinto beans,borlotti beans,white beans,refried beans,baked beans|115,7.5,20,0.6|240|175
lemon|lemon,lemons|29,1.1,9,0.3|60|210
lemon|lemon juice,juice of lemon|22,0.4,7,0.2|45|244
lime|lime,limes,lime juice|28,0.5,9,0.2|45|244
orange|orange,oranges,orange juice|47,0.9,11.5,0.1|130|240
apples|apple,apples,braeburn apples,bramley apples|52,0.3,14,0.2|180|120
bananas|banana,bananas|89,1.1,23,0.3|118|150
berries|berries,strawberries,cranberry,rhubarb,figs,raspberries,blueberries,blackberries,cherries,redcurrants|50,0.9,12,0.4|0|145
pineapple|pineapple,papaya,green papaya,mango,peaches,pears,pear,apricot|55,0.6,14,0.2|170|165
raisins|raisins,mixed peel,candied peel,fruit mix,sultanas,currants,dried fruit,dates,dried apricots,prunes,cranberries,medjool dates|290,2.7,77,0.4|8|150
olive oil|olive oil,goose fat,extra virgin olive oil|884,0,0,100|0|216
vegetable oil|oil,vegetable oil,sunflower oil,canola oil,rapeseed oil,groundnut oil,peanut oil,corn oil|884,0,0,100|0|218
sesame oil|sesame oil,sesame seed oil|884,0,0,100|0|218
coconut milk|coconut milk,coconut cream|200,2,4,20|400|240
coconut|coconut,desiccated coconut,shredded coconut|600,6,24,58|0|80
soy sauce|soy sauce,dark soy sauce,light soy sauce,tamari|55,8,5,0.1|0|255
fish sauce|fish sauce,thai fish sauce|35,5,4,0|0|288
oyster sauce|oyster sauce,hoisin sauce,teriyaki sauce,black bean sauce|120,2,26,1|0|280
worcestershire sauce|worcestershire sauce|78,0,19,0|0|275
hot sauce|hot sauce,tabasco,hotsauce,tobasco sauce,salsa,chimichurri sauce,sriracha,chilli sauce,harissa,sambal,gochujang,chilli paste|90,2,18,1|0|260
ketchup|ketchup,tomato ketchup,barbeque sauce,bbq sauce|110,1.2,27,0.2|0|270
mayonnaise|mayonnaise,mayo|690,1,1,75|0|220
mustard|mustard,dijon mustard,english mustard,wholegrain mustard|100,6,6,6|0|250
vinegar|vinegar,white wine vinegar,red wine vinegar,rice vinegar,cider vinegar,apple cider vinegar,balsamic vinegar,malt vinegar,white vinegar|25,0,3,0|0|240
curry paste|curry paste,red curry paste,thai green curry paste,thai red curry paste,green curry paste,massaman curry paste|140,3,12,9|0|250
pesto|pesto,green pesto|450,5,6,45|0|230
stock|stock,chicken stock,beef stock,vegetable stock,fish stock,chicken broth,beef broth,vegetable broth,broth,water stock|7,0.8,0.6,0.2|0|240
stock|stock cube,chicken stock cube,beef stock cube,vegetable stock cube,chicken bouillon|230,15,20,10|10|150
wine|white wine,red wine,wine,dry white wine,sake,mirin,rice wine,shaoxing wine,sherry|85,0.1,4,0|0|240
beer|beer,stout,guinness,cider|43,0.5,3.6,0|330|240
brandy|brandy,rum,cognac,vodka|230,0,0,0|0|230
sugar|sugar,caster sugar,granulated sugar,white sugar|387,0,100,0|0|200
sugar|brown sugar,dark brown sugar,light brown sugar,muscovado sugar,palm sugar,demerara sugar,dark brown soft sugar,dark soft brown sugar|380,0,98,0|0|210
sugar|icing sugar,powdered sugar|389,0,99.8,0|0|120
honey|honey,maple syrup,golden syrup,treacle,black treacle,molasses,corn syrup|304,0.3,80,0|0|340
jam|jam,raspberry jam,strawberry jam,marmalade|260,0.4,66,0.1|0|320
chocolate|chocolate,dark chocolate,milk chocolate,plain chocolate,chocolate chips,white chocolate|540,6,58,32|0|170
cocoa|cocoa,cacao,cocoa powder|230,19.6,58,14|0|85
condensed milk|condensed milk,dulce de leche|321,8,54,8.7|397|306
condensed milk|evaporated milk|134,6.8,10,7.6|354|252
peanut butter|peanut butter|590,24,21,50|0|258
nuts|nuts,peanuts,almonds,ground almonds,flaked almonds,walnuts,cashews,cashew nuts,pecan nuts,pecans,hazelnuts,hazlenuts,walnut,pistachio,almond,cashew,roasted peanut,peanut,pistachios,pine nuts,macadamia nuts|600,19,20,53|1.5|130
seeds|sesame seeds,sesame seed,sunflower seeds,pumpkin seeds,chia seeds,poppy seeds|560,19,24,48|0|144
tahini|tahini,tahini paste|595,17,21,54|0|240
olives|olives,black olives,green olives,capers,gherkins,gherkin relish,pickle juice|120,0.9,5,11|4|135
kimchi|kimchi|15,1.1,2.4,0.5|0|150
gelatin|gelatine,gelatin,gelatine leafs|335,85,0,0|2|150
custard powder|custard powder|355,0.6,87,0.7|0|120
vanilla|vanilla,vanilla extract,vanilla essence,almond extract,almond essence,vanilla pod|280,0,12,0|3|208
baking powder|baking powder,baking soda,bicarbonate of soda,cream of tartar|50,0,25,0|0|220
yeast|yeast,dried yeast,dry yeast,instant yeast|325,40,41,7.6|7|150
salt|salt,seasoning,sea salt,kosher salt,table salt,celery salt|0,0,0,0|0|290
pepper|pepper,black pepper,white pepper,peppercorns,ground black pepper|0,0,0,0|0|110
water|water,cold water,hot water,boiling water,warm water,ice,lukewarm water|0,0,0,0|0|237
dried herbs|oregano,dried oregano,dried basil,italian seasoning,bay leaf,bay leaves,bay,dried thyme,herbs de provence,mixed herbs,tarragon,marjoram|0,0,0,0|0.2|40
fresh herbs|basil,basil leaves,fresh basil,parsley,flat leaf parsley,cilantro,coriander,coriander leaves,fresh coriander,mint,dill,thyme,rosemary,sage,fresh thyme,lemongrass,lemongrass stalks,kaffir lime leaves,lime leaves,curry leaves,coriander leaf|30,2.5,5,0.6|1|25
paprika|paprika,smoked paprika|0,0,0,0|0|110
cumin|cumin,ground cumin,cumin seeds|0,0,0,0|0|96
chili powder|chili powder,chilli powder,cayenne pepper,cayenne,red pepper flakes,chilli flakes,red chilli flakes,red chilli powder,chili flakes|0,0,0,0|0|110
curry powder|curry powder,garam masala,biryani masala,madras paste,tandoori masala|0,0,0,0|0|100
turmeric|turmeric,turmeric powder,ground turmeric,saffron|0,0,0,0|0|110
cinnamon|cinnamon,ground cinnamon,cinnamon stick|0,0,0,0|3|125
spices|allspice,ground cardomom,cardamom,ground clove,caraway seed,all-purpose seasoning,pul biber,galangal,bouquet garni,nutmeg,juniper berries,achiote seeds,summer savoury,mustard powder,nutmeg,cloves,cardamom,star anise,fennel seeds,mustard seeds,coriander seeds,ground coriander,ground ginger,garlic powder,onion powder,onion salt,cajun,cajun seasoning,fajita seasoning,taco seasoning,sumac,fenugreek,five spice powder,chinese five spice powder,ras el hanout,creole seasoning,jerk,szechuan peppercorns,cardamom pods,ground cloves,mixed spice,msg,lemon pepper|0,0,0,0|0.5|100
`;

export type Food = {
  pantry: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  each: number;
  cup: number;
};

export const FOODS = new Map<string, Food>();
for (const line of TABLE.trim().split('\n')) {
  const [pantry, names, per100, each, cup] = line.split('|');
  const [kcal, protein, carbs, fat] = per100.split(',').map(Number);
  const food = { pantry, kcal, protein, carbs, fat, each: Number(each), cup: Number(cup) };
  for (const name of names.split(',')) FOODS.set(name, food);
}

/** The list shown on My kitchen, grouped like a shop. */
export const PANTRY_GROUPS: { title: string; items: string[] }[] = [
  { title: 'Meat, fish and eggs', items: ['chicken', 'ground beef', 'beef', 'pork', 'bacon', 'ham', 'sausage', 'lamb', 'turkey', 'duck', 'salmon', 'tuna', 'white fish', 'shrimp', 'mussels', 'sardines and anchovies', 'eggs', 'tofu'] },
  { title: 'Vegetables', items: ['onions', 'garlic', 'potatoes', 'sweet potatoes', 'carrots', 'celery', 'bell peppers', 'tomatoes', 'mushrooms', 'spinach', 'broccoli', 'cauliflower', 'cabbage', 'zucchini', 'eggplant', 'cucumber', 'lettuce', 'kale', 'squash', 'corn', 'peas', 'green beans', 'green onions', 'leeks', 'avocado', 'beetroot', 'chilies', 'ginger', 'fresh herbs', 'kimchi'] },
  { title: 'Fruit', items: ['lemon', 'lime', 'orange', 'apples', 'bananas', 'berries', 'pineapple', 'raisins'] },
  { title: 'Dairy', items: ['milk', 'butter', 'cheddar', 'mozzarella', 'parmesan', 'feta', 'cream cheese', 'ricotta', 'cream', 'sour cream', 'yogurt', 'buttermilk', 'condensed milk'] },
  { title: 'Grains and bread', items: ['rice', 'pasta', 'noodles', 'bread', 'tortillas', 'oats', 'couscous', 'quinoa', 'flour', 'breadcrumbs', 'cornstarch', 'cornmeal', 'puff pastry'] },
  { title: 'Cans and jars', items: ['canned tomatoes', 'tomato paste', 'beans', 'chickpeas', 'lentils', 'coconut milk', 'stock', 'olives', 'peanut butter', 'pesto', 'curry paste', 'tahini', 'jam'] },
  { title: 'Oils and sauces', items: ['olive oil', 'vegetable oil', 'sesame oil', 'soy sauce', 'fish sauce', 'oyster sauce', 'worcestershire sauce', 'hot sauce', 'ketchup', 'mayonnaise', 'mustard', 'vinegar'] },
  { title: 'Spices', items: ['salt', 'pepper', 'dried herbs', 'paprika', 'cumin', 'chili powder', 'curry powder', 'turmeric', 'cinnamon', 'spices'] },
  { title: 'Baking and other', items: ['sugar', 'honey', 'baking powder', 'yeast', 'vanilla', 'chocolate', 'cocoa', 'custard powder', 'gelatin', 'coconut', 'nuts', 'seeds', 'wine', 'beer', 'brandy'] },
];
