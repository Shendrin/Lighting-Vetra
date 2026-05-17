// AURALUX — page sections. RTL Hebrew.
// Builds an editorial lighting-shop landing page.

const { useState, useEffect, useRef, useMemo } = React;

// ============================================================
// HEADER
// ============================================================
function Header({ cartCount, onSearch, onCart, onMenu, route }) {
  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 40,
      background: 'var(--bg)',
      borderBottom: '1px solid var(--rule-soft)',
    }}>
      <div style={{
        maxWidth: 1440, margin: '0 auto',
        padding: '20px 56px',
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr',
        alignItems: 'center',
        gap: 48,
      }}>
        <a href="#/" style={{
          fontFamily: "'Frank Ruhl Libre', serif",
          fontWeight: 700, fontSize: 22, letterSpacing: '-0.01em',
          lineHeight: 1,
        }}>
          אוראלוקס<span style={{color:'var(--brand)'}}>.</span>
        </a>

        <nav style={{
          display: 'flex', gap: 36,
          fontSize: 14, fontWeight: 400,
        }}>
          <button onClick={onMenu} style={{
            fontWeight: route === 'shop' || route === 'product' ? 500 : 400,
            color: route === 'shop' || route === 'product' ? 'var(--brand)' : 'inherit',
          }}>חנות</button>
          <a href="#/journal">מגזין</a>
          <a href="#/about">אודות</a>
          <a href="#/contact">צור קשר</a>
        </nav>

        <div style={{
          display: 'flex', gap: 28,
          fontSize: 14,
          justifySelf: 'start',
        }}>
          <button onClick={onSearch}>חיפוש</button>
          <a href="#/cart" onClick={(e)=>{ if (onCart) { /* allow nav */ } }} style={{
            color: route === 'cart' ? 'var(--brand)' : 'inherit',
            fontWeight: route === 'cart' ? 500 : 400,
          }}>
            סל<span style={{color:'var(--muted)'}}>({cartCount})</span>
          </a>
        </div>
      </div>
    </header>
  );
}

// ============================================================
// HERO
// ============================================================
function Hero({ accent }) {
  return (
    <section style={{
      background: 'var(--brand)',
      color: 'var(--brand-ink)',
      padding: '64px 56px 80px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        maxWidth: 1440, margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: 24,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 40,
          marginTop: 24,
        }}>
          <div style={{ maxWidth: 360, fontSize: 28, lineHeight: 1.15, fontWeight: 300 }}>
            מנורות איקוניות<br/>בהיסטוריה<br/>של העיצוב
          </div>

          {/* The big wordmark */}
          <h1 data-headline style={{
            margin: 0,
            fontFamily: "'Frank Ruhl Libre', serif",
            fontWeight: 700,
            fontSize: 'clamp(140px, 18vw, 280px)',
            lineHeight: 0.88,
            letterSpacing: '-0.04em',
            textAlign: 'center',
            flex: '0 1 auto',
          }}>
            אוראלוקס<span style={{color:'rgba(245,241,234,0.55)'}}>.</span>
          </h1>

          <div style={{ width: 260, flexShrink: 0 }}>
            <Placeholder label="HERO · מנורת שולחן" sub="3:4" ratio="3/4" tone="bone" />
            <a href="#/shop" style={{
              display: 'inline-block',
              marginTop: 16,
              fontSize: 14,
              borderBottom: '1px solid currentColor',
              paddingBottom: 2,
            }}>קנו עכשיו</a>
          </div>
        </div>

        <div style={{
          fontSize: 14, lineHeight: 1.5, opacity: 0.85,
          marginTop: 12,
          fontWeight: 300,
        }}>
          פריטים נדירים והוצאות מחודשות,<br/>
          הזמינו אייקוני עיצוב לביתכם.
        </div>
      </div>
    </section>
  );
}

// ============================================================
// MARQUEE — running text strip
// ============================================================
function Marquee() {
  const items = ['משלוח חינם מעל ₪400', 'אחריות יצרן 5 שנים', 'התקנה מקצועית', 'תשלום עד 12 תשלומים', 'החזרה תוך 30 יום', 'מקוריות מובטחת'];
  const row = [...items, ...items, ...items];
  return (
    <div style={{
      borderBottom: '1px solid var(--rule-soft)',
      padding: '14px 0',
      overflow: 'hidden',
      direction: 'ltr',
    }}>
      <div style={{
        display: 'flex', gap: 56,
        animation: 'marquee 40s linear infinite',
        whiteSpace: 'nowrap',
        fontSize: 13,
        color: 'var(--muted)',
      }}>
        {row.map((t,i)=>(
          <span key={i} style={{display:'inline-flex',gap:56,alignItems:'center'}} dir="rtl">
            {t}
            <span style={{color:'var(--brand)'}}>✦</span>
          </span>
        ))}
      </div>
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(33.333%); }
        }
      `}</style>
    </div>
  );
}

// ============================================================
// BRANDS BLOCK — big inline list
// ============================================================
function Brands() {
  const brands = [
    'אנגלפויז','ארטמיד','אסטפ','גובי','דניש קראפט',
    'וויטרה','ורפן','טום דיקסון','לואי פולסן','פוסקריני',
    'פלוס','פונטנהארטה','אוֹלוּצֶ׳ה','מארסט','אנד-טרדישן',
  ];
  return (
    <section style={{ padding: '96px 56px 64px' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '160px 1fr',
          gap: 80,
          alignItems: 'start',
        }}>
          <div style={{ color: 'var(--brand)', fontSize: 14 }}>מותגים</div>
          <div style={{
            color: 'var(--brand)',
            fontSize: 'clamp(28px, 3vw, 44px)',
            lineHeight: 1.15,
            fontWeight: 400,
            letterSpacing: '-0.01em',
          }}>
            {brands.map((b,i)=>(
              <span key={i}>
                <a href="#brand" style={{
                  borderBottom: '1px solid transparent',
                  transition: 'border-color .2s',
                }}
                onMouseEnter={e=>e.currentTarget.style.borderColor='currentColor'}
                onMouseLeave={e=>e.currentTarget.style.borderColor='transparent'}
                >{b}</a>
                {i < brands.length-1 && <span style={{opacity:0.45}}>, </span>}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// PRODUCT CARDS + CAROUSEL
// ============================================================
const FEATURED = [
  { brand: 'ארטמיד',    name: 'מנורת שולחן נסינו',     price: '₪890',   tone: 'bone' },
  { brand: 'פלוס',      name: 'טאצ׳יה מנורת שולחן',     price: '₪4,490', tone: 'cream' },
  { brand: 'פלוס',      name: 'מנורת רצפה ארקו',        price: '₪10,480',tone: 'cream' },
  { brand: 'גובי',      name: 'מנורת תלייה ספוטניק',   price: '₪3,240', tone: 'bone' },
  { brand: 'לואי פולסן',name: 'PH 5 מנורת תלייה',       price: '₪2,790', tone: 'cream' },
  { brand: 'אנגלפויז',  name: 'מנורת שולחן 1227',       price: '₪1,180', tone: 'sand' },
];

const NEW_PRODUCTS = [
  { brand: 'אנד-טרדישן',name: 'מונטרה JH42',            price: '₪2,196', tone: 'cream' },
  { brand: 'אנד-טרדישן',name: 'סטאגו JH27',             price: '₪548',   tone: 'bone' },
  { brand: 'אסטבלישד',  name: 'פיליגרנה',                price: '₪4,560', tone: 'cream' },
  { brand: 'פלוס',      name: 'בילבוקה',                price: '₪1,120', tone: 'cream' },
  { brand: 'ורפן',      name: 'ריפלקט',                  price: '₪2,160', tone: 'sand' },
  { brand: 'אסטפ',      name: 'דגם 548',                 price: '₪5,712', tone: 'cream' },
];

function ProductCard({ p, onAdd, onOpen, idx }) {
  const [hover, setHover] = useState(false);
  return (
    <article
      onMouseEnter={()=>setHover(true)}
      onMouseLeave={()=>setHover(false)}
      style={{ width: 280, flexShrink: 0 }}
    >
      <div style={{ position: 'relative', cursor:'pointer' }} onClick={()=>onOpen && onOpen(p)}>
        <Placeholder
          label={`${p.brand}`}
          sub={`#${String(idx+1).padStart(2,'0')}`}
          ratio="1 / 1.05"
          tone={p.tone}
        />
        <button
          onClick={(e)=>{e.stopPropagation(); onAdd(p);}}
          style={{
            position:'absolute', bottom:12, right:12,
            background:'var(--ink)', color:'var(--bg)',
            padding:'8px 14px', fontSize:12,
            borderRadius: 999,
            opacity: hover ? 1 : 0,
            transform: hover ? 'translateY(0)' : 'translateY(4px)',
            transition:'all .25s ease',
          }}
        >הוספה לסל +</button>
      </div>
      <div style={{ marginTop: 16, fontSize: 12, color: 'var(--muted)' }}>{p.brand}</div>
      <div style={{ marginTop: 4, fontSize: 15 }}>{p.name}</div>
      <div style={{ marginTop: 6, fontSize: 14, color: 'var(--brand)' }}>{p.price}</div>
    </article>
  );
}

function ProductRow({ eyebrow, products, onAdd, onOpen }) {
  const trackRef = useRef(null);
  const scroll = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    // RTL: positive scrollLeft moves the other way visually; account for sign.
    el.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };
  return (
    <section style={{ padding: '40px 56px 64px' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto' }}>
        <div style={{
          display:'flex', justifyContent:'space-between', alignItems:'flex-end',
          marginBottom: 24,
        }}>
          <div style={{ display:'flex', gap:48, alignItems:'baseline' }}>
            <h3 style={{
              margin:0, color:'var(--brand)', fontSize:14, fontWeight:500,
            }}>{eyebrow}</h3>
            <a href="#/shop" style={{
              fontSize:13, color:'var(--brand)',
              borderBottom:'1px solid currentColor', paddingBottom:1,
            }}>כל המוצרים</a>
          </div>
          <div style={{ display:'flex', gap:14 }}>
            <button onClick={()=>scroll(1)} aria-label="הקודם" style={ArrowBtn}>
              <svg width="20" height="14" viewBox="0 0 20 14" fill="none"><path d="M19 7H1M1 7L7 1M1 7L7 13" stroke="currentColor" strokeWidth="1.2"/></svg>
            </button>
            <button onClick={()=>scroll(-1)} aria-label="הבא" style={ArrowBtn}>
              <svg width="20" height="14" viewBox="0 0 20 14" fill="none" style={{transform:'scaleX(-1)'}}><path d="M19 7H1M1 7L7 1M1 7L7 13" stroke="currentColor" strokeWidth="1.2"/></svg>
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          style={{
            display:'flex', gap:24,
            overflowX:'auto', scrollSnapType:'x mandatory',
            scrollbarWidth:'none', paddingBottom: 4,
          }}
          onWheel={(e)=>{
            // allow horizontal trackpad scroll naturally; no override
          }}
        >
          <style>{`section [class] ::-webkit-scrollbar{display:none}`}</style>
          {products.map((p,i)=>(
            <div key={i} style={{scrollSnapAlign:'start'}}>
              <ProductCard p={p} onAdd={onAdd} onOpen={onOpen} idx={i} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const ArrowBtn = {
  width: 44, height: 44, borderRadius: 999,
  border: '1px solid var(--rule)',
  display:'inline-flex', alignItems:'center', justifyContent:'center',
  color: 'var(--ink)',
  transition: 'background .2s, color .2s',
};

// ============================================================
// CATEGORIES — massive type
// ============================================================
function Categories() {
  const cats = [
    { label: 'מנורות שולחן',  style: 'plain' },
    { label: 'ניידות',         style: 'italic' },
    { label: 'מנורות עמידה',  style: 'plain' },
    { label: 'תליות',          style: 'plain' },
    { label: 'מנורות קיר',     style: 'plain' },
    { label: 'נורות',          style: 'plain' },
  ];
  const [hover, setHover] = useState(null);
  const preview = [
    { tone:'sand', label:'TABLE · שולחן' },
    { tone:'cream', label:'PORTABLE · ניידת' },
    { tone:'bone', label:'FLOOR · עמידה' },
    { tone:'sand', label:'PENDANT · תלייה' },
    { tone:'cream', label:'WALL · קיר' },
    { tone:'bone', label:'BULB · נורה' },
  ];
  return (
    <section style={{ padding:'80px 56px 96px' }}>
      <div style={{ maxWidth: 1440, margin:'0 auto' }}>
        <div style={{
          display:'grid', gridTemplateColumns:'1fr 360px',
          gap: 80, alignItems:'start',
        }}>
          <div>
            <div style={{ color:'var(--brand)', fontSize:14, marginBottom: 32 }}>קטגוריות</div>
            <ul style={{ listStyle:'none', padding:0, margin:0 }}>
              {cats.map((c,i)=>(
                <li key={i}
                  onMouseEnter={()=>setHover(i)}
                  onMouseLeave={()=>setHover(null)}
                  style={{
                    color:'var(--brand)',
                    fontSize:'clamp(48px, 6.5vw, 96px)',
                    lineHeight: 1.05,
                    letterSpacing:'-0.02em',
                    fontStyle: c.style === 'italic' ? 'italic' : 'normal',
                    fontWeight: 400,
                    cursor:'pointer',
                    opacity: hover === null || hover === i ? 1 : 0.35,
                    transition: 'opacity .25s',
                    fontFamily: c.style === 'italic' ? "'Frank Ruhl Libre', serif" : 'Heebo',
                  }}
                >
                  <a href={`#/shop?type=${encodeURIComponent(c.label)}`}>{c.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div style={{ position:'sticky', top: 120, marginTop: 60 }}>
            <Placeholder
              label={preview[hover ?? 0].label}
              sub="CATEGORY"
              ratio="4/5"
              tone={preview[hover ?? 0].tone}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// EDITORIAL — design icons callout (image + text)
// ============================================================
function DesignIconsBlock() {
  return (
    <section style={{ padding:'40px 56px 96px' }}>
      <div style={{
        maxWidth: 1440, margin:'0 auto',
        background: '#EFE9DD',
        display:'grid',
        gridTemplateColumns:'1fr 1.4fr',
      }}>
        <div style={{ padding:'48px', display:'flex', flexDirection:'column', justifyContent:'space-between' }}>
          <div style={{ color:'var(--brand)', fontSize:14 }}>אייקוני עיצוב</div>
          <div>
            <h3 style={{
              margin:0,
              fontFamily:"'Frank Ruhl Libre', serif",
              fontWeight:500, fontSize: 'clamp(36px, 3.4vw, 52px)',
              letterSpacing:'-0.01em',
              color:'var(--brand)',
              lineHeight: 1.05,
            }}>בּוֹאלוּם</h3>
            <p style={{
              maxWidth: 380, marginTop: 20,
              fontSize:14, lineHeight: 1.6,
              color:'var(--ink)', opacity:0.75,
            }}>
              מנורת בואלום, פרי תכנונם של ליביו קסטיליוני וג׳נפרנקו פראטיני בשנות השבעים,
              נחשבת בכל היבט לחלום חזוני ולמבשרת של עידן התאורה המודרני.
            </p>
          </div>
        </div>
        <div style={{ position:'relative' }}>
          <Placeholder
            label="EDITORIAL · אווירה"
            sub="16:10"
            ratio="16/10"
            tone="ink"
            style={{ height:'100%' }}
          />
          <a href="#/shop" style={{
            position:'absolute', top: '50%', right: '8%',
            transform:'translateY(-50%)',
            color:'var(--brand)', fontSize: 18,
            borderBottom:'1px solid currentColor', paddingBottom:2,
          }}>חנות</a>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// ICONIC BRANDS — split title list
// ============================================================
function IconicBrands() {
  const list = ['ארטמיד','פלוס','אנגלפויז','פוסקריני','גובי','פונטנהארטה','לואי פולסן'];
  return (
    <section style={{ padding:'40px 56px 80px' }}>
      <div style={{ maxWidth: 1440, margin:'0 auto', display:'grid', gridTemplateColumns:'1fr 1fr', gap:80 }}>
        <div>
          <div style={{ color:'var(--brand)', fontSize:14, marginBottom:16 }}>מותגים איקוניים</div>
          <p style={{
            maxWidth: 280, margin:0, fontSize:14, lineHeight:1.6,
            color:'var(--ink)', opacity:0.75,
          }}>
            מבחר מקיף של תאורת מעצבים עכשווית ממיטב המותגים הבינלאומיים,
            נאסף אצלנו תחת קורת גג אחת.
          </p>
          <div style={{ marginTop: 80, width: 220 }}>
            <Placeholder label="STILL LIFE · פרחים" sub="1:1" ratio="1/1" tone="bone" />
          </div>
        </div>
        <div style={{ textAlign:'left', direction:'rtl' }}>
          <ul style={{ listStyle:'none', padding:0, margin:0 }}>
            {list.map((b,i)=>(
              <li key={i} style={{
                fontSize:'clamp(40px, 5vw, 72px)',
                lineHeight: 1.1,
                letterSpacing:'-0.02em',
                color:'var(--brand)',
                fontStyle: i === 0 ? 'italic' : 'normal',
                fontFamily: i === 0 ? "'Frank Ruhl Libre', serif" : 'Heebo',
                fontWeight: i === 0 ? 500 : 400,
                textAlign: 'left',
              }}>{b}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// JOURNAL + DISCOVERY (asymmetric)
// ============================================================
function JournalBlock() {
  return (
    <section style={{ padding:'40px 56px 96px' }}>
      <div style={{ maxWidth: 1440, margin:'0 auto', display:'grid', gridTemplateColumns:'1.1fr 1fr', gap:48, alignItems:'start' }}>
        <div style={{ position:'relative' }}>
          <Placeholder label="JOURNAL · קריאה" sub="4:5" ratio="4/5" tone="ink" />
          <a href="#/journal" style={{
            position:'absolute', top:'45%', right:'12%',
            color:'var(--brand)', fontSize: 22,
            borderBottom:'1px solid currentColor', paddingBottom:2,
          }}>מגזין</a>
        </div>
        <div style={{ paddingTop: 24 }}>
          <Placeholder label="DUO · מנורות עיצוב" sub="5:4" ratio="5/4" tone="cream" />
          <p style={{
            marginTop: 24, maxWidth: 360,
            fontSize: 14, lineHeight: 1.6,
            color:'var(--brand)',
          }}>
            גלו את התאורה המושלמת לחללים שלכם,
            והצטרפו אלינו למסע עיצובי ליצירת אווירת אור מיטבית.
          </p>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// VALUE PROPS
// ============================================================
function ValueProps() {
  const items = ['משלוח והחזרה חינם', 'מוצרים מקוריים', 'מחירים תחרותיים', '10% הנחה בהזמנה הראשונה'];
  return (
    <section style={{ padding:'40px 56px 120px' }}>
      <div style={{ maxWidth: 1440, margin:'0 auto', display:'grid', gridTemplateColumns:'1fr 360px', gap:48, alignItems:'start' }}>
        <div>
          <div style={{ color:'var(--brand)', fontSize:14, marginBottom: 24 }}>אודות</div>
          <p style={{ maxWidth: 380, fontSize:14, lineHeight:1.6, color:'var(--ink)', opacity:0.75, marginBottom: 72 }}>
            אנו מציעים פריטים ייחודיים שמעניקים אופי וייחוד לחללי הבית,
            לצד שירות יוצא דופן לרכישה בטוחה.
          </p>
          <ul style={{ listStyle:'none', padding:0, margin:0 }}>
            {items.map((it,i)=>(
              <li key={i} style={{
                color:'var(--brand)',
                fontSize:'clamp(28px, 3.2vw, 48px)',
                lineHeight: 1.2,
                letterSpacing:'-0.01em',
                fontWeight: 400,
              }}>{it}</li>
            ))}
          </ul>
          <a href="#more" style={{
            display:'inline-block', marginTop: 28,
            fontSize: 13, color:'var(--brand)',
            borderBottom:'1px solid currentColor', paddingBottom:1,
          }}>למידע נוסף</a>
        </div>
        <div style={{ marginTop: 80 }}>
          <Placeholder label="DETAIL · נורה" sub="1:1" ratio="1/1" tone="sand" />
        </div>
      </div>
    </section>
  );
}

// ============================================================
// INSTAGRAM STRIP
// ============================================================
function InstagramStrip() {
  const tones = ['bone','cream','sand','bone','cream','sand','bone'];
  return (
    <section style={{ background:'var(--brand)', color:'var(--brand-ink)', padding:'56px 56px 0' }}>
      <div style={{ maxWidth: 1440, margin:'0 auto' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom: 28 }}>
          <div style={{ fontSize:14 }}>אינסטגרם <span style={{opacity:0.75}}>#AuraluxAtHome</span></div>
          <a href="#ig" style={{ fontSize:13, borderBottom:'1px solid currentColor', paddingBottom:1 }}>כל הפיד</a>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(7, 1fr)', gap: 12 }}>
          {tones.map((t,i)=>(
            <Placeholder key={i} label={`@aluralux/${String(i+1).padStart(2,'0')}`} ratio="1/1" tone={t} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================
// FOOTER
// ============================================================
function Footer() {
  return (
    <footer style={{ background:'var(--brand)', color:'var(--brand-ink)', padding:'96px 56px 32px' }}>
      <div style={{ maxWidth: 1440, margin:'0 auto' }}>
        <div data-headline style={{
          fontFamily:"'Frank Ruhl Libre', serif",
          fontWeight:700,
          fontSize:'clamp(120px, 16vw, 240px)',
          lineHeight:0.85,
          letterSpacing:'-0.04em',
          textAlign:'right',
          marginBottom: 48,
        }}>
          אוראלוקס<span style={{color:'rgba(245,241,234,0.55)'}}>.</span>
        </div>
        <div style={{
          display:'grid', gridTemplateColumns:'1fr auto', gap:48,
          paddingTop: 28, borderTop:'1px solid rgba(245,241,234,0.3)',
          fontSize:13,
        }}>
          <div style={{ display:'flex', gap:36, opacity:0.85 }}>
            <a href="#about">אודות</a>
            <a href="#contact">צור קשר</a>
            <a href="#terms">תקנון</a>
            <a href="#shipping">משלוחים והחזרות</a>
          </div>
          <div style={{ display:'flex', gap:24, opacity:0.85 }}>
            <a href="#ig">אינסטגרם</a>
            <a href="#fb">פייסבוק</a>
          </div>
        </div>
        <div style={{
          marginTop: 24, display:'flex', justifyContent:'space-between',
          fontSize:12, opacity:0.7,
        }}>
          <div>כל הזכויות שמורות. אוראלוקס © 2026</div>
          <a href="#privacy">מדיניות פרטיות</a>
        </div>
      </div>
    </footer>
  );
}

// ============================================================
// OVERLAYS (search, cart)
// ============================================================
function Overlay({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position:'fixed', inset:0, zIndex:60,
        background:'rgba(26,24,21,0.5)',
        display:'flex', justifyContent:'flex-start',
      }}
    >
      <div
        onClick={(e)=>e.stopPropagation()}
        style={{
          width: 'min(480px, 92vw)', height:'100%',
          background:'var(--bg)',
          padding:'32px 36px',
          display:'flex', flexDirection:'column',
          animation:'slideIn .25s ease',
        }}
      >
        <div style={{
          display:'flex', justifyContent:'space-between', alignItems:'center',
          paddingBottom: 16, borderBottom:'1px solid var(--rule-soft)', marginBottom: 24,
        }}>
          <div style={{ fontSize: 18 }}>{title}</div>
          <button onClick={onClose} style={{ fontSize: 22, lineHeight: 1 }}>×</button>
        </div>
        {children}
      </div>
      <style>{`
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
      `}</style>
    </div>
  );
}

function SearchOverlay({ open, onClose }) {
  const suggestions = ['מנורת ארקו','PH 5','נסינו','טאצ׳יה','מנורות תלייה','מנורות שולחן'];
  return (
    <Overlay open={open} title="חיפוש" onClose={onClose}>
      <input
        autoFocus
        placeholder="חפשו מנורה, מותג או מעצב…"
        style={{
          width:'100%', padding:'14px 0',
          border:0, borderBottom:'1px solid var(--ink)',
          background:'transparent', fontSize:18,
          fontFamily:'inherit', color:'var(--ink)',
          direction:'rtl', outline:'none',
        }}
      />
      <div style={{ marginTop: 32, fontSize:12, color:'var(--muted)' }}>חיפושים נפוצים</div>
      <ul style={{ listStyle:'none', padding:0, margin:'16px 0 0', display:'flex', flexDirection:'column', gap:12 }}>
        {suggestions.map(s=>(
          <li key={s}><a href="#s" style={{
            fontSize: 22, color:'var(--brand)',
          }}>{s}</a></li>
        ))}
      </ul>
    </Overlay>
  );
}

function CartOverlay({ open, onClose, cart, onRemove }) {
  const total = cart.reduce((s,it)=>{
    const n = parseInt(it.price.replace(/[^\d]/g,''),10) || 0;
    return s + n;
  },0);
  return (
    <Overlay open={open} title={`סל הקניות (${cart.length})`} onClose={onClose}>
      {cart.length === 0 ? (
        <div style={{ color:'var(--muted)', fontSize:14, marginTop:24 }}>
          הסל ריק. הוסיפו פריטים מהקטלוג.
        </div>
      ) : (
        <>
          <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:20, overflowY:'auto' }}>
            {cart.map((it,i)=>(
              <li key={i} style={{
                display:'grid', gridTemplateColumns:'72px 1fr auto', gap:14, alignItems:'center',
              }}>
                <div style={{ width:72 }}><Placeholder label={it.brand} ratio="1/1" tone={it.tone} /></div>
                <div>
                  <div style={{fontSize:12, color:'var(--muted)'}}>{it.brand}</div>
                  <div style={{fontSize:14}}>{it.name}</div>
                  <div style={{fontSize:13, color:'var(--brand)', marginTop:2}}>{it.price}</div>
                </div>
                <button onClick={()=>onRemove(i)} style={{ fontSize:18, color:'var(--muted)' }}>×</button>
              </li>
            ))}
          </ul>
          <div style={{ marginTop:24, paddingTop: 20, borderTop:'1px solid var(--rule-soft)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:14, marginBottom: 16 }}>
              <span>סה״כ</span>
              <span style={{ color:'var(--brand)' }}>₪{total.toLocaleString('he-IL')}</span>
            </div>
            <button style={{
              width:'100%', padding:'16px 0',
              background:'var(--brand)', color:'var(--brand-ink)',
              fontSize: 15,
            }}>מעבר לתשלום ←</button>
          </div>
        </>
      )}
    </Overlay>
  );
}

// ============================================================
// TOAST
// ============================================================
function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div style={{
      position:'fixed', bottom: 32, right: 32, zIndex: 70,
      background:'var(--ink)', color:'var(--bg)',
      padding:'14px 20px', fontSize: 13,
      borderRadius: 999,
      animation:'pop .25s ease',
    }}>
      {msg}
      <style>{`@keyframes pop{from{transform:translateY(8px);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>
    </div>
  );
}

Object.assign(window, {
  Header, Hero, Marquee, Brands, ProductRow, Categories,
  DesignIconsBlock, IconicBrands, JournalBlock, ValueProps,
  InstagramStrip, Footer, SearchOverlay, CartOverlay, Toast,
  FEATURED, NEW_PRODUCTS,
});
