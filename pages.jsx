// AURALUX — additional pages (Shop catalog, Cart, Product detail, Menu overlay).

const { useState, useMemo, useRef, useEffect } = React;

// ──────────────────────────────────────────────────────────────────
// SHARED — small product tile w/ aspect variation
// ──────────────────────────────────────────────────────────────────
function CatalogTile({ p, span = 1, onClick }) {
  // span = 1 (normal) or 2 (wider feature)
  const tones = ['cream','bone','sand','cream','bone','sand'];
  const tone = p.tone || tones[(p.name?.length||0) % tones.length];
  const ratio = span === 2 ? '4/5' : '1/1';
  return (
    <article style={{
      gridColumn: span === 2 ? 'span 2' : 'span 1',
      cursor:'pointer',
    }} onClick={()=>onClick && onClick(p)}>
      <Placeholder
        label={p.brand}
        sub={`#${p.id}`}
        ratio={ratio}
        tone={tone}
      />
      <div style={{marginTop:14, fontSize:12, color:'var(--muted)'}}>{p.brand}</div>
      <div style={{marginTop:4, fontSize:15}}>{p.name}</div>
      <div style={{marginTop:6, fontSize:14, color:'var(--brand)'}}>{fmtPrice(p.price)}</div>
    </article>
  );
}

// ──────────────────────────────────────────────────────────────────
// SHOP PAGE — All products
// ──────────────────────────────────────────────────────────────────
function ShopPage({ onOpenProduct }) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [type, setType] = useState('כל המוצרים');
  const [brand, setBrand] = useState(null);
  const [bucket, setBucket] = useState(null);
  const [sort, setSort] = useState('relevance');

  const filtered = useMemo(()=>{
    let arr = [...CATALOG];
    if (type !== 'כל המוצרים') arr = arr.filter(p => p.type === type);
    if (brand) arr = arr.filter(p => p.brand === brand);
    if (bucket) {
      const b = PRICE_BUCKETS.find(x=>x.id===bucket);
      if (b) arr = arr.filter(b.test);
    }
    if (sort === 'price-asc')  arr.sort((a,b)=>a.price-b.price);
    if (sort === 'price-desc') arr.sort((a,b)=>b.price-a.price);
    if (sort === 'newest')     arr.sort((a,b)=>(b.year||0)-(a.year||0));
    return arr;
  }, [type, brand, bucket, sort]);

  const clear = () => { setType('כל המוצרים'); setBrand(null); setBucket(null); };

  return (
    <main>
      <section style={{ padding:'64px 56px 32px' }}>
        <div style={{ maxWidth:1440, margin:'0 auto', display:'grid', gridTemplateColumns:'1fr 1fr', gap:80 }}>
          <h1 style={{
            margin:0,
            color:'var(--brand)',
            fontSize:'clamp(48px, 5.5vw, 88px)',
            fontWeight:400, letterSpacing:'-0.02em', lineHeight:1.0,
          }}>כל המוצרים</h1>
          <p style={{
            margin:0, color:'var(--brand)', fontSize:15, lineHeight:1.6, maxWidth:520,
          }}>
            הקולקציה העכשווית שלנו של מנורות מעוצבות נושמת אלגנטיות נצחית —
            הדרך המושלמת להאיר את חלל המגורים שלכם. בחרו ממנורות שולחן וניידות,
            ממנורות עמידה איקוניות ועד תליות סטייטמנט.
          </p>
        </div>
      </section>

      <section style={{ padding:'24px 56px 96px' }}>
        <div style={{ maxWidth:1440, margin:'0 auto' }}>

          {/* controls */}
          <div style={{
            display:'flex', justifyContent:'space-between', alignItems:'center',
            marginBottom: 32, position:'relative',
          }}>
            <button onClick={()=>{setFilterOpen(o=>!o); setSortOpen(false);}}
              style={{
                border:'1px solid var(--brand)', color:'var(--brand)',
                padding:'10px 22px', borderRadius:999, fontSize:14,
                display:'inline-flex', gap:8, alignItems:'center',
              }}>
              סינון <span style={{fontSize:18, lineHeight:1}}>{filterOpen?'−':'+'}</span>
            </button>
            <div style={{color:'var(--brand)', fontSize:14}}>{filtered.length} פריטים</div>
            <button onClick={()=>{setSortOpen(o=>!o); setFilterOpen(false);}}
              style={{
                border:'1px solid var(--brand)', color:'var(--brand)',
                padding:'10px 22px', borderRadius:999, fontSize:14,
                display:'inline-flex', gap:8, alignItems:'center',
              }}>
              מיון לפי <span style={{fontSize:18, lineHeight:1}}>{sortOpen?'−':'+'}</span>
            </button>
          </div>

          {filterOpen && (
            <FilterPanel
              type={type} setType={setType}
              brand={brand} setBrand={setBrand}
              bucket={bucket} setBucket={setBucket}
              count={filtered.length}
              clear={clear}
              onApply={()=>setFilterOpen(false)}
            />
          )}

          {sortOpen && (
            <div style={{
              border:'1px solid var(--rule)', borderRadius: 22,
              padding:'28px 32px', marginBottom: 40,
              background:'var(--bg)',
              position:'relative',
            }}>
              <div style={{color:'var(--brand)', fontSize:13, marginBottom:14}}>מיון</div>
              {[
                ['relevance','רלוונטיות'],
                ['price-asc','מחיר: מהנמוך לגבוה'],
                ['price-desc','מחיר: מהגבוה לנמוך'],
                ['newest','חדשים תחילה'],
              ].map(([k,l])=>(
                <button key={k}
                  onClick={()=>{setSort(k); setSortOpen(false);}}
                  style={{
                    display:'block', padding:'8px 0',
                    color: sort===k ? 'var(--brand)' : 'var(--ink)',
                    fontSize: 18, opacity: sort===k ? 1 : 0.75,
                  }}>{l}</button>
              ))}
            </div>
          )}

          {/* product grid — varied spans for editorial rhythm */}
          <div style={{
            display:'grid',
            gridTemplateColumns:'repeat(4, 1fr)',
            gap: 32,
            rowGap: 64,
          }}>
            {filtered.map((p,i)=>{
              const span = (i === 0 || i === 5 || i === 12) ? 2 : 1;
              return <CatalogTile key={p.id} p={p} span={span} onClick={onOpenProduct} />;
            })}
          </div>

          {/* pagination */}
          <div style={{
            marginTop: 80, display:'grid', gridTemplateColumns:'1fr auto 1fr',
            alignItems:'center', gap: 32,
          }}>
            <div></div>
            <button style={{
              border:'1px solid var(--brand)', color:'var(--brand)',
              padding:'14px 48px', borderRadius:999, fontSize:14,
            }}>טען עוד</button>
            <div style={{ justifySelf:'end', display:'flex', gap:14, color:'var(--brand)', fontSize:14, alignItems:'center' }}>
              <span style={{
                width:32, height:32, borderRadius:999,
                border:'1px solid currentColor',
                display:'inline-flex', alignItems:'center', justifyContent:'center',
              }}>1</span>
              <span style={{opacity:0.55}}>2</span>
              <span style={{opacity:0.55}}>3</span>
              <span style={{opacity:0.35}}>…</span>
              <span style={{opacity:0.55}}>20</span>
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}

function FilterPanel({ type, setType, brand, setBrand, bucket, setBucket, count, clear, onApply }) {
  const types = ['כל המוצרים','מנורות שולחן','ניידות','מנורות עמידה','תליות','מנורות קיר','נורות'];
  const brandsL = ALL_BRANDS.slice(0, Math.ceil(ALL_BRANDS.length/2));
  const brandsR = ALL_BRANDS.slice(Math.ceil(ALL_BRANDS.length/2));

  const radio = (active) => (
    <span style={{
      width:14, height:14, borderRadius:999,
      border:'1.2px solid var(--brand)',
      display:'inline-flex', alignItems:'center', justifyContent:'center',
      flexShrink:0,
    }}>
      {active && <span style={{
        width:8, height:8, borderRadius:999, background:'var(--ink)',
      }}/>}
    </span>
  );

  const Row = ({active, onClick, children}) => (
    <button onClick={onClick} style={{
      display:'flex', gap:12, alignItems:'center',
      padding:'8px 0',
      color: active ? 'var(--brand)' : 'var(--ink)',
      fontSize:15,
    }}>{radio(active)} <span style={{opacity: active ? 1 : 0.85}}>{children}</span></button>
  );

  return (
    <div style={{
      border:'1px solid var(--rule)', borderRadius:24,
      padding:'32px 36px', marginBottom: 40,
      display:'grid', gridTemplateColumns:'1fr 1.4fr 1fr',
      gap: 48,
    }}>
      <div>
        <div style={{color:'var(--brand)', fontSize:13, marginBottom:14}}>סוג</div>
        {types.map(t => (
          <Row key={t} active={type===t} onClick={()=>setType(t)}>
            {t} ({TYPE_COUNTS[t] ?? 0})
          </Row>
        ))}
      </div>

      <div>
        <div style={{color:'var(--brand)', fontSize:13, marginBottom:14}}>מותג</div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 24px' }}>
          <div>{brandsL.map(b => <Row key={b} active={brand===b} onClick={()=>setBrand(brand===b?null:b)}>{b}</Row>)}</div>
          <div>{brandsR.map(b => <Row key={b} active={brand===b} onClick={()=>setBrand(brand===b?null:b)}>{b}</Row>)}</div>
        </div>
      </div>

      <div style={{ display:'flex', flexDirection:'column', justifyContent:'space-between' }}>
        <div>
          <div style={{color:'var(--brand)', fontSize:13, marginBottom:14}}>מחיר</div>
          {PRICE_BUCKETS.map(b => (
            <Row key={b.id} active={bucket===b.id} onClick={()=>setBucket(bucket===b.id?null:b.id)}>
              {b.label}
            </Row>
          ))}
        </div>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:16, marginTop:24 }}>
          <button onClick={onApply} style={{
            background:'var(--brand)', color:'var(--brand-ink)',
            padding:'14px 34px', borderRadius:999, fontSize:14, flex:1,
          }}>הצגה ({count})</button>
          <button onClick={clear} style={{
            color:'var(--brand)', fontSize:14,
            borderBottom:'1px solid currentColor', paddingBottom:2,
          }}>נקה</button>
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────
// CART PAGE (full)
// ──────────────────────────────────────────────────────────────────
function CartPage({ cart, onRemove, onSetQty, onOpenProduct }) {
  // cart items can repeat; combine to grouped lines
  const lines = useMemo(()=>{
    const m = new Map();
    cart.forEach(p => {
      const key = p.id || p.name;
      if (m.has(key)) m.get(key).qty += 1;
      else m.set(key, { ...p, qty: 1 });
    });
    return [...m.values()];
  }, [cart]);

  const subtotal = lines.reduce((s,l)=>s + (l.price||0) * l.qty, 0);
  const total = subtotal;

  const designIcons = CATALOG.filter(p => !lines.find(l=>l.id===p.id)).slice(0, 8);

  return (
    <main>
      <section style={{ padding:'56px 56px 96px' }}>
        <div style={{ maxWidth:1440, margin:'0 auto',
          display:'grid', gridTemplateColumns: lines.length ? '1.6fr 1fr' : '1fr', gap: 80,
          alignItems:'start',
        }}>
          <div>
            <h1 style={{
              margin:0,
              color:'var(--brand)',
              fontSize:'clamp(48px, 5.5vw, 88px)',
              fontWeight:400, letterSpacing:'-0.02em', lineHeight:1.0,
            }}>סל הקניות ({lines.length})</h1>

            {lines.length === 0 ? (
              <div style={{ marginTop: 32, color:'var(--muted)', fontSize:15 }}>
                הסל ריק. <a href="#/shop" style={{color:'var(--brand)', borderBottom:'1px solid'}}>המשך קניות →</a>
              </div>
            ) : (
              <>
                <ul style={{ listStyle:'none', padding:0, margin:'40px 0 0' }}>
                  {lines.map((l,i)=>(
                    <li key={i} style={{
                      display:'grid',
                      gridTemplateColumns:'120px 1fr auto auto auto',
                      gap: 24, alignItems:'center',
                      padding:'20px 0',
                      borderBottom:'1px solid var(--rule-soft)',
                    }}>
                      <div style={{width:120, cursor:'pointer'}} onClick={()=>onOpenProduct(l)}>
                        <Placeholder label={l.brand} ratio="1/1" tone={l.tone||'bone'} />
                      </div>
                      <div>
                        <div style={{fontSize:14}}>
                          <span style={{color:'var(--muted)'}}>{l.brand} · </span>
                          {l.name}
                        </div>
                        {l.colors && l.colors.length > 0 && (
                          <div style={{marginTop:6, fontSize:12, color:'var(--muted)'}}>
                            צבע: {l.colors[0]}
                          </div>
                        )}
                      </div>
                      <div style={{
                        display:'inline-flex', alignItems:'center', gap:14,
                        border:'1px solid var(--rule)', borderRadius:999, padding:'6px 14px',
                      }}>
                        <button onClick={()=>onSetQty(l.id, l.qty-1)} style={{fontSize:14}}>−</button>
                        <span style={{fontSize:14, minWidth: 14, textAlign:'center'}}>{l.qty}</span>
                        <button onClick={()=>onSetQty(l.id, l.qty+1)} style={{fontSize:14}}>+</button>
                      </div>
                      <div style={{color:'var(--brand)', fontSize:14, minWidth: 100, textAlign:'left' }} dir="ltr">
                        {fmtPrice(l.price * l.qty)}
                      </div>
                      <button onClick={()=>onSetQty(l.id, 0)} style={{color:'var(--muted)', fontSize:20, padding:'0 4px'}}>×</button>
                    </li>
                  ))}
                </ul>
                <a href="#/shop" style={{
                  display:'inline-block', marginTop: 32, fontSize:14, color:'var(--brand)',
                  borderBottom:'1px solid currentColor', paddingBottom:1,
                }}>המשך קניות</a>
              </>
            )}
          </div>

          {lines.length > 0 && (
            <aside style={{
              position:'sticky', top: 100,
              background:'var(--bg)',
              border:'1px solid var(--rule-soft)',
              padding: 32,
            }}>
              <h2 style={{
                margin:0, color:'var(--brand)',
                fontSize:'clamp(36px, 3.4vw, 52px)',
                fontWeight:400, letterSpacing:'-0.01em', lineHeight:1,
                marginBottom: 32,
              }}>סיכום סל</h2>
              <Row label="סה״כ ביניים" value={fmtPrice(subtotal)} />
              <Row label="משלוח" value="חינם" />

              <div style={{
                display:'flex', alignItems:'center', justifyContent:'space-between',
                padding:'18px 0', borderBottom:'1px solid var(--rule-soft)',
              }}>
                <input placeholder="קוד הנחה" style={{
                  flex:1, border:0, background:'transparent', fontSize:14,
                  fontFamily:'inherit', color:'var(--ink)', direction:'rtl', outline:'none',
                }}/>
                <button style={{ color:'var(--brand)', fontSize:18 }}>←</button>
              </div>

              <div style={{
                display:'flex', alignItems:'baseline', justifyContent:'space-between',
                padding:'24px 0',
              }}>
                <div style={{ fontSize:24, color:'var(--brand)' }}>סה״כ</div>
                <div style={{ fontSize:24, color:'var(--brand)' }} dir="ltr">{fmtPrice(total)}</div>
              </div>

              <button style={{
                width:'100%', padding:'18px 0',
                background:'var(--brand)', color:'var(--brand-ink)',
                borderRadius: 999, fontSize:15,
              }}>מעבר לתשלום</button>

              <div style={{marginTop:16, fontSize:12, color:'var(--muted)', textAlign:'center'}}>
                תשלום מאובטח · עד 12 תשלומים
              </div>
            </aside>
          )}
        </div>
      </section>

      {lines.length > 0 && (
        <DesignIconsRow products={designIcons} onOpenProduct={onOpenProduct} />
      )}
    </main>
  );
}

function Row({label, value}) {
  return (
    <div style={{
      display:'flex', alignItems:'center', justifyContent:'space-between',
      padding:'14px 0', borderBottom:'1px solid var(--rule-soft)',
      fontSize:15,
    }}>
      <span>{label}</span>
      <span dir="ltr">{value}</span>
    </div>
  );
}

function DesignIconsRow({ products, onOpenProduct }) {
  const trackRef = useRef(null);
  const scroll = (dir) => trackRef.current?.scrollBy({ left: dir*320, behavior:'smooth' });
  return (
    <section style={{padding:'40px 56px 96px'}}>
      <div style={{maxWidth:1440, margin:'0 auto'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:24}}>
          <div style={{display:'flex', gap:48, alignItems:'baseline'}}>
            <h3 style={{margin:0, color:'var(--brand)', fontSize:14, fontWeight:500}}>אייקוני עיצוב</h3>
            <a href="#/shop" style={{fontSize:13, color:'var(--brand)', borderBottom:'1px solid currentColor', paddingBottom:1}}>כל המוצרים</a>
          </div>
          <div style={{display:'flex', gap:14}}>
            <button onClick={()=>scroll(1)} style={ArrowBtnLocal}>
              <svg width="20" height="14" viewBox="0 0 20 14" fill="none"><path d="M19 7H1M1 7L7 1M1 7L7 13" stroke="currentColor" strokeWidth="1.2"/></svg>
            </button>
            <button onClick={()=>scroll(-1)} style={ArrowBtnLocal}>
              <svg width="20" height="14" viewBox="0 0 20 14" fill="none" style={{transform:'scaleX(-1)'}}><path d="M19 7H1M1 7L7 1M1 7L7 13" stroke="currentColor" strokeWidth="1.2"/></svg>
            </button>
          </div>
        </div>
        <div ref={trackRef} style={{display:'flex', gap:24, overflowX:'auto', scrollbarWidth:'none'}}>
          {products.map(p=>(
            <div key={p.id} style={{width:260, flexShrink:0, cursor:'pointer'}} onClick={()=>onOpenProduct(p)}>
              <Placeholder label={p.brand} sub={`#${p.id}`} ratio="1/1.05" tone={p.tone||'bone'} />
              <div style={{marginTop:14, fontSize:12, color:'var(--muted)'}}>{p.brand}</div>
              <div style={{marginTop:4, fontSize:15}}>{p.name}</div>
              <div style={{marginTop:6, fontSize:14, color:'var(--brand)'}}>{fmtPrice(p.price)}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const ArrowBtnLocal = {
  width: 44, height: 44, borderRadius: 999,
  border: '1px solid var(--rule)',
  display:'inline-flex', alignItems:'center', justifyContent:'center',
  color: 'var(--ink)',
};

// ──────────────────────────────────────────────────────────────────
// PRODUCT DETAIL
// ──────────────────────────────────────────────────────────────────
function ProductPage({ productId, onAdd, onOpenProduct }) {
  const product = useMemo(()=>CATALOG.find(p=>p.id===productId) || CATALOG[0], [productId]);
  const [color, setColor] = useState(product.colors?.[0] || '');
  const [open, setOpen] = useState({ story:true, spec:false, ship:false, bulb:false });

  useEffect(()=>{ setColor(product.colors?.[0] || ''); window.scrollTo({top:0, behavior:'instant'}); }, [productId]);

  const sameBrand = CATALOG.filter(p => p.brand === product.brand && p.id !== product.id).slice(0, 8);

  return (
    <main>
      {/* hero */}
      <section style={{ padding:'24px 56px 0' }}>
        <div style={{ maxWidth:1440, margin:'0 auto' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
            <Placeholder label={`${product.brand} · ${product.name}`} sub="3:4" ratio="3/4" tone={product.tone||'cream'} />
            <div style={{position:'relative'}}>
              <Placeholder label="LIFESTYLE · אווירה" sub="3:4" ratio="3/4" tone="sand" />
              <button style={{
                position:'absolute', bottom:24, left:24,
                width:48, height:48, borderRadius:999, background:'var(--bg)',
                border:'1px solid var(--rule)',
                display:'inline-flex', alignItems:'center', justifyContent:'center',
                color:'var(--brand)',
              }}>
                <svg width="20" height="14" viewBox="0 0 20 14" fill="none" style={{transform:'scaleX(-1)'}}><path d="M19 7H1M1 7L7 1M1 7L7 13" stroke="currentColor" strokeWidth="1.2"/></svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* title / price / cta */}
      <section style={{ padding:'40px 56px 16px' }}>
        <div style={{ maxWidth:1440, margin:'0 auto', display:'grid', gridTemplateColumns:'1fr 1fr', gap:48, alignItems:'center' }}>
          <div>
            <div style={{color:'var(--brand)', fontSize:14}}>{product.brand}</div>
            <h1 style={{
              margin:'8px 0 0',
              color:'var(--brand)',
              fontSize:'clamp(32px, 3.4vw, 48px)',
              fontWeight:400, letterSpacing:'-0.01em', lineHeight:1.1,
            }}>{product.name}</h1>
            <div style={{marginTop:14, fontSize:24, color:'var(--ink)'}} dir="ltr">{fmtPrice(product.price)}</div>
          </div>
          <div style={{ display:'flex', gap:14, justifyContent:'flex-start', alignItems:'center' }}>
            {product.colors?.length > 0 && (
              <button style={{
                border:'1px solid var(--rule)', borderRadius:999,
                padding:'14px 22px', fontSize:14,
                display:'inline-flex', gap:10, alignItems:'center',
              }}>
                <span style={{
                  width:10, height:10, borderRadius:999,
                  background: colorSwatch(color),
                  border:'1px solid var(--rule)',
                }}/>
                {color}
                <span style={{marginInlineStart:6}}>+</span>
              </button>
            )}
            <button onClick={()=>onAdd({ ...product, selectedColor: color })}
              style={{
                background:'var(--brand)', color:'var(--brand-ink)',
                padding:'14px 36px', borderRadius:999, fontSize:14, flex:1,
              }}>הוספה לסל</button>
          </div>
        </div>
      </section>

      {/* accordions */}
      <section style={{ padding:'48px 56px 24px' }}>
        <div style={{ maxWidth:1440, margin:'0 auto' }}>
          <Accordion
            open={open.story}
            onToggle={()=>setOpen(o=>({...o, story:!o.story}))}
            title="סיפור המוצר"
          >
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 48, paddingTop: 24 }}>
              <div>
                <p style={{margin:0, fontSize:14, lineHeight:1.7, color:'var(--ink)', maxWidth:520}}>
                  {product.desc}
                </p>
                <div style={{marginTop: 36, maxWidth:520, fontSize:14}}>
                  <SpecRow k="מותג"   v={product.brand} />
                  <SpecRow k="מעצב"   v={product.designer} />
                  <SpecRow k="שנה"    v={product.year} />
                  <SpecRow k="מיוצר ב-" v={product.country} />
                </div>
              </div>
              <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:14 }}>
                <div style={{width: 220}}>
                  <Placeholder label={`PORTRAIT · ${product.designer}`} ratio="1/1" tone="ink" />
                </div>
                <a href="#designer" style={{ fontSize:13, color:'var(--brand)', borderBottom:'1px solid currentColor', paddingBottom:1 }}>
                  עוד מהמעצב
                </a>
              </div>
            </div>
          </Accordion>

          <Accordion open={open.spec} onToggle={()=>setOpen(o=>({...o, spec:!o.spec}))} title="מפרט טכני">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:48, paddingTop:16, fontSize:14 }}>
              <div>
                <SpecRow k="חומרים" v="פלדה מצופה כרום, פלסטיק ABS" />
                <SpecRow k="מידות" v="גובה 51 ס״מ · קוטר 32 ס״מ" />
                <SpecRow k="משקל"  v="2.4 ק״ג" />
              </div>
              <div>
                <SpecRow k="הספק" v="40W מקסימום" />
                <SpecRow k="תקע"  v="חיבור ישראלי תקני" />
                <SpecRow k="אחריות" v="5 שנים" />
              </div>
            </div>
          </Accordion>

          <Accordion open={open.ship} onToggle={()=>setOpen(o=>({...o, ship:!o.ship}))} title="משלוחים והחזרות">
            <p style={{paddingTop:16, fontSize:14, lineHeight:1.7, maxWidth:680, margin:0}}>
              משלוח חינם לכל הארץ ברכישה מעל ₪400. הזמנות נשלחות תוך 2-5 ימי עסקים.
              ניתן להחזיר תוך 30 יום מהאספקה, באריזה מקורית, ללא עלות.
            </p>
          </Accordion>

          <Accordion open={open.bulb} onToggle={()=>setOpen(o=>({...o, bulb:!o.bulb}))} title="נורות מומלצות">
            <p style={{paddingTop:16, fontSize:14, lineHeight:1.7, maxWidth:680, margin:0}}>
              מומלץ להשתמש בנורת LED E27 בהספק 8W ובטמפרטורת צבע 2700K לאור חם וטבעי.
              ניתן לרכוש נורה תואמת במחלקת הנורות שלנו.
            </p>
          </Accordion>
        </div>
      </section>

      {/* products by brand */}
      <DesignIconsRow products={sameBrand} onOpenProduct={onOpenProduct} />
    </main>
  );
}

function SpecRow({k, v}) {
  return (
    <div style={{
      display:'flex', justifyContent:'space-between',
      padding:'12px 0', borderBottom:'1px solid var(--rule-soft)',
    }}>
      <span style={{ color:'var(--muted)' }}>{k}</span>
      <span style={{ color:'var(--ink)' }}>{v}</span>
    </div>
  );
}

function Accordion({ open, onToggle, title, children }) {
  return (
    <div style={{ borderBottom:'1px solid var(--rule)' }}>
      <button onClick={onToggle} style={{
        width:'100%', display:'flex', justifyContent:'space-between',
        alignItems:'center', padding:'22px 0', fontSize:18, color:'var(--brand)',
      }}>
        <span>{title}</span>
        <span style={{ fontSize:24, lineHeight:1 }}>{open ? '−' : '+'}</span>
      </button>
      <div style={{
        overflow:'hidden',
        maxHeight: open ? 1200 : 0,
        transition:'max-height .35s ease',
      }}>
        <div style={{ paddingBottom: 32 }}>{children}</div>
      </div>
    </div>
  );
}

function colorSwatch(name) {
  const map = {
    'כתום':'#E84A1F', 'אדום-כתום':'#C53B17', 'שחור':'#1A1815', 'לבן':'#F5F1EA',
    'חרדל':'#D9A41B', 'אדום':'#B22222', 'כחול':'#2A4D77', 'ירוק':'#3B5A36',
    'אופל':'#EAE6DC', 'שיש':'#D8D2C4', 'פליז':'#B58646', 'כרום':'#C8C8C8',
    'אלומיניום':'#A8A8A8', 'דוגמה':'repeating-linear-gradient(45deg,#1A1815 0 4px,#F5F1EA 4px 8px)',
    'קרם':'#E8DFD0', 'פסים':'repeating-linear-gradient(90deg,#E84A1F 0 4px,#F5F1EA 4px 8px)',
    'אפרסק':'#E8B086', 'ענבר':'#D9A41B',
  };
  const v = map[name] || '#888';
  if (v.startsWith('repeating')) return v;
  return v;
}

// ──────────────────────────────────────────────────────────────────
// MENU OVERLAY — full screen
// ──────────────────────────────────────────────────────────────────
function MenuOverlay({ open, onClose, onNav }) {
  const [hover, setHover] = useState(0);
  if (!open) return null;
  const cats = [
    { label:'מנורות שולחן',  type:'מנורות שולחן' },
    { label:'ניידות',         type:'ניידות' },
    { label:'מנורות עמידה',  type:'מנורות עמידה' },
    { label:'תליות',          type:'תליות' },
    { label:'מנורות קיר',     type:'מנורות קיר' },
    { label:'נורות',          type:'נורות' },
  ];
  const tones = ['cream','bone','sand','cream','bone','sand'];
  return (
    <div style={{
      position:'fixed', inset:0, zIndex:80,
      background:'var(--bg)',
      padding:'24px 56px',
      animation:'menuFade .3s ease',
    }}>
      {/* fake header */}
      <div style={{
        display:'grid', gridTemplateColumns:'1fr auto 1fr',
        alignItems:'center', gap:48,
        paddingBottom:20, borderBottom:'1px solid var(--rule-soft)',
      }}>
        <a href="#/" onClick={onClose} style={{
          fontFamily:"'Frank Ruhl Libre', serif", fontWeight:700,
          fontSize:22, letterSpacing:'-0.01em',
        }}>אוראלוקס<span style={{color:'var(--brand)'}}>.</span></a>
        <nav style={{ display:'flex', gap:36, fontSize:14 }}>
          <a href="#/shop" onClick={onClose} style={{color:'var(--brand)'}}>חנות</a>
          <a href="#journal" onClick={onClose}>מגזין</a>
          <a href="#about" onClick={onClose}>אודות</a>
          <a href="#contact" onClick={onClose}>צור קשר</a>
        </nav>
        <div style={{ display:'flex', gap:28, fontSize:14, justifySelf:'start' }}>
          <button>חיפוש</button>
        </div>
      </div>

      {/* content — RTL layout: image right, big list center, "All products" / X on left */}
      <div style={{
        display:'grid', gridTemplateColumns:'auto 1fr auto auto',
        gap: 48, alignItems:'start',
        paddingTop: 80,
      }}>
        <button onClick={onClose} aria-label="סגירה" style={{
          color:'var(--brand)', fontSize: 28,
          width: 56, height: 56, alignSelf:'start',
        }}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path d="M6 6 L26 26 M26 6 L6 26" stroke="currentColor" strokeWidth="1.2"/>
          </svg>
        </button>

        <a href="#/shop" onClick={onClose} style={{
          color:'var(--brand)',
          fontSize:'clamp(48px, 5vw, 80px)',
          fontWeight:400, lineHeight:1, letterSpacing:'-0.02em',
          alignSelf:'start',
        }}>כל המוצרים</a>

        <ul style={{ listStyle:'none', padding:0, margin:0, textAlign:'left' }}>
          {cats.map((c,i)=>(
            <li key={i}
              onMouseEnter={()=>setHover(i)}
              style={{
                fontSize:'clamp(48px, 5.5vw, 80px)',
                lineHeight:1.1,
                letterSpacing:'-0.02em',
                fontStyle: hover===i ? 'italic' : 'normal',
                fontFamily: hover===i ? "'Frank Ruhl Libre', serif" : 'Heebo',
                fontWeight: hover===i ? 500 : 400,
                color: hover===i ? 'var(--ink)' : 'var(--brand)',
                cursor:'pointer',
                transition:'color .2s',
              }}>
              <a href={`#/shop?type=${encodeURIComponent(c.type)}`} onClick={onClose}>{c.label}</a>
            </li>
          ))}
        </ul>

        <div style={{ width: 280, alignSelf:'start' }}>
          <Placeholder
            label={`HOVER · ${cats[hover].label}`}
            sub="PREVIEW"
            ratio="4/5"
            tone={tones[hover]}
          />
        </div>
      </div>

      <style>{`@keyframes menuFade{from{opacity:0}to{opacity:1}}`}</style>
    </div>
  );
}

Object.assign(window, { ShopPage, CartPage, ProductPage, MenuOverlay });
