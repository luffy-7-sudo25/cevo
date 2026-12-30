/* CEVO – demo data. Names, prices, ratings and reviews are sample content. */

// Unsplash photo ids. Every key also has a small local copy in assets/images/<key>.jpg
const PHOTOS = {
  burger:'1568901346375-23c9450c58cd', pizza:'1513104890138-7c749659a591', coffee:'1495474472287-4d71bcdd2085',
  fashion:'1515886657613-9f3515b0c78f', hospital:'1519494026892-80bbd2d6fd0d', dental:'1606811971618-4486d14f3f99',
  smile:'1606811841689-23dfddce3e95', cake:'1578985545062-69928b1d9587', bread:'1509440159596-0249088772ff',
  donut:'1551024601-bec78aea704b', fish:'1467003909585-2f8a72700288', shrimp:'1565680018434-b513d5e5fd47',
  wrap:'1529006557810-274b9b2fc783', docM:'1612349317150-e413f6a5b16d', docF:'1559839734-2b71ea197ec2',
  docM2:'1622253692010-333f2da6031d', docF2:'1594824476967-48c8b964273f', laptop:'1498050108023-c5249f4df085',
  books:'1524995997946-a1c2e315a42f', salon:'1560066984-138dadb4c035', woman:'1494790108377-be9c29b29330',
  fries:'1630384060421-cb20d0e0649d', flowers:'1490750967868-88aa4486c946', tea:'1556679343-c7306c1976bc',
  croissant:'1555507036-ab1f4038808a', hotdog:'1612392062631-94dd858cba88', resto:'1517248135467-4c7edcad34c4',
  friends:'1529156069898-49953e39b3ac', shopbag:'1483985988355-763728e1935b', tools:'1504148455328-c376907d081c',
  boba:'1558857563-b371033873b8', cheese:'1486297678162-eb2a19b0a32d', clean:'1588776814546-1ffcf47267a5',
  fried:'1626645738196-c2a7c87a8f58', store:'1441986300917-64674bd600d8', phone:'1512941937669-90a1b58e7e9c',
  pills:'1584308666744-24d5c474f2ae', pharm:'1587854692152-cbe660dbde88', glasses:'1574258495973-f010dfbb5371',
  sunglass:'1511499767150-a48a237f0083', lab:'1579154204601-01588f351e67', classrm:'1580582932707-520aed937b7b',
  kidsclass:'1509062522246-3755977927d7', univ:'1562774053-701939374585', lecture:'1524178232363-1fb2b075b655',
  kids:'1503454537195-1dcabb73ffb9', gym:'1534438327276-14e5300c3a48', gadgets:'1498049794561-7780e7231661',
  headph:'1505740420928-5e560c06d30e', sofa:'1555041469-a586c61ea9bc', beauty:'1596462502278-27bfdc403348',
  cleaning:'1581578731548-c64695cc6952', plumb:'1585704032915-c3400ca199e7', electric:'1621905251189-08b45d6a269e',
  ac:'1621905252507-b35492cc74b4', paint:'1562259949-e8e7689d7828', carwash:'1520340356584-f9917d1eea6f',
  carrep:'1486262715619-67b85e0b08d3', tire:'1578844251758-2f71da64c96f', car:'1492144534655-ae79c964c9d7',
  barber:'1503951914875-452162b0f3f1', massage:'1544161515-4ab6ce6db874', trainer:'1571019613454-1cb2f99b2d8b',
  makeup:'1487412947147-5cebf100ffc2', baby:'1515488042361-ee00e0ddd4e4', phonerep:'1512054502232-10a0a035d672',
  laprep:'1597872200969-2b65d56bd16b', kitchen:'1556911220-bff31c812dba', account:'1554224155-6726b3ff858f',
  legal:'1589829545856-d10d557cf95f', market:'1460925895917-afdab827c52f', it:'1519389950473-47ba0277781c',
  consult:'1521737711867-e3b97375f902', courier:'1586528116311-ad8dd3c8310d', storage:'1553413077-190dd305871c',
  toys:'1558060370-d644479cb6f7', watch:'1523275335684-37898b6baf30', tshirt:'1521572163474-6864f9cf17ab',
  dress:'1595777457583-95e059d581b8', heels:'1543163521-1bf539c55dd2', sneaker:'1549298916-b41d501d3772',
  teachM:'1560250097-0b93528c311a', teachF:'1573496359142-b8d87734a5a2', code:'1526379095098-d400fd0bf935',
  study:'1456513080510-7bf3a84b82f8', biz:'1556761175-4b46a572b786', moving:'1600585152220-90363fe7e115'
};

const CATEGORIES = [
  { id:'education',  name:'Education',  img:'books' },
  { id:'healthcare', name:'Healthcare', img:'hospital' },
  { id:'food',       name:'Food',       img:'burger' },
  { id:'shopping',   name:'Shopping',   img:'shopbag' },
  { id:'services',   name:'Services',   img:'tools' }
];

// category > section > [photo, name, type]
const DIRECTORY = {
  food: {
    'Fast food': [['burger','Burger Corner','Fast food'],['fries','Crispy Bites','Fast food'],['hotdog','Hot Dog Stop','Fast food'],['fried','Golden Chicken','Fried chicken']],
    'Restaurants': [['pizza','Pizza Bella','Italian'],['wrap','Shawarma House','Local'],['resto','Harbor Grill','Grill']],
    'Seafood': [['fish','Sea Breeze','Seafood'],['shrimp','Shrimp House','Seafood']],
    'Coffee shops': [['coffee','Morning Cup','Coffee'],['boba','Bubble Bar','Drinks'],['tea','Tea Room','Tea']],
    'Desserts & bakery': [['cake','Sweet Bites','Desserts'],['croissant','Fresh Oven','Bakery'],['donut','Donut Spot','Desserts'],['bread','Daily Bread','Bakery']]
  },
  shopping: {
    'Fashion & Apparel': [['dress','Lina Fashion','Dresses'],['tshirt','Basic Wear','T-shirts'],['fashion','Urban Look','Clothing'],['store','Gentle Store','Menswear']],
    'Shoes & Accessories': [['sneaker','Step Up','Sneakers'],['heels','Elegance','Heels'],['watch','Time House','Watches']],
    'Beauty & Personal Care': [['beauty','Glow Beauty','Makeup'],['makeup','Pure Skin','Skincare']],
    'Electronics': [['gadgets','Tech Zone','Gadgets'],['headph','Sound Lab','Audio'],['laptop','PC Point','Laptops']],
    'Home & Living': [['sofa','Cozy Home','Furniture'],['kitchen','Kitchen Plus','Kitchen'],['moving','Modern House','Decor']],
    'Kids & Baby': [['toys','Toy Town','Toys'],['baby','Little Steps','Baby toys'],['kids','Happy Kids','Kids wear']],
    'Sports & Fitness': [['gym','Fit Store','Equipment'],['trainer','Active Wear','Sportswear']],
    'Local & Specialty Stores': [['flowers','Rose Garden','Flowers'],['books','Book Nook','Books'],['coffee','Roast House','Coffee beans']]
  },
  healthcare: {
    'Medical Centers': [['hospital','City Hospital','Hospital'],['docF','Family Clinic','Clinic'],['docM','Care Center','Clinic']],
    'Dental Care': [['smile','Smile Dental','Dentist'],['dental','White Teeth','Dentist'],['woman','Perfect Smile','Orthodontics']],
    'Pharmacies': [['pills','Al-Shifa Pharmacy','Pharmacy'],['pharm','Life Pharmacy','Pharmacy']],
    'Lab & Diagnostics': [['lab','Precision Lab','Laboratory'],['clean','X-Ray Center','Radiology']],
    'Vision Care': [['glasses','Clear Vision','Optics'],['sunglass','Eye Style','Eyewear']]
  },
  education: {
    'Schools': [['classrm','Hope School','Primary'],['kidsclass','Future School','Secondary'],['kids','Little Stars','Kindergarten']],
    'Universities & Colleges': [['univ','City University','University'],['lecture','Tech College','College'],['books','Arts College','College']],
    'Training Centers': [['code','Code Academy','Programming'],['it','Digital Hub','IT courses'],['consult','Skill Up','Business']],
    'Tutoring & Learning': [['study','Study Corner','Tutoring'],['laptop','Online Tutor','E-learning']],
    'Language Centers': [['lecture','Speak Easy','English'],['study','Lingua','French']],
    'Special Education': [['baby','Bright Steps','Early learning'],['classrm','Together','Learning support']]
  },
  services: {
    'Home Services': [['cleaning','Spark Clean','Cleaning'],['plumb','Quick Plumb','Plumbing'],['electric','Bright Volt','Electrical'],['ac','Cool Air','AC repair'],['paint','Color Pro','Painting']],
    'Automotive Services': [['carwash','Shine Wash','Car wash'],['carrep','Auto Care','Car repair'],['tire','Tire Point','Tires'],['tools','Power Battery','Batteries'],['car','Road Help','Towing']],
    'Personal Services': [['salon','Glow Salon','Salon'],['massage','Relax Spa','Spa'],['trainer','Fit Coach','Trainer'],['makeup','Makeup Studio','Makeup'],['kids','Happy Sitters','Babysitting']],
    'Repair & Maintenance': [['gadgets','Device Care','Electronics'],['phonerep','Mobile Fix','Phones'],['laprep','PC Repair','Computers'],['kitchen','Home Fix','Appliances'],['sofa','Wood Works','Furniture']],
    'Business Services': [['account','Clear Books','Accounting'],['legal','Justice Law','Legal'],['market','Bright Media','Marketing'],['it','Net Support','IT services'],['consult','Plan Ahead','Consulting']],
    'Delivery & Logistics': [['pizza','Food Go','Food delivery'],['courier','Fast Parcel','Parcels'],['moving','Easy Move','Moving'],['car','City Courier','Courier'],['storage','Safe Store','Storage']]
  }
};

const SERVICE_GROUPS = {
  'home-services': ['Home Services','Trusted help for every room','sofa',[['cleaning','Cleaning services','Homes and offices','spark-clean'],['plumb','Plumbing','Leaks and installation','quick-plumb'],['electric','Electrical works','Wiring and lighting','bright-volt'],['ac','AC repair','Service and maintenance','cool-air'],['paint','Painting','Interior and exterior','color-pro']]],
  'automotive-services': ['Automotive Services','Keep your car ready to go','car',[['carwash','Car wash','Inside and outside','shine-wash'],['carrep','Car repair','Engine and brakes','auto-care'],['tire','Tire services','Change and balance','tire-point'],['tools','Battery replacement','At your location','power-battery'],['car','Towing service','Available 24 hours','road-help']]],
  'personal-services': ['Personal Services','Time to take care of yourself','massage',[['barber','Barber / Salon','Haircut and styling','glow-salon'],['massage','Massage & Spa','Relax and recover','relax-spa'],['trainer','Fitness trainer','Personal plans','fit-coach'],['makeup','Makeup artist','Events and weddings','makeup-studio'],['kids','Babysitting','Trusted caregivers','happy-sitters']]],
  'repair-maintenance': ['Repair & Maintenance','Fix it quickly and safely','tools',[['gadgets','Electronics repair','Audio and devices','device-care'],['phonerep','Mobile repair','Screen and battery','mobile-fix'],['laprep','Computer repair','Hardware and software','pc-repair'],['kitchen','Home appliances','Fridge, oven, washer','home-fix'],['sofa','Furniture repair','Wood and upholstery','wood-works']]],
  'business-services': ['Business Services','Grow your business with experts','biz',[['account','Accounting','Books and tax reports','clear-books'],['legal','Legal services','Contracts and advice','justice-law'],['market','Marketing agencies','Digital campaigns','bright-media'],['it','IT services','Websites and support','net-support'],['consult','Consulting','Plans and strategy','plan-ahead']]],
  'delivery-logistics': ['Delivery & Logistics','From door to door','courier',[['pizza','Food delivery','Hot and on time','food-go'],['courier','Parcel delivery','Track every order','fast-parcel'],['moving','Moving services','Homes and offices','easy-move'],['car','Courier','Same-day documents','city-courier'],['storage','Storage services','Safe short or long term','safe-store']]]
};

// section or type > [photo, name, price, description]
const PRODUCTS = {
  'Burger Corner': [['burger','Classic Beef Burger',8,'Grilled beef patty with cheddar, lettuce, tomato and house sauce in a toasted bun.'],['burger','Cheese Burger',9,'Beef patty with a double layer of melted cheddar.'],['burger','Double Burger',11,'Two beef patties for a bigger appetite.'],['fries','French Fries',3,'Golden and crispy, lightly salted.'],['fried','Chicken Bites',6,'Crunchy chicken pieces with dip.'],['tea','Iced Tea',2,'Cold tea with fresh lime.']],
  'Fast food': [['fries','Loaded Fries',5,'Crispy fries with cheese sauce.'],['hotdog','Classic Hot Dog',4,'Beef sausage with mustard in a soft bun.'],['fried','Fried Chicken',7,'Crunchy chicken served with dip.'],['burger','House Burger',8,'Beef patty with fresh vegetables.']],
  'Restaurants': [['pizza','Pepperoni Pizza',10,'Stone-baked with mozzarella and tomato sauce.'],['pizza','Veggie Pizza',9,'Peppers, olives, mushrooms and herbs.'],['wrap','Chicken Shawarma',5,'Marinated chicken with garlic sauce.'],['fish','Grilled Fish',14,'Served with lemon and seasonal vegetables.']],
  'Seafood': [['fish','Grilled Salmon',15,'Salmon fillet with herbs and greens.'],['shrimp','Garlic Shrimp',13,'Shrimp cooked with garlic and lemon.'],['shrimp','Shrimp Platter',18,'A large plate to share.'],['tea','Iced Tea',2,'Cold tea with fresh lime.']],
  'Coffee shops': [['coffee','Latte',3,'Espresso with steamed milk.'],['coffee','Cappuccino',3,'Espresso with thick milk foam.'],['boba','Bubble Tea',4,'Milk tea with tapioca pearls.'],['tea','Iced Tea',2,'Cold tea with fresh lime.'],['croissant','Butter Croissant',2,'Baked every morning.']],
  'Desserts & bakery': [['cake','Chocolate Cake',12,'Rich chocolate sponge with ganache.'],['donut','Glazed Donuts',5,'Box of three.'],['croissant','Butter Croissant',2,'Baked every morning.'],['bread','Country Bread',3,'Slow-fermented loaf.']],
  'Fashion & Apparel': [['dress','Red Evening Dress',45,'Flowing long dress in a soft, light fabric with a fitted waist and a full skirt.'],['tshirt','White T-shirt',12,'Soft cotton with a regular fit.'],['fashion','Yellow Two-piece Set',35,'Relaxed matching top and trousers.'],['store','Casual Jacket',48,'Light jacket for cool evenings.']],
  'Shoes & Accessories': [['sneaker','Leather Sneakers',45,'Soft upper, cushioned insole and a durable sole.'],['heels','Floral Heels',52,'Statement heels with a floral print.'],['watch','Minimal Watch',60,'Clean dial with a soft strap.'],['sunglass','Round Sunglasses',28,'Metal frame with tinted lenses.']],
  'Beauty & Personal Care': [['beauty','Makeup Set',32,'Everyday essentials in one set.'],['makeup','Moisturizer',14,'Light daily cream.'],['beauty','Brush Kit',18,'Soft brushes for face and eyes.']],
  'Electronics': [['headph','Wireless Headphones',55,'Clear sound with soft ear cushions.'],['laptop','Laptop 14"',620,'Light laptop for study and work.'],['gadgets','Accessories Pack',25,'Earphones, cable and adapter.'],['phone','Smartphone',340,'Large display and all-day battery.']],
  'Home & Living': [['sofa','Green Velvet Sofa',420,'Three-seat sofa with wooden legs.'],['kitchen','Kitchen Set',95,'Everyday cookware set.'],['moving','Pendant Lamp',38,'Simple lamp for dining areas.']],
  'Kids & Baby': [['toys','Building Bricks',22,'Colorful bricks for creative play.'],['baby','Soft Toy Set',16,'Three soft toys for little hands.'],['kids','Kids Outfit',18,'Comfortable cotton set.']],
  'Sports & Fitness': [['gym','Dumbbell Pair',34,'Rubber-coated pair.'],['trainer','Training Leggings',24,'Stretch fabric for movement.']],
  'Local & Specialty Stores': [['flowers','Fresh Bouquet',20,'Seasonal flowers, arranged by hand.'],['books','Best-seller Novel',11,'Paperback edition.'],['coffee','Coffee Beans',13,'Freshly roasted, 500 g.']],
  'Pharmacies': [['pharm','Vitamin C',8,'Food supplement. Read the label before use.'],['pharm','Multivitamin',12,'Food supplement. Read the label before use.'],['beauty','Face Care Set',18,'Cleanser and daily cream.'],['makeup','Moisturizer',14,'Light daily cream.'],['glasses','Reading Glasses',15,'Light frame.'],['baby','Baby Care Set',16,'Gentle care for babies.']],
  'Vision Care': [['glasses','Classic Frame',35,'Acetate frame with a timeless shape.'],['sunglass','Sunglasses',28,'Metal frame with tinted lenses.'],['glasses','Reading Glasses',15,'Light frame for reading.']]
};

const PEOPLE = {
  'ahmad-saleh': {name:'Dr. Ahmad Saleh',img:'docM',cover:'hospital',role:'Cardiologist',rating:4.9,reviews:238,price:30,about:'Cardiologist with 12 years of experience in heart disease and prevention.',tags:['Heart check-up','ECG','Blood pressure','Follow-up']},
  'sara-nasser': {name:'Dr. Sara Nasser',img:'docF',cover:'hospital',role:'Pediatrician',rating:4.8,reviews:164,price:25,about:'Pediatrician caring for children from birth to adolescence.',tags:['Checkups','Growth','Vaccination visits','Follow-up']},
  'dina-omar': {name:'Dr. Dina Omar',img:'docF2',cover:'hospital',role:'Cardiologist',rating:4.7,reviews:88,price:28,about:'Cardiologist with 7 years of experience.',tags:['Heart check-up','ECG','Consultation','Follow-up']},
  'sami-haddad': {name:'Dr. Sami Haddad',img:'docM2',cover:'glasses',role:'Ophthalmologist',rating:4.9,reviews:142,price:25,about:'Ophthalmologist focused on vision correction and eye health.',tags:['Eye exam','Glasses','Contact lenses','Dry eyes']},
  'rania-taha': {name:'Dr. Rania Taha',img:'docF2',cover:'lab',role:'Lab specialist',rating:4.8,reviews:96,price:15,about:'Laboratory specialist for blood tests and diagnostic screening.',tags:['Blood tests','Vitamins','Hormones','Diabetes']},
  'lina-qasem': {name:'Dr. Lina Qasem',img:'docF',cover:'smile',role:'Orthodontist',rating:4.9,reviews:152,price:20,about:'Orthodontist helping adults and children get a healthy smile.',tags:['Braces','Whitening','Cleaning','Implants']},
  'hala-saad': {name:'Dr. Hala Saad',img:'docF',cover:'pills',role:'Pharmacist',rating:4.8,reviews:71,price:0,about:'Pharmacist offering advice on medicines and personal care.',tags:['Medicine advice','Vitamins','Skincare','Baby care']},
  'karim-odeh': {name:'Eng. Karim Odeh',img:'teachM',cover:'lecture',role:'Web developer',rating:4.8,reviews:238,price:0,courses:['web-development','python-basics'],about:'Software engineer and trainer focused on practical, project-based learning.',tags:['Python','Web development','Data structures','Java']}
};

const COURSES = {
  'web-development': {name:'Web Development',img:'laptop',price:350,level:'Advanced',weeks:6,mode:'Onsite / online',field:'Programming',about:'Build responsive websites step by step, from page structure to a complete project.',learn:['Structure pages with HTML','Style layouts with CSS','Add interaction with JavaScript','Publish a real project'],teacher:'karim-odeh'},
  'python-basics': {name:'Python Basics',img:'code',price:200,level:'Beginner',weeks:8,mode:'Online',field:'Programming',about:'Learn programming from zero with short lessons and daily practice.',learn:['Variables and data types','Conditions and loops','Functions and files','A small final project'],teacher:'karim-odeh'}
};

const LOCATIONS = ['Al-Rimal','Al-Nasr','Beach St','Tal Al-Hawa'];
const RATINGS = [4.8,4.6,4.9,4.5,4.7];
const REVIEWS = [
  {name:'Mervat',img:'woman',date:'March 4, 2026',text:'Very helpful and explains everything.'},
  {name:'Karim',img:'teachM',date:'Feb 20, 2026',text:'Professional service and always on time.'}
];

const slug = s => s.toLowerCase().replace(/&/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

// Flat list of places, built from DIRECTORY
const PLACES = {};
(() => {
  let n = 0;
  for (const cat in DIRECTORY) for (const section in DIRECTORY[cat])
    DIRECTORY[cat][section].forEach(([img,name,type]) => {
      const id = slug(name);
      PLACES[id] = { id, name, img, type, cat, section, loc:LOCATIONS[n%4], rating:RATINGS[(n*2)%5], reviews:90+(n*37)%160 };
      n++;
    });
})();

const productsOf = p => (PRODUCTS[p.name] || PRODUCTS[p.section] || []).map(([img,name,price,desc],i) => ({ id:`${p.id}--${i}`, img, name, price, desc, place:p }));
const findProduct = id => { const [pid,i] = id.split('--'); const p = PLACES[pid]; return p && productsOf(p)[+i]; };
