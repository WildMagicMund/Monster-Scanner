// The species list, how hard each is to find, and which are protected. Load after creatures.js.

/* ===== 5. SPECIES: one line per scannable thing. To add one, copy a line.
   S(group, scientific name, common name, template from ANIMALS, colours "main second belly accent [eye]", changes) */
const SPECIES = [];
function S(group, sci, name, base, colours, x = {}) {
  const b = ANIMALS[base];
  const c = colours ? colours.split(' ').map(h => '#' + h) : [...b.c];
  if (c.length < 5) c.push(b.c[4]);
  ANIMALS[name] = { ...b, ...x, name, c, o: { ...b.o, ...x.o } };
  SPECIES.push({ group, sci, name });
}
let G = 'mammal';
S(G,'Sciurus carolinensis','Eastern gray squirrel','Squirrel');
S(G,'Tamiasciurus hudsonicus','American red squirrel','Squirrel','b5562c 8a3c1e f6ead6 e08a3a',{o:{bulk:.7}});
S(G,'Tamias striatus','Eastern chipmunk','Squirrel','b9804a 3a2a22 f2e4cc e0a050',{pattern:'backstripe',ears:'round',o:{bulk:.68}});
S(G,'Glaucomys sabrinus','Northern flying squirrel','Squirrel','9a7f6a 6e584a f4eee4 c9a070',{wings:'bat',eyes:'beady',o:{eye:1.4}});
S(G,'Procyon lotor','Raccoon','Raccoon');
S(G,'Mephitis mephitis','Striped skunk','Skunk');
S(G,'Sylvilagus floridanus','Eastern cottontail rabbit','Rabbit');
S(G,'Lepus americanus','Snowshoe hare','Rabbit','e6e2dc b6ab9e fbfaf6 d8b0a8',{types:['Frost','Wild','Sky'],o:{leg:1.4}});
S(G,'Oryctolagus cuniculus','Domestic rabbit','Rabbit','e9ddcf 9a7258 fbf6ee eaa8a8',{ears:'floppy'});
S(G,'Marmota monax','Groundhog','Beaver','8a6a48 4e3a2a b89a72 b0763a',{tail:'stub',types:['Stone','Wild','Bloom']});
S(G,'Castor canadensis','North American beaver','Beaver');
S(G,'Ondatra zibethicus','Muskrat','Beaver','5a4030 3a2a22 9a7a5c b8763a',{tail:'long',o:{bulk:.9}});
S(G,'Cavia porcellus','Guinea pig','Bear','c9813f f4ece0 f8efe2 e0a060',{ears:'floppy',pattern:'patches',tail:'none',eyes:'round',types:['Wild','Bloom','Lumen'],o:{bulk:1.05,leg:.35,len:.9,head:1.15}});
S(G,'Mesocricetus auratus','Golden hamster','Mouse','e0a458 c07c34 faf0da eaa8a0',{ears:'round',tail:'stub',o:{bulk:1.1}});
S(G,'Peromyscus maniculatus','Deer mouse','Mouse','a3744c 7a5238 f6f0e6 e3a29c');
S(G,'Mus musculus','House mouse','Mouse');
S(G,'Rattus norvegicus','Brown rat','Mouse','7d654f 5a4436 cbbba6 d99a94',{ears:'round',types:['Gloom','Wild','Venom'],o:{bulk:.95,len:1.15}});
S(G,'Microtus pennsylvanicus','Meadow vole','Mouse','7a5c42 58402e b9a48c c99088',{ears:'round',tail:'stub',o:{bulk:.95}});
S(G,'Condylura cristata','Star-nosed mole','Mouse','3b3036 2a2228 5c4c54 e79aa0',{ears:'none',tail:'long',mouth:'whiskers',headgear:'none',o:{eye:.55,snout:1.6},types:['Stone','Gloom','Tide']});
S(G,'Atelerix albiventris','Pet hedgehog','Porcupine','c9b296 6e5640 f4ead8 eaa8a0',{o:{bulk:.95,leg:.4,snout:1.3}});
S(G,'Erethizon dorsatum','North American porcupine','Porcupine');
S(G,'Didelphis virginiana','Virginia opossum','Fox','b9b6b4 55525a f1eeea e7a3a6 1c1418',{tail:'long',ears:'round',eyes:'beady',types:['Gloom','Wild','Venom'],o:{socks:0,leg:.75}});
S(G,'Mustela richardsonii','American ermine','Fox','b98a58 2a2020 f8f0dc c89a60 1a1210',{ears:'round',tail:'tufted',eyes:'beady',o:{len:1.35,leg:.6,bulk:.7}});
S(G,'Mustela furo','Ferret','Fox','e8dcc4 5a4438 f6efe0 e0b090 3a1a14',{ears:'round',tail:'bushy',eyes:'beady',mask:1,maskAs:'#4a3830',o:{len:1.4,leg:.55,bulk:.78}});
S(G,'Neogale vison','American mink','Fox','4a3028 33211c 6a4a3c a86a48 1a1210',{ears:'round',eyes:'beady',types:['Tide','Gloom','Wild'],o:{socks:0,len:1.35,leg:.6,bulk:.75}});
S(G,'Lontra canadensis','River otter','Fox','6b4a34 4a3226 c8ac88 b88050 2a1a12',{ears:'round',tail:'lizard',mouth:'whiskers',eyes:'round',types:['Tide','Wild','Storm'],o:{socks:0,len:1.4,leg:.6,muzz:.55,snout:.8}});
S(G,'Pekania pennanti','Fisher','Fox','43302a 2a1e1c 6e5448 8a6a58 c89a30',{ears:'round',types:['Gloom','Wild','Stone'],o:{socks:0,len:1.3,leg:.75,bulk:.9}});
S(G,'Martes americana','American marten','Fox','9a6434 4a2e20 e8b86a c88a48 2a1a10',{types:['Bloom','Wild','Ember'],o:{len:1.2,leg:.8,bulk:.75}});
S(G,'Vulpes vulpes','Red fox','Fox');
S(G,'Canis latrans','Coyote','Wolf','ad8a62 6a5444 ece0ca c8a070 d89a30',{types:['Stone','Wild','Ember'],o:{bulk:.82,snout:1.45}});
S(G,'Canis lupus','Gray wolf','Wolf');
S(G,'Canis familiaris','Domestic dog','Wolf','d9a45a b47a38 f6e8cc e05a50 3a2010',{ears:'floppy',back:'none',pattern:'plain',eyes:'round',tail:'long',types:['Wild','Lumen','Bloom'],o:{leg:1,snout:1,muzz:.5,head:1.12}});
S(G,'Felis catus','Domestic cat','Lynx','d98a3c a65a22 faf0de e8a0a0 7ab83a',{ears:'pointed',tail:'long',pattern:'stripes',eyes:'slit',types:['Wild','Gloom','Lumen'],o:{leg:.85,bulk:.85,head:1.15}});
S(G,'Lynx canadensis','Canada lynx','Lynx');
S(G,'Lynx rufus','Bobcat','Lynx','b07a4a 5a3a2a ecdcc2 c86a3a c89a20',{types:['Ember','Wild','Stone'],o:{leg:.95}});
S(G,'Puma concolor','Cougar','Lynx','c89058 8a5c36 eeddc0 b86838 c8a030',{ears:'round',tail:'long',pattern:'plain',types:['Stone','Wild','Ember'],o:{len:1.25,bulk:1.05,leg:1}});
S(G,'Panthera leo','Lion','Lynx','d9a248 8a4a1e f2dcb0 b86a28 d89018',{ears:'round',tail:'tufted',back:'mane',pattern:'plain',types:['Ember','Lumen','Wild'],o:{bulk:1.25,head:1.1,snout:.8,muzz:.52}});
S(G,'Panthera tigris','Tiger','Lynx','e8801c 2a1c18 f8ecd4 f0a030 d8c020',{ears:'round',tail:'long',pattern:'stripes',types:['Ember','Storm','Wild'],o:{bulk:1.3,leg:1,snout:.8,muzz:.52}});
S(G,'Panthera uncia','Snow leopard','Lynx','cfd0d4 4a4650 f6f6f4 a8b8cc 70b8c8',{ears:'round',tail:'bushy',pattern:'rosettes',types:['Frost','Sky','Stone'],o:{bulk:1.1,leg:.95}});
S(G,'Acinonyx jubatus','Cheetah','Lynx','e0ac50 2e201a f6e6c4 d88030 c07818',{ears:'round',tail:'long',pattern:'spots',types:['Storm','Ember','Wild'],o:{leg:1.4,bulk:.8,head:.85}});
S(G,'Ursus americanus','American black bear','Bear','322c30 221d22 a5805c 6a5a60',{types:['Gloom','Bloom','Wild']});
S(G,'Ursus arctos','Brown bear','Bear');
S(G,'Ursus maritimus','Polar bear','Bear','eef0ea c6ccd0 fbfcf8 a8cce0 1a1a20',{types:['Frost','Tide','Lumen'],o:{neck:.4,snout:1.25,muzz:.45}});
S(G,'Ailuropoda melanoleuca','Giant panda','Bear','f2f0ea 2a262c fbfaf6 7ab060 201418',{pattern:'panda',mask:1,maskAs:'#2a262c',earMat:'dark',types:['Bloom','Wild','Lumen'],o:{head:1.25,snout:.7}});
S(G,'Phascolarctos cinereus','Koala','Bear','9c9aa0 6e6a74 e8e6e4 c8a0a8 2a1a14',{ears:'huge',tail:'none',types:['Bloom','Wild','Lumen'],o:{bulk:1.1,leg:.55,len:.75,head:1.25}});
S(G,'Ailurus fulgens','Red panda','Raccoon','c05224 3a201c f6e8d4 e08a40 2a140c',{ears:'pointed',types:['Ember','Bloom','Wild']});
S(G,'Gorilla gorilla','Gorilla','Beaver','39363c 252328 6a6670 8a5a48 7a4a20',{ears:'side',tail:'none',mouth:'fangs',types:['Stone','Wild','Gloom'],o:{bulk:1.45,head:1.05}});
S(G,'Osphranter rufus','Red kangaroo','Rabbit','b8683c 8a4a2c efd8bc d89060',{tail:'long',types:['Ember','Stone','Wild'],o:{bulk:1,leg:1.6,head:.85,snout:1.4}});
S(G,'Choloepus hoffmanni','Sloth','Raccoon','a08a6c 5a4636 e2d2b4 8aa858 2a1810',{ears:'none',tail:'stub',eyes:'sleepy',types:['Bloom','Stone','Lumen']});
S(G,'Dasypus novemcinctus','Armadillo','Porcupine','b09a88 7a685c d8c4b0 c8a080',{ears:'pointed',back:'shell',tail:'long',types:['Metal','Stone','Wild'],o:{snout:1.6,muzz:.35}});
S(G,'Myotis lucifugus','Little brown bat','Bat','7a5236 4e3424 a8805c b0705a');
S(G,'Sus scrofa','Wild boar','Boar');
S(G,'Sus domesticus','Domestic pig','Boar','eea6a0 d07c7c f8c8c0 e06a70 3a1c18',{back:'none',mouth:'none',tail:'curl',eyes:'round',types:['Wild','Bloom','Lumen']});
S(G,'Odocoileus virginianus','White-tailed deer','Deer');
S(G,'Alces alces','Moose','Moose');
S(G,'Cervus canadensis','Elk','Deer','a87448 4a2e22 e8cca0 d89850',{ears:'side',pattern:'plain',back:'mane',types:['Stone','Bloom','Storm'],o:{bulk:1.15}});
S(G,'Rangifer tarandus','Caribou','Deer','8a7460 4e4038 ece6dc c8a878',{pattern:'plain',mouth:'beard',types:['Frost','Sky','Wild'],o:{leg:1.5,bulk:1.1}});
S(G,'Bison bison','American bison','Moose','5c3a26 33201a 7a5238 a86838',{headgear:'horns',ears:'round',tail:'tufted',back:'mane',types:['Stone','Storm','Ember'],o:{leg:.8,bulk:1.5,head:1.1,neck:0,snout:1,thin:1}});
S(G,'Bos taurus','Cow','Moose','f0ece6 33282a f8f4ee eaa0a0 2a1810',{headgear:'horns',ears:'side',tail:'tufted',mouth:'none',pattern:'patches',muzMat:'inner',types:['Wild','Bloom','Stone'],o:{leg:.95,bulk:1.3,thin:1,snout:1,muzMat:'inner',neck:.2}});
S(G,'Equus caballus','Horse','Deer','9a5c34 2e1e1a c89468 d88040',{headgear:'none',ears:'pointed',tail:'bushy',back:'mane',pattern:'plain',types:['Storm','Wild','Sky'],o:{bulk:1.15,leg:1.5,snout:1.7,muzz:.45}});
S(G,'Equus quagga','Zebra','Deer','f1efe8 26222a f8f6f0 6a6a78',{headgear:'none',ears:'pointed',tail:'tufted',back:'spines',pattern:'stripes',spot:'#26222a',types:['Storm','Wild','Lumen'],o:{bulk:1.1,leg:1.4,snout:1.6}});
S(G,'Ovis aries','Sheep','Deer','efe9da 5a463c f8f4e8 d8c8a8',{headgear:'ram',pattern:'plain',skin:'fur',back:'clouds',types:['Sky','Lumen','Wild'],o:{bulk:1.25,leg:.85,neck:.2,thin:.8}});
S(G,'Capra hircus','Goat','Deer','c9bca8 6a5a4c f0ebde a89070 c89a10',{headgear:'horns',mouth:'beard',pattern:'saddle',spot:null,eyes:'slit',types:['Stone','Wild','Storm'],o:{leg:1.15,bulk:1}});
S(G,'Loxodonta africana','African elephant','Moose','8e8c92 6a666e b4b0b4 c89aa0 2a1a14',{ears:'huge',headgear:'none',mouth:'trunk',tail:'tufted',skin:'smooth',types:['Stone','Tide','Metal'],o:{leg:.9,bulk:1.6,head:1.3,neck:0,snout:.4,thin:1.3}});
S(G,'Giraffa camelopardalis','Giraffe','Deer','a8642c 7a4420 f2dca8 e0a040',{headgear:'antennae',pattern:'net',spot:'#f4e0ae',types:['Lumen','Wild','Sky'],o:{leg:2,neck:2.2,head:.75}});
S(G,'Diceros bicornis','Rhinoceros','Boar','8c8a88 66625f a8a4a0 b0a090 2a1810',{ears:'pointed',headgear:'nosehorn',back:'none',mouth:'none',tail:'tufted',skin:'smooth',types:['Metal','Stone','Wild'],o:{bulk:1.55,leg:.85,pig:0}});
S(G,'Hippopotamus amphibius','Hippopotamus','Boar','8a6a80 6a4a62 c89aa8 d87a8a 2a141c',{ears:'round',back:'none',mouth:'tusks',skin:'smooth',eyes:'round',types:['Tide','Stone','Wild'],o:{bulk:1.6,leg:.55,muzz:.8,snout:1.1,pig:0,head:1.15}});

G = 'bird';
S(G,'Corvus brachyrhynchos','American crow','Crow');
S(G,'Corvus corax','Common raven','Crow','26242e 17161c 3a3848 7a68b0 c8c8d8',{mouth:'beard',types:['Gloom','Storm','Metal'],o:{bulk:1.2}});
S(G,'Cyanocitta cristata','Blue jay','Cardinal','3f7fd0 24427a e8eef4 6ab0f0',{maskAs:'#1c2038',beak:'#33303a',types:['Sky','Storm','Tide']});
S(G,'Cardinalis cardinalis','Northern cardinal','Cardinal');
S(G,'Poecile atricapillus','Black-capped chickadee','Cardinal','a8a29a 33303a f4eee2 d8b080',{headgear:'none',maskAs:'#1a181e',beak:'#2a2830',types:['Frost','Sky','Wild'],o:{bulk:.95,head:1.25,leg:.7}});
S(G,'Turdus migratorius','American robin','Cardinal','6a5e58 3a302e e8722c c85820',{headgear:'none',mask:0,beak:'#e8b030',types:['Bloom','Wild','Sky']});
S(G,'Passer domesticus','House sparrow','Cardinal','9a7250 5a3c2a e2d4bc b07848',{headgear:'none',pattern:'speckles',beak:'#6a5444',types:['Wild','Sky','Stone'],o:{bulk:.85}});
S(G,'Haemorhous mexicanus','House finch','Cardinal','a88468 6a5040 e8dcc8 d8443a',{headgear:'none',mask:0,pattern:'speckles',beak:'#8a6a54',types:['Wild','Ember','Bloom'],o:{bulk:.82}});
S(G,'Junco hyemalis','Dark-eyed junco','Cardinal','5c5a66 3a3844 f0ece6 8a88a0',{headgear:'none',mask:0,beak:'#e8b0a0',types:['Frost','Gloom','Sky'],o:{bulk:.85}});
S(G,'Spinus tristis','American goldfinch','Cardinal','f2cc1c 2a262c faf2c0 ffe040',{headgear:'none',maskAs:'#201c22',types:['Lumen','Bloom','Sky'],o:{bulk:.82}});
S(G,'Icterus galbula','Baltimore oriole','Cardinal','f0861c 26222a f8b030 ffa020',{headgear:'none',pattern:'saddle',beak:'#7a7a8a',types:['Ember','Bloom','Sky']});
S(G,'Megaceryle alcyon','Belted kingfisher','Cardinal','4a7aa8 2a4666 f0f2f2 c87040',{mask:0,pattern:'saddle',beak:'#3a3a44',types:['Tide','Sky','Storm'],o:{head:1.25,beak:'long',leg:.6}});
S(G,'Sitta carolinensis','White-breasted nuthatch','Cardinal','7c8c9c 2c2e3a f8f6f0 b86a4a',{headgear:'none',maskAs:'#22242e',types:['Bloom','Frost','Wild'],o:{beak:'long',bulk:.85,leg:.6}});
S(G,'Agelaius phoeniceus','Red-winged blackbird','Crow','2a2830 d8342a 3a3844 f0c030',{pattern:'saddle',types:['Ember','Gloom','Sky'],o:{bulk:.85,beak:'cone'}});
S(G,'Quiscalus quiscula','Common grackle','Crow','2c2c48 1c3a48 3a3a5a 7a50c0 e8d040',{tail:'fan',types:['Metal','Gloom','Storm'],o:{bulk:.9}});
S(G,'Sturnus vulgaris','European starling','Crow','34303c 2a4a44 46424e 8a60b0 3a2a20',{pattern:'speckles',spot:'#e8dcc0',beak:'#e8c040',types:['Metal','Sky','Gloom'],o:{bulk:.85,beak:'cone'}});
S(G,'Columba livia','Rock pigeon','Goose','8a93a8 4c5268 c8ccd8 7a68b0 e07820',{beak:'#4a4450',types:['Metal','Sky','Wild'],o:{neck:.25,head:.9,web:0,beak:'cone',bulk:1.05}});
S(G,'Zenaida macroura','Mourning dove','Goose','a8907c 6e5a50 e0d0c0 b88a90 2a1a20',{tail:'feathers',pattern:'speckles',beak:'#4a3c3c',types:['Sky','Lumen','Wild'],o:{neck:.2,web:0,beak:'cone',bulk:.95}});
S(G,'Branta canadensis','Canada goose','Goose');
S(G,'Anas platyrhynchos','Mallard','Goose','7a6450 1f6a48 d8ccb8 3a58b0 1a1008',{maskAs:'#000000',pattern:'saddle',headTint:1,beak:'#eec024',types:['Tide','Sky','Bloom'],o:{neck:.3,bulk:1.05,head:1}});
S(G,'Aix sponsa','Wood duck','Goose','8a5a3a 1e5a4a e8d0a0 7a3a70 d8281c',{headgear:'crest',pattern:'saddle',beak:'#d8582c',types:['Tide','Bloom','Lumen'],o:{neck:.25,head:1.1}});
S(G,'Cygnus olor','Mute swan','Goose','f4f4f0 d4d8de fcfcfa 2a262c',{beak:'#e8702c',types:['Lumen','Tide','Frost'],o:{neck:1.5,bulk:1.2}});
S(G,'Gavia immer','Common loon','Goose','2a2c36 e8ecf0 f4f6f6 4a5a70 c81c1c',{pattern:'speckles',beak:'#2a2a30',types:['Tide','Gloom','Frost'],o:{neck:.4,leg:.35,beak:'crow'}});
S(G,'Phalacrocorax auritus','Double-crested cormorant','Goose','2c2c32 1e1e26 4a464e e89030 30b0a0',{headgear:'feathery',beak:'#d89038',types:['Tide','Gloom','Storm'],o:{neck:1,beak:'hook'}});
S(G,'Larus delawarensis','Ring-billed gull','Goose','e8eaec 8c96a8 fafafa 3a3a44 d8a818',{beak:'#eec434',types:['Sky','Tide','Storm'],o:{neck:.25,beak:'hook'}});
S(G,'Charadrius vociferus','Killdeer','Heron','9a7a58 3a2e28 f6f2ea d86a30 d81c1c',{headgear:'none',beak:'#2a2628',pattern:'bands',types:['Stone','Sky','Wild'],o:{leg:1.4,neck:.1,bulk:.8,beak:'cone',head:1}});
S(G,'Ardea herodias','Great blue heron','Heron');
S(G,'Phoenicopterus roseus','Flamingo','Heron','f08a9a d8506a fbc0c8 e84a60 f0d040',{headgear:'none',beak:'#3a2a30',types:['Tide','Lumen','Bloom'],o:{beak:'hook',leg:2.5,neck:1.3}});
S(G,'Struthio camelus','Ostrich','Turkey','33282c f0ece4 4a3a40 e8a898 2a1810',{mouth:'none',tail:'bushy',beak:'#e0a888',types:['Stone','Storm','Wild'],o:{leg:2.1,neck:1.4,head:.7,bulk:1.2}});
S(G,'Meleagris gallopavo','Wild turkey','Turkey');
S(G,'Gallus gallus','Chicken','Turkey','f2ead8 d8c4a0 fbf6ea d8342a 2a1408',{headgear:'crest',tail:'feathers',beak:'#eec040',types:['Wild','Ember','Lumen'],o:{bulk:1.05,neck:.2,head:.95,leg:.75}});
S(G,'Pavo cristatus','Peacock','Turkey','1c5ac0 1c8a68 2a78b8 3ad0a0 1a1008',{headgear:'antennae',mouth:'none',beak:'#c8b8a0',types:['Crystal','Lumen','Sky'],o:{neck:.75,head:.75}});
S(G,'Cathartes aura','Turkey vulture','Turkey','3a2c28 201a1c 4a3a34 c8383a 6a4a30',{mouth:'none',tail:'feathers',wings:'bird',mask:1,maskAs:'#c83a3a',beak:'#e8e0d0',types:['Gloom','Venom','Sky'],o:{beak:'hook',head:.85}});
S(G,'Haliaeetus leucocephalus','Bald eagle','Turkey','4a2e20 f4f0e6 5a3a28 f0c030 e8b010',{mouth:'none',tail:'feathers',wings:'bird',headTint:1,eyes:'fierce',beak:'#f0bc20',types:['Sky','Storm','Stone'],o:{beak:'hook',head:1,neck:.3}});
S(G,'Buteo jamaicensis','Red-tailed hawk','Owl','8a5434 b84a28 f0e0c4 d86030 c87a18',{ears:'none',eyes:'fierce',pattern:'speckles',beak:'#e8c050',wings:'bird',types:['Ember','Sky','Storm'],o:{disc:0,head:1.1,eye:1,up:1.4,leg:.9}});
S(G,'Accipiter cooperii','Cooper\'s hawk','Owl','5c6a84 3a4258 f0d0b0 b86a48 d83820',{ears:'none',eyes:'fierce',pattern:'speckles',spot:'#c87048',beak:'#4a4a58',types:['Storm','Sky','Metal'],o:{disc:0,head:1,eye:1,up:1.4,leg:1.1,bulk:.95}});
S(G,'Falco sparverius','American kestrel','Owl','c8682c 4a6a98 f4e4c4 2a2024 2a1808',{ears:'none',eyes:'fierce',pattern:'speckles',spot:'#2a2024',beak:'#e8c050',wings:'bird',types:['Ember','Storm','Sky'],o:{disc:0,head:1.15,eye:1.1,up:1.6,bulk:.85}});
S(G,'Falco peregrinus','Peregrine falcon','Owl','4a5468 2a2e3c e8e0d4 eec030 2a1808',{ears:'none',eyes:'fierce',mask:1,maskAs:'#1c1e28',beak:'#e8c040',wings:'bird',types:['Storm','Sky','Metal'],o:{disc:0,head:1.1,eye:1,up:1.5}});
S(G,'Bubo virginianus','Great horned owl','Owl');
S(G,'Bubo scandiacus','Snowy owl','Owl','f2f2ee 4a4650 fbfbf8 d8d8e0 f0c010',{ears:'none',spot:'#4a4650',types:['Frost','Lumen','Sky']});
S(G,'Strix varia','Barred owl','Owl','8a7462 4e3e36 e8ddc8 a89078 2a140c',{ears:'none',pattern:'bands',types:['Gloom','Bloom','Wild']});
S(G,'Megascops asio','Eastern screech owl','Owl','a85c3c 6e3a28 e8d0b8 d88050 e8c020',{pattern:'stripes',types:['Ember','Gloom','Bloom'],o:{bulk:.9,head:1.75}});
S(G,'Dryobates pubescens','Downy woodpecker','Cardinal','2a282e f4f2ec f8f6f0 d82828',{headgear:'none',pattern:'spots',mask:0,beak:'#4a4650',types:['Wild','Bloom','Frost'],o:{beak:'long',bulk:.82}});
S(G,'Dryocopus pileatus','Pileated woodpecker','Cardinal','2a282e f4f0e8 33303a e82424',{maskAs:'#000000',beak:'#6a6468',types:['Bloom','Ember','Wild'],o:{beak:'long',neck:.4,bulk:1.05}});
S(G,'Archilochus colubris','Ruby-throated hummingbird','Cardinal','2c9a5a 1a5a44 eef0ea d81c40',{headgear:'none',mask:0,wings:'clear',beak:'#2a242a',types:['Bloom','Sky','Crystal'],o:{beak:'long',bulk:.65,head:1.05,leg:.4}});
S(G,'Melopsittacus undulatus','Budgerigar','Cardinal','6ac83a f0e048 a8e060 2a78d0',{headgear:'none',mask:0,pattern:'bands',spot:'#2a3a20',beak:'#d8a868',types:['Bloom','Lumen','Sky'],o:{beak:'hook',bulk:.85}});
S(G,'Nymphicus hollandicus','Cockatiel','Cardinal','a8a6ac f4e048 d8d6dc f07828',{mask:0,beak:'#8a8890',types:['Lumen','Sky','Storm'],o:{beak:'hook'}});
S(G,'Ara macao','Scarlet macaw','Cardinal','d8241c 1c5cc8 e85030 f0c818',{headgear:'none',maskAs:'#000000',mask:0,pattern:'saddle',tail:'long',beak:'#e8dcc4',types:['Ember','Tide','Bloom'],o:{beak:'hook',bulk:1.15}});
S(G,'Fratercula arctica','Atlantic puffin','Goose','28262e f4f2ec fcfaf4 f07020',{mask:1,maskAs:'#fbfaf4',beak:'#f06820',types:['Tide','Frost','Sky'],o:{neck:0,head:1.3,up:1.3,leg:.5,beak:'hook',bulk:.95}});
S(G,'Aptenodytes forsteri','Emperor penguin','Goose','26283a 1a1c28 f6f4ec f0b030 2a1808',{tail:'stub',beak:'#3a3440',types:['Frost','Tide','Wild'],o:{neck:0,up:4,leg:.2,head:1.05,beak:'crow'}});

G = 'insect';
S(G,'Danaus plexippus','Monarch butterfly','Monarch');
S(G,'Vanessa atalanta','Red admiral butterfly','Monarch','241c1e f4f0ea 3a2e30 d83a24',{wing:['#33262a','#d83a24','#f8f4ee'],types:['Ember','Sky','Gloom']});
S(G,'Nymphalis antiopa','Mourning cloak butterfly','Monarch','33202a f0e0a0 4a3038 6a90d8',{wing:['#5a2430','#e8d48a','#6a90d8'],types:['Gloom','Sky','Bloom']});
S(G,'Papilio canadensis','Canadian tiger swallowtail','Monarch','2a2420 f4d028 4a4030 e86028',{wing:['#f4d028','#241c18','#4a80c8'],tail:'fin',types:['Lumen','Sky','Storm']});
S(G,'Pieris rapae','Cabbage white butterfly','Monarch','8a8a80 f4f4ea d8d8c8 b8d868',{wing:['#f6f6ea','#5a5a54','#d8e088'],types:['Bloom','Sky','Lumen']});
S(G,'Morpho peleides','Blue morpho butterfly','Monarch','2a2830 1c1c28 4a4452 30a0f0',{wing:['#1c8cf0','#14141c','#90e0ff'],types:['Crystal','Sky','Tide']});
S(G,'Actias luna','Luna moth','Luna moth');
S(G,'Hyalophora cecropia','Cecropia moth','Luna moth','a83a2c e8d8c0 f0e4d0 d86848',{wing:['#6a4438','#c83c2c','#f0e0c8'],types:['Ember','Stone','Gloom']});
S(G,'Attacus atlas','Atlas moth','Luna moth','a85a28 e8b870 f0d8a8 d87830',{wing:['#b85c24','#5a2c20','#f4d890'],types:['Ember','Lumen','Sky'],o:{bulk:1.4}});
S(G,'Lymantria dispar','Spongy moth','Luna moth','b8a088 6a5440 e8dcc8 a88058',{wing:['#cdb89a','#6a5440','#8a6a50'],tail:'none',types:['Stone','Wild','Venom']});
S(G,'Bombyx mori','Silkworm','Caterpillar','f0ece0 b8ac9c fbf8f0 d8c8b0',{types:['Lumen','Sky','Wild']});
S(G,'Malacosoma americanum','Eastern tent caterpillar','Caterpillar','33262a 4a80c8 8a6a48 f0a030',{pattern:'backstripe',spot:'#f4f0e0',skin:'fur',types:['Venom','Wild','Storm']});
S(G,'Pyrrharctia isabella','Woolly bear moth caterpillar','Caterpillar','b85824 2a2020 c87840 e8a040',{skin:'fur',back:'quills',types:['Frost','Ember','Wild']});
S(G,'Harmonia axyridis','Asian lady beetle','Ladybug','f08a1c 26222a 2a262e f4f0e6',{types:['Ember','Venom','Wild']});
S(G,'Coccinella septempunctata','Seven-spotted lady beetle','Ladybug');
S(G,'Popillia japonica','Japanese beetle','Ladybug','b8702c 1e7a4c 1e5a40 f0f0d8',{pattern:'saddle',types:['Metal','Venom','Bloom']});
S(G,'Agrilus planipennis','Emerald ash borer','Stag beetle','18a060 0c6a48 3a8a58 c8b830',{mouth:'none',wings:'none',skin:'chitin',types:['Crystal','Venom','Metal'],o:{len:1.35,bulk:.75}});
S(G,'Lucanus capreolus','Stag beetle','Stag beetle');
S(G,'Dynastes tityus','Rhinoceros beetle','Stag beetle','8a8a40 33301c 6a6a34 b8a850',{mouth:'none',headgear:'nosehorn',pattern:'speckles',spot:'#2a2414',types:['Metal','Stone','Bloom'],o:{bulk:1.2}});
S(G,'Goliathus goliatus','Goliath beetle','Stag beetle','f0ece0 2a201c 6a4438 a85a30',{mouth:'none',headgear:'horns',pattern:'stripes',types:['Stone','Wild','Metal'],o:{bulk:1.35}});
S(G,'Periplaneta americana','American cockroach','Stag beetle','9a5424 6a3418 b87838 e0b060',{mouth:'none',headgear:'antennae',wings:'none',types:['Gloom','Venom','Wild'],o:{len:1.3,bulk:.8,leg:1.2}});
S(G,'Forficula auricularia','European earwig','Ant','7a3c24 4a2418 a86838 c88040',{mouth:'none',tail:'fin',headgear:'antennae',types:['Gloom','Stone','Wild'],o:{len:1.3,bulk:.8}});
S(G,'Lepisma saccharinum','Silverfish','House centipede','b4bcc8 848c9c dce0e8 9ab0d0',{tail:'feathers',skin:'scales',types:['Metal','Gloom','Frost'],o:{legs:'stub',len:1,flat:1}});
S(G,'Reticulitermes flavipes','Termite','Ant','e8d0a0 c08848 f4e4c0 d89a50',{types:['Stone','Spore','Wild'],o:{bulk:1}});
S(G,'Camponotus pennsylvanicus','Black carpenter ant','Ant','2c282c 18161a 4a4448 8a6a48',{types:['Stone','Metal','Gloom']});
S(G,'Atta cephalotes','Leafcutter ant','Ant','a8542c 7a3818 c87c48 6ab048',{back:'leaves',types:['Bloom','Metal','Wild']});
S(G,'Apis mellifera','Western honey bee','Honey bee');
S(G,'Bombus impatiens','Common eastern bumble bee','Honey bee','2a242a f0c424 33282c ffd850',{types:['Bloom','Storm','Sky'],o:{bulk:1.45,head:.95}});
S(G,'Xylocopa virginica','Eastern carpenter bee','Honey bee','1e1c26 e8b020 2a2830 9a7ad8',{types:['Stone','Sky','Gloom'],o:{bulk:1.35}});
S(G,'Vespula germanica','German yellowjacket','Hornet','f4c81c 221e22 f8dc60 f0a018',{types:['Venom','Storm','Ember']});
S(G,'Dolichovespula maculata','Bald-faced hornet','Hornet');
S(G,'Polistes dominula','European paper wasp','Hornet','2c2628 eec424 eec424 e88018',{types:['Venom','Sky','Metal'],o:{bulk:.75,len:1.15}});
S(G,'Aedes vexans','Mosquito','Honey bee','6a5a58 d8d0c8 a89890 d86868',{pattern:'bands',skin:'chitin',headgear:'feathery',mouth:'none',types:['Venom','Gloom','Tide'],o:{bulk:.65,fuzz:0,leg:1.5,len:1.2,eye:1.3}});
S(G,'Tipula paludosa','Crane fly','Dragonfly','b09468 7a6440 d8c498 c8a060 4a6a30',{headgear:'antennae',wings:'clear',types:['Sky','Wild','Tide'],o:{len:1.3,bulk:.75}});
S(G,'Musca domestica','House fly','Honey bee','54525c 2e2c34 9a98a0 a8b8d0 b82818',{pattern:'backstripe',headgear:'none',eyes:'compound',types:['Gloom','Venom','Sky'],o:{bulk:.95,eye:1.7,fuzz:0}});
S(G,'Anax junius','Common green darner dragonfly','Dragonfly');
S(G,'Enallagma civile','Damselfly','Dragonfly','1c90d8 1a2438 80c8f0 50d8f0 1c3a70',{types:['Tide','Crystal','Sky'],o:{bulk:.7,len:1.8}});
S(G,'Chrysoperla carnea','Green lacewing','Dragonfly','8ad058 5aa838 c8ec98 d8f080 e8b818',{headgear:'antennae',eyes:'round',wings:'clear',types:['Lumen','Bloom','Sky'],o:{len:1.1,bulk:.85}});
S(G,'Mantis religiosa','European mantis','Mantis');
S(G,'Diapheromera femorata','Walking stick','Mantis','8a6c44 6a5030 b09460 7ab048 d8b840',{skin:'bark',types:['Bloom','Stone','Wild'],o:{bulk:.6,len:1.2,head:.8,leg:1.3}});
S(G,'Gryllus pennsylvanicus','Fall field cricket','Cricket','2e2620 1c1816 5a4a3a a86830',{types:['Gloom','Storm','Wild']});
S(G,'Melanoplus femurrubrum','Red-legged grasshopper','Cricket','8a9438 c04028 d8cc78 e05030',{types:['Bloom','Ember','Wild']});
S(G,'Microcentrum rhombifolium','Katydid','Cricket','58b838 3a8a2c b0e070 d8e048',{wings:'leaf',types:['Bloom','Sky','Storm']});
S(G,'Neotibicen canicularis','Dog-day cicada','Honey bee','3a4a34 1c201c b8c8a8 70a850 c04828',{wings:'clear',skin:'chitin',headgear:'none',eyes:'compound',types:['Storm','Bloom','Stone'],o:{bulk:1.3,fuzz:0,eye:1.3,fly:0}});
S(G,'Halyomorpha halys','Brown marmorated stink bug','Ladybug','84684c 4a3a2c c8b494 e8dcc0',{pattern:'speckles',types:['Venom','Stone','Gloom'],o:{len:1.1}});
S(G,'Boisea trivittata','Boxelder bug','Ladybug','2c262a e04824 3a3034 f06030',{pattern:'backstripe',types:['Ember','Venom','Bloom'],o:{len:1.25,bulk:.8,leg:1}});
S(G,'Photinus pyralis','Common eastern firefly','Firefly');
S(G,'Aquarius remigis','Water strider','House centipede','5a4a3c 33281e 9a8874 70b0c8',{headgear:'antennae',types:['Tide','Wild','Frost'],o:{len:.55,bulk:.8,head:1.1}});

G = 'arachnid';
S(G,'Argiope aurantia','Yellow garden spider','Garden spider','f0c818 2a2228 e8d890 f8d830');
S(G,'Araneus diadematus','Cross orbweaver spider','Garden spider','b8743c 4a2c20 e0bc88 f0ecd8');
S(G,'Dolomedes tenebrosus','Dark fishing spider','Garden spider','6a5444 2c2220 a89078 c8a878',{pattern:'saddle',types:['Tide','Gloom','Stone'],o:{bulk:1.1}});
S(G,'Latrodectus variolus','Northern black widow','Black widow');
S(G,'Eratigena atrica','Giant house spider','Garden spider','8a6240 4a3224 b89870 c08850',{pattern:'zigzag',types:['Gloom','Wild','Stone'],o:{leg:1.25}});
S(G,'Misumena vatia','Goldenrod crab spider','Garden spider','f6e030 e8a018 faf4b0 e83848',{pattern:'plain',types:['Bloom','Lumen','Venom'],o:{sock:0,leg:.85}});
S(G,'Salticus scenicus','Zebra jumping spider','Garden spider','2e2a30 f2f0ea d0ccc8 60c0d0',{pattern:'bands',eyes:'round',types:['Storm','Wild','Lumen'],o:{eye:1.6,head:1.3,leg:.7,bulk:.8}});
S(G,'Phidippus audax','Bold jumping spider','Garden spider','28242c f0ece4 3a343c 28c890',{pattern:'spots',eyes:'round',types:['Gloom','Crystal','Storm'],o:{eye:1.6,head:1.35,leg:.7,sock:0}});
S(G,'Pholcus phalangioides','Cellar spider','Garden spider','c8b8a4 8a7868 e4d8c8 a89888',{pattern:'plain',skin:'smooth',types:['Gloom','Sky','Frost'],o:{leg:1.7,bulk:.65,sock:0}});
S(G,'Phalangium opilio','Harvestman','Garden spider','a87c50 5a3e2c d4b488 d89050',{pattern:'saddle',mouth:'none',types:['Stone','Wild','Bloom'],o:{leg:1.85,bulk:.7,len:.6,sock:0}});
S(G,'Brachypelma hamorii','Tarantula','Garden spider','2c2428 e86820 4a3a38 f08830',{pattern:'plain',types:['Ember','Stone','Venom'],o:{bulk:1.3,head:1.2}});
S(G,'Pandinus imperator','Emperor scorpion','Crayfish','2a2838 16141e 4a4660 3a3450',{tail:'stinger',headgear:'none',types:['Venom','Stone','Gloom'],o:{len:1,bulk:1}});
S(G,'Ixodes scapularis','Blacklegged tick','Garden spider','a83c24 26202a c87050 d86040',{pattern:'saddle',mouth:'none',skin:'chitin',types:['Venom','Gloom','Wild'],o:{bulk:1.1,leg:.55,head:.7,sock:0}});
S(G,'Dermacentor variabilis','American dog tick','Garden spider','7a4a2c d8c8b0 a87850 e0d0b8',{pattern:'patches',mouth:'none',skin:'chitin',types:['Venom','Stone','Wild'],o:{bulk:1.15,leg:.55,head:.7,sock:0}});

G = 'reptile';
S(G,'Chelydra serpentina','Snapping turtle','Snapping turtle');
S(G,'Chrysemys picta','Painted turtle','Painted turtle');
S(G,'Emydoidea blandingii','Blanding\'s turtle','Painted turtle','4a5040 2c322c f0d038 d8b820',{pattern:'speckles',shell:'#33382c',types:['Tide','Lumen','Stone']});
S(G,'Trachemys scripta','Red-eared slider','Painted turtle','5a7a38 33502c e0c858 d83820',{mask:1,shell:'#40583a'});
S(G,'Chelonia mydas','Green sea turtle','Painted turtle','6a8a68 40583c d8d0a0 c8a058',{pattern:'net',spot:'#d8d4a8',tail:'none',wings:'fins',shell:'#7a6238',types:['Tide','Crystal','Bloom']});
S(G,'Thamnophis sirtalis','Common garter snake','Garter snake');
S(G,'Nerodia sipedon','Northern water snake','Garter snake','8a6a50 4a3428 d8c4a0 c86838',{pattern:'bands',types:['Tide','Venom','Stone']});
S(G,'Storeria dekayi','Brown snake','Garter snake','9a744c 5c4230 e8d4b0 c89060',{pattern:'speckles',types:['Stone','Wild','Spore'],o:{bulk:.8}});
S(G,'Lampropeltis triangulum','Milksnake','Milksnake');
S(G,'Python regius','Ball python','Milksnake','4a3024 c89c50 e8dcc0 d8a850 8a6a18',{pattern:'patches',types:['Stone','Gloom','Wild'],o:{bulk:1.35}});
S(G,'Pantherophis guttatus','Corn snake','Milksnake','e8822c b8381c f4e0c0 f0a030 c81c10',{pattern:'patches',types:['Ember','Bloom','Wild']});
S(G,'Ophiophagus hannah','King cobra','Garter snake','5a5430 d8c068 e8dca0 e8b030',{pattern:'bands',mouth:'fangs',eyes:'fierce',o:{hood:1,neck:.7},types:['Venom','Metal','Storm']});
S(G,'Crotalus horridus','Rattlesnake','Milksnake','b89458 4a3420 e8d4a0 d89838 c89818',{pattern:'zigzag',mouth:'fangs',eyes:'slit',tail:'ringed',types:['Venom','Stone','Ember']});
S(G,'Eublepharis macularius','Leopard gecko','Gecko');
S(G,'Pogona vitticeps','Bearded dragon','Bearded dragon');
S(G,'Iguana iguana','Green iguana','Bearded dragon','6ab048 3a7030 c8e090 e89030',{back:'sail',types:['Bloom','Stone','Ember'],o:{len:1.3}});
S(G,'Chamaeleo calyptratus','Veiled chameleon','Bearded dragon','48b858 f0d030 d0f080 2aa8d8 d87818',{headgear:'crest',back:'none',mouth:'none',tail:'curl',pattern:'bands',types:['Crystal','Bloom','Lumen'],o:{eye:1.5,leg:1.4}});
S(G,'Alligator mississippiensis','American alligator','Bearded dragon','3c5a34 223820 c8c084 8a9a48 d8b020',{mouth:'fangs',back:'plates',pattern:'saddle',eyes:'slit',types:['Tide','Stone','Metal'],o:{len:1.5,snout:2.2,bulk:1.2,leg:.6}});
S(G,'Varanus komodoensis','Komodo dragon','Bearded dragon','8a7c68 544a40 b8ac90 c86848 8a4a20',{mouth:'none',back:'none',pattern:'speckles',eyes:'fierce',types:['Venom','Stone','Gloom'],o:{len:1.35,bulk:1.35,snout:1.5}});

G = 'amphibian';
S(G,'Lithobates clamitans','Green frog','Frog');
S(G,'Lithobates catesbeianus','American bullfrog','Frog','6a8a34 3a5424 e8e0a8 c8a030',{types:['Tide','Stone','Bloom'],o:{bulk:1.3}});
S(G,'Lithobates sylvaticus','Wood frog','Frog','b07448 4a2c20 ecd4ac d89050',{mask:1,maskAs:'#2a1a14',types:['Frost','Bloom','Wild']});
S(G,'Lithobates pipiens','Northern leopard frog','Frog','78b040 2c3a20 f0f0c8 d8c048',{pattern:'spots',types:['Tide','Storm','Bloom']});
S(G,'Pseudacris crucifer','Spring peeper','Frog','c89860 6a4830 f4e4c0 e8a860',{pattern:'backstripe',types:['Sky','Bloom','Storm'],o:{bulk:.75,eye:1.2}});
S(G,'Dryophytes versicolor','Gray tree frog','Frog','8a9a88 4a5a4c e4e4d0 f0c020',{pattern:'patches',skin:'smooth',types:['Bloom','Stone','Gloom'],o:{bulk:.85}});
S(G,'Anaxyrus americanus','American toad','Toad');
S(G,'Dendrobates tinctorius','Poison dart frog','Frog','1c68e0 101028 40a8f0 f8d820 1a1008',{pattern:'spots',eyes:'beady',types:['Venom','Tide','Crystal'],o:{bulk:.8}});
S(G,'Ambystoma maculatum','Spotted salamander','Salamander');
S(G,'Salamandra salamandra','Fire salamander','Salamander','241e24 f8b810 4a3a40 f87020',{pattern:'patches',types:['Ember','Venom','Gloom']});
S(G,'Plethodon cinereus','Eastern red-backed salamander','Salamander','4a3c44 c84a2c 8a808c e06838',{pattern:'backstripe',types:['Bloom','Stone','Wild'],o:{bulk:.75,len:1.25}});
S(G,'Notophthalmus viridescens','Eastern newt','Salamander','e8661c c81c14 f4a848 f08028',{pattern:'speckles',spot:'#c81c14',types:['Ember','Venom','Tide'],o:{bulk:.8}});
S(G,'Necturus maculosus','Mudpuppy','Axolotl','7a6450 3a3030 b8a084 b84a50',{pattern:'spots',types:['Tide','Stone','Spore']});
S(G,'Ambystoma mexicanum','Axolotl','Axolotl');

G = 'fish';
S(G,'Carassius auratus','Goldfish','Goldfish');
S(G,'Poecilia reticulata','Guppy','Goldfish','7ab0c8 f07828 d8e8e8 e83878',{o:{bulk:.75},types:['Tide','Lumen','Crystal']});
S(G,'Betta splendens','Betta fish','Goldfish','2444c0 a81c58 6a88e0 d8206a',{back:'sail',types:['Crystal','Tide','Ember']});
S(G,'Cyprinus carpio','Common carp','Goldfish','a88c48 6a5830 e8d490 c87830',{mouth:'whiskers',pattern:'net',skin:'scales',types:['Tide','Stone','Metal'],o:{bulk:1.25,len:1.2,eye:1}});
S(G,'Amphiprion ocellaris','Clownfish','Goldfish','f07018 f8f6f0 f89038 28202a',{pattern:'bands',spot:'#f8f6f0',types:['Tide','Bloom','Lumen'],o:{bulk:.95}});
S(G,'Paracanthurus hepatus','Blue tang','Goldfish','1c58d8 121a44 3a80e8 f8d018',{pattern:'saddle',types:['Tide','Crystal','Storm'],o:{bulk:1.15,len:.9}});
S(G,'Tetraodon mbu','Pufferfish','Goldfish','c8b040 33301c f4f0d0 e89830 30a880',{pattern:'spots',back:'quills',types:['Venom','Tide','Metal'],o:{bulk:1.5,len:.65,eye:1.35}});
S(G,'Esox lucius','Northern pike','Pike');
S(G,'Micropterus salmoides','Largemouth bass','Pike','5c7c3c 24381c d8e0b0 a89040',{pattern:'backstripe',mouth:'none',types:['Tide','Bloom','Stone'],o:{bulk:1.1,len:1.15}});
S(G,'Micropterus dolomieu','Smallmouth bass','Pike','8a7438 46381c dcd0a0 c87028',{pattern:'bands',mouth:'none',types:['Tide','Stone','Wild'],o:{bulk:1,len:1.15}});
S(G,'Perca flavescens','Yellow perch','Pike','e8bc28 3a4a20 f8ecb0 f07820',{pattern:'bands',back:'spines',mouth:'none',types:['Tide','Lumen','Metal'],o:{bulk:1,len:1.05}});
S(G,'Sander vitreus','Walleye','Pike','a89438 4a4420 e8e0b8 c8a848 d8e0e8',{pattern:'saddle',eyes:'glow',types:['Gloom','Tide','Storm'],o:{bulk:.85,len:1.3}});
S(G,'Oncorhynchus mykiss','Rainbow trout','Pike','8a9c78 e86078 eef0e8 70b0c0 2a1a10',{pattern:'backstripe',mouth:'none',eyes:'round',types:['Tide','Sky','Crystal'],o:{bulk:.95,len:1.35}});
S(G,'Ameiurus nebulosus','Brown bullhead','Pike','6a4c2c 3a2a1a c8ac78 8a5c34',{mouth:'whiskers',pattern:'patches',skin:'smooth',types:['Tide','Gloom','Stone'],o:{bulk:1.05,len:1.1,eye:.8}});
S(G,'Lepomis gibbosus','Pumpkinseed sunfish','Goldfish','6a9848 e8801c f8c848 30a0c8 d83018',{pattern:'speckles',types:['Tide','Ember','Bloom'],o:{bulk:1.3,len:.85}});
S(G,'Acipenser fulvescens','Lake sturgeon','Pike','6c6c70 46464c c8c4bc 8a8478',{mouth:'whiskers',back:'plates',eyes:'beady',skin:'smooth',types:['Stone','Metal','Tide'],o:{bulk:.9,len:1.6}});
S(G,'Carcharodon carcharias','Great white shark','Pike','6a7a90 4c5868 f4f6f6 8292a8 101014',{back:'sail',pattern:'plain',skin:'smooth',mouth:'fangs',eyes:'beady',types:['Tide','Storm','Metal'],o:{bulk:1.3,len:1.35}});

G = 'other creepy-crawly';
S(G,'Cepaea nemoralis','Grove snail','Snail','d8c060 8a7438 f0e4a8 e0b040',{pattern:'plain',shell:'#d8a828'});
S(G,'Limax maximus','Leopard slug','Leopard slug');
S(G,'Arion vulgaris','Slug','Leopard slug','c8602c 7a341c e8a068 e88040',{pattern:'plain',types:['Venom','Bloom','Tide']});
S(G,'Faxonius virilis','Crayfish','Crayfish');
S(G,'Callinectes sapidus','Blue crab','Crayfish','4a7c78 2a4c58 d8d4c0 2890e0',{tail:'none',types:['Tide','Storm','Metal'],o:{len:1,bulk:1.1}});
S(G,'Homarus americanus','American lobster','Crayfish','8a2c1c 4a1c18 c87048 d84424',{types:['Tide','Metal','Ember'],o:{bulk:1.15,len:1.5}});
S(G,'Coenobita clypeatus','Hermit crab','Crayfish','d8603c a83c28 f0a878 f07850',{back:'spiral',tail:'none',shell:'#c8a878',types:['Tide','Stone','Lumen'],o:{len:1}});
S(G,'Armadillidium vulgare','Pill bug','Ladybug','6c707c 3c404c a0a4ac c8ccd4',{pattern:'bands',spot:'#4a4e5a',types:['Metal','Stone','Wild'],o:{len:1.15,leg:.45}});
S(G,'Lumbricus terrestris','Earthworm','Earthworm');
S(G,'Narceus americanus','Millipede','House centipede','4a2c30 c8582c 7a4a44 e87838',{pattern:'bands',types:['Stone','Venom','Spore'],o:{legs:'stub',len:1.45,bulk:.85,flat:1}});
S(G,'Scutigera coleoptrata','House centipede','House centipede');

G = 'plant';
S(G,'Taraxacum officinale','Dandelion','Dandelion');
S(G,'Helianthus annuus','Sunflower','Dandelion','6aa83c 4a7828 c8e088 f8c018',{eyes:'round',types:['Lumen','Bloom','Ember'],o:{bulk:1.15,len:1.25},cap:null});
S(G,'Rosa rugosa','Rose','Dandelion','4a8838 33602c a8d080 d82848',{back:'spines',types:['Bloom','Venom','Crystal']});
S(G,'Trifolium repens','White clover','Dandelion','6ab04c 3c7c34 c4e49c f4f0e4',{types:['Bloom','Lumen','Wild'],o:{bulk:.85}});
S(G,'Echinacea purpurea','Purple coneflower','Dandelion','6a9c40 8a4a20 bcd888 b858c8',{types:['Bloom','Venom','Storm'],o:{len:1.2}});
S(G,'Trillium grandiflorum','Trillium','Dandelion','4c9844 2c6830 b4d890 fbf8f4',{types:['Bloom','Frost','Lumen']});
S(G,'Tulipa gesneriana','Tulip','Dandelion','78b850 508c38 c8e8a0 f04850',{types:['Bloom','Sky','Ember'],o:{len:1.15,bulk:.9}});
S(G,'Solidago canadensis','Canada goldenrod','Aloe','9ab040 6a8028 d0dc88 f4cc18',{leaf:'#e8c020',types:['Lumen','Bloom','Storm'],o:{top:'spike',len:1.35,bulk:.8}});
S(G,'Lavandula angustifolia','Lavender','Aloe','8aa878 60805c c0d4ac a870d8',{leaf:'#8a60c0',types:['Bloom','Lumen','Gloom'],o:{top:'spike',bulk:.85,len:1.3}});
S(G,'Plantago major','Broadleaf plantain','Aloe','8aa850 607c38 c4d890 a89868',{leaf:'#4c8c38',types:['Bloom','Stone','Wild']});
S(G,'Typha latifolia','Cattail','Aloe','7a4824 583018 a87448 d0a860',{leaf:'#7c9c48',types:['Tide','Bloom','Wild'],o:{top:'spike',len:1.6,bulk:.75}});
S(G,'Dionaea muscipula','Venus flytrap','Aloe','60a840 b81c38 b8e088 e83858',{leaf:'#88b830',mouth:'fangs',eyes:'fierce',types:['Venom','Bloom','Gloom'],o:{bulk:1.15}});
S(G,'Cucurbita pepo','Pumpkin','Aloe','e8761c b85410 f8a840 70a038',{pattern:'bands',spot:'#c85c14',leaf:'#4a8c34',types:['Ember','Gloom','Bloom'],o:{bulk:1.6,len:.75}});
S(G,'Dracaena trifasciata','Snake plant','Aloe','b87048 8a5030 d8a070 e8c838',{leaf:'#3c7844',types:['Bloom','Venom','Metal'],o:{len:1.3}});
S(G,'Chlorophytum comosum','Spider plant','Aloe','b8785c 8c5440 dca888 f0f0c0',{leaf:'#9cc858',types:['Bloom','Sky','Lumen']});
S(G,'Epipremnum aureum','Golden pothos','Aloe','d0d4dc a0a4b0 eceef0 e8d048',{leaf:'#6cb038',types:['Bloom','Lumen','Tide']});
S(G,'Monstera deliciosa','Monstera','Aloe','c07c50 905838 e0ac80 90d070',{leaf:'#2c8848',types:['Bloom','Tide','Gloom'],o:{bulk:1.25}});
S(G,'Aloe vera','Aloe vera','Aloe');
S(G,'Toxicodendron radicans','Poison ivy','Aloe','788838 505c24 b4c470 c83828',{leaf:'#58901c',eyes:'fierce',types:['Venom','Bloom','Gloom']});
S(G,'Phyllostachys aurea','Bamboo','Cactus','98b838 688820 c8dc80 e8e890',{pattern:'bands',spot:'#5c7c1c',types:['Bloom','Sky','Metal'],o:{len:1.7,bulk:.7}});
S(G,'Carnegiea gigantea','Saguaro cactus','Cactus');
S(G,'Acer saccharum','Sugar maple','Maple');
S(G,'Acer platanoides','Norway maple','Maple','7a6250 5a4638 a08c74 e8c030',{leaf:'#d8b820',types:['Bloom','Lumen','Wild']});
S(G,'Quercus rubra','Red oak','Maple','6c4c38 4c3428 98765c a84830',{leaf:'#4c7c30',types:['Bloom','Stone','Ember'],o:{bulk:1.2}});
S(G,'Betula papyrifera','Paper birch','Maple','eeeade 33302c faf8f0 b8d860',{leaf:'#88b830',pattern:'speckles',skin:'smooth',types:['Frost','Bloom','Sky'],o:{bulk:.85,len:1.3}});
S(G,'Pinus strobus','Eastern white pine','Pine');
S(G,'Picea pungens','Blue spruce','Pine','6a5448 4a3a34 98807c 8ab8d0',{leaf:'#4c8494',types:['Frost','Bloom','Crystal']});
S(G,'Thuja occidentalis','Eastern white cedar','Pine','9a6448 704430 c08c68 d0a058',{leaf:'#5c8c2c',types:['Bloom','Stone','Tide']});

G = 'fungus';
S(G,'Amanita muscaria','Fly agaric mushroom','Fly agaric');
S(G,'Coprinus comatus','Shaggy mane mushroom','Fly agaric','ece4d4 c4b498 f8f2e6 4a3c38',{cap:['#f0e8d8','#a89070'],types:['Spore','Gloom','Lumen'],o:{len:1.35,bulk:.9}});
S(G,'Trametes versicolor','Turkey tail fungus','Fly agaric','d8c4a0 b09870 f0e4cc 8a5830',{cap:['#7a4c30','#d8b880'],types:['Spore','Stone','Wild'],o:{top:'shelf',bulk:1.2,len:.7}});
S(G,'Cantharellus cibarius','Chanterelle','Fly agaric','f4b830 d89018 fcd870 f0a818',{cap:['#f0a814','#f8c848'],types:['Spore','Lumen','Bloom']});
S(G,'Morchella esculenta','Morel','Fly agaric','e8d8b0 c4ac7c f4ead0 8a6434',{cap:['#9a7440','#3c2818'],types:['Spore','Stone','Gloom'],o:{len:1.2,bulk:.9}});
S(G,'Calvatia gigantea','Giant puffball','Fly agaric','f4f0e4 d8d0bc fcfaf2 c8b890',{cap:['#f4f0e2','#c8bc9c'],types:['Spore','Sky','Frost'],o:{top:'puff',bulk:1.3,len:.65}});
S(G,'Pleurotus ostreatus','Oyster mushroom','Fly agaric','e8e4dc c0bcb4 f8f6f0 8c8c9c',{cap:['#9c9caa','#e8e6e0'],types:['Spore','Tide','Stone'],o:{top:'shelf'}});
S(G,'Lactarius indigo','Indigo milk cap','Fly agaric','8ca4d8 5c74b0 b8c8ec 2c48b8',{cap:['#2c54b8','#8cace8'],types:['Spore','Crystal','Tide']});

/* ----- Batch 2: more of what you can actually find around Ontario ----- */
G = 'mammal';
S(G,'Sciurus niger','Eastern fox squirrel','Squirrel','c07a38 7a4a24 f0c888 e89838',{o:{bulk:1.05}});
S(G,'Parascalops breweri','Hairy-tailed mole','Mouse','4a4048 342c34 6c6068 e79aa0',{ears:'none',tail:'bushy',o:{eye:.55,snout:1.5},types:['Stone','Gloom','Wild']});
S(G,'Blarina brevicauda','Short-tailed shrew','Mouse','5c5660 423c46 8e8890 d89a98',{ears:'round',tail:'stub',o:{eye:.65,snout:1.9,bulk:.8},types:['Venom','Gloom','Stone']});
S(G,'Zapus hudsonius','Meadow jumping mouse','Mouse','c08a40 6a4a2a fbf2dc eaa890',{pattern:'backstripe',o:{leg:1.5,bulk:.72}});
S(G,'Eptesicus fuscus','Big brown bat','Bat','8a5c30 4a3020 b08c60 7a5040',{types:['Gloom','Stone','Sky'],o:{bulk:1.15}});
S(G,'Lasiurus cinereus','Hoary bat','Bat','8a7c70 4e3c30 d8ccb8 d8a850',{pattern:'speckles',types:['Frost','Gloom','Sky']});
S(G,'Urocyon cinereoargenteus','Gray fox','Fox','80848c 4a4850 ece6dc d8803c c88020',{types:['Stone','Gloom','Wild']});
S(G,'Lepus europaeus','European hare','Rabbit','b08050 6a4a30 f0e4cc d89870',{types:['Bloom','Sky','Wild'],o:{leg:1.45,bulk:1.05}});
S(G,'Lama glama','Llama','Deer','e8d8bc 8a6a4c f8f0e0 d86850',{headgear:'none',ears:'leaf',tail:'puff',pattern:'patches',spot:null,types:['Sky','Wild','Stone'],o:{neck:1.7,leg:1.2,head:.9,snout:1.2,hoof:1}});

G = 'bird';
S(G,'Sialia sialis','Eastern bluebird','Cardinal','3c78d0 2a4a88 e88838 f0a050',{headgear:'none',mask:0,beak:'#3a3440',types:['Sky','Lumen','Bloom'],o:{bulk:.85}});
S(G,'Bombycilla cedrorum','Cedar waxwing','Cardinal','b08a64 7a6a68 ecd898 e83828',{maskAs:'#1c1414',beak:'#2a2428',types:['Bloom','Sky','Wild'],o:{bulk:.92}});
S(G,'Piranga olivacea','Scarlet tanager','Cardinal','e8281c 1c1820 f04028 ff5838',{headgear:'none',mask:0,pattern:'saddle',beak:'#c8b890',types:['Ember','Bloom','Sky']});
S(G,'Passerina cyanea','Indigo bunting','Cardinal','1c54c8 16327c 3c7ce0 40a8f0',{headgear:'none',mask:0,beak:'#8a90a0',types:['Crystal','Sky','Tide'],o:{bulk:.82}});
S(G,'Melospiza melodia','Song sparrow','Cardinal','8a6448 4a3226 ece0cc a06840',{headgear:'none',mask:0,pattern:'stripes',beak:'#6a5648',types:['Wild','Bloom','Sky'],o:{bulk:.88}});
S(G,'Spizella passerina','Chipping sparrow','Cardinal','9a7456 b04a24 dcd8d4 c86030',{maskAs:'#2a2020',beak:'#3a3034',types:['Wild','Ember','Sky'],o:{bulk:.8}});
S(G,'Setophaga petechia','Yellow warbler','Cardinal','f4d428 a8a030 fbe868 e87030',{headgear:'none',mask:0,beak:'#5a5450',types:['Lumen','Bloom','Sky'],o:{bulk:.75}});
S(G,'Troglodytes aedon','House wren','Cardinal','8a6040 58381e c8a884 a87040',{headgear:'none',mask:0,pattern:'bands',beak:'#4a3828',types:['Bloom','Stone','Wild'],o:{bulk:.75,beak:'long'}});
S(G,'Molothrus ater','Brown-headed cowbird','Crow','241e2a 6a4228 34303c 80a070',{headTint:1,types:['Gloom','Wild','Sky'],o:{bulk:.82,beak:'cone'}});
S(G,'Hirundo rustica','Barn swallow','Cardinal','22408c 182858 f0c090 c8582c',{headgear:'none',mask:0,tail:'fin',beak:'#2a2430',types:['Sky','Storm','Tide'],o:{bulk:.75,leg:.4}});
S(G,'Chaetura pelagica','Chimney swift','Cardinal','4a4044 2e2830 8a8084 9a8a80',{headgear:'none',mask:0,tail:'stub',wings:'bird',beak:'#2a242a',types:['Sky','Gloom','Storm'],o:{bulk:.75,leg:.3}});
S(G,'Colaptes auratus','Northern flicker','Cardinal','b09068 4a3a30 ecdcc0 e82c24',{headgear:'none',mask:0,pattern:'speckles',spot:'#2a2020',beak:'#4a4044',types:['Bloom','Ember','Wild'],o:{beak:'long'}});
S(G,'Sphyrapicus varius','Yellow-bellied sapsucker','Cardinal','2c2a30 eeeae0 f0e088 d82828',{headgear:'none',pattern:'patches',maskAs:'#d82828',beak:'#3a3438',types:['Bloom','Wild','Lumen'],o:{beak:'long',bulk:.9}});
S(G,'Dumetella carolinensis','Gray catbird','Cardinal','707480 2a2830 a8acb4 a84c30',{headgear:'none',mask:0,beak:'#2a2830',types:['Gloom','Bloom','Sky'],o:{bulk:.92}});
S(G,'Toxostoma rufum','Brown thrasher','Cardinal','b0602c 783a1c ecdcbc e8a838',{headgear:'none',mask:0,pattern:'speckles',spot:'#6a3418',tail:'long',beak:'#5a4038',types:['Ember','Bloom','Wild'],o:{beak:'long'}});
S(G,'Phasianus colchicus','Ring-necked pheasant','Turkey','b86024 1c6a58 d89048 d8282c 2a1808',{maskAs:'#d8282c',mask:1,beak:'#e8d8a0',types:['Ember','Lumen','Wild'],o:{bulk:.85,head:.85}});
S(G,'Bonasa umbellus','Ruffed grouse','Turkey','9a7450 4a3426 e8d8b8 b88858',{mouth:'none',headgear:'crest',pattern:'speckles',beak:'#8a7050',types:['Bloom','Stone','Wild'],o:{bulk:.9,neck:.2,leg:.7}});
S(G,'Fulica americana','American coot','Goose','34343c 222228 54545c d8d8d8 c8281c',{beak:'#f4f0e4',types:['Tide','Gloom','Wild'],o:{neck:.1,beak:'cone',bulk:.9}});
S(G,'Lophodytes cucullatus','Hooded merganser','Goose','7a3c22 221c24 f4f0e8 e8e4dc e8b020',{headgear:'crest',pattern:'saddle',beak:'#2a2428',types:['Tide','Storm','Ember'],o:{neck:.2,head:1.25}});
S(G,'Bucephala clangula','Common goldeneye','Goose','f0eee8 1c2c28 f8f8f4 2a3a40 f0c818',{headTint:1,pattern:'saddle',beak:'#2a262a',types:['Frost','Tide','Lumen'],o:{neck:.1,head:1.25}});
S(G,'Aythya collaris','Ring-necked duck','Goose','2a2430 b8bcc4 d8dce0 5a3a68 f0b818',{pattern:'saddle',beak:'#7a8498',types:['Tide','Gloom','Sky'],o:{neck:.2,head:1.15}});
S(G,'Pandion haliaetus','Osprey','Owl','4a3428 f4f0e6 f8f4ec 2a1c14 f0c018',{ears:'none',eyes:'fierce',mask:1,maskAs:'#2a1c16',headTint:1,beak:'#33303a',wings:'bird',types:['Tide','Sky','Storm'],o:{disc:0,head:1,eye:1,up:1.5,leg:1.1}});
S(G,'Butorides virescens','Green heron','Heron','3c6450 8a3c28 d8c0a0 d8c040 e8c018',{types:['Tide','Bloom','Gloom'],o:{leg:1,neck:.6}});
S(G,'Nycticorax nycticorax','Black-crowned night heron','Heron','9aa0ac 24283a e8e8ec f0d040 d8241c',{types:['Gloom','Tide','Frost'],o:{leg:1,neck:.3,head:1.15}});
S(G,'Grus canadensis','Sandhill crane','Heron','9a9aa0 8a7468 c8c6c4 d83028 e8a018',{mask:1,maskAs:'#d83028',types:['Sky','Stone','Wild'],o:{leg:2,neck:1.3,head:1}});
S(G,'Actitis macularius','Spotted sandpiper','Heron','9a8464 6a5844 f6f2e8 e89048 2a1a10',{headgear:'none',pattern:'speckles',beak:'#e8a050',types:['Tide','Wild','Sky'],o:{leg:1,neck:.05,bulk:.75,head:1.1}});
S(G,'Scolopax minor','American woodcock','Heron','a87448 4c3020 e0b488 c89058 1a100a',{headgear:'none',pattern:'patches',beak:'#c8a080',types:['Bloom','Stone','Gloom'],o:{leg:.6,neck:0,bulk:1.05,head:1.3,eye:1.4}});

G = 'insect';
S(G,'Limenitis archippus','Viceroy butterfly','Monarch','221a1c e8721c 3a2a2c f0a028',{wing:['#e06818','#181012','#f4e8d0'],types:['Ember','Venom','Sky']});
S(G,'Papilio polyxenes','Black swallowtail','Monarch','1c1a20 f0d438 34303a 4078d0',{wing:['#1e1c26','#f0d438','#4888e0'],tail:'fin',types:['Gloom','Lumen','Sky']});
S(G,'Colias philodice','Clouded sulphur butterfly','Monarch','8a8840 f4e038 d8d488 f8f090',{wing:['#f4dc30','#3a3420','#f8f4b0'],types:['Lumen','Bloom','Sky']});
S(G,'Polygonia interrogationis','Question mark butterfly','Monarch','4a2c1c d8701c 6a4830 b898d0',{wing:['#cc6418','#48281c','#c0a0d8'],types:['Stone','Crystal','Sky']});
S(G,'Celastrina ladon','Spring azure butterfly','Monarch','5a6478 8ab0e8 b8c4d8 c8e0f8',{wing:['#88acec','#4a5878','#e8f0fc'],types:['Frost','Sky','Lumen'],o:{bulk:.75}});
S(G,'Antheraea polyphemus','Polyphemus moth','Luna moth','a87850 e8d0a8 f0dcb8 d89878',{wing:['#bc8a58','#e8c8a0','#f4d048'],tail:'none',types:['Wild','Stone','Lumen'],o:{bulk:1.25}});
S(G,'Hemaris thysbe','Hummingbird clearwing moth','Honey bee','7a9038 8a2c34 d8d0a0 d86858',{wings:'clear',mouth:'none',headgear:'feathery',types:['Bloom','Sky','Crystal'],o:{bulk:1.15}});
S(G,'Manduca quinquemaculata','Tomato hornworm','Caterpillar','68b838 4a8a2c b0e070 2a2420',{pattern:'bands',spot:'#e8f0c0',tail:'stinger',skin:'smooth',types:['Bloom','Venom','Wild']});
S(G,'Danaus plexippus','Monarch caterpillar','Caterpillar','f0d828 1c181c f8f4e0 201c20',{pattern:'bands',spot:'#1c181c',skin:'smooth',types:['Venom','Bloom','Storm']});
S(G,'Libellula pulchella','Twelve-spotted skimmer','Dragonfly','6a5034 3a2c20 b09874 e8e8f0 4a2a18',{pattern:'speckles',types:['Tide','Frost','Sky'],o:{bulk:1.2,len:.85}});
S(G,'Sympetrum obtrusum','White-faced meadowhawk','Dragonfly','d02c20 7a1a18 e87848 f8f4ec 6a1810',{types:['Ember','Sky','Wild'],o:{bulk:.9,len:.85}});
S(G,'Calopteryx maculata','Ebony jewelwing','Dragonfly','14a878 0c5a48 48d0a0 1c2024 0a3a2c',{wings:'clear',types:['Crystal','Tide','Gloom'],o:{bulk:.75,len:1.6}});
S(G,'Bombus ternarius','Tricoloured bumble bee','Honey bee','2a2428 e86820 f0c830 ffb030',{types:['Bloom','Ember','Sky'],o:{bulk:1.4}});
S(G,'Agapostemon virescens','Metallic green sweat bee','Honey bee','20a860 222824 58c888 90f0c0',{skin:'chitin',types:['Crystal','Metal','Bloom'],o:{bulk:.8,fuzz:0}});
S(G,'Sphex ichneumoneus','Great golden digger wasp','Hornet','d86820 1c181c e89838 f0b040',{types:['Ember','Stone','Venom'],o:{len:1.2,bulk:.85}});
S(G,'Eristalis tenax','Drone fly','Honey bee','4a3820 d89828 8a6c40 c8e0f0 7a3018',{headgear:'none',eyes:'compound',skin:'chitin',types:['Wild','Sky','Venom'],o:{eye:1.6,fuzz:0}});
S(G,'Cicindela sexguttata','Six-spotted tiger beetle','Stag beetle','10b868 087048 20a878 f4f4ec',{mouth:'mandibles',headgear:'antennae',pattern:'speckles',spot:'#f4f8f0',types:['Crystal','Metal','Storm'],o:{bulk:.75,leg:1.35}});
S(G,'Tetraopes tetrophthalmus','Red milkweed beetle','Stag beetle','d83c24 1c181c e86848 201c20',{mouth:'none',headgear:'antennae',pattern:'spots',spot:'#1c181c',types:['Venom','Ember','Bloom'],o:{bulk:.75,len:1.2}});
S(G,'Chauliognathus pensylvanicus','Goldenrod soldier beetle','Firefly','e8a020 2a2420 f0c050 2a2420',{types:['Bloom','Lumen','Venom']});
S(G,'Leptinotarsa decemlineata','Colorado potato beetle','Ladybug','e8c868 2a221c c87828 f4ecc8',{pattern:'stripes',spot:'#2a221c',types:['Wild','Venom','Stone'],o:{len:1.1}});
S(G,'Phyllophaga anxia','June beetle','Ladybug','7a3c1c 4a2414 a86838 c88848',{pattern:'plain',types:['Stone','Wild','Gloom'],o:{len:1.3,bulk:1.1}});
S(G,'Nicrophorus orbicollis','Burying beetle','Stag beetle','1e1c22 e8601c 34303a f08028',{mouth:'none',headgear:'feathery',pattern:'bands',spot:'#e8601c',types:['Gloom','Stone','Ember'],o:{bulk:1.05}});
S(G,'Oncopeltus fasciatus','Large milkweed bug','Ladybug','ec701c 1c181c 2a2428 f89838',{pattern:'bands',spot:'#1c181c',headgear:'antennae',types:['Venom','Ember','Sky'],o:{len:1.3,bulk:.8,leg:1.1}});
S(G,'Belostoma flumineum','Giant water bug','Stag beetle','8a6c40 5a4428 b09868 a88850',{mouth:'fangs',headgear:'none',pattern:'plain',wings:'none',types:['Tide','Stone','Venom'],o:{len:1.3,bulk:1.15}});
S(G,'Tenodera sinensis','Chinese mantis','Mantis','b09868 5c8434 e0d0a0 d8c048 a8c030',{types:['Wild','Bloom','Metal'],o:{bulk:1.2,len:1.15}});
S(G,'Oecanthus fultoni','Snowy tree cricket','Cricket','d8f0c8 a8d098 f4fcec f0a860',{types:['Frost','Lumen','Bloom'],o:{bulk:.75}});
S(G,'Dissosteira carolina','Carolina grasshopper','Cricket','a89478 6a5844 d8c8a8 f0d888',{pattern:'speckles',types:['Stone','Sky','Wild'],o:{bulk:1.15}});
S(G,'Formica pallidefulva','Field ant','Ant','8a2c1c 221c1e a85038 c86838',{types:['Ember','Metal','Stone']});

G = 'arachnid';
S(G,'Platycryptus undatus','Tan jumping spider','Garden spider','9a8874 4c3e32 d8c8b0 58b8a0',{pattern:'zigzag',eyes:'round',types:['Stone','Wild','Crystal'],o:{eye:1.6,head:1.3,leg:.7,sock:0}});
S(G,'Pisaurina mira','Nursery web spider','Garden spider','c8a474 7a5230 ecd4ac d89858',{pattern:'backstripe',types:['Bloom','Stone','Wild'],o:{len:1.2,bulk:.8,leg:1.3}});
S(G,'Tigrosa helluo','Wolf spider','Garden spider','5a4a3c 2a201c a89478 b88850',{pattern:'stripes',types:['Wild','Gloom','Stone'],o:{bulk:1.15,head:1.15,leg:1}});
S(G,'Neoscona crucifera','Spotted orbweaver','Garden spider','c87c38 6a3820 e8b878 f0d8a0',{pattern:'spots',types:['Ember','Wild','Venom'],o:{bulk:1.25}});

G = 'reptile';
S(G,'Opheodrys vernalis','Smooth green snake','Garter snake','5cc838 3a9828 e4f4a8 d8e850',{pattern:'plain',types:['Bloom','Lumen','Venom'],o:{bulk:.75}});
S(G,'Diadophis punctatus','Ring-necked snake','Garter snake','3c4454 f0a020 f8c838 f08818',{pattern:'plain',types:['Gloom','Ember','Stone'],o:{bulk:.7}});
S(G,'Storeria occipitomaculata','Red-bellied snake','Garter snake','6a5448 3a2c26 e85430 f07848',{pattern:'backstripe',types:['Ember','Stone','Spore'],o:{bulk:.7}});
S(G,'Heterodon platirhinos','Eastern hog-nosed snake','Milksnake','b89048 3c2c1c e8d498 d88838',{pattern:'patches',types:['Stone','Venom','Wild'],o:{bulk:1.2}});
S(G,'Graptemys geographica','Northern map turtle','Painted turtle','5c6434 323c24 d8cc60 e8d040',{pattern:'net',spot:'#d8cc60',shell:'#6a6438',types:['Tide','Stone','Lumen']});
S(G,'Sternotherus odoratus','Musk turtle','Snapping turtle','4a4838 2a2a22 a89c78 e8e0a0',{shell:'#4c4030',types:['Tide','Gloom','Venom'],o:{bulk:.8}});
S(G,'Plestiodon fasciatus','Five-lined skink','Gecko','2c2a38 e8d870 4a80d0 3c90f0',{pattern:'stripes',spot:'#e8d870',skin:'scales',types:['Lumen','Tide','Stone']});

G = 'amphibian';
S(G,'Lithobates palustris','Pickerel frog','Frog','b89c68 4c3420 f0e0b8 e8b838',{pattern:'patches',types:['Venom','Stone','Tide']});
S(G,'Lithobates septentrionalis','Mink frog','Frog','6a7a34 2a3018 d8d478 a8b840',{pattern:'spots',types:['Tide','Venom','Frost']});
S(G,'Pseudacris triseriata','Western chorus frog','Frog','8a8450 3c3a24 e4e0c0 c89848',{pattern:'stripes',types:['Sky','Storm','Wild'],o:{bulk:.7}});
S(G,'Ambystoma laterale','Blue-spotted salamander','Salamander','22222e 58a8f0 4a4c60 78c0f8',{pattern:'speckles',spot:'#58a8f0',types:['Crystal','Tide','Gloom']});

G = 'fish';
S(G,'Lepomis macrochirus','Bluegill','Goldfish','4c7c80 223c48 e8a838 3868c0',{pattern:'bands',types:['Tide','Crystal','Bloom'],o:{bulk:1.3,len:.85}});
S(G,'Ambloplites rupestris','Rock bass','Goldfish','8a7440 3c3018 d8c488 b88838 c8281c',{pattern:'speckles',types:['Stone','Tide','Wild'],o:{bulk:1.15}});
S(G,'Pomoxis nigromaculatus','Black crappie','Goldfish','a8b0a0 2c342c e8ece0 80a878',{pattern:'speckles',types:['Tide','Gloom','Metal'],o:{bulk:1.2,len:.9}});
S(G,'Neogobius melanostomus','Round goby','Pike','7a7460 34302a c0b898 9a9060',{pattern:'patches',mouth:'none',skin:'smooth',types:['Stone','Tide','Venom'],o:{bulk:1.1,len:.75,eye:1.35,head:1.2}});
S(G,'Semotilus atromaculatus','Creek chub','Pike','8a8c70 33342a e8e4d4 d89878',{pattern:'backstripe',mouth:'none',eyes:'round',types:['Tide','Wild','Sky'],o:{bulk:.8,len:1.1}});
S(G,'Catostomus commersonii','White sucker','Pike','8a7a5a 54462e ece4cc c89868',{pattern:'plain',mouth:'whiskers',eyes:'beady',types:['Tide','Stone','Wild'],o:{bulk:.95,len:1.3}});
S(G,'Oncorhynchus tshawytscha','Chinook salmon','Pike','4a6a78 26343c d8e0e0 d87868',{pattern:'speckles',spot:'#1c242c',mouth:'fangs',types:['Tide','Storm','Metal'],o:{bulk:1.15,len:1.4}});
S(G,'Salvelinus fontinalis','Brook trout','Pike','344c34 c8b860 f08030 f8f0e0',{pattern:'spots',spot:'#e8c060',mouth:'none',types:['Frost','Tide','Ember'],o:{len:1.25,bulk:.9}});

G = 'other creepy-crawly';
S(G,'Mesodon thyroides','Forest snail','Snail','c8b498 8a7860 e8dcc4 a89070',{pattern:'plain',shell:'#9a6c34',types:['Stone','Bloom','Spore']});
S(G,'Arion fuscus','Dusky slug','Leopard slug','6a5c50 3c322c a89884 e8a040',{pattern:'backstripe',types:['Spore','Gloom','Tide']});
S(G,'Oniscus asellus','Sowbug','Ladybug','7c7468 4c463c b0a898 d8ccb0',{pattern:'speckles',spot:'#d8ccb0',types:['Stone','Wild','Spore'],o:{len:1.3,bulk:.9,leg:.45}});
S(G,'Lithobius forficatus','Stone centipede','House centipede','a8481c 6a2c14 d88848 f0a040',{pattern:'bands',types:['Venom','Ember','Stone'],o:{len:1.2}});
S(G,'Gammarus lacustris','Freshwater shrimp','Crayfish','8aa8a0 587870 d0e4dc e87858',{skin:'smooth',types:['Tide','Frost','Crystal'],o:{bulk:.65,len:1.4}});

G = 'plant';
S(G,'Matteuccia struthiopteris','Ostrich fern','Aloe','8a6440 5c4028 b89870 98d858',{leaf:'#3c9438',types:['Bloom','Wild','Tide'],o:{top:'fronds'}});
S(G,'Polystichum acrostichoides','Christmas fern','Aloe','6c5038 483424 a08868 58b860',{leaf:'#1c6c3c',types:['Bloom','Frost','Stone'],o:{top:'fronds',bulk:1.15,len:.85}});
S(G,'Onoclea sensibilis','Sensitive fern','Aloe','b89060 886440 e0c498 c8d868',{leaf:'#8cbc48',types:['Bloom','Lumen','Spore'],o:{top:'fronds'}});
S(G,'Equisetum arvense','Horsetail','Aloe','7c9c5c 56743c b4cc8c c89868',{leaf:'#58a068',pattern:'bands',spot:'#3c4c28',types:['Stone','Bloom','Metal'],o:{top:'fronds',len:1.45,bulk:.65}});
S(G,'Verbascum thapsus','Common mullein','Aloe','a8bc8c 7c9468 d4e0bc f4d830',{leaf:'#90ac84',types:['Lumen','Bloom','Stone'],o:{top:'spike',len:1.3}});
S(G,'Lythrum salicaria','Purple loosestrife','Aloe','6c8c3c 4c6428 a8c470 d04cb0',{leaf:'#4c7c34',types:['Bloom','Venom','Tide'],o:{top:'spike',len:1.15}});
S(G,'Lobelia cardinalis','Cardinal flower','Aloe','587c3c 3c5828 98b870 e8241c',{leaf:'#386c30',types:['Ember','Bloom','Tide'],o:{top:'spike',len:1.2,bulk:.85}});
S(G,'Liatris spicata','Blazing star','Aloe','709448 506c30 acc878 a858e0',{leaf:'#5c8838',types:['Bloom','Storm','Lumen'],o:{top:'spike',len:1.35,bulk:.8}});
S(G,'Lupinus perennis','Wild lupine','Aloe','84a85c 5c7c40 bcd490 5868e8',{leaf:'#64a058',types:['Bloom','Sky','Crystal'],o:{top:'spike'}});
S(G,'Asclepias syriaca','Common milkweed','Aloe','88a460 5c743c c4d498 e098b0',{leaf:'#6c9448',types:['Venom','Bloom','Sky'],o:{top:'berries',len:1.2}});
S(G,'Rhus typhina','Staghorn sumac','Aloe','8a5a3c 603c28 b8906c b82420',{leaf:'#c8581c',skin:'fur',types:['Ember','Bloom','Venom'],o:{top:'berries',len:1.15}});
S(G,'Rubus idaeus','Wild raspberry','Aloe','98704c 6c4c34 c8a880 e8285c',{leaf:'#4c8c3c',types:['Bloom','Venom','Wild'],o:{top:'berries'}});
S(G,'Rubus allegheniensis','Blackberry','Aloe','7c5840 543828 a88468 34204c',{leaf:'#3c7438',back:'spines',types:['Bloom','Gloom','Venom'],o:{top:'berries'}});
S(G,'Vaccinium angustifolium','Wild blueberry','Aloe','8c6048 60402c b89478 4858c8',{leaf:'#5c8c48',types:['Bloom','Frost','Crystal'],o:{top:'berries',bulk:.9,len:.85}});
S(G,'Fragaria virginiana','Wild strawberry','Aloe','e83c38 b02028 f88878 f8d858',{pattern:'speckles',spot:'#f8e070',leaf:'#54a040',types:['Bloom','Lumen','Ember'],o:{top:'leaves',len:.8,bulk:1.05}});
S(G,'Cornus sericea','Red osier dogwood','Aloe','b8282c 7c181c e06860 f0f0e4',{leaf:'#64944c',skin:'bark',types:['Frost','Bloom','Ember'],o:{top:'berries',len:1.3}});
S(G,'Cirsium vulgare','Bull thistle','Dandelion','789468 54704c b0c49c b848c8',{back:'spines',types:['Venom','Bloom','Metal'],o:{len:1.2}});
S(G,'Daucus carota','Queen Anne\'s lace','Dandelion','84ac54 5c8038 bcd888 fbfaf4',{types:['Frost','Bloom','Lumen'],o:{len:1.35,bulk:.8}});
S(G,'Cichorium intybus','Chicory','Dandelion','809c54 5c7438 b8cc88 5888f0',{types:['Sky','Bloom','Wild'],o:{len:1.3,bulk:.8}});
S(G,'Rudbeckia hirta','Black-eyed Susan','Dandelion','78a048 547430 b4cc80 f8b818',{eyes:'round',types:['Lumen','Ember','Bloom'],o:{len:1.15}});
S(G,'Leucanthemum vulgare','Oxeye daisy','Dandelion','e8c828 b89818 f8e878 fcfcf8',{types:['Lumen','Bloom','Sky']});
S(G,'Symphyotrichum novae-angliae','New England aster','Dandelion','6c9448 4c6c30 a8c478 8848d8',{types:['Bloom','Storm','Crystal'],o:{len:1.15}});
S(G,'Monarda fistulosa','Wild bergamot','Dandelion','7c9c60 587444 b4cc98 d888d8',{types:['Bloom','Sky','Tide']});
S(G,'Impatiens capensis','Jewelweed','Dandelion','88bc60 60903c c4e098 f89018',{types:['Tide','Bloom','Lumen'],o:{bulk:.9}});
S(G,'Aquilegia canadensis','Wild columbine','Dandelion','689450 486c34 a4c880 e83828',{types:['Ember','Bloom','Sky'],o:{bulk:.85}});
S(G,'Viola sororia','Common blue violet','Dandelion','58a048 387830 98d07c 5848c8',{types:['Bloom','Tide','Gloom'],o:{len:.75,bulk:.9}});
S(G,'Ranunculus acris','Tall buttercup','Dandelion','6ca444 4c7c2c acd47c f8e818',{types:['Lumen','Venom','Bloom'],o:{len:1.3,bulk:.75}});
S(G,'Hemerocallis fulva','Orange daylily','Dandelion','74b04c 508434 b4dc8c f06c10',{types:['Ember','Bloom','Wild'],o:{len:1.2}});
S(G,'Nymphaea odorata','White water lily','Aloe','4c8c74 346454 8cc0a4 fcf4f4',{leaf:'#389458',cap:['#f8d030','#f8e880'],types:['Tide','Lumen','Bloom'],o:{top:'pads',len:.75}});
S(G,'Alliaria petiolata','Garlic mustard','Aloe','c4bc94 948c64 e8e4c4 f4f4e8',{leaf:'#64a840',types:['Venom','Wild','Bloom']});
S(G,'Arisaema triphyllum','Jack-in-the-pulpit','Aloe','6c2c44 4c1c30 a46478 78b848',{leaf:'#4c8c38',types:['Gloom','Venom','Bloom'],o:{len:1.35,bulk:.85}});
S(G,'Fraxinus americana','White ash','Maple','9c9284 706860 c4bcac a05878',{leaf:'#7c5c84',types:['Bloom','Sky','Stone']});
S(G,'Tilia americana','Basswood','Maple','8c7460 644c3c b49c84 e8d868',{leaf:'#7cac44',types:['Bloom','Lumen','Wild'],o:{bulk:1.15}});
S(G,'Fagus grandifolia','American beech','Maple','a8acb0 7c8084 ccd0d0 d89838',{leaf:'#c89438',skin:'smooth',types:['Metal','Bloom','Lumen']});
S(G,'Populus tremuloides','Trembling aspen','Maple','d8dcc4 80846c eef0dc f0d838',{leaf:'#e8c828',skin:'smooth',pattern:'speckles',spot:'#444838',types:['Lumen','Sky','Bloom'],o:{len:1.4,bulk:.8}});
S(G,'Salix babylonica','Weeping willow','Maple','8c7c50 645834 b4a474 c8e060',{leaf:'#a8c848',types:['Tide','Bloom','Gloom'],o:{bulk:1.1}});
S(G,'Prunus serotina','Black cherry','Maple','4c3034 301c20 745458 d81838',{leaf:'#386434',types:['Gloom','Bloom','Venom']});
S(G,'Malus domestica','Apple tree','Maple','8c6448 604430 b49070 e82828',{leaf:'#5c9c34',types:['Bloom','Lumen','Wild']});
S(G,'Juglans nigra','Black walnut','Maple','4c3828 30221a 745c48 a8b838',{leaf:'#789434',types:['Stone','Bloom','Gloom'],o:{bulk:1.2}});
S(G,'Tsuga canadensis','Eastern hemlock','Pine','5c3c30 3c261e 8c685c 78a888',{leaf:'#1c5448',types:['Gloom','Bloom','Frost']});
S(G,'Larix laricina','Tamarack','Pine','8c6040 60402c b89470 f0b828',{leaf:'#d8a020',types:['Lumen','Frost','Bloom']});

G = 'fungus';
S(G,'Ganoderma applanatum','Artist\'s conk','Fly agaric','d8c4a8 a8906c f0e4d0 8c5830',{cap:['#6c4830','#f0ece0'],types:['Stone','Spore','Gloom'],o:{top:'shelf',bulk:1.15,len:.85}});
S(G,'Laetiporus sulphureus','Chicken of the woods','Fly agaric','f8d888 d8a850 fcecc0 f87818',{cap:['#f87414','#f8d828'],types:['Ember','Spore','Lumen'],o:{top:'shelf'}});
S(G,'Cerioporus squamosus','Dryad\'s saddle','Fly agaric','e8dcc0 c0ac88 f8f0dc 7a5430',{cap:['#c89c54','#6c4824'],types:['Spore','Wild','Stone'],o:{top:'shelf'}});
S(G,'Fomitopsis betulina','Birch polypore','Fly agaric','e8e0d0 b8ac98 f8f4e8 a88c6c',{cap:['#c0a488','#f4f0e4'],types:['Spore','Frost','Stone'],o:{top:'shelf',len:1.1}});
S(G,'Ramaria stricta','Coral fungus','Fly agaric','f0d8b0 c8a878 faecd0 f89858',{cap:['#e8a860','#f8e8a0'],types:['Spore','Crystal','Ember'],o:{top:'coral'}});
S(G,'Hericium erinaceus','Lion\'s mane mushroom','Fly agaric','f4f0e0 d0c8ac fcfaf0 e0d0a0',{cap:['#f4f0e0','#d8ccaa'],skin:'fur',types:['Lumen','Spore','Wild'],o:{top:'puff',bulk:1.15}});
S(G,'Lycoperdon perlatum','Gem-studded puffball','Fly agaric','e8dcc0 bcaa88 f8f0dc 8c7450',{cap:['#e4d4b0','#8c7048'],types:['Spore','Stone','Sky'],o:{top:'puff',bulk:.9}});
S(G,'Marasmius oreades','Fairy ring mushroom','Fly agaric','f0dcb4 c8ac80 faecd0 b07838',{cap:['#c8904c','#e8bc78'],types:['Spore','Lumen','Wild'],o:{bulk:.75,len:1.3}});
S(G,'Flammulina velutipes','Velvet foot','Fly agaric','8c5828 4c2c14 c89858 f89818',{cap:['#f09018','#f8b848'],types:['Frost','Spore','Ember'],o:{bulk:.85,len:1.2}});
S(G,'Armillaria mellea','Honey mushroom','Fly agaric','d8b47c a88450 f0d8a8 b87820',{cap:['#c88c24','#6c4418'],types:['Spore','Wild','Gloom']});
S(G,'Amanita bisporigera','Destroying angel','Fly agaric','f8f8f4 d0d4d8 fefefc c8e0e8 101418',{cap:['#fbfbf8','#e8ecee'],eyes:'fierce',types:['Venom','Frost','Gloom'],o:{len:1.35,bulk:.85}});
S(G,'Coprinopsis atramentaria','Common ink cap','Fly agaric','d8d4d0 a8a4a0 f0eeea 2c2830',{cap:['#7c787c','#34303a'],types:['Gloom','Spore','Tide'],o:{len:1.2,bulk:.9}});
S(G,'Stropharia rugosoannulata','Wine cap','Fly agaric','f0e4cc c8b898 faf2e0 8c2c40',{cap:['#842838','#d0a890'],types:['Spore','Bloom','Venom'],o:{bulk:1.15}});
S(G,'Clitocybe nuda','Wood blewit','Fly agaric','c8b0e0 9c80bc e4d4f4 7c48b0',{cap:['#8c5cc0','#c4a4e4'],types:['Crystal','Spore','Gloom']});
S(G,'Sarcoscypha austriaca','Scarlet cup','Fly agaric','f4ecdc ccc0a8 fcf6ea e81828',{cap:['#d81420','#f8e8d8'],types:['Ember','Spore','Bloom'],o:{bulk:.85,len:.7}});

/* ----- Batch 3: one of each kind that was missing ----- */
G = 'mammal';
S(G,'Taxidea taxus','American badger','Skunk','8a8070 2c2624 e8ddc8 c8a870',{tail:'puff',types:['Stone','Wild','Gloom'],o:{leg:.6,bulk:1.2}});

G = 'bird';
S(G,'Pelecanus erythrorhynchos','American white pelican','Goose','f6f4ee 33303a fcfbf6 f0a028',{beak:'#f09820',types:['Sky','Tide','Lumen'],o:{beak:'long',neck:.7,bulk:1.3,head:1}});
S(G,'Sterna hirundo','Common tern','Goose','e4e8ec 24262e fafbfc c8ccd8',{maskAs:'#1c1e26',headTint:1,tail:'fin',beak:'#e8381c',types:['Sky','Tide','Storm'],o:{neck:.1,bulk:.75,leg:.5,beak:'long'}});
S(G,'Podilymbus podiceps','Pied-billed grebe','Goose','7c6450 4a3a30 cabaa4 e8e4dc',{beak:'#dcd4c0',types:['Tide','Gloom','Wild'],o:{neck:.15,bulk:.85,leg:.3,head:1.2,beak:'crow'}});
S(G,'Circus hudsonius','Northern harrier','Owl','808898 4c5464 ece8e0 b8c0d0 f0c018',{ears:'none',eyes:'fierce',beak:'#3a3840',wings:'bird',tail:'long',types:['Sky','Storm','Frost'],o:{disc:1,head:.95,eye:1,up:1.5}});
S(G,'Chordeiles minor','Common nighthawk','Owl','6a5c50 342c28 c8bca8 e8e0d0 201410',{ears:'none',eyes:'round',pattern:'speckles',spot:'#d8ccb4',wings:'bird',beak:'#3a302c',types:['Gloom','Sky','Stone'],o:{disc:0,head:1.3,up:.8,leg:.3}});
S(G,'Sayornis phoebe','Eastern phoebe','Cardinal','6c685c 403c34 e8e4c8 a89878',{headgear:'none',mask:0,beak:'#242024',types:['Wild','Sky','Tide'],o:{bulk:.82}});
S(G,'Tyrannus tyrannus','Eastern kingbird','Cardinal','3a3c48 22242c f4f4f0 f07820',{mask:0,beak:'#201c22',types:['Storm','Sky','Gloom']});
S(G,'Vireo olivaceus','Red-eyed vireo','Cardinal','848c3c 5c6428 f0f0dc 90a0b0 c81c10',{headgear:'none',maskAs:'#484c50',beak:'#5a5450',types:['Bloom','Sky','Wild'],o:{bulk:.8}});
S(G,'Regulus satrapa','Golden-crowned kinglet','Cardinal','8a9458 4a4c34 e4e0cc f8b818',{headgear:'crest',beak:'#24201c',types:['Lumen','Bloom','Frost'],o:{bulk:.68,head:1.2}});
S(G,'Certhia americana','Brown creeper','Cardinal','7c5c40 46301e f0e8d8 b88858',{headgear:'none',mask:0,pattern:'speckles',spot:'#e8dcc4',beak:'#8a6a50',types:['Bloom','Stone','Spore'],o:{bulk:.72,beak:'hook',leg:.5}});
S(G,'Coccyzus erythropthalmus','Black-billed cuckoo','Cardinal','7a5c40 4c3424 f2eee4 d83828',{headgear:'none',mask:0,tail:'long',beak:'#1c181c',types:['Gloom','Bloom','Sky'],o:{beak:'crow'}});
S(G,'Rallus limicola','Virginia rail','Heron','8a4c2c 3a261c c87c48 808898 c81c10',{headgear:'none',pattern:'stripes',beak:'#d8582c',types:['Tide','Bloom','Gloom'],o:{leg:.8,neck:.1,bulk:.9,head:1.1}});
S(G,'Lanius borealis','Northern shrike','Cardinal','a0a8b4 2a2830 eceef2 505868',{maskAs:'#18161c',headgear:'none',beak:'#242228',types:['Frost','Gloom','Storm'],o:{beak:'hook',bulk:.95,head:1.15}});
S(G,'Sturnella magna','Eastern meadowlark','Cardinal','a88858 5a4028 f8d828 2a2018',{headgear:'none',mask:0,pattern:'stripes',beak:'#a89080',types:['Bloom','Lumen','Sky'],o:{beak:'long'}});

G = 'insect';
S(G,'Curculio glandium','Acorn weevil','Stag beetle','a8783c 6c4a24 c89c60 d8b070',{mouth:'none',headgear:'antennae',pattern:'speckles',skin:'chitin',types:['Bloom','Stone','Metal'],o:{snout:2,bulk:.9}});
S(G,'Monochamus scutellatus','White-spotted sawyer beetle','Stag beetle','26242c 16141a 3a3844 e8e8e8',{mouth:'mandibles',headgear:'antennae',pattern:'spots',spot:'#e8e8e4',types:['Gloom','Metal','Stone'],o:{len:1.35,bulk:.8,leg:1.2}});
S(G,'Alaus oculatus','Eyed click beetle','Stag beetle','50525c 2a2a32 7a7c88 e8e8e8',{mouth:'none',headgear:'antennae',pattern:'speckles',spot:'#e4e4ec',types:['Metal','Gloom','Storm'],o:{len:1.3,bulk:.9}});
S(G,'Hexagenia limbata','Mayfly','Dragonfly','d8b048 8a6820 f0dc98 f8e8b0 3a3018',{headgear:'none',wings:'clear',tail:'feathers',types:['Tide','Lumen','Sky'],o:{bulk:.75,len:1.1}});
S(G,'Hydropsyche betteni','Caddisfly','Honey bee','8a7454 5c4830 c4ac88 b89c70',{headgear:'antennae',wings:'clear',pattern:'plain',skin:'fur',types:['Tide','Stone','Sky'],o:{bulk:.75,len:1.2,fuzz:0}});
S(G,'Tabanus atratus','Black horse fly','Honey bee','2c2a34 1a181e 4c4a58 8890b8 108860',{headgear:'none',eyes:'compound',mouth:'fangs',skin:'chitin',types:['Gloom','Venom','Storm'],o:{bulk:1.25,eye:1.9,fuzz:0}});
S(G,'Syrphus ribesii','Hover fly','Honey bee','f0c820 2a2428 f8e070 e8d8b0 8a2818',{headgear:'none',eyes:'compound',skin:'chitin',types:['Bloom','Sky','Lumen'],o:{bulk:.75,eye:1.7,fuzz:0,len:1.15}});
S(G,'Aphis nerii','Aphid','Ladybug','f0d028 2a241c f8e468 c8a818',{pattern:'plain',headgear:'antennae',types:['Venom','Bloom','Spore'],o:{bulk:.75,leg:1.2}});
S(G,'Graphocephala coccinea','Candy-striped leafhopper','Cricket','d83428 1890a0 f0e040 30b8c8',{pattern:'stripes',spot:'#18a0a8',types:['Crystal','Bloom','Ember'],o:{bulk:.7}});
S(G,'Stictocephala bisonia','Buffalo treehopper','Cricket','68b040 3c7c28 b0dc78 d0e860',{headgear:'horns',types:['Bloom','Stone','Metal'],o:{bulk:.9}});
S(G,'Alsophila pometaria','Inchworm','Caterpillar','90c038 5c8c24 cce478 e8d048',{pattern:'backstripe',skin:'smooth',types:['Bloom','Spore','Wild'],o:{bulk:.65,len:1.3}});
S(G,'Corisella inscripta','Water boatman','Stag beetle','6c6440 3c3820 c8c090 d8c860',{mouth:'none',headgear:'none',pattern:'stripes',spot:'#c8b868',types:['Tide','Wild','Metal'],o:{len:1.2,bulk:.75,leg:1.4}});
S(G,'Dytiscus verticalis','Predaceous diving beetle','Stag beetle','243c2c 122218 4c6c4c c8b040',{mouth:'mandibles',headgear:'antennae',skin:'chitin',types:['Tide','Venom','Metal'],o:{bulk:1.2,len:1.1}});
S(G,'Dineutus assimilis','Whirligig beetle','Ladybug','242c38 101620 344054 98b0d0',{pattern:'plain',types:['Tide','Metal','Storm'],o:{len:1.15,bulk:.9}});
S(G,'Ceratomia undulosa','Sphinx moth','Luna moth','8c8478 4a423a d8d0c0 b0a490',{wing:['#948c7c','#3c342c','#e890a0'],tail:'none',types:['Stone','Sky','Gloom'],o:{bulk:1.35}});
S(G,'Apantesis virgo','Virgin tiger moth','Luna moth','201c20 f4e8cc e83c50 f07088',{wing:['#242026','#f4e4c0','#ec4458'],tail:'none',types:['Venom','Ember','Sky']});
S(G,'Epargyreus clarus','Silver-spotted skipper','Monarch','4a3424 d89830 6a5440 f0f0f4',{wing:['#54381e','#e89c28','#f4f4f8'],types:['Stone','Lumen','Sky'],o:{bulk:1.15}});
S(G,'Laphria flavicollis','Robber fly','Dragonfly','4c4448 d8a838 8a8078 f0c850 208048',{headgear:'antennae',mouth:'fangs',skin:'fur',types:['Venom','Storm','Wild'],o:{bulk:1.25,len:.9}});
S(G,'Chironomus plumosus','Midge','Honey bee','8ab880 4c6c48 c4dcb8 d8e8d0',{headgear:'feathery',mouth:'none',skin:'chitin',pattern:'plain',types:['Tide','Sky','Spore'],o:{bulk:.55,fuzz:0,len:1.2,leg:1.3}});
S(G,'Myrmeleon immaculatus','Antlion','Dragonfly','8a7a68 4c4034 c4b49c b8a080 201810',{headgear:'antennae',mouth:'mandibles',types:['Stone','Sky','Gloom'],o:{len:1.25,bulk:.85}});
S(G,'Corydalus cornutus','Eastern dobsonfly','Dragonfly','7c5c38 48341e b89868 d8b878 201408',{headgear:'antennae',mouth:'mandibles',types:['Tide','Stone','Venom'],o:{bulk:1.35,head:1.2}});
S(G,'Acroneuria abnormis','Stonefly','Cricket','9a7830 4a3818 d8bc68 e8c848',{wings:'clear',types:['Tide','Stone','Frost'],o:{bulk:.9}});
S(G,'Ctenocephalides felis','Flea','Cricket','8a3c1c 58220e b86838 d89050',{headgear:'none',mouth:'fangs',types:['Venom','Gloom','Wild'],o:{bulk:.7,leg:1.3,len:.8}});
S(G,'Megarhyssa macrurus','Giant ichneumon wasp','Hornet','a84c20 2a1c18 f0c030 f0a828',{tail:'long',types:['Bloom','Venom','Storm'],o:{bulk:.7,len:1.3,leg:1.3}});
S(G,'Amphibolips confluenta','Oak apple gall wasp','Ant','3c2820 241610 6c4c38 98d048',{back:'leaves',wings:'clear',types:['Spore','Bloom','Venom'],o:{bulk:.9}});
S(G,'Gryllotalpa orientalis','Mole cricket','Cricket','8a5c34 5a381c c09060 d89c50',{skin:'fur',types:['Stone','Wild','Spore'],o:{bulk:1.3,head:1.2,leg:.7}});

G = 'arachnid';
S(G,'Agelenopsis pennsylvanica','Funnel weaver spider','Garden spider','a88c68 54402c d4bc98 c89868',{pattern:'stripes',types:['Stone','Wild','Gloom'],o:{leg:1.3,bulk:.9}});
S(G,'Chelifer cancroides','Pseudoscorpion','Crayfish','8a3424 542018 b86448 a84830',{tail:'none',headgear:'none',skin:'chitin',types:['Venom','Stone','Gloom'],o:{len:.65,bulk:.75}});
S(G,'Allothrombium fuliginosum','Red velvet mite','Garden spider','e82418 a81410 f45838 f87048',{pattern:'plain',skin:'fur',mouth:'none',types:['Ember','Venom','Wild'],o:{bulk:1.35,leg:.5,head:.65,sock:0}});

G = 'reptile';
S(G,'Thamnophis sauritus','Eastern ribbon snake','Garter snake','2c2c28 e8d850 d8e8b0 c8a840',{pattern:'backstripe',types:['Tide','Lumen','Wild'],o:{bulk:.7}});
S(G,'Pantherophis vulpinus','Eastern foxsnake','Milksnake','d8a850 4c2c18 f0d898 c87830',{pattern:'patches',types:['Ember','Stone','Wild'],o:{bulk:1.15}});
S(G,'Sistrurus catenatus','Massasauga rattlesnake','Milksnake','8a8070 362a22 c8bca8 a88858 c89818',{pattern:'patches',mouth:'fangs',eyes:'slit',tail:'ringed',types:['Venom','Stone','Gloom']});
S(G,'Glyptemys insculpta','Wood turtle','Painted turtle','6a4c34 e8782c e8c860 f08830',{pattern:'net',spot:'#a88458',shell:'#6c4e30',types:['Bloom','Stone','Tide']});
S(G,'Clemmys guttata','Spotted turtle','Painted turtle','2c2c30 1c1c20 e88838 f8d828',{pattern:'spots',spot:'#f8d828',shell:'#24242a',types:['Lumen','Tide','Gloom'],o:{bulk:.85}});
S(G,'Apalone spinifera','Spiny softshell turtle','Painted turtle','98985c 5c5c34 e8e0b0 d8c060',{pattern:'spots',spot:'#44442c',shell:'#a09058',types:['Tide','Stone','Sky'],o:{snout:2,len:1.15}});

G = 'fish';
S(G,'Esox masquinongy','Muskellunge','Pike','a0a070 40402c e8e8cc b88850',{pattern:'bands',types:['Tide','Stone','Storm'],o:{bulk:1.15,len:1.6}});
S(G,'Lepisosteus osseus','Longnose gar','Pike','8a8c58 3c3c28 e4e0b8 a89858',{pattern:'spots',skin:'scales',types:['Metal','Tide','Venom'],o:{bulk:.65,len:1.8,snout:2.4}});
S(G,'Anguilla rostrata','American eel','Earthworm','7c7034 4c441c d8cc80 a89840',{wings:'fins',types:['Tide','Storm','Gloom'],o:{bulk:.75,len:1.7,seg:1.4}});
S(G,'Petromyzon marinus','Sea lamprey','Earthworm','6c6c60 3c3c34 b4b09c c84848',{mouth:'fangs',pattern:'speckles',spot:'#2c2c24',eyes:'beady',types:['Venom','Tide','Gloom'],o:{bulk:.85,len:1.5,seg:1.4,head:1.2}});
S(G,'Amia calva','Bowfin','Pike','647040 2c3418 c8c488 48a858',{pattern:'net',back:'sail',mouth:'fangs',types:['Tide','Venom','Stone'],o:{bulk:1.05,len:1.4}});
S(G,'Ictalurus punctatus','Channel catfish','Pike','7c8894 48525c e0e4e8 98a0a8',{pattern:'speckles',mouth:'whiskers',skin:'smooth',types:['Tide','Gloom','Metal'],o:{bulk:1.15,len:1.3}});
S(G,'Etheostoma caeruleum','Rainbow darter','Pike','2858b0 e8601c f8a850 30a878 1c1408',{pattern:'bands',mouth:'none',eyes:'round',types:['Crystal','Tide','Ember'],o:{bulk:.65,len:.95,eye:1.4,head:1.15}});
S(G,'Notropis atherinoides','Emerald shiner','Goldfish','98c4bc 388868 eef8f4 70d0a8',{pattern:'backstripe',types:['Crystal','Tide','Lumen'],o:{bulk:.65,len:1.25}});
S(G,'Coregonus clupeaformis','Lake whitefish','Pike','c0c8c8 788488 f4f6f6 a8b8c0',{pattern:'plain',mouth:'none',types:['Frost','Tide','Metal'],o:{bulk:1,len:1.25}});
S(G,'Lota lota','Burbot','Pike','8a7438 403018 d8c888 a89048',{pattern:'patches',mouth:'beard',skin:'smooth',types:['Frost','Gloom','Tide'],o:{bulk:.85,len:1.55}});

G = 'other creepy-crawly';
S(G,'Macrobdella decora','Leech','Earthworm','34442c d8602c a89050 e87830',{pattern:'backstripe',mouth:'fangs',types:['Venom','Tide','Gloom'],o:{bulk:1.1,len:1.1,seg:1.25}});
S(G,'Lampsilis siliquoidea','Freshwater mussel','Mussel','a8883c 5c4420 ecc0a0 c8a860',{types:['Tide','Stone','Wild']});
S(G,'Dreissena polymorpha','Zebra mussel','Mussel','e0d8c4 3c2c20 d8b098 8a7050',{pattern:'bands',spot:'#3c2c20',types:['Venom','Tide','Metal']});
S(G,'Craspedacusta sowerbii','Freshwater jellyfish','Jellyfish');
S(G,'Spongilla lacustris','Freshwater sponge','Fly agaric','9cbc60 6c8c38 c8dc94 d8e878',{cap:['#7cac40','#d0e080'],skin:'fur',types:['Tide','Spore','Stone'],o:{top:'coral'}});

G = 'plant';
S(G,'Polytrichum commune','Haircap moss','Aloe','6c8c34 48601c a4bc68 c87838',{leaf:'#4c7c20',skin:'fur',types:['Bloom','Spore','Stone'],o:{top:'moss',len:.8}});
S(G,'Sphagnum','Sphagnum moss','Aloe','b06858 803c34 d89c84 e8b848',{leaf:'#b04c48',skin:'fur',types:['Tide','Bloom','Spore'],o:{top:'moss',len:.8,bulk:1.15}});
S(G,'Marchantia polymorpha','Common liverwort','Aloe','68a460 467c40 a4cc94 d8c858',{leaf:'#347c48',types:['Spore','Tide','Bloom'],o:{top:'pads',len:.65},cap:['#d8c858','#f0e898']});
S(G,'Dendrolycopodium obscurum','Ground pine clubmoss','Pine','7c6840 58481c ac9868 d8c858',{leaf:'#3c7c34',types:['Stone','Bloom','Spore'],o:{len:.8}});
S(G,'Phalaris arundinacea','Reed canary grass','Aloe','b8a868 8c7c40 dcd098 c8a0a8',{leaf:'#84a848',types:['Bloom','Sky','Wild'],o:{top:'grass',len:1.3,bulk:.8}});
S(G,'Phragmites australis','Common reed','Aloe','c8b078 9c8448 e4d4a4 8c5c70',{leaf:'#a8a858',types:['Tide','Sky','Bloom'],o:{top:'grass',len:1.6,bulk:.7}});
S(G,'Carex stricta','Tussock sedge','Aloe','8c7448 644c28 b8a078 9c6c38',{leaf:'#4c8c3c',types:['Tide','Bloom','Stone'],o:{top:'grass',len:.85,bulk:1.15}});
S(G,'Cypripedium acaule','Pink lady\'s slipper','Aloe','e8789c c04c74 f8b4c8 fcd8e4',{leaf:'#5c9c44',pattern:'stripes',spot:'#b83c68',types:['Bloom','Lumen','Venom']});
S(G,'Sarracenia purpurea','Purple pitcher plant','Aloe','8c5c44 603c2c b4846c a81c48',{leaf:'#7c8c38',types:['Venom','Tide','Bloom'],o:{top:'pitcher'}});
S(G,'Drosera rotundifolia','Round-leaved sundew','Aloe','9ca450 747c30 c8cc80 d83848',{leaf:'#a8a838',cap:['#d83848','#f86878'],types:['Venom','Lumen','Bloom'],o:{top:'dew',len:.8}});
S(G,'Arctium minus','Common burdock','Dandelion','7c9458 58703c b0c48c a84890',{back:'quills',types:['Venom','Stone','Bloom'],o:{bulk:1.25}});
S(G,'Urtica dioica','Stinging nettle','Aloe','689448 486c2c a0c47c d0e0a0',{leaf:'#347c2c',back:'spines',types:['Venom','Bloom','Storm'],o:{len:1.3,bulk:.85}});
S(G,'Ambrosia artemisiifolia','Common ragweed','Aloe','98a858 707c38 c4d08c d8d040',{leaf:'#7c9c4c',types:['Venom','Sky','Bloom'],o:{top:'spike'}});
S(G,'Vitis riparia','Wild grape','Aloe','8c5c40 603c28 b88c6c 6c3c98',{leaf:'#64a840',types:['Bloom','Gloom','Wild'],o:{top:'berries',bulk:1.1}});
S(G,'Parthenocissus quinquefolia','Virginia creeper','Aloe','a85040 7c3428 d08470 383c78',{leaf:'#c02c24',types:['Ember','Bloom','Gloom'],o:{len:1.3,bulk:.8}});
S(G,'Symplocarpus foetidus','Skunk cabbage','Aloe','6c2838 481420 9c5860 d8c858',{leaf:'#68ac38',types:['Venom','Frost','Bloom'],o:{bulk:1.3,len:.75}});
S(G,'Podophyllum peltatum','Mayapple','Aloe','d8d890 a8a860 f4f0c0 fcfcf4',{leaf:'#54a44c',cap:['#fcfcf4','#f0d830'],types:['Bloom','Venom','Wild'],o:{top:'pads',len:1.1}});
S(G,'Mentha arvensis','Wild mint','Aloe','78b878 509050 b0e0b0 c098e0',{leaf:'#38a868',types:['Frost','Bloom','Tide'],o:{top:'spike',bulk:.9}});
S(G,'Lemna minor','Duckweed','Aloe','8cd048 64a428 c4ec8c e8f8c0',{leaf:'#78c030',types:['Tide','Bloom','Spore'],o:{top:'pads',len:.5,bulk:1.05},cap:['#b0e060','#d8f090']});

G = 'fungus';
S(G,'Boletus edulis','King bolete','Fly agaric','e8d8b4 c0a878 f8ecd0 c87830',{cap:['#9c5820','#b87434'],types:['Spore','Stone','Bloom'],o:{bulk:1.3,len:.9}});
S(G,'Phallus impudicus','Stinkhorn','Fly agaric','f0ece0 c8c0a8 fcf8ee 687830',{cap:['#4c5c24','#e8e4d0'],types:['Venom','Spore','Gloom'],o:{top:'stink'}});
S(G,'Tremella mesenterica','Witch\'s butter','Fly agaric','f8c020 d89008 fce070 f8a808',{cap:['#f8b010','#fcdc48'],types:['Spore','Lumen','Tide'],o:{top:'puff',len:.75,bulk:1.15}});
S(G,'Geastrum saccatum','Earthstar','Fly agaric','d8c0a0 a88c68 f0dcc0 7c5838',{cap:['#b4885c','#e8d4b4'],types:['Spore','Stone','Lumen'],o:{top:'star',len:.8}});
S(G,'Cyathus striatus','Bird\'s nest fungus','Fly agaric','b89870 8c6c48 d8bc94 e8e0d0',{cap:['#6c4424','#e8e4dc'],types:['Spore','Sky','Wild'],o:{top:'nest',len:.8}});
S(G,'Inonotus obliquus','Chaga','Fly agaric','443028 281a14 6c5044 e89020',{cap:['#2c201c','#c87820'],skin:'bark',types:['Stone','Spore','Ember'],o:{top:'puff',bulk:1.1}});
S(G,'Hydnum repandum','Hedgehog mushroom','Fly agaric','f0dcb8 c8ac80 faecd0 e8a058',{cap:['#e09c54','#f4c488'],back:'quills',types:['Spore','Wild','Metal'],o:{bulk:1.1}});
S(G,'Gyromitra esculenta','False morel','Fly agaric','ecd8c0 c4a890 f8ead8 902c20',{cap:['#842818','#c05838'],types:['Venom','Spore','Ember'],o:{top:'puff',bulk:1.05,len:1.1}});
S(G,'Fuligo septica','Dog vomit slime mould','Leopard slug','f4d020 c89c08 f8e878 f8e040',{pattern:'spots',spot:'#f8ec80',types:['Spore','Venom','Lumen'],o:{bulk:1.3,len:.95}});
S(G,'Cladonia rangiferina','Reindeer lichen','Fly agaric','c4ccbc 98a490 e0e6d8 8ca080',{cap:['#b8c8b0','#e0ecd8'],types:['Frost','Spore','Stone'],o:{top:'coral',len:.8}});
S(G,'Cladonia cristatella','British soldier lichen','Fly agaric','b0c498 849c6c d4e0c0 d82418',{cap:['#98b488','#e82818'],types:['Ember','Spore','Bloom'],o:{top:'coral'}});
S(G,'Xanthoria parietina','Sunburst lichen','Aloe','e8b830 b88c10 f4d868 f89820',{leaf:'#f0b020',types:['Lumen','Spore','Stone'],o:{top:'moss',len:.7,bulk:1.15}});

/* ===== HOW HARD TO FIND around Ontario: 1 Everyday, 2 Uncommon, 3 Rare =====
   A judgement call, not official data. Anything not listed here is Everyday. Move names freely. */
const RARITY_NAMES = ['', 'Everyday', 'Uncommon', 'Rare'];
const UNCOMMON = [
  'Northern flying squirrel', 'Snowshoe hare', 'North American beaver', 'Muskrat', 'North American porcupine', 'Virginia opossum', 'American ermine', 'Ferret', 'American mink', 'River otter', 'Red fox', 'Coyote', 'American black bear', 'Little brown bat', 'Big brown bat', 'Moose', 'Hairy-tailed mole', 'Short-tailed shrew', 'Meadow jumping mouse', 'Eastern fox squirrel', 'European hare', 'Llama', 'Pet hedgehog',
  'Baltimore oriole', 'Belted kingfisher', 'Wood duck', 'Common loon', 'Bald eagle', "Cooper's hawk", 'American kestrel', 'Peregrine falcon', 'Great horned owl', 'Barred owl', 'Eastern screech owl', 'Pileated woodpecker', 'Ruby-throated hummingbird', 'Budgerigar', 'Cockatiel', 'Peacock', 'Eastern bluebird', 'Scarlet tanager', 'Indigo bunting', 'Chimney swift', 'Yellow-bellied sapsucker', 'Brown thrasher', 'Ring-necked pheasant', 'Ruffed grouse', 'American coot', 'Hooded merganser', 'Common goldeneye', 'Ring-necked duck', 'Osprey', 'Green heron', 'Black-crowned night heron', 'Sandhill crane', 'Spotted sandpiper', 'American woodcock', 'Common tern', 'Pied-billed grebe', 'Northern harrier', 'Common nighthawk', 'Red-eyed vireo', 'Golden-crowned kinglet', 'Brown creeper', 'Black-billed cuckoo', 'Virginia rail', 'Northern shrike', 'Eastern meadowlark',
  'Snapping turtle', 'Red-eared slider', 'Northern water snake', 'Brown snake', 'Milksnake', 'Ball python', 'Corn snake', 'Leopard gecko', 'Bearded dragon', 'Green iguana', 'Veiled chameleon', 'Smooth green snake', 'Ring-necked snake', 'Red-bellied snake', 'Northern map turtle', 'Musk turtle', 'Eastern ribbon snake',
  'American bullfrog', 'Wood frog', 'Spring peeper', 'Gray tree frog', 'Spotted salamander', 'Eastern newt', 'Axolotl', 'Pickerel frog', 'Western chorus frog', 'Blue-spotted salamander',
  'Clownfish', 'Blue tang', 'Pufferfish', 'Northern pike', 'Walleye', 'Rainbow trout', 'Brown bullhead', 'Black crappie', 'Chinook salmon', 'Brook trout', 'Muskellunge', 'Longnose gar', 'Bowfin', 'Channel catfish', 'Rainbow darter', 'Emerald shiner', 'Lake whitefish', 'Burbot', 'Sea lamprey',
  'Mourning cloak butterfly', 'Luna moth', 'Cecropia moth', 'Polyphemus moth', 'Stag beetle', 'American cockroach', 'Termite', 'European mantis', 'Chinese mantis', 'Viceroy butterfly', 'Black swallowtail', 'Question mark butterfly', 'Hummingbird clearwing moth', 'Tomato hornworm', 'Ebony jewelwing', 'Great golden digger wasp', 'Six-spotted tiger beetle', 'Burying beetle', 'Giant water bug', 'Snowy tree cricket', 'Acorn weevil', 'Eyed click beetle', 'Candy-striped leafhopper', 'Buffalo treehopper', 'Predaceous diving beetle', 'Sphinx moth', 'Virgin tiger moth', 'Robber fly', 'Antlion', 'Eastern dobsonfly', 'Stonefly', 'Giant ichneumon wasp',
  'Yellow garden spider', 'Dark fishing spider', 'Bold jumping spider', 'Tan jumping spider', 'Nursery web spider', 'Blacklegged tick', 'Pseudoscorpion', 'Red velvet mite',
  'Crayfish', 'American lobster', 'Hermit crab', 'Freshwater shrimp', 'Leech', 'Freshwater mussel', 'Freshwater sponge',
  'Fly agaric mushroom', 'Shaggy mane mushroom', 'Chanterelle', 'Morel', 'Giant puffball', 'Chicken of the woods', 'Coral fungus', 'Gem-studded puffball', 'Destroying angel', 'Wine cap', 'Wood blewit', 'Scarlet cup', 'King bolete', 'Stinkhorn', "Witch's butter", 'Earthstar', "Bird's nest fungus", 'Chaga', 'Hedgehog mushroom', 'Reindeer lichen', 'British soldier lichen',
  'Venus flytrap', 'Bamboo', 'Cardinal flower', 'Blazing star', 'Wild columbine', 'Jack-in-the-pulpit', 'American beech', 'Tamarack', 'Common liverwort', 'Ground pine clubmoss', 'Skunk cabbage', 'Wild blueberry',
];
const RARE = [
  'American marten', 'Fisher', 'Gray wolf', 'Gray fox', 'Canada lynx', 'Bobcat', 'Cougar', 'American badger', 'Hoary bat', 'Star-nosed mole', 'Wild boar', 'Elk', 'Caribou', 'American bison',
  'Lion', 'Tiger', 'Snow leopard', 'Cheetah', 'Brown bear', 'Polar bear', 'Giant panda', 'Koala', 'Red panda', 'Gorilla', 'Red kangaroo', 'Sloth', 'Armadillo', 'Zebra', 'African elephant', 'Giraffe', 'Rhinoceros', 'Hippopotamus',
  'Snowy owl', 'American white pelican', 'Flamingo', 'Ostrich', 'Scarlet macaw', 'Atlantic puffin', 'Emperor penguin',
  "Blanding's turtle", 'Green sea turtle', 'Spotted turtle', 'Wood turtle', 'Spiny softshell turtle', 'Massasauga rattlesnake', 'Rattlesnake', 'Eastern foxsnake', 'Eastern hog-nosed snake', 'Five-lined skink', 'King cobra', 'American alligator', 'Komodo dragon',
  'Poison dart frog', 'Fire salamander', 'Mudpuppy', 'Mink frog',
  'Lake sturgeon', 'American eel', 'Great white shark',
  'Blue morpho butterfly', 'Atlas moth', 'Silkworm', 'Rhinoceros beetle', 'Goliath beetle', 'Leafcutter ant', 'Walking stick', 'Mole cricket',
  'Northern black widow', 'Tarantula', 'Emperor scorpion', 'Blue crab', 'Freshwater jellyfish',
  'Indigo milk cap', "Lion's mane mushroom", 'False morel',
  'Saguaro cactus', "Pink lady's slipper", 'Purple pitcher plant', 'Round-leaved sundew', 'Wild lupine',
];

/* ===== PROTECTED IN ONTARIO: a badge only, it says nothing about how hard to find.
   From Ontario Regulation 60/26, Protected Species in Ontario List (March 2026), checked Dec 31, 2026.
   https://www.ontario.ca/laws/regulation/r26060 ===== */
const PROTECTED = {
  'American badger': 'Endangered', 'Little brown bat': 'Endangered', 'Hoary bat': 'Endangered',
  'Gray fox': 'Threatened', 'Polar bear': 'Threatened', 'Caribou': 'Threatened (boreal population)',
  "Blanding's turtle": 'Threatened', 'Spotted turtle': 'Endangered', 'Wood turtle': 'Endangered',
  'Spiny softshell turtle': 'Endangered', 'Massasauga rattlesnake': 'Threatened', 'Eastern foxsnake': 'Threatened',
  'Eastern hog-nosed snake': 'Threatened', 'Five-lined skink': 'Endangered (Carolinian population)',
  'American eel': 'Endangered', 'Lake sturgeon': 'Endangered or Threatened, depending on the population',
};

for (const s of SPECIES) {
  s.rarity = RARE.includes(s.name) ? 3 : UNCOMMON.includes(s.name) ? 2 : 1;
  s.atRisk = PROTECTED[s.name] ?? null;
}

/* ===== WHEN THINGS ARE AROUND near Kitchener. Another judgement call, used only to nudge scan guesses.
   Months are 0 (January) to 11. Pets, house pests and zoo animals that show up all year are left alone. */
const COLD = [10, 11, 0, 1, 2];                  // November to March
const INDOORS = [
  'House fly', 'Silverfish', 'American cockroach', 'Asian lady beetle', 'Seven-spotted lady beetle', 'Black carpenter ant', 'Boxelder bug', 'Brown marmorated stink bug', 'Flea', 'Silkworm', 'Atlas moth', 'Blue morpho butterfly', 'Goliath beetle', 'Rhinoceros beetle', 'Leafcutter ant', 'Walking stick',
  'Giant house spider', 'Cellar spider', 'Zebra jumping spider', 'Tarantula', 'Emperor scorpion',
  'Red-eared slider', 'Ball python', 'Corn snake', 'King cobra', 'Rattlesnake', 'Leopard gecko', 'Bearded dragon', 'Green iguana', 'Veiled chameleon', 'American alligator', 'Komodo dragon', 'Green sea turtle',
  'Poison dart frog', 'Fire salamander', 'Axolotl', 'Mudpuppy',
];
const SEASONS = [   // [months it is unlikely, names]
  [[11, 0, 1], ['Eastern chipmunk', 'Groundhog', 'Little brown bat', 'Big brown bat', 'Hoary bat', 'Meadow jumping mouse']],
  [COLD, ['American robin', 'Baltimore oriole', 'Belted kingfisher', 'Red-winged blackbird', 'Common grackle', 'Wood duck', 'Common loon', 'Double-crested cormorant', 'Killdeer', 'Great blue heron', 'Turkey vulture', 'Ruby-throated hummingbird', 'Eastern bluebird', 'Scarlet tanager', 'Indigo bunting', 'Song sparrow', 'Chipping sparrow', 'Yellow warbler', 'House wren', 'Brown-headed cowbird', 'Barn swallow', 'Chimney swift', 'Northern flicker', 'Yellow-bellied sapsucker', 'Gray catbird', 'Brown thrasher', 'American coot', 'Osprey', 'Green heron', 'Black-crowned night heron', 'Sandhill crane', 'Spotted sandpiper', 'American woodcock', 'American white pelican', 'Common tern', 'Pied-billed grebe', 'Common nighthawk', 'Eastern phoebe', 'Eastern kingbird', 'Red-eyed vireo', 'Black-billed cuckoo', 'Virginia rail', 'Eastern meadowlark']],
  [[4, 5, 6, 7, 8], ['Snowy owl', 'Northern shrike']],
  [[5, 6, 7, 8], ['Common goldeneye']],
  [COLD, ['Grove snail', 'Leopard slug', 'Slug', 'Dusky slug', 'Forest snail', 'Earthworm', 'Millipede', 'Stone centipede', 'Leech', 'Crayfish']],
  [COLD, ['Dandelion', 'White clover', 'Purple coneflower', 'Trillium', 'Canada goldenrod', 'Broadleaf plantain', 'Venus flytrap', 'Poison ivy', 'Ostrich fern', 'Sensitive fern', 'Purple loosestrife', 'Cardinal flower', 'Blazing star', 'Wild lupine', 'Wild raspberry', 'Blackberry', 'Wild blueberry', 'Wild strawberry', 'Bull thistle', "Queen Anne's lace", 'Chicory', 'Black-eyed Susan', 'Oxeye daisy', 'New England aster', 'Wild bergamot', 'Jewelweed', 'Wild columbine', 'Common blue violet', 'Tall buttercup', 'Orange daylily', 'White water lily', 'Garlic mustard', 'Jack-in-the-pulpit', "Pink lady's slipper", 'Mayapple', 'Skunk cabbage', 'Common ragweed', 'Stinging nettle', 'Duckweed']],
  [[11, 0, 1, 2], ['Fly agaric mushroom', 'Shaggy mane mushroom', 'Chanterelle', 'Morel', 'Giant puffball', 'Indigo milk cap', 'Chicken of the woods', 'Coral fungus', "Lion's mane mushroom", 'Gem-studded puffball', 'Fairy ring mushroom', 'Honey mushroom', 'Destroying angel', 'Common ink cap', 'Wine cap', 'King bolete', 'Stinkhorn', 'False morel', 'Dog vomit slime mould']],
];
const COLD_BLOODED = ['insect', 'arachnid', 'reptile', 'amphibian'];
function outOfSeason(s, month) {
  if (INDOORS.includes(s.name)) return false;
  if (COLD_BLOODED.includes(s.group) && COLD.includes(month)) return true;
  return SEASONS.some(([months, names]) => months.includes(month) && names.includes(s.name));
}

// Finds the look to draw, even if a species was renamed after the creature was saved.
function lookOf(m) {
  if (ANIMALS[m.look.animal]) return m.look;
  const now = SPECIES.find(s => s.sci === m.lookSci);
  if (!now) throw new Error(`${m.look.animal} is no longer in creatures.js`);
  return { ...m.look, animal: now.name };
}
