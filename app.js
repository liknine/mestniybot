
let PRODUCTS=[];
const ORDERS=[];
let REMOTE_ORDERS=[];
let NEWS=[];
const BONUS_RULES=[
  {max:150,rate:1},
  {max:300,rate:2},
  {max:900,rate:3},
  {max:Infinity,rate:3.5}
];
const BONUS_TRANSACTIONS=[];
const state={screen:'home',previous:'catalog',catalogSection:'clothing',catalogScrollY:0,favorites:new Set(),cart:[],pendingOrders:[],profile:null,selectedProduct:0,selectedSize:null,selectedOrder:0,selectedNews:0,orderFilter:'all',sortMode:'daily',currency:'BYN',filters:{category:'all',brand:'all',size:'all',priceMin:'',priceMax:''},filterDraft:null,filterTab:'categories',menuTab:'collections',bonusTransactions:[...BONUS_TRANSACTIONS],bonusBalance:0,lastCreatedOrder:null,checkout:{delivery:'',name:'',phone:'',europostBranch:'',cdekPoint:'',address:'',postalIndex:'',belpostRegion:'',belpostCity:'',belpostAddress:'',comment:'',bonuses:0}};

const BUILD_VERSION='mestniy_size_filter_v1';
const ADMIN_IDS=[1639462053,8465820993];
const BOT_USERNAME='testmestniybot';
const BRAND_LABELS={"a_bathing_ape":"A Bathing Ape","aape":"Aape","acne_studios":"Acne Studios","acronym":"Acronym","adidas":"Adidas","alpha_industries":"Alpha Industries","alyx":"ALYX","amiri":"Amiri","aquascutum":"Aquascutum","arcteryx":"Arcteryx","armani_exchange":"Armani Exchange","asics":"ASICS","balenciaga":"Balenciaga","barbour":"Barbour","berghaus":"Berghaus","bershka":"Bershka","billabong":"Billabong","burberry":"Burberry","calvin_klein":"Calvin Klein","carhartt":"Carhartt","champion":"Champion","columbia":"Columbia","comme_des_fuckdown":"Comme des Fuckdown","comme_des_garcons":"Comme des Garçons","cp_company":"C.P. Company","diesel":"Diesel","dobermans":"Dobermans Aggressive","doctor_martens":"Doctor Martens","eastpak":"Eastpak","ellesse":"Ellesse","fila":"Fila","fred_perry":"Fred Perry","fucking_awesome":"Fucking Awesome","gap":"Gap","ggl":"GGL","gosha":"Гоша Рубчинский","gucci":"Gucci","haglofs":"Haglofs","hardcore":"Hardcore","hermes":"Hermes","jordan":"Jordan","lacoste":"Lacoste","levis":"Levi's","lonsdale":"Lonsdale","louis_vuitton":"Louis Vuitton","lyle_scott":"Lyle & Scott","maison_margiela":"Maison Margiela","mastrum":"Ma.Strum","mcm":"MCM","merrell":"Merrell","moncler":"Moncler","mowalola":"Mowalola","napapijri":"NAPAPIJRI","new_balance":"New Balance","nike":"Nike","no_name":"No Name","north_face":"The North Face","number_nine":"Number Nine","off_white":"Off-White","palace":"Palace","peaceful_hooligan":"Peaceful Hooligan","pitbull":"Pitbull Germany","polar":"Polar","polo_ralph_lauren":"Polo Ralph Lauren","prada":"Prada","puma":"Puma","raf_simons":"Raf Simons","reebok":"Reebok","rick_owens":"Rick Owen's","sergio_tacchini":"Sergio Tacchini","stone_island":"Stone Island","stussy":"Stussy","supreme":"Supreme","thor_steinar":"Thor Steinar","timberland":"Timberland","tommy_hilfiger":"Tommy Hilfiger","trapstar":"Trapstar","true_religion":"True Religion","tupac":"Tupac","vetements":"Vetements","vivienne_westwood":"Vivienne Westwood","weekend_offender":"WEEKEND OFFENDER","yeezy":"Yeezy","zara":"Zara"};
const CATEGORY_LABELS={
  outerwear:'ВЕРХНЯЯ ОДЕЖДА',sweatshirts:'КОФТЫ / СВИТЕРА',tshirts:'ФУТБОЛКИ / ПОЛО',
  shirts:'РУБАШКИ',shorts:'ШОРТЫ',pants:'ШТАНЫ',shoes:'ОБУВЬ',accessories:'АКСЕССУАРЫ',other:'ДРУГОЕ'
};
const CATEGORY_BY_ID={1:'shoes',2:'outerwear',3:'outerwear',4:'shirts',5:'tshirts',6:'sweatshirts',7:'pants',8:'shorts',9:'accessories',10:'accessories'};
const CURRENCY_META={BYN:{label:'BYN',rate:1,digits:2},RUB:{label:'RUB',rate:28.5,digits:0},USD:{label:'USD',rate:.31,digits:2}};
const DEFAULT_NEWS=[
  {id:'default-1',title:'Новая поставка уже в каталоге',excerpt:'Откройте каталог и посмотрите актуальные позиции MESTNIY STORE.',body:['Новые позиции уже доступны в каталоге. Выберите товар, размер и добавьте его в корзину.'],category:'НОВОЕ ПОСТУПЛЕНИЕ',date:'MESTNIY STORE',image:'assets/home-news-01.webp',action:{type:'catalog',label:'ПЕРЕЙТИ В КАТАЛОГ'}},
  {id:'default-2',title:'Смотрите новинки в каталоге',excerpt:'Актуальные бренды и размеры собраны в одном разделе.',body:['Используйте фильтры по бренду, категории, размеру и цене, чтобы быстрее найти нужную позицию.'],category:'КАТАЛОГ',date:'MESTNIY STORE',image:'assets/home-news-02.webp',action:{type:'catalog',label:'ОТКРЫТЬ КАТАЛОГ'}}
];
const PRODUCT_PLACEHOLDER='assets/product-placeholder.svg';
const PUBLIC_SETTINGS_DEFAULT={support_username:'manager_of_mestniy',reviews_url:'https://t.me/mestniyotzivyy'};
let PUBLIC_SETTINGS={...PUBLIC_SETTINGS_DEFAULT};

function applyPublicSettings(raw){
  const source=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
  const username=String(source.support_username||PUBLIC_SETTINGS_DEFAULT.support_username).trim().replace(/^@/,'');
  const reviewsUrl=String(source.reviews_url||PUBLIC_SETTINGS_DEFAULT.reviews_url).trim();
  PUBLIC_SETTINGS={
    support_username:/^[A-Za-z0-9_]{3,64}$/.test(username)?username:PUBLIC_SETTINGS_DEFAULT.support_username,
    reviews_url:/^https?:\/\//i.test(reviewsUrl)?reviewsUrl:PUBLIC_SETTINGS_DEFAULT.reviews_url
  };
}

function displayBrand(value){
  const clean=String(value||'').trim();
  if(!clean)return 'MESTNIY STORE';
  return BRAND_LABELS[clean]||BRAND_LABELS[clean.toLowerCase()]||clean.replace(/_/g,' ').replace(/\b\w/g,char=>char.toUpperCase());
}
function sourcePrice(product,currency='BYN'){
  if(currency==='BYN'){
    const directByn=Number(product?.price_byn);
    if(Number.isFinite(directByn)&&directByn>0)return directByn;
  }
  const prices=product?.prices||{};
  const direct=Number(prices[currency]);
  if(Number.isFinite(direct)&&direct>0)return direct;
  return 0;
}
function sourceOldPrice(product,currency='BYN'){
  const prices=product?.prices||{};
  const candidates=[product?.old_prices?.[currency],product?.old_price?.[currency],product?.[`old_price_${currency.toLowerCase()}`],prices?.old_prices?.[currency],prices?.old_price?.[currency],prices?.[`old_price_${currency.toLowerCase()}`]];
  for(const value of candidates){const number=Number(value);if(Number.isFinite(number)&&number>0)return number}
  return null;
}
function normalizeSourceProduct(product,index){
  const price=sourcePrice(product,'BYN');
  const old=sourceOldPrice(product,'BYN');
  const sourceImages=Array.isArray(product?.images)?[...new Set(product.images.map(value=>String(value||'').trim()).filter(Boolean))]:[];
  const image=sourceImages[0]||PRODUCT_PLACEHOLDER;
  const rawSizeStock=product?.size_stock||product?.prices?.size_stock||{};
  const sizeStock={};
  if(rawSizeStock&&typeof rawSizeStock==='object'&&!Array.isArray(rawSizeStock)){
    Object.entries(rawSizeStock).forEach(([size,qty])=>{
      const clean=String(size||'').trim();
      if(!clean)return;
      const amount=Math.max(0,Number.parseInt(qty,10)||0);
      sizeStock[clean]=amount;
    });
  }
  let sizes=Array.isArray(product?.sizes)?product.sizes.map(value=>String(value).trim()).filter(Boolean):[];
  Object.keys(sizeStock).forEach(size=>{if(!sizes.includes(size))sizes.push(size)});
  const legacyStock=Math.max(0,Number.parseInt(product?.stock,10)||0);
  const hasPerSizeStock=Object.keys(sizeStock).length>0;
  if(!hasPerSizeStock&&sizes.length){
    sizes.forEach((size,idx)=>{sizeStock[size]=legacyStock>0?(idx===0?legacyStock:1):0});
  }
  const stock=hasPerSizeStock?Object.values(sizeStock).reduce((sum,qty)=>sum+qty,0):legacyStock;
  const unavailableSizes=sizes.filter(size=>(sizeStock[size]??(stock>0?1:0))<=0);
  const currencyPrices={BYN:sourcePrice(product,'BYN'),RUB:sourcePrice(product,'RUB'),USD:sourcePrice(product,'USD')};
  const currencyOldPrices={BYN:sourceOldPrice(product,'BYN'),RUB:sourceOldPrice(product,'RUB'),USD:sourceOldPrice(product,'USD')};
  return {
    id:String(product?.id??index+1),
    code:String(product?.name||`ТОВАР ${index+1}`).trim(),
    brand:displayBrand(product?.brand),
    desc:String(product?.description||'').trim(),
    name:String(product?.name||'Товар').trim(),
    price:old&&old>price?old:price,
    discountPrice:old&&old>price?price:undefined,
    currencyPrices,
    currencyOldPrices,
    sizes,
    sizeStock,
    unavailableSizes,
    image,
    images:sourceImages,
    category:CATEGORY_BY_ID[Number(product?.category_id)]||'other',
    section:Number(product?.category_id)===1?'footwear':'clothing',
    stock,
    condition:String(product?.condition||product?.prices?.condition||'').trim(),
    extraPhotosUrl:String(product?.extra_photos_url||product?.prices?.extra_photos_url||'').trim(),
    sortKey:(()=>{const timestamp=Date.parse(product?.created_at||product?.createdAt||product?.updated_at||'');if(Number.isFinite(timestamp))return timestamp;const numericId=Number(product?.id);return Number.isFinite(numericId)?numericId:index})(),
    raw:product
  };
}
function formatNewsDate(value){
  if(!value)return 'MESTNIY STORE';
  const date=new Date(value);if(Number.isNaN(date.getTime()))return String(value);
  return new Intl.DateTimeFormat('ru-RU',{day:'2-digit',month:'long',year:'numeric'}).format(date);
}
function normalizeSourceNews(item,index){
  const title=String(item?.title||'Обновление MESTNIY STORE').trim();
  const url=String(item?.post_url||'').trim();
  return {id:String(item?.id??index+1),title,excerpt:'Откройте публикацию, чтобы узнать подробности.',body:[title,'Все подробности опубликованы в Telegram-канале магазина.'],category:'НОВОСТИ МАГАЗИНА',date:formatNewsDate(item?.created_at),image:String(item?.image||'assets/home-news-01.webp'),action:url?{type:'external',url,label:'ОТКРЫТЬ TELEGRAM'}:{type:'catalog',label:'ПЕРЕЙТИ В КАТАЛОГ'}};
}
async function fetchJson(path){
  const response=await fetch(`${path}?v=${Date.now()}`,{cache:'no-store'});
  if(!response.ok)throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}
async function fetchJsonOptional(path,fallback=[]){
  try{return await fetchJson(path)}catch(error){
    if(String(error?.message||'').includes('HTTP 404'))return fallback;
    throw error;
  }
}
let catalogRefreshPending=null;
let catalogRefreshedAt=0;
function validateCatalogPayload(raw){
  if(!Array.isArray(raw)||raw.some(item=>!item||typeof item!=='object'||!Number.isInteger(Number(item.id))||!Array.isArray(item.sizes)))throw new Error('Invalid catalog payload');
  if(new Set(raw.map(item=>String(item.id))).size!==raw.length)throw new Error('Duplicate catalog IDs');
  return raw;
}
async function fetchCatalog(){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),10000);
  try{
    const response=await fetch(`products.json?v=${Date.now()}`,{cache:'no-store',signal:controller.signal});
    if(!response.ok)throw new Error(`Catalog: HTTP ${response.status}`);
    return validateCatalogPayload(await response.json());
  }finally{clearTimeout(timeout)}
}
async function refreshCatalogFromServer({force=false}={}){
  // Detail buttons use array indices; update when returning to catalog so an
  // open product or checkout cannot silently switch to a different item.
  if(document.hidden||['product','checkout','cart'].includes(state.screen))return false;
  if(catalogRefreshPending)return catalogRefreshPending;
  if(!force&&Date.now()-catalogRefreshedAt<5000)return false;
  catalogRefreshedAt=Date.now();
  catalogRefreshPending=(async()=>{
    try{
      const raw=await fetchCatalog();
      if(['product','checkout','cart'].includes(state.screen))return false;
      const changed=JSON.stringify(PRODUCTS.map(item=>item.raw))!==JSON.stringify(raw);
      if(!changed&&!state.dataError)return true;
      const selectedId=PRODUCTS[state.selectedProduct]?.id;
      PRODUCTS=raw.map(normalizeSourceProduct);
      if(selectedId!==undefined)state.selectedProduct=productIndexById(selectedId);
      state.dataError=null;
      renderCatalog();renderFavorites();
      updateCounts();
      return true;
    }catch(error){console.error('Catalog refresh failed',error);return false}
    finally{catalogRefreshPending=null}
  })();
  return catalogRefreshPending;
}
function orderDateLabel(value){
  const date=new Date(value||Date.now());
  if(Number.isNaN(date.getTime()))return 'Дата не указана';
  return new Intl.DateTimeFormat('ru-RU',{day:'2-digit',month:'long',year:'numeric'}).format(date);
}
function normalizeOrderStatus(value){
  const clean=String(value||'accepted').toLowerCase();
  return ({new:'accepted',processing:'accepted',delivered:'completed'})[clean]||clean;
}
function normalizePublicOrder(order){
  const items=Array.isArray(order?.items)?order.items.map((item,index)=>{
    const unitPrice=Number(item?.unit_price??item?.unitPrice??item?.price??0)||0;
    const oldUnitPrice=Number(item?.old_unit_price??item?.oldUnitPrice??unitPrice)||unitPrice;
    const snapshot={
      id:String(item?.product_id??item?.productId??`removed-${index}`),
      code:String(item?.name||'Товар'),
      name:String(item?.name||'Товар'),
      brand:displayBrand(item?.brand),
      image:String(item?.image||PRODUCT_PLACEHOLDER),
      price:unitPrice,
      oldPrice:oldUnitPrice
    };
    return {productId:snapshot.id,snapshot,size:String(item?.size||'—'),qty:Math.max(1,Number(item?.qty??item?.quantity??1)||1),unitPrice,oldUnitPrice};
  }):[];
  const createdTimestamp=Date.parse(order?.created_at||order?.createdAt||'')||Date.now();
  const subtotal=items.reduce((sum,item)=>sum+item.unitPrice*item.qty,0);
  const rawTotal=Number(order?.total);
  const rawBonuses=Math.max(0,Number(order?.bonuses)||0);
  const explicitPercent=Math.max(0,Number(order?.bonus_percent??order?.bonusPercent)||0);
  const bonusMode=String(order?.bonus_mode??order?.bonusMode??(explicitPercent>0?'percent':'legacy_amount'));
  const bonusPercent=bonusMode==='percent'?Math.min(100,explicitPercent||rawBonuses):0;
  const explicitDiscount=Math.max(0,Number(order?.bonus_discount_amount??order?.bonusDiscountAmount)||0);
  const bonusDiscountAmount=bonusMode==='percent'
    ? (explicitDiscount||subtotal*bonusPercent/100)
    : rawBonuses;
  return {
    id:String(order?.id??'—'),
    date:orderDateLabel(order?.created_at||order?.createdAt),
    createdTimestamp,
    status:normalizeOrderStatus(order?.status),
    items,
    total:Number.isFinite(rawTotal)?rawTotal:Math.max(0,subtotal-bonusDiscountAmount),
    delivery:String(order?.delivery||'Доставка'),
    place:String(order?.place||'Данные переданы менеджеру'),
    clientRequestId:String(order?.client_request_id||order?.clientRequestId||''),
    pending:false,
    bonuses:rawBonuses,
    bonusMode,
    bonusPercent,
    bonusDiscountAmount,
    bonusEarned:Number(order?.bonus_earned??order?.bonusEarned)||0,
    bonusReturned:Number(order?.bonus_returned??order?.bonusReturned)||0
  };
}

function normalizeBonusTransaction(item){
  return {
    id:String(item?.id??''),
    type:String(item?.type||'manual'),
    amount:Number(item?.amount)||0,
    title:String(item?.title||'Бонусная операция'),
    orderId:item?.order_id??item?.orderId??null,
    date:orderDateLabel(item?.created_at||item?.createdAt)
  };
}
function applyPublicBonusData(raw){
  const userId=String(state.profile?.id||'');
  const profile=(Array.isArray(raw)?raw:[]).find(item=>String(item?.user_id||item?.userId||'')===userId);
  state.bonusBalance=Math.max(0,Number(profile?.balance)||0);
  state.bonusTransactions=Array.isArray(profile?.transactions)?profile.transactions.map(normalizeBonusTransaction):[];
}
function mergeOrderCollections(){
  const remoteRequests=new Set(REMOTE_ORDERS.map(order=>order.clientRequestId).filter(Boolean));
  const now=Date.now();
  state.pendingOrders=(state.pendingOrders||[]).filter(order=>{
    if(order.clientRequestId&&remoteRequests.has(order.clientRequestId))return false;
    return now-Number(order.createdTimestamp||now)<24*60*60*1000;
  });
  const merged=[...REMOTE_ORDERS,...state.pendingOrders].sort((a,b)=>Number(b.createdTimestamp||0)-Number(a.createdTimestamp||0));
  ORDERS.splice(0,ORDERS.length,...merged);
  if(state.lastCreatedOrder?.clientRequestId){
    const actual=ORDERS.find(order=>order.clientRequestId===state.lastCreatedOrder.clientRequestId);
    if(actual)state.lastCreatedOrder=actual;
  }
}
async function refreshOrdersFromServer({silent=true}={}){
  const userId=String(state.profile?.id||'');
  if(!userId){REMOTE_ORDERS=[];mergeOrderCollections();return false}
  try{
    const raw=await fetchJsonOptional('orders_public.json',[]);
    REMOTE_ORDERS=(Array.isArray(raw)?raw:[])
      .filter(order=>String(order?.user_id||order?.userId||'')===userId)
      .map(normalizePublicOrder);
    mergeOrderCollections();
    persistState();
    if(state.screen==='orders')renderOrders();
    if(state.screen==='orderDetail')renderOrderDetail();
    if(state.screen==='profile')renderProfileSummary();
    if(state.screen==='orderSuccess')renderOrderSuccess();
    return true;
  }catch(error){if(!silent)showToast('Не удалось обновить покупки');console.error('Orders refresh failed',error);return false}
}
async function refreshBonusesFromServer({silent=true}={}){
  const userId=String(state.profile?.id||'');
  if(!userId){state.bonusBalance=0;state.bonusTransactions=[];return false}
  try{
    const raw=await fetchJsonOptional('bonuses_public.json',[]);
    applyPublicBonusData(raw);
    renderBonuses();
    if(state.screen==='profile')renderProfileSummary();
    if(state.screen==='checkout')renderCheckout();
    return true;
  }catch(error){if(!silent)showToast('Не удалось обновить бонусы');console.error('Bonus refresh failed',error);return false}
}
async function loadStoreData(){
  const userId=String(state.profile?.id||'');
  const results=await Promise.allSettled([
    fetchCatalog(),
    fetchJson('updates.json'),
    userId?fetchJsonOptional('orders_public.json',[]):Promise.resolve([]),
    userId?fetchJsonOptional('bonuses_public.json',[]):Promise.resolve([]),
    fetchJsonOptional('settings_public.json',PUBLIC_SETTINGS_DEFAULT)
  ]);
  if(results[0].status==='fulfilled'){PRODUCTS=(Array.isArray(results[0].value)?results[0].value:[]).map(normalizeSourceProduct)}
  else{state.dataError='catalog-error';console.error(results[0].reason)}
  if(results[1].status==='fulfilled'){
    const rawNews=Array.isArray(results[1].value)?results[1].value:[];
    const activeNews=rawNews
      .filter(item=>item?.is_active!==false&&item?.is_active!==0&&String(item?.is_active??'true').toLowerCase()!=='false')
      .sort((a,b)=>{
        const pa=Number(a?.position),pb=Number(b?.position);
        const hasPa=Number.isFinite(pa),hasPb=Number.isFinite(pb);
        if(hasPa&&hasPb&&pa!==pb)return pa-pb;
        if(hasPa&&!hasPb)return -1;
        if(!hasPa&&hasPb)return 1;
        const da=Date.parse(a?.created_at||''),db=Date.parse(b?.created_at||'');
        if(Number.isFinite(da)&&Number.isFinite(db)&&da!==db)return db-da;
        return 0;
      });
    NEWS=activeNews.map(normalizeSourceNews);
  }
  else{console.error(results[1].reason);NEWS=[...DEFAULT_NEWS]}
  if(results[2].status==='fulfilled'){
    REMOTE_ORDERS=(Array.isArray(results[2].value)?results[2].value:[])
      .filter(order=>String(order?.user_id||order?.userId||'')===userId)
      .map(normalizePublicOrder);
  }else{REMOTE_ORDERS=[];console.error(results[2].reason)}
  if(results[3].status==='fulfilled')applyPublicBonusData(results[3].value);
  else{state.bonusBalance=0;state.bonusTransactions=[];console.error(results[3].reason)}
  if(results[4].status==='fulfilled')applyPublicSettings(results[4].value);
  else{PUBLIC_SETTINGS={...PUBLIC_SETTINGS_DEFAULT};console.error(results[4].reason)}
}
function productById(id){return PRODUCTS.find(product=>String(product.id)===String(id))||null}
function productIndexById(id){return PRODUCTS.findIndex(product=>String(product.id)===String(id))}
function productForOrderItem(item){return item?.snapshot||productById(item?.productId)||PRODUCTS[item?.product]||null}
function orderItemSnapshot(product){return product?{id:product.id,code:product.code,name:product.name,brand:product.brand,image:product.image,price:productPrice(product),oldPrice:Number(product.price)||productPrice(product)}:null}

const STORAGE_KEYS={
  cart:'mestniy_cart_v24',
  favorites:'mestniy_favorites_v24',
  pendingOrders:'mestniy_pending_orders_v1',
  profilePrefix:'mestniy_profile_v25',
  currency:'mestniy_currency_v1'
};
function safeParse(value,fallback){try{return JSON.parse(value)}catch(_e){return fallback}}
function storageRead(key,fallback){try{return safeParse(localStorage.getItem(key),fallback)}catch(_e){return fallback}}
function profileStorageKey(id){return `${STORAGE_KEYS.profilePrefix}:${String(id||'unknown')}`}
function loadPersistedState(){
  const savedCurrency=String(storageRead(STORAGE_KEYS.currency,'BYN')||'BYN').toUpperCase();
  state.currency=CURRENCY_META[savedCurrency]?savedCurrency:'BYN';
  const cart=storageRead(STORAGE_KEYS.cart,[]);
  state.cart=Array.isArray(cart)?cart.filter(item=>productById(item.id)&&item.size&&Number(item.qty)>0).map(item=>({id:String(item.id),size:String(item.size),qty:Math.max(1,Number(item.qty)||1)})):[];
  const favorites=storageRead(STORAGE_KEYS.favorites,[]);
  state.favorites=new Set((Array.isArray(favorites)?favorites:[]).map(String).filter(id=>productById(id)));
  const pending=storageRead(STORAGE_KEYS.pendingOrders,[]);
  state.pendingOrders=Array.isArray(pending)?pending.filter(order=>order&&order.pending&&order.clientRequestId):[];
  mergeOrderCollections();
}
function persistState(){
  try{
    localStorage.setItem(STORAGE_KEYS.cart,JSON.stringify(state.cart));
    localStorage.setItem(STORAGE_KEYS.favorites,JSON.stringify([...state.favorites]));
    localStorage.setItem(STORAGE_KEYS.pendingOrders,JSON.stringify((state.pendingOrders||[]).filter(order=>order.pending)));
    localStorage.setItem(STORAGE_KEYS.currency,JSON.stringify(state.currency));
  }catch(error){console.warn('Storage unavailable',error)}
}
function parseInitDataUser(initData){
  try{
    const raw=new URLSearchParams(initData||'').get('user');
    if(!raw)return null;
    try{return JSON.parse(raw)}catch(_e){return JSON.parse(decodeURIComponent(raw))}
  }catch(_e){return null}
}
function readProfileFromUrl(){
  const params=new URLSearchParams(location.search);
  return {id:params.get('fr_uid'),username:params.get('fr_username'),first_name:params.get('fr_name'),photo_url:params.get('fr_photo')};
}
function mergeProfile(...sources){
  const valid=sources.filter(Boolean);
  const pick=(...keys)=>{for(const source of valid)for(const key of keys){const value=source?.[key];if(value!==undefined&&value!==null&&String(value).trim()!=='')return value}return ''};
  return {id:pick('id','telegram_id'),username:pick('username'),firstName:pick('first_name','firstName','name'),lastName:pick('last_name','lastName'),photoUrl:pick('photo_url','photoUrl')};
}
function readMatchingCachedProfile(freshSources){
  const freshId=String(mergeProfile(...freshSources).id||'');
  return freshId?storageRead(profileStorageKey(freshId),null):null;
}
function getTelegramProfile(){
  const tg=window.Telegram?.WebApp;
  const freshSources=[tg?.initDataUnsafe?.user,parseInitDataUser(tg?.initData),readProfileFromUrl()];
  const cached=readMatchingCachedProfile(freshSources);
  return mergeProfile(...freshSources,cached);
}
function cacheTelegramProfile(profile){
  if(!profile?.id)return;
  try{localStorage.setItem(profileStorageKey(profile.id),JSON.stringify(profile))}catch(_e){}
}
function isAdminUser(){
  return ADMIN_IDS.includes(Number(state.profile?.id));
}
function updateAdminProductTools(product){
  const tools=document.getElementById('adminProductTools');
  const idLabel=document.getElementById('adminProductId');
  const deleteButton=document.querySelector('[data-admin-delete-product]');
  if(!tools)return;
  const visible=Boolean(product&&isAdminUser());
  tools.hidden=!visible;
  if(!visible)return;
  const productId=String(product.id||'').trim();
  if(idLabel)idLabel.textContent='#'+productId;
  if(deleteButton){
    deleteButton.dataset.productId=productId;
    deleteButton.textContent='УДАЛИТЬ ТОВАР #'+productId;
  }
}
function openDeleteCommand(productId){
  if(!isAdminUser())return;
  const cleanId=String(productId||'').trim();
  if(!cleanId)return;
  const command='/delete '+cleanId;
  const link='https://t.me/'+BOT_USERNAME+'?text='+encodeURIComponent(command);
  try{
    if(window.Telegram?.WebApp?.openTelegramLink){window.Telegram.WebApp.openTelegramLink(link);return}
  }catch(_e){}
  window.open(link,'_blank','noopener');
}

function renderTelegramProfile(profile){
  const username=document.getElementById('profileUsername');
  if(username)username.textContent=profile.username?`@${profile.username}`:(profile.firstName||'ПОЛЬЗОВАТЕЛЬ');
  const avatar=document.getElementById('profileAvatar');
  if(!avatar)return;
  avatar.classList.remove('is-loaded');
  avatar.onload=()=>avatar.classList.add('is-loaded');
  avatar.onerror=()=>{avatar.onerror=null;avatar.classList.remove('is-loaded');avatar.src='assets/profile-fallback.webp'};
  avatar.src=profile.photoUrl||'assets/profile-fallback.webp';
}
function applyTelegramProfile(){
  const tg=window.Telegram?.WebApp;try{tg?.ready?.();tg?.expand?.()}catch(_e){}
  const profile=getTelegramProfile();state.profile=profile;
  cacheTelegramProfile(profile);
  renderTelegramProfile(profile);
  if(state.screen==='product')updateAdminProductTools(PRODUCTS[state.selectedProduct]);
  console.info('MESTNIY PROFILE',{id:String(profile.id||''),username:profile.username||'',avatar:Boolean(profile.photoUrl),initData:Boolean(tg?.initData)});
  return profile;
}
async function refreshIdentityAndRemoteData(){
  const catalogRefresh=refreshCatalogFromServer();
  const previousId=String(state.profile?.id||'');
  const profile=applyTelegramProfile();
  const currentId=String(profile?.id||'');
  if(!currentId)return catalogRefresh;
  if(previousId!==currentId){
    REMOTE_ORDERS=[];
    state.bonusBalance=0;
    state.bonusTransactions=[];
  }
  await Promise.allSettled([
    catalogRefresh,
    refreshOrdersFromServer({silent:true}),
    refreshBonusesFromServer({silent:true})
  ]);
  renderProfileSummary();renderOrders();renderBonuses();
  return true;
}
function renderHomeNews(){
  const box=document.getElementById('homeNews');if(!box)return;
  if(!NEWS.length){
    box.innerHTML=`<button class="home-news-card home-news-empty-card" data-go="catalog" type="button"><span class="home-news-card-media home-news-card-placeholder"></span><span class="home-news-card-body"><small>НОВОСТИ</small><strong>СКОРО ЗДЕСЬ ПОЯВЯТСЯ ОБНОВЛЕНИЯ</strong><i aria-hidden="true">→</i></span></button>`;
    return;
  }
  box.innerHTML=NEWS.map((item,index)=>`
    <button class="home-news-card" data-news="${index}" type="button">
      <span class="home-news-card-media"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="${index>1?'lazy':'eager'}"></span>
      <span class="home-news-card-body">
        <small>${escapeHtml(item.date||item.category||'MESTNIY STORE')}</small>
        <strong>${escapeHtml(item.title)}</strong>
        <i aria-hidden="true">→</i>
      </span>
    </button>`).join('');
}
function toggleHomeNews(force){
  const shell=document.getElementById('homeNewsShell');
  const button=shell?.querySelector('[data-home-news-toggle]');
  if(!shell||!button)return;
  const next=typeof force==='boolean'?force:!shell.classList.contains('is-open');
  shell.classList.toggle('is-open',next);
  button.setAttribute('aria-expanded',String(next));
}
const checkoutBelpostRegion=true;
function buildOrderPayload(clientRequestId){
  const c=state.checkout;
  const subtotal=cartSubtotal();
  const bonusPercent=c.bonuses?Math.max(0,Math.min(Number(state.bonusBalance)||0,100)):0;
  const bonusDiscountAmount=subtotal*bonusPercent/100;
  return {
    items:state.cart.map(item=>({productId:item.id,size:item.size,qty:item.qty})),
    total:Math.max(0,subtotal-bonusDiscountAmount),currency:'BYN',deliveryType:c.delivery,deliveryService:c.delivery==='europost'?'Европочта':c.delivery==='belpost'?'Белпочта':c.delivery==='cdek'?'CDEK':null,
    deliveryData:c.delivery==='europost'?{branch:c.europostBranch}:c.delivery==='belpost'?{postalIndex:c.postalIndex,region:c.belpostRegion,city:c.belpostCity,address:c.belpostAddress}:c.delivery==='cdek'?{branch:c.cdekPoint}:null,
    customer:{fullName:c.name,firstName:c.name,lastName:'',phone:c.phone},comment:c.comment,bonuses:bonusPercent,bonusMode:'percent',bonusPercent,bonusDiscountAmount,clientRequestId
  };
}
function sendOrderToBot(payload){
  try{const tg=window.Telegram?.WebApp;if(tg?.sendData){tg.sendData(JSON.stringify(payload));return true}}catch(error){console.error('Telegram sendData failed',error)}
  return false;
}

const DEMO_STATE=new URLSearchParams(location.search).get('demo')||'';

if(DEMO_STATE==='empty-cart')state.cart=[];
if(DEMO_STATE==='empty-favorites')state.favorites.clear();
if(DEMO_STATE==='empty-orders')ORDERS.splice(0);
if(DEMO_STATE==='empty-news')NEWS.splice(0);
if(DEMO_STATE==='empty-bonuses')state.bonusTransactions=[];
state.dataError=DEMO_STATE;

const screens=[...document.querySelectorAll('.screen')];
const nav=document.getElementById('bottomNav');
function convertByn(value,currency=state.currency){
  const meta=CURRENCY_META[currency]||CURRENCY_META.BYN;
  return (Number(value)||0)*meta.rate;
}
function formatCurrency(value,currency=state.currency){
  const meta=CURRENCY_META[currency]||CURRENCY_META.BYN;
  return `${new Intl.NumberFormat('ru-RU',{minimumFractionDigits:0,maximumFractionDigits:meta.digits}).format(Number(value)||0)} ${meta.label}`;
}
const money=n=>formatCurrency(convertByn(n,state.currency),state.currency);
let toastTimer=null;
function showToast(message){
  const toast=document.getElementById('toast');if(!toast)return;
  toast.textContent=message;
  toast.classList.remove('show');
  void toast.offsetWidth;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.classList.remove('show'),1800);
}
function pulseNav(screen){
  const item=document.querySelector(`.nav-item[data-screen="${screen}"]`);if(!item)return;
  item.classList.remove('bump');void item.offsetWidth;item.classList.add('bump');
  setTimeout(()=>item.classList.remove('bump'),420);
}
function setCatalogSection(section){
  if(!['clothing','footwear'].includes(section))return;
  state.catalogSection=section;
  const category=state.filters.category;
  if(!['all','sale'].includes(category)&&!PRODUCTS.some(product=>product.section===section&&productCategory(product)===category)){
    state.filters={...state.filters,category:'all',size:'all'};
  }
  state.filterDraft=null;
}
function hasDiscount(p){const base=Number(p?.price)||0,discount=Number(p?.discountPrice)||0;return discount>0&&discount<base}
function productPrice(p){return hasDiscount(p)?Number(p.discountPrice):Number(p.price)||0}
function productDiscount(p,qty=1){return hasDiscount(p)?(Number(p.price)-productPrice(p))*qty:0}
function discountPercent(p){return hasDiscount(p)?Math.round((1-productPrice(p)/Number(p.price))*100):0}
function productDisplayPrice(p,currency=state.currency){
  const direct=Number(p?.currencyPrices?.[currency]);
  if(Number.isFinite(direct)&&direct>0)return direct;
  return convertByn(productPrice(p),currency);
}
function productDisplayOldPrice(p,currency=state.currency){
  if(!hasDiscount(p))return null;
  const direct=Number(p?.currencyOldPrices?.[currency]);
  if(Number.isFinite(direct)&&direct>productDisplayPrice(p,currency))return direct;
  return convertByn(Number(p?.price)||0,currency);
}
function priceMarkup(p,qty=1,extraClass=''){
  const current=productDisplayPrice(p)*qty;
  const old=productDisplayOldPrice(p);
  return `<span class="price-stack ${extraClass}"><span class="price-current">${formatCurrency(current)}</span>${old&&old>current/qty?`<span class="price-old">${formatCurrency(old*qty)}</span>`:''}</span>`;
}
function cartOriginalSubtotal(){return state.cart.reduce((sum,item)=>{const p=productById(item.id);return sum+(p?(Number(p.price)||0)*item.qty:0)},0)}
function cartDiscountTotal(){return state.cart.reduce((sum,item)=>{const p=productById(item.id);return sum+(p?productDiscount(p,item.qty):0)},0)}
function cartDisplaySubtotal(){return state.cart.reduce((sum,item)=>{const p=productById(item.id);return sum+(p?productDisplayPrice(p)*item.qty:0)},0)}
function cartDisplayOriginalSubtotal(){return state.cart.reduce((sum,item)=>{const p=productById(item.id);const old=p?productDisplayOldPrice(p):null;return sum+(p?(old||productDisplayPrice(p))*item.qty:0)},0)}
function cartDisplayDiscountTotal(){return Math.max(0,cartDisplayOriginalSubtotal()-cartDisplaySubtotal())}
function renderCurrencySwitch(){document.querySelectorAll('[data-currency]').forEach(button=>button.classList.toggle('active',button.dataset.currency===state.currency))}
function showScreen(name, push=true){
  const fromScreen=state.screen;
  const returningToCatalog=fromScreen==='product'&&name==='catalog';

  if(fromScreen==='catalog'&&name==='product'){
    state.catalogScrollY=window.scrollY||window.pageYOffset||0;
  }

  if(push && state.screen!==name) state.previous=state.screen;
  state.screen=name;

  screens.forEach(screen=>{
    const active=screen.id===name;
    screen.classList.toggle('restore-without-motion',active&&returningToCatalog);
    screen.classList.toggle('active',active);
  });

  nav.hidden=name==='home';
  const profileScreens=['profile','bonuses','orders','orderDetail'];
  const cartScreens=['cart','checkout','orderSuccess'];
  const catalogScreens=['catalog','product','news','newsDetail'];
  const activeNav=profileScreens.includes(name)?'profile':cartScreens.includes(name)?'cart':catalogScreens.includes(name)?'catalog':name;
  const navItems=[...document.querySelectorAll('.nav-item')];
  navItems.forEach(b=>b.classList.toggle('active',b.dataset.screen===activeNav&&(!b.dataset.catalogSection||b.dataset.catalogSection===state.catalogSection)));
  const activeIndex=Math.max(0,navItems.findIndex(b=>b.classList.contains('active')));
  nav.style.setProperty('--nav-left',`${activeIndex*20+5}%`);

  if(name==='home') renderHomeNews();
  if(name==='catalog'&&!returningToCatalog) renderCatalog();
  if(name==='catalog')refreshCatalogFromServer();
  if(name==='favorites') renderFavorites();
  if(name==='cart') renderCart();
  if(name==='checkout') renderCheckout();
  if(name==='orderSuccess') renderOrderSuccess();
  if(name==='profile'){renderProfileSummary();refreshIdentityAndRemoteData()}
  if(name==='bonuses'){renderBonuses();refreshIdentityAndRemoteData()}
  if(name==='orders'){renderOrders();refreshIdentityAndRemoteData()}
  if(name==='orderDetail') renderOrderDetail();
  if(name==='news') renderNews();
  if(name==='newsDetail') renderNewsDetail();

  if(returningToCatalog){
    window.scrollTo({
      top:Math.max(0,Number(state.catalogScrollY)||0),
      left:0,
      behavior:'auto'
    });
  }else{
    window.scrollTo({top:0,left:0,behavior:'auto'});
  }
}

function renderNews(){
  const box=document.getElementById('newsList');if(!box)return;
  const count=document.getElementById('newsCount');if(count)count.textContent=`${NEWS.length} ${NEWS.length===1?'НОВОСТЬ':NEWS.length>=2&&NEWS.length<=4?'НОВОСТИ':'НОВОСТЕЙ'}`;
  if(state.dataError==='news-error'){
    box.innerHTML=emptyStateMarkup({type:'error',title:'НЕ УДАЛОСЬ ЗАГРУЗИТЬ',text:'Проверьте подключение и попробуйте обновить новости.',action:'ПОВТОРИТЬ',actionAttr:'data-retry="news"',className:'compact'});return;
  }
  if(!NEWS.length){
    box.innerHTML=emptyStateMarkup({type:'news',title:'НОВОСТЕЙ ПОКА НЕТ',text:'Здесь появятся новые поступления, скидки и обновления магазина.',action:'ПЕРЕЙТИ В КАТАЛОГ',go:'catalog',className:'compact'});return;
  }
  box.innerHTML=NEWS.map((item,index)=>`<button class="news-list-card" data-news-id="${index}"><div class="news-list-media"><img src="${item.image}" alt="${item.title}"></div><div class="news-list-copy"><div class="news-list-meta"><span>${item.category}</span><span>${item.date}</span></div><h3>${item.title}</h3><p>${item.excerpt}</p><span class="news-list-link">ОТКРЫТЬ НОВОСТЬ <b>→</b></span></div></button>`).join('');
}
function renderNewsDetail(){
  const item=NEWS[state.selectedNews]||NEWS[0];
  const box=document.getElementById('newsDetailBody');if(!box)return;
  if(!item){box.innerHTML=emptyStateMarkup({type:'news',title:'НОВОСТЬ НЕДОСТУПНА',text:'Материал был скрыт или ещё не опубликован.',action:'ВСЕ НОВОСТИ',actionAttr:'data-news-back',className:'compact'});return;}
  box.innerHTML=`<div class="news-detail-image"><img src="${item.image}" alt="${item.title}"></div><div class="news-detail-body"><div class="news-detail-meta"><span>${item.category}</span><span>${item.date}</span></div><h1 class="news-detail-title">${item.title}</h1><div class="news-detail-text">${item.body.map(p=>`<p>${p}</p>`).join('')}</div><div class="news-detail-actions"><button class="black-btn" data-news-action>${item.action.label}</button><button class="outline-btn" data-news-back>\u0412\u0421\u0415 \u041d\u041e\u0412\u041e\u0421\u0422\u0418</button></div></div>`;
}
function openNews(index){state.selectedNews=Math.max(0,Math.min(NEWS.length-1,Number(index)||0));showScreen('newsDetail')}
function runNewsAction(){
  const item=NEWS[state.selectedNews]||NEWS[0];if(!item||!item.action)return;
  if(item.action.type==='catalog'){showScreen('catalog');return}
  if(item.action.type==='product'){openProduct(Number(item.action.product)||0);return}
  if(item.action.type==='external'){
    const url=item.action.url;
    if(window.Telegram?.WebApp?.openTelegramLink&&/^https:\/\/t\.me\//.test(url)){window.Telegram.WebApp.openTelegramLink(url)}
    else window.open(url,'_blank','noopener');
  }
}

function iconHeart(on=false){return `<svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>`}
function emptyIcon(type='box'){
  const icons={
    cart:'<path d="M5 8h14l1 13H4L5 8Zm4 0V6a3 3 0 0 1 6 0v2"/>',
    heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    orders:'<path d="m3 7 9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7M12 11v10"/>',
    bonus:'<path d="M4 7h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4V7Z"/><path d="M9 7v12M15 7v12"/>',
    news:'<path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/>',
    error:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 17h.01"/>',
    box:'<path d="m3 7 9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7M12 11v10"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[type]||icons.box}</svg>`;
}
function emptyStateMarkup({type='box',title='ПОКА ПУСТО',text='',action='',go='',actionAttr='',secondary='',secondaryGo='',className=''}){
  const primary=action?`<button class="black-btn" ${go?`data-go="${go}"`:actionAttr}>${action}</button>`:'';
  const second=secondary?`<button class="outline-btn" ${secondaryGo?`data-go="${secondaryGo}"`:''}>${secondary}</button>`:'';
  return `<section class="empty-state ${className}"><span class="empty-state-icon">${emptyIcon(type)}</span><h2>${title}</h2>${text?`<p>${text}</p>`:''}${primary||second?`<div class="empty-state-actions">${primary}${second}</div>`:''}</section>`;
}
function availableSizes(p){const blocked=new Set(p?.unavailableSizes||[]);return (p?.sizes||[]).filter(size=>!blocked.has(size))}
const CLOTHING_FILTER_ATOMIC_SIZES=new Set(['XXS','XS','S','M','L','XL','XXL','XXXL','4XL','5XL']);
function normalizeCatalogFilterSize(value){return String(value??'').trim().toUpperCase().replace(/[–—]/g,'-').replace(/\s*-\s*/g,'-').replace(/\s*\/\s*/g,'/')}
function catalogSizeAliases(size,section='clothing'){
  const normalized=normalizeCatalogFilterSize(size);
  if(!normalized)return [];
  if(section!=='clothing')return [normalized];
  const parts=normalized.split(/[-/]/).map(part=>part.trim()).filter(Boolean);
  if(parts.length===2&&parts.every(part=>CLOTHING_FILTER_ATOMIC_SIZES.has(part)))return [normalized,...parts];
  return [normalized];
}
function catalogSizeMatches(stockSize,selectedSize,section='clothing'){
  const selected=normalizeCatalogFilterSize(selectedSize);
  if(!selected||selected==='ALL')return true;
  return catalogSizeAliases(stockSize,section).includes(selected);
}
function productMatchesCatalogSize(product,selectedSize){
  if(!selectedSize||selectedSize==='all')return true;
  return availableSizes(product).some(size=>catalogSizeMatches(size,selectedSize,product?.section));
}
function productSoldOut(p){return availableSizes(p).length===0}
function productCard(p,index,mode='catalog'){
  const favorite=state.favorites.has(String(p.id)),soldOut=productSoldOut(p);
  const action=soldOut?'НЕТ В НАЛИЧИИ':mode==='favorites'?'УБРАТЬ ИЗ ИЗБРАННОГО':'ДОБАВИТЬ В КОРЗИНУ';
  const sizes=availableSizes(p);
  const sizeBadge=sizes.length?`<span class="product-size-badge" aria-label="Доступные размеры: ${sizes.map(escapeHtml).join(', ')}">${sizes.map(escapeHtml).join(' · ')}</span>`:'';
  return `<article class="product-card" data-card="${index}" data-section="${p.section}"><div class="product-image"><img src="${p.image}" alt="${p.name}">${hasDiscount(p)?`<span class="discount-mark">−${discountPercent(p)}%</span>`:''}${sizeBadge}<button class="favorite-dot ${favorite?'on':''}" data-fav="${escapeHtml(p.id)}" aria-label="Избранное">${iconHeart(favorite)}</button></div><div class="product-meta"><p class="product-code">${p.code}</p><p class="product-desc">${p.brand}</p>${priceMarkup(p)}<button class="product-action" data-action="${mode==='favorites'?'unfav':'add'}" data-id="${index}" ${soldOut?'disabled':''}>${action}</button></div></article>`
}
function defaultFilters(){return {category:'all',brand:'all',size:'all',priceMin:'',priceMax:''}}
function productCategory(p){
  if(p?.category)return p.category;
  const text=`${p?.desc||''} ${p?.name||''}`.toLowerCase();
  if(/шорт|short/.test(text))return 'shorts';
  if(/свитшот|sweatshirt|crewneck/.test(text))return 'sweatshirts';
  return 'other';
}
function matchesPriceRange(p,filters=state.filters){
  const price=productDisplayPrice(p);
  const minRaw=String(filters?.priceMin??'').trim();
  const maxRaw=String(filters?.priceMax??'').trim();
  const min=minRaw===''?null:Number(minRaw);
  const max=maxRaw===''?null:Number(maxRaw);
  if(min!==null&&Number.isFinite(min)&&price<min)return false;
  if(max!==null&&Number.isFinite(max)&&price>max)return false;
  return true;
}
function activeFilterCount(filters=state.filters){
  let count=['category','brand','size'].reduce((sum,key)=>sum+(filters[key]&&filters[key]!=='all'?1:0),0);
  if(String(filters?.priceMin??'').trim()||String(filters?.priceMax??'').trim())count++;
  return count;
}
function normalizePriceRange(filters){
  const next={...filters};
  const min=String(next.priceMin??'').replace(/\D/g,'');
  const max=String(next.priceMax??'').replace(/\D/g,'');
  next.priceMin=min;
  next.priceMax=max;
  if(min&&max&&Number(min)>Number(max)){
    next.priceMin=max;
    next.priceMax=min;
  }
  return next;
}
function updateFilterButton(){
  const button=document.getElementById('filterBtn');if(!button)return;
  const count=activeFilterCount();
  button.innerHTML=count?`ФИЛЬТРЫ <span>(${count})</span>`:'ФИЛЬТРЫ&nbsp;&nbsp;+';
}
const SORT_OPTIONS={
  daily:{label:'ПОРЯДОК НА СЕГОДНЯ',short:'СЕГОДНЯ'},
  newest:{label:'ПО НОВИЗНЕ',short:'НОВИЗНА'},
  price_desc:{label:'СНАЧАЛА ДОРОЖЕ',short:'ДОРОЖЕ'},
  price_asc:{label:'СНАЧАЛА ДЕШЕВЛЕ',short:'ДЕШЕВЛЕ'}
};
const DAILY_CATALOG_TIME_ZONE='Europe/Minsk';
function catalogDayKey(now=new Date()){
  try{
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:DAILY_CATALOG_TIME_ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
    const values={};
    for(const part of parts)if(part.type!=='literal')values[part.type]=part.value;
    if(values.year&&values.month&&values.day)return `${values.year}-${values.month}-${values.day}`;
  }catch(_e){}
  const minsk=new Date(now.getTime()+3*60*60*1000);
  return `${minsk.getUTCFullYear()}-${String(minsk.getUTCMonth()+1).padStart(2,'0')}-${String(minsk.getUTCDate()).padStart(2,'0')}`;
}
function stableCatalogHash(value){
  const text=String(value??'');
  let hash=2166136261;
  for(let i=0;i<text.length;i++){
    hash^=text.charCodeAt(i);
    hash=Math.imul(hash,16777619);
  }
  hash+=hash<<13;hash^=hash>>>7;hash+=hash<<3;hash^=hash>>>17;hash+=hash<<5;
  return hash>>>0;
}
function dailyCatalogSeed(section=state.catalogSection,now=new Date()){
  return `${String(state.profile?.id||'guest')}|${catalogDayKey(now)}|${String(section||'all')}|`;
}
function dailyCatalogRank(product,seed=dailyCatalogSeed(product?.section)){
  return stableCatalogHash(`${seed}${String(product?.id??product?.code??'')}`);
}
function compareDailyCatalogEntries(a,b,seed=dailyCatalogSeed()){
  const aRank=dailyCatalogRank(a.p,seed),bRank=dailyCatalogRank(b.p,seed);
  if(aRank!==bRank)return aRank-bRank;
  const aId=String(a.p?.id??a.p?.code??''),bId=String(b.p?.id??b.p?.code??'');
  return aId<bId?-1:aId>bId?1:0;
}

function updateSortButton(){
  const button=document.getElementById('sortBtn');if(!button)return;
  const option=SORT_OPTIONS[state.sortMode]||SORT_OPTIONS.newest;
  button.innerHTML=`${option.short} <span>⌄</span>`;
  button.setAttribute('aria-label',`Сортировка: ${option.label.toLowerCase()}`);
}
function renderSortDrawer(){
  const body=document.getElementById('drawerBody');if(!body)return;
  body.innerHTML=`<div class="drawer-list sort-list">${Object.entries(SORT_OPTIONS).map(([value,option])=>`<button data-sort-mode="${value}"><span>${option.label}</span><span>${state.sortMode===value?'✓':''}</span></button>`).join('')}</div>`;
}
function filterChoice({label,value,key}){
  const selected=(state.filterDraft||state.filters)[key]===value;
  return `<button class="filter-choice ${selected?'active':''}" data-filter-key="${key}" data-filter-value="${value}"><span>${label}</span><span class="filter-check">✓</span></button>`;
}
function filterChip({label,value,key}){
  const selected=(state.filterDraft||state.filters)[key]===value;
  return `<button class="filter-chip ${selected?'active':''}" data-filter-key="${key}" data-filter-value="${value}">${label}</button>`;
}
function categoryFilterSizes(category,filters=state.filterDraft||state.filters){
  const sizeOrder=['XXS','XS','S','S-M','M','M-L','L','L-XL','XL','XL-XXL','XXL','XXL-XXXL','XXXL','4XL','5XL','UNI','ONE SIZE'];
  let source=PRODUCTS.filter(product=>product.section===state.catalogSection);
  if(category==='sale')source=source.filter(product=>hasDiscount(product));
  else if(category&&category!=='all')source=source.filter(product=>productCategory(product)===category);
  const sizes=source.flatMap(product=>availableSizes(product).flatMap(size=>catalogSizeAliases(size,product.section)));
  return [...new Set(sizes)].sort((a,b)=>{
    const na=Number(a),nb=Number(b);
    if(Number.isFinite(na)&&Number.isFinite(nb))return na-nb;
    const ai=sizeOrder.indexOf(String(a).toUpperCase()),bi=sizeOrder.indexOf(String(b).toUpperCase());
    return (ai<0?999:ai)-(bi<0?999:bi)||String(a).localeCompare(String(b),'ru');
  });
}
function renderFilterDrawer(){
  const body=document.getElementById('drawerBody');if(!body)return;
  if(!state.filterDraft)state.filterDraft={...state.filters};
  const selectedCategory=state.filterDraft.category||'all';
  const sizes=categoryFilterSizes(selectedCategory,state.filterDraft);
  if(state.filterDraft.size!=='all'&&!sizes.includes(state.filterDraft.size))state.filterDraft.size='all';
  const categoryOptions=[['ВСЕ ТОВАРЫ','all'],...Object.entries(CATEGORY_LABELS).filter(([value])=>PRODUCTS.some(product=>product.section===state.catalogSection&&productCategory(product)===value)).map(([value,label])=>[label,value]),['ТОВАРЫ СО СКИДКОЙ','sale']];
  const sizePanel=sizes.length
    ? `<div class="filter-chips">${filterChip({label:'ВСЕ',value:'all',key:'size'})}${sizes.map(size=>filterChip({label:size,value:size,key:'size'})).join('')}</div>`
    : '';
  const categories=`<div class="filter-section"><p class="filter-section-title">Категория</p>${categoryOptions.map(([label,value])=>filterChoice({label,value,key:'category'})).join('')}</div>
  <div class="filter-section"><p class="filter-section-title">Размер</p>${sizePanel}</div>
  <div class="filter-section"><p class="filter-section-title">Цена</p><div class="price-range"><label class="price-range-field"><span>ОТ</span><div><input type="text" inputmode="numeric" autocomplete="off" placeholder="0" value="${state.filterDraft.priceMin||''}" data-price-filter="priceMin"><b>${state.currency}</b></div></label><label class="price-range-field"><span>ДО</span><div><input type="text" inputmode="numeric" autocomplete="off" placeholder="БЕЗ ОГРАНИЧЕНИЯ" value="${state.filterDraft.priceMax||''}" data-price-filter="priceMax"><b>${state.currency}</b></div></label></div></div>`;
  const draftCount=activeFilterCount(state.filterDraft);
  body.innerHTML=`<div class="filter-panel">${categories}</div><div class="filter-summary" data-filter-summary>${draftCount?`ВЫБРАНО ФИЛЬТРОВ: ${draftCount}`:'ФИЛЬТРЫ НЕ ВЫБРАНЫ'}</div><div class="drawer-footer"><div class="filter-footer-actions"><button class="filter-reset-btn" data-filter-reset>СБРОСИТЬ</button><button class="black-btn" data-apply-filter>ПОКАЗАТЬ</button></div></div>`;
}
function renderCatalog(){
  const input=document.getElementById('searchInput');
  const q=(input?.value||'').trim().toLowerCase();
  const grid=document.getElementById('catalogGrid');if(!grid)return;
  updateFilterButton();
  if(state.dataError==='catalog-error'){
    grid.innerHTML=emptyStateMarkup({type:'error',title:'КАТАЛОГ НЕ ЗАГРУЗИЛСЯ',text:'Попробуйте загрузить товары ещё раз.',action:'ПОВТОРИТЬ',actionAttr:'data-retry="catalog"'});return;
  }
  let list=PRODUCTS.map((p,i)=>({p,i}))
    .filter(({p})=>p.section===state.catalogSection)
    .filter(x=>!productSoldOut(x.p))
    .filter(({p})=>state.filters.category==='all'||(state.filters.category==='sale'?hasDiscount(p):productCategory(p)===state.filters.category))
    .filter(({p})=>state.filters.brand==='all'||p.brand===state.filters.brand)
    .filter(({p})=>productMatchesCatalogSize(p,state.filters.size))
    .filter(({p})=>matchesPriceRange(p,state.filters))
    .filter(({p})=>!q||`${p.code} ${p.brand} ${p.desc} ${p.name}`.toLowerCase().includes(q));
  const dailySeed=dailyCatalogSeed(state.catalogSection);
  list.sort((a,b)=>state.sortMode==='price_asc'?productDisplayPrice(a.p)-productDisplayPrice(b.p):state.sortMode==='price_desc'?productDisplayPrice(b.p)-productDisplayPrice(a.p):state.sortMode==='newest'?(Number(b.p.sortKey)||0)-(Number(a.p.sortKey)||0):compareDailyCatalogEntries(a,b,dailySeed));
  updateSortButton();
  if(list.length){grid.innerHTML=list.map(x=>productCard(x.p,x.i)).join('');return}
  if(q){grid.innerHTML=emptyStateMarkup({type:'search',title:'НИЧЕГО НЕ НАЙДЕНО',text:`По запросу «${escapeHtml(input.value.trim())}» товаров нет. Попробуйте изменить запрос.`,action:'СБРОСИТЬ ПОИСК',actionAttr:'data-reset-search'});return}
  grid.innerHTML=emptyStateMarkup({type:'box',title:'В ЭТОМ РАЗДЕЛЕ ПУСТО',text:'По выбранным фильтрам пока нет доступных товаров.',action:'СБРОСИТЬ ФИЛЬТРЫ',actionAttr:'data-reset-filter'});
}
function renderFavorites(){
  const list=[...state.favorites].map(id=>({p:productById(id),i:productIndexById(id)})).filter(item=>item.p&&item.i>=0);
  const grid=document.getElementById('favoritesGrid');if(!grid)return;
  grid.innerHTML=list.length?list.map(({p,i})=>productCard(p,i,'favorites')).join(''):emptyStateMarkup({type:'heart',title:'ИЗБРАННОЕ ПУСТО',text:'Сохраняйте понравившиеся товары, чтобы быстро вернуться к ним позже.',action:'ПЕРЕЙТИ В КАТАЛОГ',go:'catalog'});
  document.querySelectorAll('[data-fav-tab-count]').forEach(el=>el.textContent=String(list.length).padStart(2,'0'));
  updateCounts();
}
function renderCart(){
  state.cart=state.cart.filter(item=>productById(item.id));
  const box=document.getElementById('cartList');
  if(!state.cart.length){box.innerHTML=emptyStateMarkup({type:'cart',title:'КОРЗИНА ПУСТА',text:'Добавьте товар и выберите размер — он появится здесь.',action:'ПЕРЕЙТИ В КАТАЛОГ',go:'catalog'});document.getElementById('cartSummary').innerHTML='';updateCounts();return}
  box.innerHTML=state.cart.map((item,idx)=>{const p=productById(item.id);return `<article class="cart-item"><div class="cart-image"><img src="${p.image}" alt="${p.name}">${hasDiscount(p)?`<span class="discount-mark">−${discountPercent(p)}%</span>`:''}</div><div class="cart-info"><button class="cart-remove" data-remove="${idx}">×</button><p class="product-code">${p.code}</p><p class="product-brand">${p.brand}</p><p class="product-desc" style="margin-top:16px">РАЗМЕР: ${item.size}</p><div class="qty"><button data-qty="-1" data-index="${idx}">−</button><span>${item.qty}</span><button data-qty="1" data-index="${idx}">+</button></div>${priceMarkup(p,item.qty)}</div></article>`}).join('');
  const original=cartDisplayOriginalSubtotal(),discount=cartDisplayDiscountTotal(),total=cartDisplaySubtotal();
  document.getElementById('cartSummary').innerHTML=`<div class="summary-row"><span>${discount?'СТОИМОСТЬ ТОВАРОВ':`ТОВАРЫ (${state.cart.reduce((s,x)=>s+x.qty,0)})`}</span><span>${formatCurrency(discount?original:total)}</span></div>${discount?`<div class="summary-row discount"><span>СКИДКА</span><span>− ${formatCurrency(discount)}</span></div>`:''}<div class="summary-row"><span>ДОСТАВКА</span><span>УТОЧНЯЕТСЯ</span></div><div class="summary-row total"><span>ИТОГО</span><span>${formatCurrency(total)}</span></div><button class="black-btn" id="checkoutBtn">ОФОРМИТЬ ЗАКАЗ</button>`;
  updateCounts();
}
function cartSubtotal(){return state.cart.reduce((sum,item)=>{const p=productById(item.id);return sum+(p?productPrice(p)*item.qty:0)},0)}
function checkoutDeliveryLabel(key){return key==='pickup'?'Самовывоз — г. Лида':key==='shuttle'?'Маршрутка':key==='europost'?'Европочта':key==='belpost'?'Белпочта':key==='cdek'?'CDEK':'Не выбран'}
function checkoutPlace(){
  const c=state.checkout;
  if(c.delivery==='europost')return c.europostBranch;
  if(c.delivery==='cdek')return c.cdekPoint;
  if(c.delivery==='belpost')return c.postalIndex?`Индекс ${c.postalIndex}`:'';
  return 'MESTNIY STORE';
}
function managerCartText(method='pickup'){
  const lines=state.cart.map(item=>{const p=productById(item.id);return `${p.brand} · ${p.code} · размер ${item.size} · ${item.qty} шт.`});
  const intro=method==='shuttle'?'Здравствуйте! Хочу уточнить доставку маршруткой из города Лида.':'Здравствуйте! Хочу оформить самовывоз в г. Лида.';
  return `${intro}

${lines.join(String.fromCharCode(10))}

Итого: ${formatCurrency(cartDisplaySubtotal())}`;
}
function openManager(method='pickup'){
  const url=`https://t.me/${PUBLIC_SETTINGS.support_username}?text=${encodeURIComponent(managerCartText(method))}`;
  try{if(window.Telegram?.WebApp?.openTelegramLink){window.Telegram.WebApp.openTelegramLink(url);return}}catch(_e){}
  window.open(url,'_blank','noopener');
}
function checkoutItemsMarkup(){
  return state.cart.map(item=>{const p=productById(item.id);return `<article class="checkout-item"><img src="${p.image}" alt="${p.brand}"><div class="checkout-item-copy"><strong>${p.brand}</strong><span>${p.code}<br>Размер: ${item.size} · ${item.qty} шт.</span></div><span class="checkout-item-price">${priceMarkup(p,item.qty,'line-price-stack')}</span></article>`}).join('');
}
function renderCheckoutSummary(){
  const box=document.getElementById('checkoutSummary');if(!box)return;
  const subtotal=cartSubtotal(),displaySubtotal=cartDisplaySubtotal(),original=cartDisplayOriginalSubtotal(),discount=cartDisplayDiscountTotal();
  const applied=Math.max(0,Math.min(Number(state.checkout.bonuses)||0,state.bonusBalance,100));
  state.checkout.bonuses=applied;
  const bonusDiscountByn=subtotal*applied/100;
  const displayedBonusDiscount=convertByn(bonusDiscountByn,state.currency);
  box.innerHTML=`<div class="summary-row"><span>${discount?'СТОИМОСТЬ ТОВАРОВ':`ТОВАРЫ (${state.cart.reduce((s,x)=>s+x.qty,0)})`}</span><span>${formatCurrency(discount?original:displaySubtotal)}</span></div>${discount?`<div class="summary-row discount"><span>СКИДКА</span><span>− ${formatCurrency(discount)}</span></div>`:''}${applied?`<div class="summary-row"><span>БОНУСНАЯ СКИДКА ${formatBonus(applied)}%</span><span>− ${formatCurrency(displayedBonusDiscount)}</span></div>`:''}<div class="summary-row"><span>ДОСТАВКА</span><span>ПО ТАРИФАМ СЛУЖБЫ</span></div><div class="summary-row total"><span>К ОПЛАТЕ</span><span>${formatCurrency(Math.max(0,displaySubtotal-displayedBonusDiscount))}</span></div>`;
}
function renderCheckout(){
  if(!state.cart.length){showScreen('cart',false);return}
  const c=state.checkout;
  let recipientSection='';
  if(c.delivery==='europost'){
    recipientSection=`<section class="checkout-section"><h2 class="checkout-title">ДАННЫЕ ПОЛУЧАТЕЛЯ</h2><div class="form-grid"><div class="field"><label for="checkoutName">ФИО</label><input id="checkoutName" data-checkout-field="name" value="${escapeHtml(c.name)}" placeholder="Фамилия Имя Отчество"></div><div class="field"><label for="checkoutPhone">Номер телефона</label><input id="checkoutPhone" data-checkout-field="phone" value="${escapeHtml(c.phone)}" inputmode="tel" placeholder="+375"></div><div class="field"><label for="checkoutEuropostBranch">Город, отделение Европочты</label><input id="checkoutEuropostBranch" data-checkout-field="europostBranch" value="${escapeHtml(c.europostBranch)}" placeholder="Город, номер или адрес отделения"></div><div class="field"><label for="checkoutComment">Комментарий к заказу</label><textarea id="checkoutComment" data-checkout-field="comment" placeholder="Необязательно">${escapeHtml(c.comment)}</textarea></div></div></section>`;
  }else if(c.delivery==='belpost'){
    recipientSection=`<section class="checkout-section"><h2 class="checkout-title">ДАННЫЕ ПОЛУЧАТЕЛЯ</h2><div class="form-grid"><div class="field"><label for="checkoutName">ФИО</label><input id="checkoutName" data-checkout-field="name" value="${escapeHtml(c.name)}" placeholder="Фамилия Имя Отчество"></div><div class="field"><label for="checkoutPhone">Номер телефона</label><input id="checkoutPhone" data-checkout-field="phone" value="${escapeHtml(c.phone)}" inputmode="tel" placeholder="+375"></div><div class="field"><label for="checkoutPostalIndex">Почтовый индекс</label><input id="checkoutPostalIndex" data-checkout-field="postalIndex" value="${escapeHtml(c.postalIndex)}" inputmode="numeric" maxlength="6" placeholder="220000"></div><div class="field"><label for="checkoutBelpostRegion">Область</label><input id="checkoutBelpostRegion" data-checkout-field="belpostRegion" value="${escapeHtml(c.belpostRegion)}" placeholder="Например, Минская область"></div><div class="field"><label for="checkoutBelpostCity">Город / населённый пункт</label><input id="checkoutBelpostCity" data-checkout-field="belpostCity" value="${escapeHtml(c.belpostCity)}" placeholder="Например, Минск"></div><div class="field"><label for="checkoutBelpostAddress">Улица, дом, квартира</label><input id="checkoutBelpostAddress" data-checkout-field="belpostAddress" value="${escapeHtml(c.belpostAddress)}" placeholder="ул. ..., д. ..., кв. ..."></div><div class="field"><label for="checkoutComment">Комментарий к заказу</label><textarea id="checkoutComment" data-checkout-field="comment" placeholder="Необязательно">${escapeHtml(c.comment)}</textarea></div></div></section>`;
  }else if(c.delivery==='cdek'){
    recipientSection=`<section class="checkout-section"><h2 class="checkout-title">ДАННЫЕ ПОЛУЧАТЕЛЯ</h2><div class="form-grid"><div class="field"><label for="checkoutName">ФИО</label><input id="checkoutName" data-checkout-field="name" value="${escapeHtml(c.name)}" placeholder="Фамилия Имя Отчество"></div><div class="field"><label for="checkoutPhone">Номер телефона</label><input id="checkoutPhone" data-checkout-field="phone" value="${escapeHtml(c.phone)}" inputmode="tel" placeholder="+375 / +7"></div><div class="field"><label for="checkoutCdekPoint">Город, пункт CDEK</label><input id="checkoutCdekPoint" data-checkout-field="cdekPoint" value="${escapeHtml(c.cdekPoint)}" placeholder="Город, адрес или код пункта CDEK"></div><div class="field"><label for="checkoutComment">Комментарий к заказу</label><textarea id="checkoutComment" data-checkout-field="comment" placeholder="Необязательно">${escapeHtml(c.comment)}</textarea></div></div></section>`;
  }else if(c.delivery==='shuttle'){
    recipientSection=`<section class="checkout-section shuttle-section"><h2 class="checkout-title">ДОСТАВКА МАРШРУТКОЙ</h2><p class="checkout-note" style="margin:0 0 18px">Доставка осуществляется из города Лида. Условия, стоимость и подходящий рейс уточняются у менеджера.</p><button class="black-btn" data-open-shuttle-manager>СВЯЗАТЬСЯ С МЕНЕДЖЕРОМ</button></section>`;
  }else{
    recipientSection=`<section class="checkout-section"><p class="checkout-note" style="margin:0">Выберите Европочту, Белпочту или CDEK для оформления заявки. Самовывоз и доставка маршруткой согласовываются с менеджером.</p></section>`;
  }
  syncBonusBalance();
  const maxBonus=Math.min(state.bonusBalance,100);
  c.bonuses=Math.max(0,Math.min(Number(c.bonuses)||0,maxBonus));
  const bonusesApplied=Number(c.bonuses)>0;
  const bonusSection=state.bonusBalance>0
    ? `<section class="checkout-section"><h2 class="checkout-title">ИСПОЛЬЗОВАТЬ БОНУСЫ</h2><p class="checkout-note">1 бонус = 1% скидки на всю сумму товаров. Одной кнопкой применяется доступный баланс, но не более 100%. Стоимость пересылки не входит в начисление бонусов.</p><button class="bonus-toggle ${bonusesApplied?'active':''}" data-bonus-toggle>${bonusesApplied?`СКИДКА ${formatBonus(maxBonus)}% ПРИМЕНЕНА`:`ПРИМЕНИТЬ СКИДКУ ${formatBonus(maxBonus)}%`}</button><div class="bonus-availability"><span>БАЛАНС: ${formatBonus(state.bonusBalance)} БОНУСОВ</span><span>${bonusesApplied?`ИСПОЛЬЗУЕТСЯ: ${formatBonus(maxBonus)}%`:'НЕ ПРИМЕНЕНЫ'}</span></div></section>`
    : `<section class="checkout-section"><h2 class="checkout-title">ИСПОЛЬЗОВАТЬ БОНУСЫ</h2><button class="bonus-toggle" disabled>У ВАС ПОКА НЕТ БОНУСОВ</button><p class="checkout-note" style="margin:14px 0 0">Бонусы появятся после завершенных покупок или ручного начисления администратором. Стоимость пересылки не входит в начисление бонусов.</p></section>`;
  const canSubmit=['europost','belpost','cdek'].includes(c.delivery);
  document.getElementById('checkoutBody').innerHTML=`
    <section class="checkout-section"><h2 class="checkout-title">ВАШ ЗАКАЗ</h2><div class="checkout-items">${checkoutItemsMarkup()}</div></section>
    <section class="checkout-section"><h2 class="checkout-title">СПОСОБ ПОЛУЧЕНИЯ</h2><div class="delivery-grid"><button class="delivery-option" data-delivery="pickup"><span class="delivery-radio"></span><span>САМОВЫВОЗ — Г. ЛИДА</span></button><button class="delivery-option ${c.delivery==='europost'?'active':''}" data-delivery="europost"><span class="delivery-radio"></span><span>ЕВРОПОЧТА</span></button><button class="delivery-option ${c.delivery==='belpost'?'active':''}" data-delivery="belpost"><span class="delivery-radio"></span><span>БЕЛПОЧТА</span></button><button class="delivery-option ${c.delivery==='cdek'?'active':''}" data-delivery="cdek"><span class="delivery-radio"></span><span>CDEK</span></button><button class="delivery-option ${c.delivery==='shuttle'?'active':''}" data-delivery="shuttle"><span class="delivery-radio"></span><span>МАРШРУТКА</span></button></div></section>
    ${recipientSection}
    ${bonusSection}
    <section class="checkout-section"><h2 class="checkout-title">ИТОГО</h2><div class="checkout-summary" id="checkoutSummary"></div>${canSubmit?`<button class="black-btn checkout-submit" id="confirmOrderBtn">ПОДТВЕРДИТЬ ЗАКАЗ</button>`:''}<div class="form-error" id="checkoutError"></div></section>`;
  renderCheckoutSummary();
}
function escapeHtml(value){return String(value??'').replace(/[&<>'"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]))}
function validateCheckout(){
  const c=state.checkout;
  if(!state.cart.length)return 'Корзина пуста.';
  if(!c.delivery)return 'Выберите способ получения.';
  if(c.delivery==='pickup'||c.delivery==='shuttle')return '';
  if(c.name.trim().length<5)return 'Укажите ФИО получателя.';
  if(c.phone.replace(/\D/g,'').length<7)return 'Укажите корректный номер телефона.';
  if(c.delivery==='europost'&&!c.europostBranch.trim())return 'Укажите отделение Европочты.';
  if(c.delivery==='belpost'&&c.postalIndex.replace(/\D/g,'').length!==6)return 'Укажите шестизначный почтовый индекс.';
  if(c.delivery==='belpost'&&!c.belpostRegion.trim())return 'Укажите область для Белпочты.';
  if(c.delivery==='belpost'&&!c.belpostCity.trim())return 'Укажите город или населённый пункт для Белпочты.';
  if(c.delivery==='belpost'&&!c.belpostAddress.trim())return 'Укажите улицу, дом и квартиру для Белпочты.';
  
  if(c.delivery==='cdek'&&!c.cdekPoint.trim())return 'Укажите город и пункт CDEK.';
  return '';
}
function createPrototypeOrder(){
  const error=validateCheckout();
  const errorBox=document.getElementById('checkoutError');
  if(error){if(errorBox){errorBox.textContent=error;errorBox.classList.add('show')}return}
  if(errorBox)errorBox.classList.remove('show');
  syncBonusBalance();
  const clientRequestId=`web-${state.profile?.id||'user'}-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
  const payload=buildOrderPayload(clientRequestId);
  const bonuses=Number(payload.bonuses)||0;
  const bonusDiscountAmount=Number(payload.bonusDiscountAmount)||0;
  const createdTimestamp=Date.now();
  const orderDate=orderDateLabel(createdTimestamp);
  const previousCart=state.cart.map(item=>({...item}));
  const previousCheckout={...state.checkout};
  const newOrder={
    id:'—',date:orderDate,createdTimestamp,status:'accepted',pending:true,clientRequestId,
    items:state.cart.map(item=>{const p=productById(item.id);return {productId:p?.id,product:productIndexById(p?.id),snapshot:orderItemSnapshot(p),size:item.size,qty:item.qty,unitPrice:p?productPrice(p):0,oldUnitPrice:p?(Number(p.price)||productPrice(p)):0}}),
    total:Math.max(0,cartSubtotal()-bonusDiscountAmount),delivery:checkoutDeliveryLabel(state.checkout.delivery),place:'Данные переданы менеджеру',bonuses,bonusMode:'percent',bonusPercent:bonuses,bonusDiscountAmount,bonusEarned:0
  };
  // Сохраняем заявку до sendData: Telegram может сразу закрыть Mini App после отправки.
  state.pendingOrders.unshift(newOrder);
  state.lastCreatedOrder=newOrder;
  state.selectedOrder=0;
  state.cart=[];
  state.checkout={delivery:'',name:'',phone:'',europostBranch:'',cdekPoint:'',address:'',postalIndex:'',belpostRegion:'',belpostCity:'',belpostAddress:'',comment:'',bonuses:0};
  mergeOrderCollections();
  persistState();
  if(!sendOrderToBot(payload)){
    state.pendingOrders=state.pendingOrders.filter(order=>order.clientRequestId!==clientRequestId);
    state.cart=previousCart;
    state.checkout=previousCheckout;
    state.lastCreatedOrder=null;
    mergeOrderCollections();
    persistState();
    if(errorBox){errorBox.textContent='Заказ можно оформить только внутри Telegram Mini App.';errorBox.classList.add('show')}
    return;
  }
  persistState();
  renderCart();renderOrders();renderProfileSummary();renderBonuses();updateCounts();
  showScreen('orderSuccess');
  setTimeout(()=>{refreshOrdersFromServer({silent:true});refreshBonusesFromServer({silent:true})},3500);
  setTimeout(()=>{refreshOrdersFromServer({silent:true});refreshBonusesFromServer({silent:true})},12000);
}
function renderOrderSuccess(){
  const order=state.lastCreatedOrder||ORDERS[0];
  const box=document.getElementById('orderSuccessBody');if(!box||!order)return;
  const expected=calculateOrderBonus(order);
  const title=order.pending?'ЗАКАЗ ПРИНЯТ':`ЗАКАЗ №${order.id}<br>ПРИНЯТ`;
  box.innerHTML=`<div class="success-wrap"><div class="success-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg></div><div class="success-kicker">ЗАЯВКА СОЗДАНА</div><h1 class="success-title">${title}</h1><p class="success-copy">Заказ уже появился в разделе «Мои покупки». Все изменения статуса будут отображаться там и приходить сообщением от бота.</p><div class="success-card"><div class="success-row"><span>СТАТУС</span><strong>${ORDER_STATUS[order.status]}</strong></div><div class="success-row"><span>ПОЛУЧЕНИЕ</span><strong>${order.delivery}</strong></div>${order.bonusPercent?`<div class="success-row"><span>БОНУСНАЯ СКИДКА</span><strong>${formatBonus(order.bonusPercent)}%</strong></div>`:''}<div class="success-row"><span>К ОПЛАТЕ</span><strong>${money(orderTotal(order))}</strong></div></div><div class="bonus-order-note">После статуса «Завершен» за эту покупку будет начислено ${formatBonus(expected)} бонуса.</div><div class="success-actions"><button class="black-btn" data-success-orders>МОИ ПОКУПКИ</button><button class="outline-btn" data-go="catalog">ВЕРНУТЬСЯ В КАТАЛОГ</button></div></div>`;
}
function productGalleryImages(product){
  const images=[...(product?.images||[]),product?.image]
    .map(value=>String(value||'').trim())
    .filter(Boolean);
  return [...new Set(images)].length?[...new Set(images)]:[PRODUCT_PLACEHOLDER];
}
function updateProductGalleryDots(index){
  const dots=document.querySelectorAll('#detailDots [data-gallery-index]');
  dots.forEach((dot,dotIndex)=>dot.classList.toggle('active',dotIndex===index));
}
function setProductGalleryIndex(index,{smooth=true}={}){
  const track=document.getElementById('detailTrack');
  if(!track)return;
  const count=track.children.length;
  const safeIndex=Math.max(0,Math.min(Number(index)||0,count-1));
  state.galleryIndex=safeIndex;
  track.scrollTo({left:track.clientWidth*safeIndex,behavior:smooth?'smooth':'auto'});
  updateProductGalleryDots(safeIndex);
}
function renderProductGallery(product){
  const track=document.getElementById('detailTrack');
  const dots=document.getElementById('detailDots');
  if(!track||!dots)return;
  const images=productGalleryImages(product);
  const extraUrl=String(product?.extraPhotosUrl||'').trim();
  const slides=[...images.map((src,index)=>`<div class="detail-slide"><img src="${escapeHtml(src)}" alt="${escapeHtml(product?.name||product?.brand||'Товар')}" loading="${index===0?'eager':'lazy'}" draggable="false"></div>`),...(extraUrl?[`<div class="detail-slide detail-extra-slide"><div><span>БОЛЬШЕ МАТЕРИАЛОВ О ТОВАРЕ</span><strong>ДОПОЛНИТЕЛЬНЫЕ ФОТОГРАФИИ</strong><button type="button" data-extra-photos-url="${escapeHtml(extraUrl)}">ОТКРЫТЬ ФОТОГРАФИИ →</button></div></div>`]:[])];
  state.galleryIndex=0;
  track.innerHTML=slides.join('');
  dots.innerHTML=slides.length>1?slides.map((_,index)=>`<button type="button" class="detail-dot ${index===0?'active':''}" data-gallery-index="${index}" aria-label="Слайд ${index+1} из ${slides.length}"></button>`).join(''):'';
  dots.hidden=slides.length<=1;
  requestAnimationFrame(()=>setProductGalleryIndex(0,{smooth:false}));
}
let galleryScrollFrame=0;
function handleProductGalleryScroll(){
  cancelAnimationFrame(galleryScrollFrame);
  galleryScrollFrame=requestAnimationFrame(()=>{
    const track=document.getElementById('detailTrack');
    if(!track||!track.clientWidth)return;
    const index=Math.round(track.scrollLeft/track.clientWidth);
    if(index!==state.galleryIndex){state.galleryIndex=index;updateProductGalleryDots(index)}
  });
}

function openProduct(index){
  state.selectedProduct=index;const p=PRODUCTS[index];if(!p)return;
  const blocked=new Set(p.unavailableSizes||[]),available=availableSizes(p),soldOut=!available.length;
  state.selectedSize=available.length===1?available[0]:null;
  renderProductGallery(p);
  document.getElementById('detailTitle').textContent=p.code+'  '+p.brand;
  document.getElementById('detailDesc').textContent=soldOut?'Эта позиция временно закончилась. Товар снова станет доступен после обновления остатков.':(p.desc||(available.length===1?'Единственный доступный размер выбран автоматически.':'Оригинальная позиция из актуального наличия MESTNIY STORE. Выберите размер перед добавлением в корзину.'));
  document.getElementById('detailPrice').innerHTML=priceMarkup(p);
  const sizeLabel=document.getElementById('detailSizeLabel');if(sizeLabel)sizeLabel.textContent=available.length===1?'РАЗМЕР:':'ВЫБЕРИТЕ РАЗМЕР:';
  const sizeRow=document.getElementById('sizeRow');
  sizeRow.innerHTML=(p.sizes||[]).map(size=>`<button class="size-btn ${state.selectedSize===size?'active':''}" data-size="${size}" ${blocked.has(size)?'disabled':''}>${size}</button>`).join('')||'<p class="stock-note">ДОСТУПНЫХ РАЗМЕРОВ НЕТ</p>';
  sizeRow.style.setProperty('--size-opacity','0');
  sizeRow.style.setProperty('--size-width','0px');
  const add=document.getElementById('detailAdd');add.disabled=soldOut;add.textContent=soldOut?'НЕТ В НАЛИЧИИ':'ДОБАВИТЬ В КОРЗИНУ';
  updateAdminProductTools(p);
  showScreen('product');
  if(state.selectedSize)requestAnimationFrame(()=>{const selected=sizeRow.querySelector('.size-btn.active');if(selected)moveSizeIndicator(selected,true)});
}
function moveSizeIndicator(button,immediate=false){
  const row=button?.closest('.size-row');if(!row)return;
  if(immediate)row.classList.add('indicator-no-motion');
  row.style.setProperty('--size-left',`${button.offsetLeft}px`);
  row.style.setProperty('--size-width',`${button.offsetWidth}px`);
  row.style.setProperty('--size-opacity','1');
  if(immediate)requestAnimationFrame(()=>requestAnimationFrame(()=>row.classList.remove('indicator-no-motion')));
}
function addToCart(index,size){const p=PRODUCTS[index];if(!p)return;const sizes=availableSizes(p);const chosen=size||(sizes.length===1?sizes[0]:null);if(!chosen){openProduct(index);showToast('Выберите размер');return;}const existing=state.cart.find(x=>String(x.id)===String(p.id)&&x.size===chosen);if(existing)existing.qty++;else state.cart.push({id:String(p.id),size:chosen,qty:1});persistState();updateCounts();pulseNav('cart');showToast('Товар добавлен в корзину');}
function toggleFav(productId){const id=String(productId);const added=!state.favorites.has(id);added?state.favorites.add(id):state.favorites.delete(id);persistState();renderCatalog();if(state.screen==='favorites')renderFavorites();updateCounts();pulseNav('favorites');showToast(added?'Добавлено в избранное':'Удалено из избранного');}
function updateCounts(){const qty=state.cart.reduce((s,x)=>s+x.qty,0);const badge=document.getElementById('cartBadge');badge.textContent=qty;badge.classList.toggle('show',qty>0);const fav=document.getElementById('profileFavCount');if(fav)fav.textContent=state.favorites.size;const cart=document.getElementById('profileCartCount');if(cart)cart.textContent=qty;}
function formatBonus(value){return new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(Math.max(0,Number(value)||0))}
function syncBonusBalance(){state.bonusBalance=Math.max(0,Number(state.bonusBalance)||0);return state.bonusBalance}
function bonusRateForAmount(amount){const value=Math.max(0,Number(amount)||0);if(value<=0)return 0;return BONUS_RULES.find(rule=>value<=rule.max)?.rate||3.5}
function calculateOrderBonus(order){return bonusRateForAmount(Math.max(0,orderTotal(order)))}
function bonusTransactionMeta(item){
  if(item.orderId)return `ЗАКАЗ №${item.orderId} · ${item.date}`;
  return `${item.subtitle||'ОПЕРАЦИЯ В БОНУСНОЙ СИСТЕМЕ'} · ${item.date}`;
}
function renderBonuses(){
  syncBonusBalance();
  const formatted=formatBonus(state.bonusBalance);
  const balance=document.getElementById('bonusBalanceNumber');if(balance)balance.textContent=formatted;
  const profileBalance=document.getElementById('profileBonusBalance');if(profileBalance)profileBalance.textContent=formatted;
  const status=document.getElementById('bonusStatusText');if(status)status.textContent=state.bonusBalance>0?'Ваш баланс равен доступной скидке: 1 бонус = 1%.':'У вас пока нет бонусов. Они появятся после завершенной покупки или ручного начисления.';
  const count=document.getElementById('bonusHistoryCount');if(count)count.textContent=`${state.bonusTransactions.length} ${state.bonusTransactions.length===1?'ОПЕРАЦИЯ':state.bonusTransactions.length>1&&state.bonusTransactions.length<5?'ОПЕРАЦИИ':'ОПЕРАЦИЙ'}`;
  const history=document.getElementById('bonusHistory');if(!history)return;
  if(!state.bonusTransactions.length){history.innerHTML=emptyStateMarkup({type:'bonus',title:'БОНУСОВ ПОКА НЕТ',text:'Здесь появятся начисления за завершённые покупки, использование и ручные начисления.',action:'ПЕРЕЙТИ В КАТАЛОГ',go:'catalog',className:'inline'});return}
  history.innerHTML=state.bonusTransactions.map(item=>{
    const positive=Number(item.amount)>=0;
    const sign=positive?'+':'−';
    const icon=positive?'↑':'↓';
    return `<article class="bonus-item ${positive?'is-positive':'is-negative'}"><span class="bonus-item-icon">${icon}</span><div><h4>${escapeHtml(item.title)}</h4><p>${escapeHtml(bonusTransactionMeta(item))}</p></div><strong>${sign} ${formatBonus(Math.abs(item.amount))}</strong></article>`;
  }).join('');
}

const ORDER_STATUS={accepted:'Принят',shipped:'Отправлен',ready:'Готов к выдаче',completed:'Завершен',canceled:'Отменен'};
const ORDER_STEPS=[
  {key:'accepted',label:'Принят',text:'Заказ принят магазином в работу'},
  {key:'shipped',label:'Отправлен',text:'Товар передан в доставку'},
  {key:'ready',label:'Готов к выдаче',text:'Заказ ожидает получения'},
  {key:'completed',label:'Завершен',text:'Покупка успешно завершена'}
];
function orderUnitPrice(item,p){return Number.isFinite(Number(item.unitPrice))?Number(item.unitPrice):productPrice(p)}
function orderOldUnitPrice(item,p){return Number.isFinite(Number(item.oldUnitPrice))?Number(item.oldUnitPrice):Number(p.price)||orderUnitPrice(item,p)}
function orderSubtotal(order){return order.items.reduce((sum,item)=>sum+orderUnitPrice(item,productForOrderItem(item))*item.qty,0)}
function orderOriginalSubtotal(order){return order.items.reduce((sum,item)=>sum+orderOldUnitPrice(item,productForOrderItem(item))*item.qty,0)}
function orderDiscountTotal(order){return Math.max(0,orderOriginalSubtotal(order)-orderSubtotal(order))}
function orderPriceMarkup(item,p,extraClass=''){const current=orderUnitPrice(item,p)*item.qty,old=orderOldUnitPrice(item,p)*item.qty;return `<span class="price-stack ${extraClass}"><span class="price-current">${money(current)}</span>${old>current?`<span class="price-old">${money(old)}</span>`:''}</span>`}
function orderUsesPercentBonuses(order){return String(order?.bonusMode||'legacy_amount')==='percent'}
function orderBonusPercent(order){return orderUsesPercentBonuses(order)?Math.max(0,Math.min(100,Number(order?.bonusPercent??order?.bonuses)||0)):0}
function orderBonusDiscountAmount(order){if(orderUsesPercentBonuses(order)){const explicit=Number(order?.bonusDiscountAmount);return Number.isFinite(explicit)&&explicit>=0?explicit:orderSubtotal(order)*orderBonusPercent(order)/100}return Math.max(0,Number(order?.bonuses)||0)}
function orderTotal(order){const actual=Number(order?.total);return Number.isFinite(actual)?actual:Math.max(0,orderSubtotal(order)-orderBonusDiscountAmount(order))}
function statusClass(status){return status==='completed'?'is-completed':status==='canceled'?'is-canceled':status==='accepted'?'is-accepted':''}
function orderItemMarkup(item,detail=false){
  const p=productForOrderItem(item);
  if(detail)return `<article class="order-detail-item"><img src="${p.image}" alt="${p.brand}"><div><h4>${p.brand}</h4><p>${p.code}</p><p>РАЗМЕР: ${item.size}&nbsp;&nbsp;/&nbsp;&nbsp;КОЛ-ВО: ${item.qty}</p>${orderPriceMarkup(item,p)}</div></article>`;
  return `<div class="order-mini-item"><img src="${p.image}" alt="${p.brand}"><div class="order-mini-copy"><strong>${p.brand}</strong><span>${p.code}<br>Размер: ${item.size} · ${item.qty} шт.</span></div><span class="order-mini-price">${orderPriceMarkup(item,p,'line-price-stack')}</span></div>`;
}
function renderOrders(){
  const list=ORDERS.map((order,index)=>({order,index})).filter(({order})=>{
    if(state.orderFilter==='active')return ['accepted','shipped','ready'].includes(order.status);
    if(state.orderFilter==='completed')return order.status==='completed';
    if(state.orderFilter==='canceled')return order.status==='canceled';
    return true;
  });
  const count=document.getElementById('ordersCount');if(count)count.textContent=ORDERS.length;
  const box=document.getElementById('ordersList');
  box.innerHTML=list.length?list.map(({order,index})=>`<button class="order-card" data-order-index="${index}"><div class="order-card-head"><div><div class="order-number">ЗАКАЗ №${order.id}</div><span class="order-date">${order.date}</span></div><span class="order-status ${statusClass(order.status)}">${ORDER_STATUS[order.status]||'Принят'}</span></div><div class="order-items-preview">${order.items.map(item=>orderItemMarkup(item)).join('')}</div><div class="order-card-foot"><strong>${money(orderTotal(order))}</strong><span>ПОДРОБНЕЕ</span></div></button>`).join(''):emptyStateMarkup({type:'orders',title:ORDERS.length?'В ЭТОМ РАЗДЕЛЕ ПУСТО':'ПОКУПОК ПОКА НЕТ',text:ORDERS.length?'Заказов с выбранным статусом пока нет.':'После оформления заказа он появится здесь вместе со статусом и деталями.',action:ORDERS.length?'ПОКАЗАТЬ ВСЕ':'ПЕРЕЙТИ В КАТАЛОГ',go:ORDERS.length?'':'catalog',actionAttr:ORDERS.length?'data-order-show-all':''});
}
function renderOrderDetail(){
  const order=ORDERS[state.selectedOrder]||ORDERS[0];
  if(!order){document.getElementById('orderDetailHeader').textContent='ЗАКАЗ';document.getElementById('orderDetailBody').innerHTML=emptyStateMarkup({type:'orders',title:'ЗАКАЗ НЕ НАЙДЕН',text:'Возможно, заказ был удалён или ещё не создан.',action:'МОИ ПОКУПКИ',go:'orders'});return}
  document.getElementById('orderDetailHeader').textContent=`ЗАКАЗ №${order.id}`;
  const currentIndex=ORDER_STEPS.findIndex(step=>step.key===order.status);
  const timeline=order.status==='canceled'?`<div class="order-canceled-note">Заказ отменён. Если при оформлении использовались бонусы, они возвращаются на баланс пользователя.</div>`:`<section class="order-progress"><h3 class="order-progress-title">СТАТУС ЗАКАЗА</h3>${ORDER_STEPS.map((step,index)=>`<div class="progress-step ${index<=currentIndex?'done':''}"><span class="progress-dot"></span><div class="progress-copy"><strong>${step.label}</strong><span>${step.text}</span></div></div>`).join('')}</section>`;
  const subtotal=orderSubtotal(order),originalSubtotal=orderOriginalSubtotal(order),discountTotal=orderDiscountTotal(order);
  const expectedBonus=calculateOrderBonus(order);
  const percentMode=orderUsesPercentBonuses(order);
  const usedPercent=orderBonusPercent(order);
  const bonusDiscount=orderBonusDiscountAmount(order);
  const usedLabel=percentMode?`${formatBonus(usedPercent)} бонусов = ${formatBonus(usedPercent)}%`:formatBonus(order.bonuses);
  const bonusRows=order.status==='completed'
    ? `${order.bonuses?`<div class="order-info-row"><span>ИСПОЛЬЗОВАНО</span><span>− ${usedLabel}</span></div>`:''}<div class="order-info-row total"><span>НАЧИСЛЕНО</span><span>+ ${formatBonus(order.bonusEarned||expectedBonus)}</span></div>`
    : order.status==='canceled'
      ? `${order.bonuses?`<div class="order-info-row"><span>ИСПОЛЬЗОВАНО</span><span>− ${usedLabel}</span></div><div class="order-info-row total"><span>ВОЗВРАЩЕНО</span><span>+ ${formatBonus(order.bonusReturned||order.bonuses)}</span></div>`:'<div class="bonus-order-note">В этом заказе бонусы не использовались.</div>'}`
      : `${order.bonuses?`<div class="order-info-row"><span>ИСПОЛЬЗОВАНО</span><span>− ${usedLabel}</span></div>`:''}<div class="order-info-row total"><span>ПОСЛЕ ЗАВЕРШЕНИЯ</span><span>+ ${formatBonus(expectedBonus)}</span></div>`;
  const bonusTotalRow=order.bonuses
    ? (percentMode
      ? `<div class="order-info-row"><span>БОНУСНАЯ СКИДКА ${formatBonus(usedPercent)}%</span><span>− ${money(bonusDiscount)}</span></div>`
      : `<div class="order-info-row"><span>БОНУСЫ</span><span>− ${money(bonusDiscount)}</span></div>`)
    : '';
  document.getElementById('orderDetailBody').innerHTML=`<section class="order-detail-hero"><div class="order-detail-kicker">ТЕКУЩИЙ СТАТУС</div><div class="order-detail-status">${ORDER_STATUS[order.status]||'Принят'}</div><div class="order-detail-meta"><span>№${order.id}</span><span>${order.date}</span></div></section>${timeline}<section class="order-detail-section"><h3 class="order-detail-title">ТОВАРЫ</h3>${order.items.map(item=>orderItemMarkup(item,true)).join('')}</section><section class="order-detail-section"><h3 class="order-detail-title">ПОЛУЧЕНИЕ</h3><div class="order-info-row"><span>СПОСОБ</span><span>${order.delivery}</span></div><div class="order-info-row"><span>МЕСТО</span><span>${order.place}</span></div></section>${order.recipient?`<section class="order-detail-section"><h3 class="order-detail-title">ПОЛУЧАТЕЛЬ</h3><div class="order-info-row"><span>ИМЯ</span><span>${escapeHtml(order.recipient)}</span></div><div class="order-info-row"><span>ТЕЛЕФОН</span><span>${escapeHtml(order.phone)}</span></div>${order.comment?`<div class="order-info-row"><span>КОММЕНТАРИЙ</span><span>${escapeHtml(order.comment)}</span></div>`:''}</section>`:''}<section class="order-detail-section"><h3 class="order-detail-title">БОНУСЫ</h3>${bonusRows}</section><section class="order-detail-section"><h3 class="order-detail-title">ИТОГО</h3><div class="order-info-row"><span>${discountTotal?'СТОИМОСТЬ ТОВАРОВ':'ТОВАРЫ'}</span><span>${money(discountTotal?originalSubtotal:subtotal)}</span></div>${discountTotal?`<div class="order-info-row"><span>СКИДКА</span><span>− ${money(discountTotal)}</span></div>`:''}${bonusTotalRow}<div class="order-info-row total"><span>К ОПЛАТЕ</span><span>${money(orderTotal(order))}</span></div></section>`;
}
function renderProfileSummary(){
  updateCounts();
  const count=ORDERS.length;
  const orderCount=document.getElementById('profileOrderCount');if(orderCount)orderCount.textContent=count;
  const countLabel=document.getElementById('purchaseCountLabel');if(countLabel)countLabel.textContent=`${count} ${count===1?'ПОКУПКА':count>1&&count<5?'ПОКУПКИ':'ПОКУПОК'}`;
  const latestBox=document.getElementById('latestOrderPreview');
  if(!ORDERS.length){if(latestBox)latestBox.innerHTML='<div class="profile-empty-purchase"><strong>ПОКУПОК ПОКА НЕТ</strong><p>После первого заказа здесь появится его статус и товар.</p><button data-go="catalog">ПЕРЕЙТИ В КАТАЛОГ</button></div>';return}
  const latest=ORDERS[0],item=latest.items[0],p=productForOrderItem(item);
  if(!p){if(latestBox)latestBox.innerHTML='';return}
  if(latestBox)latestBox.innerHTML=`<button class="order-preview" data-order-index="0"><img src="${p.image}" alt="${p.brand}"><div><h4>${p.brand}</h4><p>${p.code}</p><p>Размер: ${item.size}&nbsp;&nbsp;/&nbsp;&nbsp;Кол-во: ${item.qty}</p><p class="status">● ${ORDER_STATUS[latest.status]||'Принят'}<br>${latest.date}</p><strong>${money(orderTotal(latest))}</strong></div></button>`;
}
function renderMenuDrawer(){
  const body=document.getElementById('drawerBody');if(!body)return;
  const scopedProducts=PRODUCTS.filter(product=>product.section===state.catalogSection);
  const brands=[...new Set(scopedProducts.map(p=>p.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));
  const availableCategories=Object.entries(CATEGORY_LABELS).filter(([value])=>scopedProducts.some(product=>productCategory(product)===value));
  const collections=`<div class="drawer-list"><button data-menu-category="all">НОВАЯ КОЛЛЕКЦИЯ <span>›</span></button>${availableCategories.map(([value,label])=>`<button data-menu-category="${value}">${label} <span>›</span></button>`).join('')}<button data-go="favorites">ИЗБРАННОЕ <span>›</span></button><button data-go="profile">ПРОФИЛЬ <span>›</span></button><button data-go="orders">МОИ ПОКУПКИ <span>›</span></button><button data-go="bonuses">МОИ БОНУСЫ <span>›</span></button><button data-go="news">МОИ НОВОСТИ <span>›</span></button></div>`;
  const brandList=`<div class="drawer-list">${brands.map(brand=>`<button data-menu-brand="${escapeHtml(brand)}">${escapeHtml(brand)} <span>›</span></button>`).join('')}</div>`;
  body.innerHTML=`<div class="drawer-tabs menu-tabs"><button class="drawer-tab ${state.menuTab==='collections'?'active':''}" data-menu-tab="collections">КОЛЛЕКЦИИ</button><button class="drawer-tab ${state.menuTab==='brands'?'active':''}" data-menu-tab="brands">БРЕНДЫ</button></div><div class="menu-panel">${state.menuTab==='brands'?brandList:collections}</div><div class="drawer-list season-menu-entry"><button type="button" data-drawer="season">Новогодний режим <span aria-hidden="true">›</span></button></div>`;
}
function openDrawer(type){
  const overlay=document.getElementById('drawerOverlay'),title=document.getElementById('drawerTitle');
  if(type==='filter'){title.textContent='ФИЛЬТР';state.filterDraft={...state.filters};state.filterTab='categories';renderFilterDrawer()}
  else if(type==='sort'){title.textContent='СОРТИРОВКА';renderSortDrawer()}
  else if(type==='season' && window.mestniySeason){
    title.textContent='Новогодний режим';
    window.mestniySeason.renderSettings(document.getElementById('drawerBody'));
  }
  else{title.textContent='MESTNIY STORE';state.menuTab='collections';renderMenuDrawer()}
  overlay.classList.add('open');
}
function closeDrawer(){document.getElementById('drawerOverlay').classList.remove('open');state.filterDraft=null}

document.addEventListener('keydown',e=>{
  const brand=e.target.closest?.('.brand[data-go="catalog"]');
  if(brand&&(e.key==='Enter'||e.key===' ')){e.preventDefault();showScreen('catalog');closeDrawer();}
});

document.addEventListener('click',e=>{
  const homeNewsToggle=e.target.closest('[data-home-news-toggle]');if(homeNewsToggle){toggleHomeNews();return}
  const extraPhotos=e.target.closest('[data-extra-photos-url]');if(extraPhotos){const url=extraPhotos.dataset.extraPhotosUrl;try{if(window.Telegram?.WebApp?.openTelegramLink&&/^https:\/\/t\.me\//.test(url)){window.Telegram.WebApp.openTelegramLink(url)}else if(window.Telegram?.WebApp?.openLink){window.Telegram.WebApp.openLink(url)}else window.open(url,'_blank','noopener')}catch(_e){window.open(url,'_blank','noopener')}return}
  const currencyButton=e.target.closest('[data-currency]');if(currencyButton){const currency=currencyButton.dataset.currency;if(CURRENCY_META[currency]){state.currency=currency;state.filters.priceMin='';state.filters.priceMax='';if(state.filterDraft){state.filterDraft.priceMin='';state.filterDraft.priceMax=''}persistState();renderCurrencySwitch();renderCatalog();renderFavorites();renderCart();if(state.screen==='product')openProduct(state.selectedProduct);if(state.screen==='checkout')renderCheckout();showToast(`Валюта: ${currency}`)}return}
  const galleryDot=e.target.closest('[data-gallery-index]');if(galleryDot){setProductGalleryIndex(Number(galleryDot.dataset.galleryIndex));return}
  const go=e.target.closest('[data-go]');if(go){if(go.dataset.catalogSection)setCatalogSection(go.dataset.catalogSection);showScreen(go.dataset.go);closeDrawer();return}
  const menuTab=e.target.closest('[data-menu-tab]');if(menuTab){state.menuTab=menuTab.dataset.menuTab;renderMenuDrawer();return}
  const menuBrand=e.target.closest('[data-menu-brand]');if(menuBrand){state.filters={...state.filters,brand:menuBrand.dataset.menuBrand,category:'all'};closeDrawer();showScreen('catalog');showToast(`Бренд: ${menuBrand.dataset.menuBrand}`);return}
  const menuCategory=e.target.closest('[data-menu-category]');if(menuCategory){state.filters={...state.filters,category:menuCategory.dataset.menuCategory,brand:'all'};closeDrawer();showScreen('catalog');return}
  if(e.target.closest('[data-reset-search]')){const input=document.getElementById('searchInput');if(input)input.value='';document.querySelector('.search-panel')?.classList.remove('open');renderCatalog();return}
  if(e.target.closest('[data-reset-filter]')){state.filters=defaultFilters();state.filterDraft=null;renderCatalog();return}
  if(e.target.closest('[data-order-show-all]')){state.orderFilter='all';document.querySelectorAll('[data-order-filter]').forEach(button=>button.classList.toggle('active',button.dataset.orderFilter==='all'));renderOrders();return}
  const retry=e.target.closest('[data-retry]');if(retry){state.dataError='';retry.dataset.retry==='news'?renderNews():renderCatalog();return}
  const orderBack=e.target.closest('[data-order-back]');if(orderBack){showScreen('orders',false);return}
  const orderCard=e.target.closest('[data-order-index]');if(orderCard){state.selectedOrder=Number(orderCard.dataset.orderIndex);showScreen('orderDetail');return}
  const orderFilter=e.target.closest('[data-order-filter]');if(orderFilter){state.orderFilter=orderFilter.dataset.orderFilter;document.querySelectorAll('[data-order-filter]').forEach(b=>b.classList.toggle('active',b===orderFilter));renderOrders();return}
  const navBtn=e.target.closest('.nav-item');if(navBtn){if(navBtn.dataset.catalogSection)setCatalogSection(navBtn.dataset.catalogSection);showScreen(navBtn.dataset.screen);return}
  const drawer=e.target.closest('[data-drawer]');if(drawer){openDrawer(drawer.dataset.drawer);return}
  if(e.target.closest('[data-close-drawer]')||e.target.id==='drawerOverlay'){closeDrawer();return}
  const search=e.target.closest('[data-search]');if(search){document.querySelector('.search-panel')?.classList.toggle('open');document.getElementById('searchInput')?.focus();return}
  const sortChoice=e.target.closest('[data-sort-mode]');if(sortChoice){state.sortMode=sortChoice.dataset.sortMode;closeDrawer();renderCatalog();showToast(SORT_OPTIONS[state.sortMode]?.label||'Сортировка изменена');return}
  const fav=e.target.closest('[data-fav]');if(fav){e.stopPropagation();toggleFav(fav.dataset.fav);return}
  const act=e.target.closest('[data-action]');if(act){e.stopPropagation();if(act.disabled)return;const i=Number(act.dataset.id);if(act.dataset.action==='unfav')toggleFav(PRODUCTS[i]?.id);else addToCart(i);return}
  const card=e.target.closest('[data-card]');if(card){openProduct(Number(card.dataset.card));return}
  const order=e.target.closest('[data-product]');if(order){openProduct(Number(order.dataset.product));return}
  const size=e.target.closest('[data-size]');if(size){if(size.disabled)return;state.selectedSize=size.dataset.size;document.querySelectorAll('.size-btn').forEach(b=>b.classList.toggle('active',b===size));moveSizeIndicator(size);return}
  const back=e.target.closest('[data-back]');if(back){showScreen(state.previous||'catalog',false);return}
  const rem=e.target.closest('[data-remove]');if(rem){state.cart.splice(Number(rem.dataset.remove),1);persistState();renderCart();return}
  const qty=e.target.closest('[data-qty]');if(qty){const item=state.cart[Number(qty.dataset.index)];if(item){item.qty=Math.max(1,item.qty+Number(qty.dataset.qty));persistState();renderCart()}return}
  const filterTab=e.target.closest('[data-filter-tab]');if(filterTab){state.filterTab=filterTab.dataset.filterTab;renderFilterDrawer();return}
  const filterChoiceButton=e.target.closest('[data-filter-key]');if(filterChoiceButton){if(!state.filterDraft)state.filterDraft={...state.filters};const key=filterChoiceButton.dataset.filterKey;state.filterDraft[key]=filterChoiceButton.dataset.filterValue;renderFilterDrawer();return}
  if(e.target.closest('[data-filter-reset]')){state.filterDraft=defaultFilters();renderFilterDrawer();return}
  if(e.target.closest('[data-apply-filter]')){state.filters=normalizePriceRange(state.filterDraft||state.filters);state.filterDraft=null;closeDrawer();renderCatalog();showToast('Фильтры применены');return}
  const adminDelete=e.target.closest('[data-admin-delete-product]');if(adminDelete){if(!isAdminUser())return;openDeleteCommand(adminDelete.dataset.productId||PRODUCTS[state.selectedProduct]?.id);return}
  if(e.target.id==='detailAdd'){if(!state.selectedSize){alert('Сначала выберите размер');return}addToCart(state.selectedProduct,state.selectedSize);showScreen('cart');return}
  if(e.target.id==='checkoutBtn'){showScreen('checkout');return}
  if(e.target.id==='confirmOrderBtn'){createPrototypeOrder();return}
  const successOrders=e.target.closest('[data-success-orders]');if(successOrders){state.orderFilter='all';document.querySelectorAll('[data-order-filter]').forEach((b,i)=>b.classList.toggle('active',i===0));showScreen('orders');return}
  const delivery=e.target.closest('[data-delivery]');if(delivery){const type=delivery.dataset.delivery;if(type==='pickup'){openManager('pickup');return}state.checkout.delivery=type;state.checkout.bonuses=0;renderCheckout();return}
  if(e.target.closest('[data-open-shuttle-manager]')){openManager('shuttle');return}
  if(e.target.closest('[data-bonus-toggle]')){state.checkout.bonuses=state.checkout.bonuses?0:Math.min(state.bonusBalance,100);renderCheckout();return}
  const newsBack=e.target.closest('[data-news-back]');if(newsBack){showScreen('news',false);return}
  const newsAction=e.target.closest('[data-news-action]');if(newsAction){runNewsAction();return}
  const newsItem=e.target.closest('[data-news-id]');if(newsItem){openNews(newsItem.dataset.newsId);return}
  const n=e.target.closest('[data-news]');if(n){openNews(n.dataset.news);return}
});
document.addEventListener('input',e=>{
  const priceField=e.target.closest('[data-price-filter]');
  if(priceField){
    if(!state.filterDraft)state.filterDraft={...state.filters};
    const clean=priceField.value.replace(/\D/g,'').slice(0,9);
    priceField.value=clean;
    state.filterDraft[priceField.dataset.priceFilter]=clean;
    const summary=document.querySelector('[data-filter-summary]');
    if(summary){const count=activeFilterCount(state.filterDraft);summary.textContent=count?`ВЫБРАНО ФИЛЬТРОВ: ${count}`:'ФИЛЬТРЫ НЕ ВЫБРАНЫ'}
    return;
  }
  const field=e.target.closest('[data-checkout-field]');
  if(field){state.checkout[field.dataset.checkoutField]=field.value;const err=document.getElementById('checkoutError');if(err)err.classList.remove('show');return}
});
document.getElementById('searchInput').addEventListener('input',renderCatalog);
document.getElementById('detailTrack')?.addEventListener('scroll',handleProductGalleryScroll,{passive:true});

// v19 FINAL: keep responsive indicators aligned after viewport or keyboard changes.
function refreshResponsiveUi(){
  const selectedSize=document.querySelector('#sizeRow .size-btn.active');
  if(selectedSize) moveSizeIndicator(selectedSize,true);
  if(state.screen==='product')setProductGalleryIndex(state.galleryIndex||0,{smooth:false});
}
let responsiveUiTimer=0;
function scheduleResponsiveUiRefresh(){
  clearTimeout(responsiveUiTimer);
  responsiveUiTimer=setTimeout(refreshResponsiveUi,80);
}
window.addEventListener('resize',scheduleResponsiveUiRefresh,{passive:true});
window.visualViewport?.addEventListener('resize',scheduleResponsiveUiRefresh,{passive:true});

window.addEventListener('focus',()=>refreshIdentityAndRemoteData(),{passive:true});
window.addEventListener('pageshow',()=>refreshIdentityAndRemoteData(),{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshIdentityAndRemoteData()});
document.addEventListener('focusin',event=>{
  const field=event.target.closest?.('#checkout input,#checkout textarea');
  if(!field)return;
  setTimeout(()=>field.scrollIntoView({block:'center',behavior:'smooth'}),180);
});

async function initApp(){
  const loader=document.getElementById('appLoader');
  try{
    applyTelegramProfile();
    await loadStoreData();
    loadPersistedState();
    renderHomeNews();
    renderCurrencySwitch();updateFilterButton();syncBonusBalance();updateSortButton();renderCatalog();renderFavorites();renderCart();renderProfileSummary();renderOrders();renderBonuses();
    let dailyCatalogDay=catalogDayKey();
    setTimeout(()=>refreshIdentityAndRemoteData(),180);
    setTimeout(()=>refreshIdentityAndRemoteData(),900);
    setInterval(()=>refreshIdentityAndRemoteData(),30000);
    setInterval(()=>{
      const nextDay=catalogDayKey();
      if(nextDay===dailyCatalogDay)return;
      dailyCatalogDay=nextDay;
      if(state.sortMode==='daily'&&state.screen==='catalog')renderCatalog();
    },60000);
  }catch(error){console.error('MESTNIY frontend init error',error);state.dataError='catalog-error';renderCatalog()}
  finally{loader?.classList.add('hidden');setTimeout(()=>loader?.remove(),350)}
}
initApp();
