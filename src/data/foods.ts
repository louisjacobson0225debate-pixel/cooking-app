/**
 * Every ingredient the app knows: what you can tick in Your kitchen, how recipes spell it,
 * and approximate nutrition per 100 g. Good for comparing meals, not for medical use.
 *
 * "@place | group" starts a section. Then one line per item:
 *   item | family | other names | kcal,protein,carbs,fat | grams each | grams per cup
 *
 * - Items in one family can stand in for each other (red onions for white onions).
 *   A blank family means nothing else will do.
 * - "*" marks a general word recipes use ("chicken") that is not offered as something to tick.
 * - '"' repeats the nutrition of the line above. Plurals are handled in code.
 */
const TABLE = `
@fridge | Vegetables
yellow onions|onions|brown onion,spanish onion,sweet onion|40,1.1,9.3,0.1|130|160
white onions|onions||"|130|160
red onions|onions||"|130|160
*onions|onions|onion|"|130|160
shallots|onions|challots|72,2.5,17,0.1|30|160
green onions||spring onion,scallion|32,1.8,7.3,0.2|15|100
chives||fresh chives|30,3.3,4.4,0.7|1|48
leeks||leek|61,1.5,14,0.3|150|90
garlic||garlic clove,minced garlic,clove garlic,wild garlic leaves|149,6.4,33,0.5|4|136
fresh ginger||ginger,root ginger,ginger paste,galangal|80,1.8,18,0.8|15|96
carrots|||41,0.9,9.6,0.2|70|125
celery||celery stick|16,0.7,3,0.2|45|100
celeriac||celery root|42,1.5,9,0.3|400|156
red bell peppers|bell peppers|red pepper,roasted pepper,red capsicum,roasted pepper,sweet red pepper,romano pepper,banana pepper|28,1,6,0.3|130|150
green bell peppers|bell peppers|green pepper,capsicum|"|130|150
yellow bell peppers|bell peppers|yellow pepper,orange pepper,orange bell pepper|"|130|150
*bell peppers|bell peppers|peppers,padron peppers|"|130|150
jalapeños|chilies|jalapeno,green chilli,green chili|40,1.9,8.8,0.4|15|100
serranos|chilies|serrano,serrano pepper,thai green chilli,birds eye chili|"|6|100
habaneros|chilies|habanero,scotch bonnet|"|8|100
red chilies|chilies|red chilli,red chili,ancho chillies|"|15|100
*chilies|chilies|chili,chilli,chillies|"|15|100
poblanos||poblano,poblano pepper|20,0.9,4.6,0.2|65|120
tomatoes|tomatoes|beef tomato,vine tomatoes|18,0.9,3.9,0.2|110|180
cherry tomatoes|tomatoes|grape tomatoes,baby plum tomatoes|"|17|150
roma tomatoes|tomatoes|plum tomatoes|"|62|180
broccoli||tenderstem broccoli|34,2.8,6.6,0.4|300|90
broccolini|broccoli||"|25|90
cauliflower|||25,1.9,5,0.3|575|107
green cabbage|cabbage|savoy cabbage,white cabbage,shredded cabbage|25,1.3,5.8,0.1|700|89
red cabbage|cabbage||31,1.4,7.4,0.2|700|89
napa cabbage|cabbage|chinese cabbage,chinese leaf|16,1.2,3.2,0.2|900|76
*cabbage|cabbage||25,1.3,5.8,0.1|700|89
brussels sprouts||brussel sprouts|43,3.4,9,0.3|19|88
bok choy||pak choi,bok choi,baby pak koi|13,1.5,2.2,0.2|200|70
bean sprouts||mung bean sprouts|30,3,6,0.2|0|104
bamboo shoots||bamboo shoot|27,2.6,5,0.3|0|150
fennel||fennel bulb|31,1.2,7.3,0.2|234|87
spinach|greens|baby spinach|23,2.9,3.6,0.4|0|30
kale|greens|cavolo nero|42,3.5,6,1|0|65
collard greens|greens||32,3,5.4,0.6|0|36
swiss chard|greens|chard|19,1.8,3.7,0.2|0|36
romaine lettuce|lettuce|cos lettuce|16,1.2,3,0.2|400|40
iceberg lettuce|lettuce||14,0.9,3,0.1|550|57
butter lettuce|lettuce|little gem|13,1.4,2.2,0.2|160|55
mixed greens|lettuce|salad leaves,salad|17,1.5,3,0.2|0|30
*lettuce|lettuce||16,1.2,3,0.2|400|40
arugula||rocket,watercress|25,2.6,3.7,0.7|0|20
button mushrooms|mushrooms|white mushrooms|22,3.1,3.3,0.3|18|75
cremini mushrooms|mushrooms|chestnut mushrooms,baby bella|"|18|75
portobello mushrooms|mushrooms|portobello|"|85|86
shiitake mushrooms|mushrooms|shiitake|34,2.2,6.8,0.5|12|75
oyster mushrooms|mushrooms|wild mushrooms,enoki|33,3.3,6,0.4|15|86
*mushrooms|mushrooms||22,3.1,3.3,0.3|18|75
zucchini||courgette|17,1.2,3.1,0.3|200|124
yellow squash|zucchini|summer squash|"|200|124
eggplant||aubergine,egg plants|25,1,6,0.2|350|82
cucumbers||cucumber,persian cucumbers|15,0.7,3.6,0.1|300|104
corn||sweetcorn,corn kernels,corn on the cob|90,3.2,19,1.3|100|155
green beans||french beans,runner beans|31,1.8,7,0.2|6|110
asparagus|||20,2.2,3.9,0.1|16|134
okra|||33,1.9,7.5,0.2|12|100
snow peas|snap peas|mangetout|42,2.8,7.6,0.2|3|63
snap peas|snap peas|sugar snap peas|"|3|63
butternut squash|winter squash|squash|45,1,12,0.1|900|140
acorn squash|winter squash||40,0.8,10,0.1|430|140
pumpkin|winter squash||26,1,6.5,0.1|1500|116
beets||beetroot|43,1.6,10,0.2|100|136
radishes||radish,daikon|16,0.7,3.4,0.1|8|116
turnips||turnip,swede,rutabaga|28,0.9,6.4,0.1|120|130
parsnips|||75,1.2,18,0.3|120|133
artichokes||artichoke hearts,jerusalem artichokes,artichoke|47,3.3,10.5,0.2|120|168
avocados|||160,2,8.5,14.7|150|150
kimchi|||15,1.1,2.4,0.5|0|150
sauerkraut|||19,0.9,4.3,0.1|0|142
@fridge | Fresh herbs
fresh basil||basil,basil leaves,thai basil|23,3.2,2.7,0.6|0.5|24
fresh parsley||parsley,flat leaf parsley,curly parsley|36,3,6.3,0.8|1|60
fresh cilantro||cilantro,coriander,coriander leaves,coriander leaf,fresh coriander|23,2.1,3.7,0.5|1|16
fresh mint||mint,mint leaves|44,3.3,8.4,0.7|0.5|25
fresh dill||dill|43,3.5,7,1.1|1|9
fresh thyme||thyme,thyme sprigs|0,0,0,0|1|40
fresh rosemary||rosemary,rosemary sprigs|0,0,0,0|1|28
fresh sage||sage,sage leaves|0,0,0,0|0.5|20
lemongrass||lemongrass stalks|99,1.8,25,0.5|12|67
lime leaves||kaffir lime leaves,makrut lime leaves,curry leaves|0,0,0,0|0.5|20
@fridge | Fruit
lemons||lemon,lemon juice,juice of lemon,lemon zest|26,0.7,8,0.3|60|244
limes||lime,lime juice|28,0.5,9,0.2|45|244
oranges||orange,orange juice,clementine|47,0.9,11.5,0.1|130|240
apples||braeburn apples,bramley apples,granny smith|52,0.3,14,0.2|180|120
pears|||57,0.4,15,0.1|178|140
bananas|||89,1.1,23,0.3|118|150
strawberries|berries||32,0.7,7.7,0.3|12|152
blueberries|berries||57,0.7,14.5,0.3|1.5|148
raspberries|berries|blackberries|52,1.2,12,0.7|4|123
*berries|berries|mixed berries,redcurrants,cranberry|50,0.9,12,0.4|0|145
cherries||glace cherry|63,1,16,0.2|8|154
grapes|||69,0.7,18,0.2|5|151
peaches||peach,nectarine,apricot|42,0.9,10,0.3|150|154
mangoes||mango|60,0.8,15,0.4|336|165
pineapple|||50,0.5,13,0.1|900|165
papaya||green papaya|43,0.5,11,0.3|500|145
figs||fig|74,0.8,19,0.3|50|149
rhubarb|||21,0.9,4.5,0.2|51|122
@fridge | Chicken and poultry
chicken breasts|chicken|chicken breast fillets,skinless chicken breast|120,22.5,0,2.6|175|140
chicken thighs|chicken|boneless chicken thighs|175,19,0,11|130|140
chicken drumsticks|chicken|chicken leg|170,18,0,10.5|110|140
chicken wings|chicken||200,18,0,14|90|140
whole chicken|chicken||215,18.6,0,15|1300|140
rotisserie chicken|chicken|cooked chicken,shredded chicken|165,25,0,7|700|140
*chicken|chicken||175,19,0,11|130|140
ground chicken|ground poultry|minced chicken,chicken mince|143,17.4,0,8|250|225
ground turkey|ground poultry|turkey mince,minced turkey|148,19.7,0,7.7|250|225
turkey breast|turkey|turkey|110,23,0,1.5|200|140
duck breast|duck|duck,duck legs,whole duck|210,18,0,15|250|140
@fridge | Beef
ground beef||minced beef,beef mince,lean minced beef,mince,mincemeat|215,18.6,0,15|250|225
ribeye steak|steak|ribeye,rib eye|250,19,0,19|300|225
new york strip|steak|strip steak|215,21,0,14|280|225
sirloin steak|steak|sirloin,rump steak|180,21.5,0,10|225|225
filet mignon|steak|beef fillet,beef tenderloin,fillet steak|200,20.5,0,13|180|225
flank steak|steak||155,21,0,7.5|450|225
skirt steak|steak|hanger steak|190,20,0,12|450|225
*steak|steak||190,21,0,11.5|225|225
chuck roast|stewing beef|beef chuck,braising steak,chuck|215,19,0,15|900|225
stew meat|stewing beef|stewing beef,stewing steak,beef shin,diced beef,shredded meat|170,20.5,0,9|0|225
brisket|stewing beef|beef brisket|200,19,0,14|1300|225
short ribs|stewing beef|beef ribs,beef short ribs,oxtail|290,17,0,25|250|225
*beef|stewing beef||190,21,0,11|225|225
corned beef||salt beef|198,15,0.1,15|0|140
@fridge | Pork and lamb
pork chops|pork|pork chop|185,20,0,11|170|225
pork tenderloin|pork|pork fillet|120,21,0,3.5|450|225
pork loin|pork||165,21,0,8.5|900|225
*pork|pork||200,19,0,13.5|170|225
pork shoulder|slow pork|pork butt,pulled pork|215,17.5,0,16|1300|225
pork belly|slow pork|pork belly slices|518,9.3,0,53|0|225
pork ribs|slow pork|spare ribs,baby back ribs|277,15.5,0,23.5|0|225
ground pork||minced pork,pork mince|263,17,0,21|250|225
bacon||streaky bacon,lardons,bacon lardons,smoked bacon|400,13,1,38|20|200
pancetta|bacon|guanciale|"|0|140
ham||sliced ham|145,19,1.5,6|25|140
prosciutto||parma ham,jamon iberico,serrano ham|195,26,0.3,10|15|140
italian sausage|sausage||310,15,3,27|85|140
bratwurst|sausage|kielbasa,andouille sausage,smoked sausage|"|85|140
breakfast sausage|sausage|pork sausage|"|45|140
*sausage|sausage||"|75|140
chorizo||chorizo sausage|400,21,2.5,34|60|140
hot dogs||hot dog,frankfurter|290,11,3,26|50|140
lamb chops|lamb|lamb loin chops,rack of lamb|235,17.5,0,18|100|225
leg of lamb|lamb|lamb leg|"|1800|225
lamb shoulder|lamb||"|1500|225
*lamb|lamb|diced lamb,goat meat,lamb kidney|"|150|225
ground lamb||lamb mince,minced lamb|280,16.5,0,23.5|250|225
@fridge | Seafood
salmon||salmon fillet,smoked salmon|205,20.5,0,13|150|200
cod|white fish|cod fillet|82,18,0,0.7|150|200
tilapia|white fish||96,20,0,1.7|110|200
halibut|white fish||91,18.6,0,1.3|170|200
haddock|white fish|pollock,monkfish,sea bass,red snapper,barramundi|87,18,0,0.8|150|200
*white fish|white fish|fish,fish fillet,white fish fillets|85,18.5,0,1|150|200
trout||trout fillets|141,20,0,6.2|120|200
fresh tuna||tuna steak|110,24.5,0,0.5|170|200
shrimp||prawn,king prawn,raw king prawns,tiger prawns|90,20,0.5,1|12|145
scallops|||69,12,3.2,0.5|20|150
crab||crab meat,crabmeat|84,18,0,1|0|135
lobster|||77,16.5,0,0.8|150|145
mussels|shellfish||86,12,3.7,2.2|15|150
clams|shellfish|clam|74,12.8,2.6,1|15|150
squid||calamari,octopus|92,15.6,3,1.4|100|150
@fridge | Dairy and eggs
eggs||egg,free-range eggs,beaten egg,egg wash,medium eggs,large eggs|143,12.6,0.7,9.5|50|240
*egg yolks|eggs|egg yolk|322,16,3.6,26.5|18|240
*egg whites|eggs|egg white|52,11,0.7,0.2|33|240
milk||whole milk,semi-skimmed milk,skimmed milk,2% milk|61,3.2,4.8,3.3|0|244
oat milk|plant milk|soy milk,vegetable milk|45,1,7,1.5|0|240
almond milk|plant milk||17,0.6,0.6,1.4|0|240
buttermilk|||45,3.3,4.8,1.5|0|244
butter||unsalted butter,salted butter,ghee,melted butter|717,0.9,0.1,81|0|227
margarine||lard,suet,shortening|750,0.2,0.5,83|0|205
heavy cream||cream,double cream,whipping cream,fresh cream,clotted cream|340,2.8,2.8,36|0|238
half and half||single cream|130,3,4.3,11.5|0|242
sour cream||creme fraiche|200,2.5,4.5,19|0|230
plain yogurt|yogurt|yogurt,yoghurt,natural yoghurt,full fat yogurt|61,3.5,4.7,3.3|0|245
greek yogurt|yogurt|greek yoghurt,strained yoghurt|95,9,4,5|0|245
cheddar|melting cheese|cheddar cheese,grated cheese,shredded cheese|400,24,2.5,33|28|113
monterey jack|melting cheese|colby jack cheese,pepper jack|373,24.5,0.7,30|28|113
swiss cheese|melting cheese|gruyere,emmental|393,27,1.4,31|28|108
gouda|melting cheese|edam,manchego|356,25,2.2,27.4|28|113
american cheese|melting cheese||307,18,9,23|21|113
provolone|melting cheese||351,25.6,2.1,26.6|28|113
*cheese|melting cheese|cheese curds|400,24,2.5,33|28|113
mozzarella||mozzarella balls,shredded mozzarella,burrata|280,22,2.5,21|125|113
parmesan|hard cheese|parmesan cheese,parmigiano-reggiano,grana padano|400,36,4,27|0|90
pecorino|hard cheese|pecorino romano|387,32,3.6,27|0|90
feta||feta cheese|265,14,4,21.5|200|150
goat cheese||goats cheese|290,18.5,1,24|0|140
blue cheese||stilton,gorgonzola|353,21,2.3,29|0|135
halloumi|||320,22,2,25|225|150
brie||camembert|334,20.8,0.5,27.7|0|144
queso fresco||cotija|299,18,3,24|0|122
cream cheese||mascarpone|345,6,5,34|0|232
ricotta|||174,11,3,13|0|246
cottage cheese|||98,11,3.4,4.3|0|225
paneer|||296,20,4.5,22|200|150
@fridge | Tofu and deli
firm tofu|tofu|tofu,extra firm tofu|125,13,2.5,7.5|350|250
silken tofu|tofu||55,5,2.5,2.7|350|250
tempeh|||192,20,7.6,10.8|225|166
hummus|||166,8,14,9.6|0|246
fresh salsa||pico de gallo sauce,pico de gallo|30,1.3,6.5,0.2|0|240
pesto||green pesto|450,5,6,45|0|230
@freezer | Frozen
frozen peas|peas|peas,petite peas,petit pois|80,5.4,14,0.4|0|145
frozen corn|corn||"|0|155
frozen spinach|greens||29,3.6,4.2,0.6|0|155
frozen berries|berries||50,0.9,12,0.4|0|145
frozen mixed vegetables||mixed vegetables,stir-fry vegetables|65,3.3,13,0.5|0|140
edamame||soya bean|121,12,9,5|0|155
puff pastry||pastry|550,7,45,38|320|150
pie crust||shortcrust pastry|480,6.5,42,32|320|150
filo pastry||phyllo dough,phyllo|299,7,53,6|15|100
ice cream||vanilla ice cream|207,3.5,24,11|0|132
french fries||fries,frozen fries|150,2.2,25,4.7|0|100
@pantry | Potatoes and roots
russet potatoes|potatoes|floury potatoes,baking potatoes|77,2,17.5,0.1|213|150
yukon gold potatoes|potatoes||"|150|150
baby potatoes|potatoes|small potatoes,new potatoes,charlotte potatoes,red potatoes|"|50|150
*potatoes|potatoes||"|175|150
sweet potatoes||sweet potato,yam|86,1.6,20,0.1|150|133
plantains||plantain,breadfruit|122,1.3,32,0.4|180|150
cassava||yuca,yucca|160,1.4,38,0.3|400|206
@pantry | Rice, grains and pasta
white rice|rice|rice,long grain rice|360,7,79,0.7|0|185
brown rice|rice||362,7.5,76,2.7|0|185
jasmine rice|rice||360,7,79,0.7|0|185
basmati rice|rice||"|0|185
arborio rice||risotto rice,paella rice|"|0|200
sushi rice||glutinous rice|"|0|200
spaghetti|pasta|linguine,fettuccine,tagliatelle,pappardelle,angel hair,bucatini|365,13,74,1.5|0|100
penne|pasta|rigatoni,ziti,penne rigate|"|0|100
macaroni|pasta|elbow macaroni|"|0|105
fusilli|pasta|farfalle,bowtie pasta,rotini,shells|"|0|90
*pasta|pasta|pappardelle pasta,linguine pasta|"|0|100
lasagna noodles||lasagne sheets,lasagna sheets,lasagna,lasagne|"|18|100
orzo|||"|0|170
egg noodles|noodles||384,14,71,4.4|90|50
ramen noodles|noodles|ramen|"|90|60
udon noodles|noodles|udon|340,9,70,1|200|100
soba noodles|noodles|soba|336,14.4,74.6,0.7|90|60
*noodles|noodles||355,9,75,2|90|100
rice noodles||rice stick noodles,rice vermicelli,vermicelli|364,6,80,0.6|0|100
quinoa|||368,14,64,6|0|170
farro||pearl barley,barley,freekeh,rye grain|350,12,72,2|0|190
couscous||bulgur,bulgur wheat,buckwheat|375,12.8,77,0.6|0|173
oats||rolled oats,porridge oats,oatmeal|385,13.5,67,6.5|0|85
grits||polenta,semolina|362,8,77,3.5|0|157
@pantry | Bread and wraps
sandwich bread|bread|white bread,sliced bread,wholemeal bread|265,9,49,3.2|30|45
sourdough|bread||"|50|45
baguette|bread|french bread,crusty bread,ciabatta|"|250|45
*bread|bread|stale bread|"|45|45
burger buns|buns|buns,hamburger buns,bread rolls,brioche,hot dog buns,rolls|280,9,50,4.5|50|45
flour tortillas|tortillas|flour tortilla|300,8,50,8|45|50
corn tortillas|tortillas||218,5.7,45,2.9|26|50
*tortillas|tortillas|tortilla|300,8,50,8|45|50
taco shells||tostadas|470,7,62,21|13|50
pita bread||pita,naan,naan bread,flatbread|275,9,55,1.5|60|45
bagels||bagel,english muffin|260,10,51,1.6|95|60
tortilla chips||nachos|490,7,65,22|0|30
crackers||graham cracker crumbs,digestive biscuits|480,7,66,20|8|100
panko breadcrumbs|breadcrumbs|panko|390,13,72,5|0|60
breadcrumbs|breadcrumbs|bread crumbs|"|0|100
@pantry | Cans and beans
canned diced tomatoes|canned tomatoes|canned tomatoes,chopped tomatoes,tinned tomatoes,diced tomatoes,tinned tomatos|28,1.3,5.5,0.2|400|240
crushed tomatoes|canned tomatoes|passata,tomato sauce|"|400|240
tomato paste||tomato puree|85,4.3,19,0.5|0|262
sun-dried tomatoes||sun dried tomatoes|213,5,23,14|5|110
black beans|beans||115,7.5,20,0.6|240|175
kidney beans|beans|red kidney beans|"|240|175
pinto beans|beans|borlotti beans|"|240|175
cannellini beans|beans|white beans,great northern beans,haricot beans,butter beans,navy beans|"|240|175
*beans|beans||"|240|175
refried beans|||90,5,14,1.5|400|240
baked beans|||95,5,18,0.5|400|254
chickpeas||chick peas,garbanzo beans|140,7.5,22,2.5|240|165
red lentils|lentils||350,24,62,1.5|0|190
green lentils|lentils|brown lentils,french lentils,lentils,toor dal|"|0|190
coconut milk||coconut cream|200,2,4,20|400|240
canned tuna||tuna,tinned tuna|116,26,0,1|145|150
anchovies||anchovy,anchovy fillet|210,29,0,10|4|150
sardines||sardine,mackerel,kipper,herring|208,24.6,0,11.5|92|149
chicken stock|stock|chicken broth|7,0.8,0.6,0.2|0|240
beef stock|stock|beef broth|"|0|240
vegetable stock|stock|vegetable broth|"|0|240
*stock|stock|broth,fish stock,water stock|"|0|240
bouillon cubes|stock|stock cube,chicken stock cube,beef stock cube,vegetable stock cube,chicken bouillon,beef stock concentrate|230,15,20,10|10|150
olives||black olives,green olives,kalamata olives|120,0.9,5,11|4|135
capers|||23,2.4,4.9,0.9|1|135
pickles||gherkin,gherkin relish,pickle juice,dill pickle|14,0.5,2.4,0.3|65|150
@pantry | Asian sauces
soy sauce||dark soy sauce,light soy sauce,tamari|55,8,5,0.1|0|255
fish sauce||thai fish sauce|35,5,4,0|0|288
oyster sauce|||51,1.4,11,0.3|0|288
hoisin sauce||hoisin,plum sauce|220,3.3,44,3.4|0|256
teriyaki sauce||teriyaki|89,6,15.6,0|0|288
black bean sauce|||120,5,15,4|0|270
sweet chili sauce||sweet chilli sauce|200,0.5,48,0.5|0|280
sriracha|hot sauce||93,2,19,1|0|260
chili crisp||chili oil|650,4,14,64|0|230
gochujang|||200,5,43,1.5|0|300
sambal oelek||sambal,chilli paste,chili paste|60,1.5,12,0.8|0|260
miso paste||miso|198,12,26,6|0|275
mirin||rice wine,shaoxing wine,sake|140,0.2,30,0|0|240
red curry paste|curry paste|thai red curry paste|140,3,12,9|0|250
green curry paste|curry paste|thai green curry paste|"|0|250
yellow curry paste|curry paste|curry paste,massaman curry paste,madras paste|"|0|250
tamarind paste||tamarind,tamarind pulp|239,2.8,62,0.6|0|280
@pantry | Other sauces
ketchup||tomato ketchup|110,1.2,27,0.2|0|270
yellow mustard|mustard|mustard,english mustard|66,4,6,4|0|250
dijon mustard|mustard|wholegrain mustard,whole grain mustard|100,6,6,6|0|250
mayonnaise||mayo|690,1,1,75|0|220
hot sauce|hot sauce|tabasco,hotsauce,tobasco sauce|20,0.9,2,0.5|0|260
buffalo sauce|hot sauce||40,0.5,2,3|0|250
bbq sauce||barbeque sauce,barbecue sauce|172,0.8,41,0.6|0|280
worcestershire sauce|||78,0,19,0|0|275
steak sauce||a1 sauce|95,1,22,0.2|0|272
marinara sauce||pasta sauce,pizza sauce|50,1.4,8,1.5|680|250
alfredo sauce|||180,3,5,17|0|240
enchilada sauce|||35,1,6,1|0|240
jarred salsa||salsa,green salsa,salsa verde|30,1.3,6.5,0.2|0|250
harissa||harissa paste|90,3,12,4|0|250
ranch dressing||ranch|430,1.3,6,45|0|240
vinaigrette dressing||italian dressing|300,0.4,9,29|0|235
tahini||tahini paste|595,17,21,54|0|240
chimichurri sauce||chimichurri|380,1.5,6,40|0|230
horseradish||horseradish sauce|48,1.2,11,0.7|0|240
@pantry | Oils and vinegars
olive oil||extra virgin olive oil|884,0,0,100|0|216
vegetable oil|neutral oil|oil,sunflower oil,rapeseed oil,corn oil,frying oil|"|0|218
canola oil|neutral oil||"|0|218
avocado oil|neutral oil|groundnut oil,peanut oil|"|0|218
sesame oil||sesame seed oil,toasted sesame oil|"|0|218
coconut oil||goose fat|"|0|218
white vinegar|vinegar|vinegar,malt vinegar,distilled vinegar|20,0,0.5,0|0|240
apple cider vinegar|vinegar|cider vinegar|"|0|240
rice vinegar|vinegar|rice wine vinegar|"|0|240
red wine vinegar|vinegar||"|0|240
white wine vinegar|vinegar|champagne vinegar,sherry vinegar|"|0|240
balsamic vinegar|||88,0.5,17,0|0|255
@pantry | Baking and sweet
all-purpose flour|flour|flour,plain flour,all purpose flour,self-raising flour|364,10.3,76,1|0|125
bread flour|flour|strong white bread flour|361,12,73,1.7|0|127
whole wheat flour|flour|wholemeal flour|340,13,72,2.5|0|120
cornstarch||corn flour,cornflour,potato starch,starch,tapioca|381,0.3,91,0.1|0|128
cornmeal||masa,masa harina|362,8,77,3.5|0|157
granulated sugar|sugar|sugar,caster sugar,white sugar|387,0,100,0|0|200
brown sugar|sugar|dark brown sugar,light brown sugar,muscovado sugar,palm sugar,demerara sugar,dark brown soft sugar,dark soft brown sugar|380,0,98,0|0|210
powdered sugar||icing sugar|389,0,99.8,0|0|120
honey|||304,0.3,82,0|0|340
maple syrup|||260,0,67,0.1|0|322
molasses||golden syrup,treacle,black treacle,corn syrup,dutch stroop|290,0,75,0.1|0|337
baking powder|||53,0,28,0|0|220
baking soda||bicarbonate of soda,cream of tartar|0,0,0,0|0|220
yeast||dried yeast,dry yeast,instant yeast|325,40,41,7.6|7|150
vanilla extract||vanilla,vanilla essence,vanilla pod,almond extract,almond essence|288,0,13,0|3|208
cocoa powder||cocoa,cacao|230,19.6,58,14|0|85
dark chocolate|chocolate|chocolate,plain chocolate|540,6,58,32|0|170
milk chocolate|chocolate|white chocolate|"|0|170
chocolate chips|chocolate||"|0|170
sweetened condensed milk||condensed milk,dulce de leche|321,8,54,8.7|397|306
evaporated milk|||134,6.8,10,7.6|354|252
coconut flakes||coconut,desiccated coconut,shredded coconut|600,6,24,58|0|80
jam||raspberry jam,strawberry jam,marmalade|260,0.4,66,0.1|0|320
custard powder||custard|355,0.6,87,0.7|0|120
gelatin||gelatine,gelatine leafs|335,85,0,0|2|150
marshmallows||miniature marshmallows|318,1.8,81,0.2|7|50
@pantry | Nuts, seeds and dried fruit
peanut butter|||590,24,21,50|0|258
peanuts||peanut,roasted peanut|567,26,16,49|1|146
almonds||almond,ground almonds,flaked almonds|579,21,22,50|1.2|100
walnuts||walnut|654,15,14,65|4|100
pecans||pecan nuts|691,9,14,72|1.5|100
cashews||cashew nuts,macadamia nuts|553,18,30,44|1.6|130
pistachios||pistachio|560,20,27,45|0.7|123
hazelnuts||hazlenuts|628,15,17,61|1|115
pine nuts|||673,14,13,68|0.2|135
*nuts|almonds|mixed nuts|600,19,20,53|1.5|130
sesame seeds|||573,18,23,50|0|144
sunflower seeds|seeds|pumpkin seeds,seeds|560,24,17,49|0|135
chia seeds||poppy seeds,flax seeds|486,17,42,31|0|160
raisins|dried fruit|sultanas,currants,dried fruit,fruit mix,mixed peel,candied peel|299,3.1,79,0.5|0.5|150
dates||medjool dates,prunes,dried apricots|282,2.5,75,0.4|10|150
dried cranberries|dried fruit|cranberries|308,0.2,83,1.1|0.5|120
@pantry | Wine and beer
white wine||dry white wine|82,0.1,2.6,0|0|240
red wine||wine|85,0.1,2.6,0|0|240
beer||stout,guinness,cider|43,0.5,3.6,0|330|240
brandy||rum,cognac,vodka,sherry,grand marnier|230,0,0,0|0|230
@spices | Basics
salt||sea salt,kosher salt,table salt,seasoning|0,0,0,0|0|290
black pepper||pepper,white pepper,peppercorns,ground black pepper|"|0|110
garlic powder||garlic salt|"|0|155
onion powder||onion salt|"|0|110
red pepper flakes||chilli flakes,red chilli flakes,chili flakes,pul biber|"|0|80
@spices | Ground spices
paprika||sweet paprika|0,0,0,0|0|110
smoked paprika||hot smoked paprika|"|0|110
cumin||ground cumin,cumin seeds|"|0|96
chili powder||chilli powder,red chilli powder|"|0|110
cayenne pepper||cayenne|"|0|90
turmeric||turmeric powder,ground turmeric|"|0|110
ground coriander||coriander seeds|"|0|80
cinnamon||ground cinnamon,cinnamon stick|"|0|125
ground ginger|||"|0|90
nutmeg||ground nutmeg,mace|"|0|110
allspice||allspice berries,juniper berries|"|0|100
cloves||ground cloves,ground clove|"|0|100
cardamom||cardamom pods,ground cardomom|"|0|90
star anise|||"|0|100
fennel seeds||caraway seed,anise|"|0|95
mustard seeds||mustard powder,fenugreek|"|0|100
saffron|||"|0|30
sumac||achiote seeds|"|0|100
@spices | Dried herbs
dried oregano||oregano,mexican oregano|0,0,0,0|0|40
dried basil|||"|0|40
dried thyme|||"|0|40
dried rosemary|||"|0|40
bay leaves||bay leaf,bay|"|0.2|40
dried dill||tarragon,marjoram,summer savoury|"|0|40
@spices | Blends
italian seasoning||mixed herbs,herbs de provence,bouquet garni|0,0,0,0|0|50
curry powder||mild curry powder|"|0|100
garam masala||biryani masala,tandoori masala|"|0|100
taco seasoning||fajita seasoning|"|0|100
cajun seasoning||cajun,creole seasoning,jerk|"|0|100
five spice||five spice powder,chinese five spice powder,szechuan peppercorns|"|0|100
everything bagel seasoning|||"|0|130
ras el hanout||all-purpose seasoning,mixed spice,lemon pepper,msg,sazon,speculaas spice mix|"|0|100
`;

export type Place = 'fridge' | 'freezer' | 'pantry' | 'spices';

export type Food = {
  /** What the app calls it, e.g. "red onions". */
  item: string;
  /** Items that can stand in for each other share one, e.g. "onions". */
  family: string;
  place: Place;
  group: string;
  /** True for words like "chicken" that recipes use without saying which kind. */
  general: boolean;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  each: number;
  cup: number;
};

/** Lower case, no accents or punctuation, last word singular, so spellings line up. */
export function normal(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f’']/g, '')
    .replace(/[(),.*]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(mixed |roasted |sweet )?peppers$/, 'bell peppers')
    .replace(/ies$/, 'y')
    .replace(/oes$/, 'o')
    .replace(/([^s])s$/, '$1');
}

/** Every spelling, normalised, to its food. */
export const FOODS = new Map<string, Food>();
/** Every item by its own name. */
export const ITEMS = new Map<string, Food>();

let place: Place = 'pantry';
let group = '';
let macros = [0, 0, 0, 0];
for (const line of TABLE.trim().split('\n')) {
  if (line.startsWith('@')) {
    const [p, g] = line.slice(1).split('|').map((x) => x.trim());
    place = p as Place;
    group = g;
    continue;
  }
  const [name, family, others, per100, each, cup] = line.split('|');
  if (per100 !== '"') macros = per100.split(',').map(Number);
  const item = name.replace('*', '');
  const [kcal, protein, carbs, fat] = macros;
  const food: Food = { item, family: family || item, place, group, general: name.startsWith('*'), kcal, protein, carbs, fat, each: Number(each), cup: Number(cup) };
  ITEMS.set(item, food);
  for (const n of [item, ...others.split(',').filter(Boolean)]) if (!FOODS.has(normal(n))) FOODS.set(normal(n), food);
}
// Recipes write "pepper" for the spice and "peppers" for the vegetable.
FOODS.set('pepper', ITEMS.get('black pepper')!);
const WATER: Food = { item: 'water', family: 'water', place: 'pantry', group: '', general: true, kcal: 0, protein: 0, carbs: 0, fat: 0, each: 0, cup: 237 };
for (const n of ['water', 'cold water', 'hot water', 'boiling water', 'warm water', 'lukewarm water', 'ice']) FOODS.set(normal(n), WATER);

export type FoodGroup = { title: string; items: string[] };

/** What Your kitchen offers in each place, in table order. */
export const CATALOG: Record<Place, FoodGroup[]> = { fridge: [], freezer: [], pantry: [], spices: [] };
for (const f of ITEMS.values()) {
  if (f.general) continue;
  const groups = CATALOG[f.place];
  let g = groups.find((x) => x.title === f.group);
  if (!g) groups.push((g = { title: f.group, items: [] }));
  g.items.push(f.item);
}
// Meat, fish and bread are just as often kept frozen.
const FREEZES = ['Chicken and poultry', 'Beef', 'Pork and lamb', 'Seafood'];
const DRY = ['taco shells', 'tortilla chips', 'crackers'];
CATALOG.freezer.push(...CATALOG.fridge.filter((g) => FREEZES.includes(g.title)), { title: 'Bread and wraps', items: CATALOG.pantry.find((g) => g.title === 'Bread and wraps')!.items.filter((i) => !DRY.includes(i)) });

export const PLACES: { id: Place; title: string }[] = [
  { id: 'fridge', title: 'Fridge' },
  { id: 'freezer', title: 'Freezer' },
  { id: 'pantry', title: 'Pantry' },
  { id: 'spices', title: 'Spices' },
];
