// AURALUX admin — seed data + tiny in-memory store wrapper.
// Persists to localStorage so edits survive reload.

const STORAGE_KEY = 'auralux:admin:v1';

// ────────────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 9);
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
};
const minutesAgo = (n) => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - n);
  return d.toISOString();
};
const fmtNIS = (n) => '₪' + Math.round(n).toLocaleString('he-IL');
const fmtDate = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString('he-IL', { day:'2-digit', month:'2-digit', year:'numeric' });
};
const fmtDateTime = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString('he-IL', { day:'2-digit', month:'2-digit' }) + ' · ' +
         d.toLocaleTimeString('he-IL', { hour:'2-digit', minute:'2-digit' });
};
const relTime = (iso) => {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.round(ms/60000);
  if (m < 1) return 'עכשיו';
  if (m < 60) return `לפני ${m} ד׳`;
  const h = Math.round(m/60);
  if (h < 24) return `לפני ${h} ש׳`;
  const d = Math.round(h/24);
  if (d < 30) return `לפני ${d} ימים`;
  return fmtDate(iso);
};

// ────────────────────────────────────────────────────────────────────
// Build admin product records from storefront CATALOG (uses Hebrew names).
// ────────────────────────────────────────────────────────────────────
function seedProducts() {
  // CATALOG comes from catalog.jsx
  const tones = ['cream','bone','sand','cream','bone','sand'];
  return CATALOG.map((p, i) => {
    const sale = i % 5 === 0 ? Math.round(p.price * 0.85) : null;
    const stock = [12, 5, 28, 0, 3, 41, 18, 7][i % 8];
    const variants = (p.colors || []).map((c, j) => ({
      id: p.id + '-' + j,
      title: c,
      sku: (p.brand.slice(0,2) + '-' + p.id.toUpperCase().slice(0,6) + '-' + (j+1)).replace(/[^A-Z0-9-]/g,''),
      price: p.price,
      salePrice: sale,
      stock: Math.max(0, stock + (j*2-1)),
      weight: 2.1 + j*0.3,
      tone: tones[(i+j) % tones.length],
    }));
    return {
      id: p.id,
      title: p.name,
      slug: p.id,
      brand: p.brand,
      category: p.type,
      collection: i % 3 === 0 ? 'אייקונים נבחרים' : (i % 3 === 1 ? 'חדש בקטלוג' : 'מבצעים'),
      status: i === 7 ? 'draft' : (stock === 0 ? 'oos' : 'active'),
      badges: [
        ...(sale ? ['SALE'] : []),
        ...(i % 7 === 0 ? ['חדש'] : []),
        ...(i % 6 === 0 ? ['רב מכר'] : []),
      ],
      sku: (p.brand.slice(0,2) + '-' + p.id.toUpperCase().slice(0,6)).replace(/[^A-Z0-9-]/g,''),
      barcode: '729' + (1000000 + i*17).toString(),
      price: p.price,
      compareAt: sale ? p.price : null,
      cost: Math.round(p.price * 0.42),
      vat: 17,
      stock,
      trackInventory: true,
      allowOos: false,
      weight: 2.4,
      shortDesc: `${p.name} מבית ${p.brand} — ${p.country}, ${p.year}.`,
      longDesc: p.desc,
      designer: p.designer,
      year: p.year,
      country: p.country,
      tone: p.tone,
      tags: [p.brand, p.country, p.designer, p.type].filter(Boolean),
      variants,
      images: [
        { id: uid(), label: `${p.brand} · ${p.name}`, tone: p.tone, featured: true },
        { id: uid(), label: `LIFESTYLE · ${p.name}`, tone: 'sand', featured: false },
        { id: uid(), label: `DETAIL · ${p.name}`,    tone: 'bone', featured: false },
      ],
      seo: {
        title: `${p.name} | אוראלוקס`,
        desc: `${p.name} מבית ${p.brand}. עיצוב ${p.designer || ''}. תאורת מעצבים מקורית.`,
        ogImage: null,
      },
      warranty: 'אחריות יצרן 5 שנים',
      shippingProfile: 'רגיל',
      returnPolicy: 'החזרה תוך 30 יום',
      faq: [
        { q:'איזו נורה מתאימה?', a:'מומלץ LED E27 8W, 2700K.' },
        { q:'האם אפשר לעמעם?', a:'כן, באמצעות נורה ודימר תואמים.' },
      ],
      sales30: Math.round(20 + Math.sin(i)*15 + i*1.5),
      created: daysAgo(180 - i*7),
      updated: daysAgo(i*2),
    };
  });
}

// ────────────────────────────────────────────────────────────────────
// Categories & Collections
// ────────────────────────────────────────────────────────────────────
const seedCategories = () => ([
  { id:'tables',   name:'מנורות שולחן',  parent:null, image:'cream', desc:'מנורות שולחן וקריאה', count: 0, order:1, visible:true },
  { id:'portable', name:'ניידות',         parent:null, image:'bone',  desc:'סוללה נטענת', count: 0, order:2, visible:true },
  { id:'floor',    name:'מנורות עמידה',  parent:null, image:'sand',  desc:'מנורות רצפה', count: 0, order:3, visible:true },
  { id:'pendant',  name:'תליות',          parent:null, image:'cream', desc:'תאורת תקרה ותלייה', count: 0, order:4, visible:true },
  { id:'wall',     name:'מנורות קיר',     parent:null, image:'bone',  desc:'תאורת קיר וזרועות', count: 0, order:5, visible:true },
  { id:'bulb',     name:'נורות',          parent:null, image:'sand',  desc:'נורות פילמנט וLED', count: 0, order:6, visible:true },
]);

const seedCollections = () => ([
  { id:'featured', name:'אייקונים נבחרים', desc:'בחירה עכשווית של המעצבים שלנו', image:'cream', featured:true,  visible:true, count:0 },
  { id:'new',      name:'חדש בקטלוג',     desc:'הגיעו לחנות', image:'bone',  featured:true,  visible:true, count:0 },
  { id:'sale',     name:'מבצעים',         desc:'מחירים מיוחדים', image:'sand',  featured:false, visible:true, count:0 },
  { id:'gifts',    name:'מתנות עד ₪1,500', desc:'רעיונות למתנה', image:'cream', featured:false, visible:true, count:0 },
]);

// ────────────────────────────────────────────────────────────────────
// Customers
// ────────────────────────────────────────────────────────────────────
const FIRST = ['רות','דניאל','נועה','יואב','מיכל','איתי','שירה','אורי','תמר','עידן','גלי','לירון','עומר','אביב','דנה','שחר','יעל','אורן','הילה','אלון'];
const LAST  = ['כהן','לוי','מזרחי','פרץ','אברהם','מאיר','דהן','ביטון','אזולאי','שטרן','שגב','גולן','ברק','אילון','ניר','קופמן','דוד','חיון','בן-דוד','גרינברג'];
const CITIES = ['תל אביב','חיפה','ירושלים','רעננה','הוד השרון','גבעתיים','רמת גן','חולון','כפר סבא','הרצליה','מודיעין','באר שבע','אילת','קיסריה'];

function seedCustomers() {
  return Array.from({length: 26}, (_, i) => {
    const fn = FIRST[i % FIRST.length];
    const ln = LAST[(i*3) % LAST.length];
    const city = CITIES[i % CITIES.length];
    return {
      id: 'c' + (1000 + i),
      name: `${fn} ${ln}`,
      email: `${fn.toLowerCase()}.${ln.toLowerCase().replace(/[^a-z]/g,'')}@example.co.il`.replace(/[^\x00-\x7F]/g, (c, _i, s) => 'x'),
      phone: '054-' + (1000000 + i*37011).toString().slice(0,7),
      city,
      address: `${['רחוב הרצל','רחוב דיזנגוף','שדרות בן צבי','שדרות יפה נוף','רחוב המעיין'][i%5]} ${10 + i}, ${city}`,
      tags: [
        ...(i % 4 === 0 ? ['VIP'] : []),
        ...(i % 6 === 0 ? ['חדש'] : []),
        ...(i % 5 === 0 ? ['מעצב פנים'] : []),
      ],
      marketing: i % 3 !== 0,
      orders: 1 + (i % 7),
      totalSpent: 800 + i * 720 + (i%5)*1200,
      lastOrder: daysAgo(i*3),
      notes: i % 8 === 0 ? 'לקוח מועדף — בקשות מיוחדות לאריזה' : '',
      created: daysAgo(120 + i*4),
    };
  });
}

// ────────────────────────────────────────────────────────────────────
// Orders
// ────────────────────────────────────────────────────────────────────
const STATUSES = ['pending','paid','processing','ready','shipped','completed','cancelled','refunded'];
const STATUS_LABELS = {
  pending:'ממתינה',
  paid:'שולמה',
  processing:'בהכנה',
  ready:'מוכנה למשלוח',
  shipped:'נשלחה',
  completed:'הושלמה',
  cancelled:'בוטלה',
  refunded:'הוחזרה',
  failed:'תקלת תשלום',
};

function seedOrders(products, customers) {
  return Array.from({length: 38}, (_, i) => {
    const customer = customers[i % customers.length];
    const itemsCount = 1 + (i % 3);
    const items = Array.from({length: itemsCount}, (_, j) => {
      const p = products[(i*7 + j*3) % products.length];
      const variant = p.variants[j % p.variants.length] || null;
      const qty = 1 + (j % 2);
      return {
        id: uid(),
        productId: p.id,
        title: p.title,
        brand: p.brand,
        variantTitle: variant?.title,
        sku: variant?.sku || p.sku,
        qty,
        price: p.price,
        tone: p.tone,
      };
    });
    const subtotal = items.reduce((s,it)=>s+it.price*it.qty, 0);
    const couponDiscount = i % 6 === 0 ? Math.round(subtotal * 0.1) : 0;
    const shipping = subtotal > 400 ? 0 : 39;
    const vatRate = 0.17;
    const total = Math.round((subtotal - couponDiscount + shipping) * (1 + vatRate));
    const vat = total - (subtotal - couponDiscount + shipping);
    const status = i < 4 ? 'pending'
                 : i < 8 ? 'paid'
                 : i < 12 ? 'processing'
                 : i < 16 ? 'shipped'
                 : i < 22 ? 'completed'
                 : i < 24 ? 'cancelled'
                 : i < 26 ? 'refunded'
                 : STATUSES[i % STATUSES.length];
    return {
      id: 'o' + (10240 + i),
      number: '#' + (10240 + i),
      customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone },
      shipTo: { name: customer.name, address: customer.address, phone: customer.phone, city: customer.city },
      billTo: { name: customer.name, address: customer.address, phone: customer.phone, city: customer.city },
      items,
      subtotal,
      couponDiscount,
      couponCode: couponDiscount ? 'WELCOME10' : null,
      shipping,
      vat,
      total,
      status,
      paymentStatus: ['paid','processing','shipped','completed','refunded'].includes(status) ? 'paid' : (status==='cancelled'?'cancelled':'pending'),
      paymentMethod: ['ויזה ··· 4421','מאסטרקארד ··· 1184','PayPal','ביט'][i % 4],
      fulfillmentStatus: ['shipped','completed'].includes(status) ? 'נשלח' : (status==='ready'?'מוכן':'לא נשלח'),
      tracking: ['shipped','completed'].includes(status) ? 'IL' + (10000000 + i*73).toString() : null,
      notesCustomer: i % 9 === 0 ? 'אם אפשר אריזת מתנה' : '',
      notesInternal: '',
      timeline: [
        { type:'created', at: daysAgo(i*2+1), msg:'ההזמנה נוצרה' },
        ...(status !== 'pending' ? [{ type:'paid', at: daysAgo(i*2+1), msg:'תשלום אושר' }] : []),
        ...(['processing','shipped','completed','refunded'].includes(status) ? [{ type:'processing', at: daysAgo(i*2), msg:'הזמנה נכנסה להכנה' }] : []),
        ...(['shipped','completed'].includes(status) ? [{ type:'shipped', at: daysAgo(Math.max(0,i*2-1)), msg:'הזמנה נשלחה · IL'+(10000000+i*73) }] : []),
        ...(status === 'completed' ? [{ type:'completed', at: daysAgo(Math.max(0,i*2-2)), msg:'הזמנה הושלמה' }] : []),
        ...(status === 'refunded'  ? [{ type:'refunded',  at: daysAgo(Math.max(0,i*2-1)), msg:'הוחזר תשלום מלא' }] : []),
        ...(status === 'cancelled' ? [{ type:'cancelled', at: daysAgo(Math.max(0,i*2-1)), msg:'הזמנה בוטלה' }] : []),
      ],
      created: daysAgo(i*2+1),
      updated: daysAgo(i*2),
    };
  });
}

// ────────────────────────────────────────────────────────────────────
// Coupons
// ────────────────────────────────────────────────────────────────────
const seedCoupons = () => ([
  { id:'c1', code:'WELCOME10',    type:'percent', value:10,  minOrder:200,  maxDiscount:null, usage:147, usageLimit:null, perCustomer:1, starts:daysAgo(90),  ends:daysAgo(-30), active:true,  scope:'all',           description:'10% הנחה ברכישה ראשונה', firstOrderOnly:true,  auto:false, freeShipping:false },
  { id:'c2', code:'SUMMER25',     type:'percent', value:25,  minOrder:1000, maxDiscount:500,  usage:62,  usageLimit:200,  perCustomer:1, starts:daysAgo(15),  ends:daysAgo(-15), active:true,  scope:'collection:sale', description:'מבצע קיץ — קולקציית מבצעים', firstOrderOnly:false, auto:false, freeShipping:false },
  { id:'c3', code:'FREESHIP',     type:'shipping',value:0,   minOrder:400,  maxDiscount:null, usage:312, usageLimit:null, perCustomer:null, starts:daysAgo(180), ends:null,         active:true,  scope:'all',           description:'משלוח חינם מעל ₪400',       firstOrderOnly:false, auto:true,  freeShipping:true },
  { id:'c4', code:'DESIGNER100',  type:'amount',  value:100, minOrder:500,  maxDiscount:null, usage:24,  usageLimit:100,  perCustomer:2, starts:daysAgo(60),  ends:daysAgo(-7),  active:true,  scope:'category:tables', description:'₪100 הנחה על מנורות שולחן', firstOrderOnly:false, auto:false, freeShipping:false },
  { id:'c5', code:'NEWSLETTER15', type:'percent', value:15,  minOrder:0,    maxDiscount:300,  usage:88,  usageLimit:null, perCustomer:1, starts:daysAgo(45),  ends:daysAgo(-60), active:true,  scope:'all',           description:'15% למנויי ניוזלטר',         firstOrderOnly:false, auto:false, freeShipping:false },
  { id:'c6', code:'VIP20',        type:'percent', value:20,  minOrder:2000, maxDiscount:1000, usage:8,   usageLimit:50,   perCustomer:3, starts:daysAgo(30),  ends:daysAgo(-90), active:false, scope:'all',           description:'הנחת VIP',                   firstOrderOnly:false, auto:false, freeShipping:false },
]);

// ────────────────────────────────────────────────────────────────────
// Abandoned carts
// ────────────────────────────────────────────────────────────────────
function seedAbandoned(products, customers) {
  return Array.from({length: 11}, (_, i) => {
    const customer = i % 3 === 0 ? null : customers[(i*5) % customers.length];
    const itemsCount = 1 + (i % 2);
    const items = Array.from({length: itemsCount}, (_, j) => {
      const p = products[(i*11 + j*3) % products.length];
      return { id: uid(), productId: p.id, title: p.title, brand: p.brand, qty: 1, price: p.price, tone: p.tone };
    });
    const value = items.reduce((s,it)=>s+it.price*it.qty,0);
    return {
      id: 'ab' + (200 + i),
      customer,
      email: customer?.email || (i % 2 === 0 ? `guest${i}@example.com` : null),
      phone: customer?.phone || null,
      items,
      value,
      status: ['active','sent','sent','active','recovered','active','active','sent','active','recovered','active'][i],
      lastActivity: minutesAgo(15 + i*47),
      recoveryCoupon: i % 3 === 0 ? 'RECOVER10' : null,
    };
  });
}

// ────────────────────────────────────────────────────────────────────
// Email templates
// ────────────────────────────────────────────────────────────────────
const seedEmails = () => ([
  { id:'e1', key:'order_confirmation', name:'אישור הזמנה',           subject:'תודה על ההזמנה {{order_number}}',          preview:'קיבלנו את ההזמנה שלך', active:true, body:'שלום {{customer_name}},\n\nתודה שבחרת באוראלוקס! ההזמנה {{order_number}} בסך {{order_total}} התקבלה ועוברת לטיפול.\n\nצוות אוראלוקס' },
  { id:'e2', key:'payment_received',   name:'תשלום התקבל',           subject:'התשלום עבור הזמנה {{order_number}} אושר',    preview:'התשלום אושר בהצלחה',  active:true, body:'שלום {{customer_name}},\n\nאישרנו את התשלום על הזמנתך {{order_number}}.\n\nהזמנה תיכנס להכנה תוך 24 שעות.' },
  { id:'e3', key:'order_shipped',      name:'הזמנה נשלחה',           subject:'ההזמנה שלך {{order_number}} בדרך',          preview:'נשלחה מהמחסן',         active:true, body:'שלום {{customer_name}},\n\nההזמנה שלך נשלחה. מספר מעקב: {{tracking_number}}.\n\nתודה!' },
  { id:'e4', key:'order_completed',    name:'הזמנה הושלמה',          subject:'ההזמנה {{order_number}} הגיעה',             preview:'איך היתה החוויה?',     active:true, body:'שלום {{customer_name}},\n\nהזמנתך הגיעה. נשמח לחוות דעת.' },
  { id:'e5', key:'order_cancelled',    name:'הזמנה בוטלה',           subject:'ההזמנה {{order_number}} בוטלה',             preview:'הזמנה בוטלה',          active:true, body:'שלום {{customer_name}},\n\nההזמנה בוטלה כפי שביקשת. נתראה בקרוב.' },
  { id:'e6', key:'refund',             name:'החזר תשלום',            subject:'בוצע החזר עבור {{order_number}}',           preview:'התשלום הוחזר',         active:true, body:'שלום {{customer_name}},\n\nהחזר על סך {{order_total}} בוצע ויוחזר תוך 3-7 ימי עסקים.' },
  { id:'e7', key:'abandoned_cart',     name:'התראת סל ננטש',        subject:'שכחת משהו ב{{store_name}}',                 preview:'הסל ממתין לך',         active:true, body:'שלום {{customer_name}},\n\nשמרנו לך את {{product_name}} בסל. השתמש בקופון {{coupon_code}} לקבלת הנחה.' },
  { id:'e8', key:'welcome',            name:'ברוכים הבאים',          subject:'ברוכים הבאים ל{{store_name}}',              preview:'10% מתנה בהזמנה ראשונה',active:true, body:'שלום {{customer_name}},\n\nתודה שהצטרפת. קופון {{coupon_code}} מחכה לך.' },
  { id:'e9', key:'coupon',             name:'קופון אישי',            subject:'קופון מיוחד בשבילך — {{coupon_code}}',       preview:'מתנה ממנו',            active:false, body:'שלום {{customer_name}},\n\nרצינו להגיד תודה. השתמש בקוד {{coupon_code}} בקופה.' },
  { id:'e10',key:'marketing',          name:'דיוור שיווקי',          subject:'הקולקציה החדשה הגיעה',                       preview:'מנורות חדשות בקטלוג',  active:false, body:'שלום {{customer_name}},\n\nהקולקציה החדשה ב{{store_name}} ממתינה לך.' },
]);

// ────────────────────────────────────────────────────────────────────
// CMS pages
// ────────────────────────────────────────────────────────────────────
const seedCmsPages = () => ([
  {
    id:'home', title:'דף הבית', slug:'/', status:'published', editor:'רות כהן', updated: daysAgo(2),
    seoTitle:'אוראלוקס · תאורת מעצבים מקורית', seoDesc:'מנורות איקוניות בהיסטוריה של העיצוב', featuredImage:'cream',
    blocks: [
      { id: uid(), type:'hero',       data:{ title:'אוראלוקס.', subtitle:'מנורות איקוניות בהיסטוריה של העיצוב', eyebrow:'פריטים נדירים והוצאות מחודשות', ctaLabel:'קנו עכשיו', ctaHref:'#/shop', image:'bone' } },
      { id: uid(), type:'banner',     data:{ text:'משלוח חינם מעל ₪400 · אחריות 5 שנים · החזרה תוך 30 יום' } },
      { id: uid(), type:'collection', data:{ title:'אייקונים נבחרים', collectionId:'featured' } },
      { id: uid(), type:'imagetext',  data:{ title:'בואלום', body:'מנורת בואלום של אחים קסטיליוני נחשבת לחלום חזוני ולמבשרת של עידן התאורה המודרני.', image:'ink', layout:'right' } },
      { id: uid(), type:'carousel',   data:{ title:'חדש בקטלוג', collectionId:'new' } },
      { id: uid(), type:'cta',        data:{ title:'הצטרפו לניוזלטר', body:'10% הנחה בהזמנה ראשונה', ctaLabel:'הצטרפו', ctaHref:'#/signup' } },
    ],
  },
  { id:'about',   title:'אודות',           slug:'/about',   status:'published', editor:'רות כהן',    updated: daysAgo(12), seoTitle:'אודות · אוראלוקס',  seoDesc:'הסיפור שלנו', featuredImage:'sand', blocks:[
    { id: uid(), type:'hero',  data:{ title:'הסיפור שלנו', subtitle:'תאורה היא ראשית הסיפור של חלל', eyebrow:'אודות', image:'sand' } },
    { id: uid(), type:'text',  data:{ body:'אוראלוקס הוקמה מתוך אהבה לאייקונים של עיצוב התאורה במאה האחרונה.' } },
  ]},
  { id:'contact', title:'צור קשר',         slug:'/contact', status:'published', editor:'דניאל לוי',  updated: daysAgo(20), seoTitle:'צור קשר',           seoDesc:'יצירת קשר', featuredImage:'cream', blocks:[
    { id: uid(), type:'hero', data:{ title:'נדבר?', eyebrow:'צור קשר', subtitle:'נשמח לעזור.' } },
    { id: uid(), type:'text', data:{ body:'טלפון: 03-1234567\nאימייל: hello@auralux.co.il\nשעות פתיחה: א׳-ה׳ 9-19' } },
  ]},
  { id:'faq',     title:'שאלות נפוצות',    slug:'/faq',     status:'published', editor:'מיכל מאיר', updated: daysAgo(5),  seoTitle:'שאלות נפוצות',       seoDesc:'תשובות לשאלות', featuredImage:'bone', blocks:[
    { id: uid(), type:'hero', data:{ title:'שאלות נפוצות', eyebrow:'שירות' } },
    { id: uid(), type:'faq',  data:{ items:[
      { q:'תוך כמה זמן מגיע המשלוח?', a:'2-5 ימי עסקים.' },
      { q:'מה מדיניות ההחזרה?',         a:'החזרה תוך 30 יום באריזה מקורית.' },
      { q:'האם המוצרים מקוריים?',       a:'כן, ייבוא ישיר מהיצרנים.' },
      { q:'איזו אחריות יש?',            a:'אחריות יצרן 5 שנים.' },
    ]} },
  ]},
  { id:'shipping',title:'משלוחים והחזרות',slug:'/shipping',status:'published', editor:'דניאל לוי',  updated: daysAgo(40), seoTitle:'משלוחים והחזרות', seoDesc:'מדיניות משלוחים', featuredImage:'sand', blocks:[
    { id: uid(), type:'text', data:{ body:'משלוחים והחזרות — פירוט מלא.' } },
  ]},
  { id:'terms',   title:'תקנון',           slug:'/terms',   status:'published', editor:'רות כהן',    updated: daysAgo(60), seoTitle:'תקנון',             seoDesc:'תקנון השימוש', featuredImage:'cream', blocks:[
    { id: uid(), type:'text', data:{ body:'תקנון השימוש באתר.' } },
  ]},
  { id:'privacy', title:'מדיניות פרטיות',  slug:'/privacy', status:'published', editor:'רות כהן',    updated: daysAgo(60), seoTitle:'מדיניות פרטיות',    seoDesc:'מדיניות הפרטיות', featuredImage:'bone', blocks:[
    { id: uid(), type:'text', data:{ body:'מדיניות הפרטיות שלנו.' } },
  ]},
  { id:'access',  title:'הצהרת נגישות',    slug:'/access',  status:'draft',     editor:'רות כהן',    updated: daysAgo(2),  seoTitle:'נגישות',            seoDesc:'הצהרת נגישות', featuredImage:'sand', blocks:[] },
  { id:'journal-1',title:'בואלום — מנורה כחלום',slug:'/journal/boalum',status:'published',editor:'מיכל מאיר',updated:daysAgo(8), seoTitle:'בואלום — מנורה כחלום',seoDesc:'הסיפור של בואלום',featuredImage:'ink', blocks:[
    { id: uid(), type:'hero', data:{ title:'בואלום', subtitle:'חלום חזוני שמבשר עידן', image:'ink' } },
    { id: uid(), type:'text', data:{ body:'מנורת בואלום של ליביו קסטיליוני וג׳נפרנקו פראטיני משנות השבעים.' } },
  ]},
]);

// ────────────────────────────────────────────────────────────────────
// Menus
// ────────────────────────────────────────────────────────────────────
const seedMenus = () => ({
  header: [
    { id: uid(), label:'חנות', href:'#/shop', children:[
      { id: uid(), label:'מנורות שולחן',  href:'#/shop?type=tables' },
      { id: uid(), label:'ניידות',         href:'#/shop?type=portable' },
      { id: uid(), label:'מנורות עמידה',  href:'#/shop?type=floor' },
      { id: uid(), label:'תליות',          href:'#/shop?type=pendant' },
    ]},
    { id: uid(), label:'מגזין',  href:'#/journal',  children:[] },
    { id: uid(), label:'אודות',  href:'#/about',    children:[] },
    { id: uid(), label:'צור קשר',href:'#/contact',  children:[] },
  ],
  footer: [
    { id: uid(), label:'אודות',            href:'#/about',    children:[] },
    { id: uid(), label:'צור קשר',          href:'#/contact',  children:[] },
    { id: uid(), label:'תקנון',            href:'#/terms',    children:[] },
    { id: uid(), label:'משלוחים והחזרות',  href:'#/shipping', children:[] },
  ],
});

// ────────────────────────────────────────────────────────────────────
// Settings
// ────────────────────────────────────────────────────────────────────
const seedSettings = () => ({
  name: 'אוראלוקס',
  email: 'hello@auralux.co.il',
  phone: '03-1234567',
  whatsapp: '054-1234567',
  address: 'רחוב המעיין 14, תל אביב',
  currency: 'NIS',
  vat: 17,
  freeShipFrom: 400,
  shipping: 39,
  emailFrom: 'orders@auralux.co.il',
  emailFromName: 'אוראלוקס',
  social: { instagram:'auralux.lights', facebook:'aluralux', tiktok:'' },
  seoTitle: 'אוראלוקס · תאורת מעצבים',
  seoDesc: 'מנורות איקוניות בהיסטוריה של העיצוב',
  logoTone: 'cream',
});

// ────────────────────────────────────────────────────────────────────
// Admin users & roles
// ────────────────────────────────────────────────────────────────────
const seedAdmins = () => ([
  { id:'u1', name:'רות כהן',     email:'ruth@auralux.co.il',    role:'בעלים',        lastSeen: minutesAgo(2),   active:true  },
  { id:'u2', name:'דניאל לוי',   email:'daniel@auralux.co.il',  role:'מנהל',         lastSeen: minutesAgo(43),  active:true  },
  { id:'u3', name:'מיכל מאיר',   email:'michal@auralux.co.il',  role:'עורך תוכן',    lastSeen: daysAgo(2),      active:true  },
  { id:'u4', name:'יואב פרץ',     email:'yoav@auralux.co.il',    role:'שירות לקוחות',lastSeen: minutesAgo(180), active:true  },
  { id:'u5', name:'תמר אזולאי',  email:'tamar@auralux.co.il',   role:'מנהלת מלאי',   lastSeen: daysAgo(14),     active:false },
]);

const ROLES = [
  { id:'owner',   name:'בעלים',         description:'גישה מלאה לכל המערכת',           perms:'*' },
  { id:'admin',   name:'מנהל',          description:'ניהול כל המודולים פרט להגדרות חשבון',perms:['products','orders','customers','coupons','cms','reports','media','settings'] },
  { id:'manager', name:'מנהל מלאי',     description:'ניהול מוצרים ומלאי בלבד',         perms:['products','reports','media'] },
  { id:'editor',  name:'עורך תוכן',     description:'CMS ומדיה',                       perms:['cms','media'] },
  { id:'support', name:'שירות לקוחות',  description:'הזמנות ולקוחות',                  perms:['orders','customers','abandoned'] },
];

// ────────────────────────────────────────────────────────────────────
// Media library
// ────────────────────────────────────────────────────────────────────
function seedMedia(products) {
  const tones = ['cream','bone','sand','ink'];
  const files = [];
  products.forEach((p, i) => {
    p.images.forEach((img, j) => {
      files.push({
        id: img.id,
        filename: `${p.id}-${j+1}.jpg`,
        type: 'image',
        size: 240 + (i*j) % 800,
        tone: img.tone,
        label: img.label,
        usedIn: [{ kind:'product', id:p.id, title:p.title }],
        uploaded: daysAgo(i+j),
      });
    });
  });
  files.push(...['hero','lifestyle-1','lifestyle-2','journal','aboutus'].map((n,i)=>({
    id: 'm-'+n, filename: n+'.jpg', type:'image', size: 800 + i*120, tone: tones[i%4], label: n.toUpperCase(),
    usedIn: [{ kind:'page', id:'home', title:'דף הבית' }],
    uploaded: daysAgo(30+i*4),
  })));
  files.push({ id:'m-pdf', filename:'catalog-2026.pdf', type:'pdf', size:4800, tone:'cream', label:'CATALOG', usedIn:[{kind:'page',id:'home',title:'דף הבית'}], uploaded: daysAgo(8) });
  return files;
}

// ────────────────────────────────────────────────────────────────────
// Build initial DB
// ────────────────────────────────────────────────────────────────────
function buildSeed() {
  const products  = seedProducts();
  const categories = seedCategories();
  const collections = seedCollections();
  // recompute counts
  categories.forEach(c => c.count = products.filter(p => p.category === c.name).length);
  collections.forEach(c => c.count = products.filter(p => p.collection === c.name).length);
  const customers = seedCustomers();
  const orders    = seedOrders(products, customers);
  const coupons   = seedCoupons();
  const abandoned = seedAbandoned(products, customers);
  const emails    = seedEmails();
  const cms       = seedCmsPages();
  const menus     = seedMenus();
  const settings  = seedSettings();
  const admins    = seedAdmins();
  const media     = seedMedia(products);
  const notifications = [
    { id: uid(), kind:'order',   msg:'הזמנה חדשה #10277',         at: minutesAgo(4),  read:false },
    { id: uid(), kind:'cart',    msg:'סל ננטש · ₪3,890 · לפני 12ד׳',at: minutesAgo(12), read:false },
    { id: uid(), kind:'stock',   msg:'מלאי נמוך · נסינו (3 ביחידה)', at: minutesAgo(45), read:false },
    { id: uid(), kind:'order',   msg:'הזמנה #10275 שולמה',         at: minutesAgo(120),read:true  },
    { id: uid(), kind:'customer',msg:'לקוח חדש · אורי גרינברג',      at: minutesAgo(220),read:true  },
  ];
  const activityLog = [
    { id: uid(), at: minutesAgo(8),  user:'רות כהן',   action:'עדכנה',  target:'מוצר · ארקו' },
    { id: uid(), at: minutesAgo(35), user:'דניאל לוי', action:'יצר',    target:'קופון · SUMMER25' },
    { id: uid(), at: minutesAgo(120),user:'מיכל מאיר',action:'פרסמה',  target:'דף · בואלום' },
    { id: uid(), at: minutesAgo(360),user:'יואב פרץ', action:'סימן כנשלחה', target:'הזמנה · #10269' },
    { id: uid(), at: daysAgo(2),     user:'רות כהן',   action:'מחקה',   target:'תגית · ישן' },
  ];

  return { products, categories, collections, customers, orders, coupons, abandoned, emails, cms, menus, settings, admins, media, notifications, activityLog };
}

// ────────────────────────────────────────────────────────────────────
// In-memory store with React subscription
// ────────────────────────────────────────────────────────────────────
let DB = (() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // If catalog changed since seed, top up products. (Simple guard.)
      if (parsed.products && parsed.products.length === CATALOG.length) return parsed;
    }
  } catch (e) {}
  const seed = buildSeed();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(seed)); } catch {}
  return seed;
})();

const subscribers = new Set();
function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(DB)); } catch {}
  subscribers.forEach(fn => fn());
}

function update(mutate) {
  mutate(DB);
  persist();
}

function useDB(selector = (d)=>d) {
  const [, force] = React.useReducer(x => x + 1, 0);
  React.useEffect(() => {
    subscribers.add(force);
    return () => subscribers.delete(force);
  }, []);
  return selector(DB);
}

function resetDB() {
  DB = buildSeed();
  persist();
}

// Status pill colors
const ORDER_STATUS_TONE = {
  pending:'warn', paid:'info', processing:'info', ready:'info',
  shipped:'info', completed:'positive', cancelled:'muted', refunded:'muted', failed:'negative',
};
const PRODUCT_STATUS = { active:'פעיל', draft:'טיוטה', archived:'בארכיון', oos:'אזל מהמלאי' };
const PRODUCT_STATUS_TONE = { active:'positive', draft:'muted', archived:'muted', oos:'warn' };

Object.assign(window, {
  DB, update, useDB, resetDB,
  uid, daysAgo, minutesAgo, fmtNIS, fmtDate, fmtDateTime, relTime,
  STATUSES, STATUS_LABELS, ORDER_STATUS_TONE, PRODUCT_STATUS, PRODUCT_STATUS_TONE, ROLES,
});
