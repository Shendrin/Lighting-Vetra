// AURALUX admin — Product editor (deep, with variants matrix)

function ProductEditor({ productId, onNav }) {
  const db = useDB();
  const existing = db.products.find(p => p.id === productId);
  const isNew = !existing;

  const [p, setP] = useState(() => existing || {
    id: uid(),
    title: '', slug: '', brand: '', category: db.categories[0]?.name || '',
    collection: '', status:'draft', badges:[],
    sku:'', barcode:'',
    price: 0, compareAt: null, cost: 0, vat: 17,
    stock: 0, trackInventory: true, allowOos: false,
    weight: 0,
    shortDesc:'', longDesc:'', designer:'', year:null, country:'',
    tone:'bone', tags:[],
    images:[{ id: uid(), label:'תמונה ראשית', tone:'cream', featured:true }],
    variants:[],
    seo:{ title:'', desc:'', ogImage:null },
    warranty:'אחריות יצרן 5 שנים', shippingProfile:'רגיל', returnPolicy:'החזרה תוך 30 יום',
    faq:[],
    sales30: 0,
    created: new Date().toISOString(), updated: new Date().toISOString(),
  });
  const [tab, setTab] = useState('general');
  const [dirty, setDirty] = useState(false);

  // Variant option groups (size/color/material/finish/custom)
  const [optionGroups, setOptionGroups] = useState(() => {
    if (existing && existing.variants?.length > 0) {
      // Try to infer from data: most products use single "color" option
      return [{ name:'צבע', values: existing.variants.map(v => v.title) }];
    }
    return [];
  });

  // Generate variant matrix from option groups (cartesian product)
  const matrix = useMemo(() => {
    if (optionGroups.length === 0) return [];
    let combos = [{}];
    optionGroups.forEach(g => {
      combos = combos.flatMap(c => g.values.map(v => ({ ...c, [g.name]: v })));
    });
    return combos.map(combo => {
      const title = Object.values(combo).join(' · ');
      const existing = p.variants?.find(v => v.title === title);
      return existing || {
        id: uid(), title,
        sku: '', price: p.price, salePrice: null, stock: 0, weight: p.weight, tone: p.tone, options: combo,
      };
    });
  }, [optionGroups, p.price, p.weight, p.tone]);

  const set = (patch) => { setP(prev => ({ ...prev, ...patch })); setDirty(true); };

  const save = () => {
    update(db => {
      const target = { ...p, slug: p.slug || p.title.replace(/\s+/g,'-'), updated: new Date().toISOString(), variants: matrix.length ? matrix : p.variants };
      const idx = db.products.findIndex(x => x.id === p.id);
      if (idx >= 0) db.products[idx] = target;
      else db.products.unshift(target);
    });
    setDirty(false);
    toast(isNew ? 'מוצר נוצר' : 'נשמר');
    if (isNew) onNav('/products/' + p.id);
  };

  const profit = p.price - p.cost;
  const margin = p.price ? Math.round((profit / p.price) * 100) : 0;

  return (
    <Page>
      <PageHeader
        breadcrumb={[
          { label:'מוצרים', href:'#/products' },
          { label: isNew ? 'מוצר חדש' : p.title || '...' },
        ]}
        title={isNew ? 'מוצר חדש' : p.title || 'מוצר ללא שם'}
        subtitle={p.brand ? `${p.brand} · ${p.sku || 'ללא מק״ט'}` : null}
        actions={
          <>
            <Btn kind="secondary" icon={<I.eye size={16}/>} onClick={()=>window.open('index.html#/product/'+p.id,'_blank')} disabled={isNew}>תצוגה</Btn>
            <Btn kind="secondary" onClick={()=>onNav('/products')}>ביטול</Btn>
            <Btn kind="primary" onClick={save} disabled={!dirty && !isNew}>שמירה</Btn>
          </>
        }
      />

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:24, alignItems:'start' }}>
        <div>
          <Tabs
            value={tab} onChange={setTab}
            tabs={[
              { value:'general',  label:'כללי' },
              { value:'images',   label:'תמונות', count: p.images.length },
              { value:'pricing',  label:'מחיר ומלאי' },
              { value:'variants', label:'גרסאות', count: matrix.length },
              { value:'seo',      label:'SEO' },
              { value:'faq',      label:'שאלות נפוצות', count: p.faq.length },
            ]}
          />

          {tab === 'general' && <TabGeneral p={p} set={set} categories={db.categories} collections={db.collections} />}
          {tab === 'images' && <TabImages p={p} set={set} />}
          {tab === 'pricing' && <TabPricing p={p} set={set} profit={profit} margin={margin} />}
          {tab === 'variants' && (
            <TabVariants
              optionGroups={optionGroups}
              setOptionGroups={(v)=>{ setOptionGroups(v); setDirty(true); }}
              matrix={matrix}
              setMatrix={(v)=>{ set({ variants: v }); }}
              p={p}
            />
          )}
          {tab === 'seo' && <TabSEO p={p} set={set} />}
          {tab === 'faq' && <TabFaq p={p} set={set} />}
        </div>

        {/* Sidebar */}
        <aside style={{ position:'sticky', top: 144, display:'flex', flexDirection:'column', gap:16 }}>
          <Card title="סטטוס פרסום">
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <Select
                value={p.status} onChange={(v)=>set({status:v})}
                options={[
                  {value:'draft',    label:'טיוטה — לא מוצג בחנות'},
                  {value:'active',   label:'פעיל — מוצג בחנות'},
                  {value:'archived', label:'בארכיון'},
                ]}
              />
              <Toggle value={p.trackInventory} onChange={(v)=>set({trackInventory:v})}
                label="מעקב מלאי" description="הצגת מלאי בחנות והפחתה אוטומטית בכל הזמנה" />
              <Toggle value={p.allowOos} onChange={(v)=>set({allowOos:v})}
                label="אפשר רכישה כשאזל" description="לקוחות יוכלו להזמין גם בלי מלאי" />
            </div>
          </Card>

          <Card title="ארגון">
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <Field label="מותג">
                <Input value={p.brand} onChange={(v)=>set({brand:v})} placeholder="ארטמיד" />
              </Field>
              <Field label="קטגוריה">
                <Select value={p.category} onChange={(v)=>set({category:v})}
                  options={db.categories.map(c=>({value:c.name, label:c.name}))} placeholder="בחרו" />
              </Field>
              <Field label="קולקציה">
                <Select value={p.collection} onChange={(v)=>set({collection:v})}
                  options={[{value:'',label:'ללא'}, ...db.collections.map(c=>({value:c.name, label:c.name}))]} />
              </Field>
              <Field label="תגיות" hint="הקליד והוסיף בכל פעם">
                <TagInput tags={p.tags} onChange={(v)=>set({tags:v})} />
              </Field>
            </div>
          </Card>

          <Card title="באדג׳ים בחנות" pad={16}>
            <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
              {['SALE','חדש','רב מכר','מלאי אחרון','משלוח חינם'].map(b => {
                const on = p.badges.includes(b);
                return (
                  <button key={b} onClick={()=>set({ badges: on ? p.badges.filter(x=>x!==b) : [...p.badges, b] })}
                    style={{
                      padding:'5px 12px', borderRadius:999, fontSize:12,
                      background: on ? 'var(--brand)' : 'var(--surface-2)',
                      color: on ? '#fff' : 'var(--ink-soft)',
                      border:'1px solid ' + (on ? 'var(--brand)' : 'var(--rule)'),
                    }}>{b}</button>
                );
              })}
            </div>
          </Card>
        </aside>
      </div>
    </Page>
  );
}

// ────────────────────────────────────────────────────────────────────
// Tabs
// ────────────────────────────────────────────────────────────────────
function TabGeneral({ p, set, categories, collections }) {
  return (
    <Card>
      <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
        <Field label="שם המוצר" full>
          <Input value={p.title} onChange={(v)=>set({title:v, slug: p.slug || v.replace(/\s+/g,'-')})} placeholder="לדוגמה: מנורת שולחן נסינו" />
        </Field>
        <Field label="כתובת URL בחנות" hint="auralux.co.il/product/[slug]" full>
          <Input value={p.slug} onChange={(v)=>set({slug:v})} prefix={<span style={{fontSize:13, color:'var(--muted)', direction:'ltr'}}>/product/</span>} />
        </Field>
        <Field label="תיאור קצר" hint="מוצג בקלפי מוצרים. עד 160 תווים." full>
          <Textarea value={p.shortDesc} onChange={(v)=>set({shortDesc:v})} rows={2} />
        </Field>
        <Field label="תיאור מלא" hint="מוצג בדף המוצר. תומך בפסקאות ובדגשים." full>
          <RichText value={p.longDesc} onChange={(v)=>set({longDesc:v})} />
        </Field>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14 }}>
          <Field label="מעצב"><Input value={p.designer} onChange={(v)=>set({designer:v})} /></Field>
          <Field label="שנה"><Input value={p.year||''} onChange={(v)=>set({year:parseInt(v)||null})} type="number"/></Field>
          <Field label="ארץ ייצור"><Input value={p.country} onChange={(v)=>set({country:v})} /></Field>
        </div>
        <Field label="מפרטים נוספים" hint="זוגות מפתח-ערך שיופיעו בטבלת המפרט בדף המוצר" full>
          <SpecRows value={p.specs || []} onChange={(v)=>set({specs:v})} />
        </Field>
      </div>
    </Card>
  );
}

function TabImages({ p, set }) {
  const move = (i, dir) => {
    const arr = [...p.images];
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    set({ images: arr });
  };
  const remove = (i) => set({ images: p.images.filter((_, k) => k !== i) });
  const setFeatured = (i) => set({ images: p.images.map((img, k) => ({ ...img, featured: k === i })) });
  const addImage = (tone) => set({ images: [...p.images, { id: uid(), label:`תמונה ${p.images.length+1}`, tone, featured: p.images.length === 0 }] });

  return (
    <Card title="גלריית מוצר" action={
      <Menu trigger={<Btn kind="secondary" size="sm" icon={<I.plus size={14}/>}>הוספת תמונה</Btn>}
        items={[
          { label:'מתוך מדיה',     icon:<I.image size={14}/>, onClick:()=>addImage('bone') },
          { label:'העלאה חדשה',    icon:<I.upload size={14}/>, onClick:()=>addImage('cream') },
        ]}
      />
    }>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:14 }}>
        {p.images.map((img, i) => (
          <div key={img.id} style={{ position:'relative', border:'1px solid var(--rule-soft)', borderRadius:12, overflow:'hidden' }}>
            <Placeholder label={img.label} ratio="1/1" tone={img.tone} />
            {img.featured && (
              <div style={{
                position:'absolute', top:8, right:8,
                background:'var(--brand)', color:'#fff',
                fontSize:11, padding:'2px 8px', borderRadius:999,
              }}>ראשית</div>
            )}
            <div style={{
              position:'absolute', bottom:0, left:0, right:0,
              padding:'10px 12px', display:'flex', justifyContent:'space-between', alignItems:'center',
              background:'linear-gradient(0deg, rgba(0,0,0,0.6), transparent)',
            }}>
              <div style={{ fontSize:11, color:'#fff' }}>{i+1}/{p.images.length}</div>
              <div style={{ display:'flex', gap:4 }}>
                {!img.featured && <IconBtn size={28} label="הפוך לראשית" onClick={()=>setFeatured(i)} style={{color:'#fff'}}><I.star size={14}/></IconBtn>}
                <IconBtn size={28} label="הקודם" onClick={()=>move(i, -1)} style={{color:'#fff'}}><I.chevRight size={14}/></IconBtn>
                <IconBtn size={28} label="הבא" onClick={()=>move(i, 1)} style={{color:'#fff'}}><I.chevLeft size={14}/></IconBtn>
                <IconBtn size={28} label="מחיקה" onClick={()=>remove(i)} style={{color:'#fff'}}><I.trash size={14}/></IconBtn>
              </div>
            </div>
          </div>
        ))}
        <button onClick={()=>addImage('sand')} style={{
          border:'1.5px dashed var(--rule)', borderRadius:12,
          background:'transparent', aspectRatio:'1/1',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:8,
          color:'var(--muted)', transition:'border-color .12s, color .12s',
        }}
          onMouseEnter={(e)=>{e.currentTarget.style.borderColor='var(--brand)'; e.currentTarget.style.color='var(--brand)';}}
          onMouseLeave={(e)=>{e.currentTarget.style.borderColor='var(--rule)'; e.currentTarget.style.color='var(--muted)';}}
        >
          <I.upload size={20}/>
          <span style={{fontSize:13}}>הוספת תמונה</span>
        </button>
      </div>
      <div style={{ marginTop: 16, fontSize:12, color:'var(--muted)' }}>
        גררו לסידור · התמונה הראשית תופיע בקלפי המוצר ובחיפושים.
      </div>
    </Card>
  );
}

function TabPricing({ p, set, profit, margin }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
      <Card title="מחיר">
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14 }}>
          <Field label="מחיר מכירה" hint="המחיר שהלקוח רואה">
            <Input value={p.price} onChange={(v)=>set({price: parseFloat(v)||0})} type="number" prefix={<span style={{color:'var(--muted)'}}>₪</span>}/>
          </Field>
          <Field label="מחיר רגיל" hint="אם זה במבצע — המחיר שהיה לפני">
            <Input value={p.compareAt||''} onChange={(v)=>set({compareAt: v ? parseFloat(v) : null})} type="number" prefix={<span style={{color:'var(--muted)'}}>₪</span>}/>
          </Field>
          <Field label="עלות (פנימי)" hint="לחישוב רווח, לא מוצג ללקוח">
            <Input value={p.cost} onChange={(v)=>set({cost: parseFloat(v)||0})} type="number" prefix={<span style={{color:'var(--muted)'}}>₪</span>}/>
          </Field>
        </div>
        <div style={{
          marginTop:14, display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14,
          padding:14, background:'var(--surface-2)', borderRadius:10,
        }}>
          <Mini label="רווח לפריט" value={fmtNIS(profit)} tone={profit > 0 ? 'positive' : 'negative'} />
          <Mini label="שולי רווח" value={`${margin}%`} tone={margin > 30 ? 'positive' : margin > 10 ? 'warn' : 'negative'} />
          <Mini label="מע״מ" value={`${p.vat}%`} />
        </div>
      </Card>

      <Card title="מלאי">
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
          <Field label="מק״ט (SKU)"><Input value={p.sku} onChange={(v)=>set({sku:v})}/></Field>
          <Field label="ברקוד"><Input value={p.barcode} onChange={(v)=>set({barcode:v})}/></Field>
          <Field label="כמות במלאי">
            <Input value={p.stock} onChange={(v)=>set({stock: parseInt(v)||0})} type="number" disabled={!p.trackInventory}/>
          </Field>
          <Field label="משקל">
            <Input value={p.weight} onChange={(v)=>set({weight: parseFloat(v)||0})} type="number" suffix={<span style={{color:'var(--muted)', fontSize:12}}>ק״ג</span>}/>
          </Field>
        </div>
      </Card>

      <Card title="משלוח, אחריות והחזרות">
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
          <Field label="פרופיל משלוח">
            <Select value={p.shippingProfile} onChange={(v)=>set({shippingProfile:v})}
              options={['רגיל','שביר/גדול','דיגיטלי','ללא משלוח']}/>
          </Field>
          <Field label="אחריות"><Input value={p.warranty} onChange={(v)=>set({warranty:v})}/></Field>
          <Field label="מדיניות החזרה" full>
            <Input value={p.returnPolicy} onChange={(v)=>set({returnPolicy:v})}/>
          </Field>
        </div>
      </Card>
    </div>
  );
}

function TabVariants({ optionGroups, setOptionGroups, matrix, setMatrix, p }) {
  const addGroup = () => setOptionGroups([...optionGroups, { name:'', values:[] }]);
  const removeGroup = (i) => setOptionGroups(optionGroups.filter((_,k)=>k!==i));
  const setGroup = (i, patch) => setOptionGroups(optionGroups.map((g,k)=>k===i?{...g,...patch}:g));

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
      <Card title="קבוצות אפשרויות"
        action={<Btn kind="secondary" size="sm" icon={<I.plus size={14}/>} onClick={addGroup}>הוספת קבוצה</Btn>}
      >
        {optionGroups.length === 0 ? (
          <EmptyState
            icon={<I.layers size={20}/>}
            title="אין גרסאות"
            body="הוסיפו קבוצת אפשרויות (למשל: צבע, גודל, חומר) כדי לאפשר ללקוח לבחור גרסה."
            action={<Btn kind="primary" size="sm" icon={<I.plus size={14}/>} onClick={()=>{
              addGroup();
              setTimeout(()=>setGroup(0, { name:'צבע', values:['שחור','לבן','כתום'] }), 0);
            }}>התחילו עם צבעים</Btn>}
          />
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
            {optionGroups.map((g, i) => (
              <div key={i} style={{ display:'grid', gridTemplateColumns:'200px 1fr auto', gap:14, alignItems:'flex-start' }}>
                <Field label="שם האפשרות">
                  <Select value={g.name} onChange={(v)=>setGroup(i, { name: v === 'custom' ? '' : v })}
                    options={[
                      {value:'',label:'בחרו או הקלידו'},
                      {value:'צבע',label:'צבע'},
                      {value:'גודל',label:'גודל'},
                      {value:'חומר',label:'חומר'},
                      {value:'גימור',label:'גימור'},
                      {value:'custom',label:'מותאם אישית'},
                    ]}
                  />
                </Field>
                <Field label="ערכים אפשריים" hint="הקלידו והוסיפו ב-Enter">
                  <TagInput tags={g.values} onChange={(v)=>setGroup(i, { values: v })} placeholder="הוסיפו ערך…" />
                </Field>
                <div style={{ paddingTop: 22 }}>
                  <IconBtn label="מחיקה" onClick={()=>removeGroup(i)}><I.trash size={16}/></IconBtn>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {matrix.length > 0 && (
        <Card title={`מטריצת גרסאות (${matrix.length})`}
          action={<Btn kind="secondary" size="sm" onClick={()=>{
            const filled = matrix.map(v => ({ ...v, sku: v.sku || (p.sku + '-' + v.title.replace(/\s+/g,'')) }));
            setMatrix(filled);
            toast('מק״ט אוטומטי נוצר לכל הגרסאות');
          }}>חישוב מק״טים</Btn>}
          pad={0}
        >
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
              <thead style={{ background:'var(--surface-2)' }}>
                <tr>
                  <Th>גרסה</Th>
                  <Th>מק״ט</Th>
                  <Th>מחיר</Th>
                  <Th>מבצע</Th>
                  <Th>מלאי</Th>
                  <Th>משקל</Th>
                  <Th>תמונה</Th>
                </tr>
              </thead>
              <tbody>
                {matrix.map((v, i) => (
                  <tr key={v.id} style={{ borderTop:'1px solid var(--rule-soft)' }}>
                    <Td>
                      <div style={{ fontWeight:500 }}>{v.title}</div>
                      <div style={{ fontSize:11, color:'var(--muted)' }}>
                        {Object.entries(v.options||{}).map(([k,val])=>`${k}: ${val}`).join(' · ')}
                      </div>
                    </Td>
                    <Td>
                      <Input value={v.sku} onChange={(val)=>setMatrix(matrix.map(x=>x.id===v.id?{...x,sku:val}:x))} style={{height:32}} inputStyle={{fontSize:12}} />
                    </Td>
                    <Td>
                      <Input value={v.price} onChange={(val)=>setMatrix(matrix.map(x=>x.id===v.id?{...x,price:parseFloat(val)||0}:x))} type="number" style={{height:32, width:110}} inputStyle={{fontSize:12}} prefix={<span style={{color:'var(--muted)', fontSize:12}}>₪</span>}/>
                    </Td>
                    <Td>
                      <Input value={v.salePrice||''} onChange={(val)=>setMatrix(matrix.map(x=>x.id===v.id?{...x,salePrice: val?parseFloat(val):null}:x))} type="number" style={{height:32, width:110}} inputStyle={{fontSize:12}} prefix={<span style={{color:'var(--muted)', fontSize:12}}>₪</span>}/>
                    </Td>
                    <Td>
                      <Input value={v.stock} onChange={(val)=>setMatrix(matrix.map(x=>x.id===v.id?{...x,stock:parseInt(val)||0}:x))} type="number" style={{height:32, width:80}} inputStyle={{fontSize:12}}/>
                    </Td>
                    <Td>
                      <Input value={v.weight} onChange={(val)=>setMatrix(matrix.map(x=>x.id===v.id?{...x,weight:parseFloat(val)||0}:x))} type="number" style={{height:32, width:90}} inputStyle={{fontSize:12}} suffix={<span style={{color:'var(--muted)', fontSize:11}}>ק״ג</span>}/>
                    </Td>
                    <Td>
                      <button style={{ width:40, height:40, borderRadius:8, overflow:'hidden', border:'1px solid var(--rule)' }}>
                        <Placeholder label={v.title} ratio="1/1" tone={v.tone||'bone'} />
                      </button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

function TabSEO({ p, set }) {
  return (
    <Card title="אופטימיזציה למנועי חיפוש (SEO)">
      <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
        <Field label="כותרת SEO" hint="עד 60 תווים" full>
          <Input value={p.seo.title} onChange={(v)=>set({seo:{...p.seo, title:v}})} placeholder={p.title} />
        </Field>
        <Field label="תיאור SEO" hint="עד 160 תווים" full>
          <Textarea value={p.seo.desc} onChange={(v)=>set({seo:{...p.seo, desc:v}})} rows={3} placeholder={p.shortDesc}/>
        </Field>
        <Field label="תמונת Open Graph" hint="התמונה שמוצגת בעת שיתוף בשרים חברתיים" full>
          <div style={{ display:'flex', gap:14, alignItems:'center' }}>
            <div style={{ width: 200 }}>
              <Placeholder label="OG IMAGE" ratio="1.91/1" tone="sand" />
            </div>
            <Btn kind="secondary" size="sm" icon={<I.upload size={14}/>}>בחירת תמונה</Btn>
          </div>
        </Field>
        <div style={{
          padding: 18, borderRadius:10, background:'var(--surface-2)',
          border:'1px solid var(--rule-soft)',
        }}>
          <div style={{ fontSize:11, color:'var(--muted)', marginBottom:4 }}>תצוגת תוצאת חיפוש בגוגל:</div>
          <div style={{ direction:'ltr', textAlign:'left' }}>
            <div style={{ fontSize:18, color:'#1A0DAB', lineHeight:1.2 }}>
              {p.seo.title || p.title || 'כותרת המוצר'}
            </div>
            <div style={{ fontSize:13, color:'#006621', marginTop:2 }}>
              auralux.co.il › product › {p.slug || 'product-handle'}
            </div>
            <div style={{ fontSize:13, color:'#4D5156', marginTop:4 }}>
              {p.seo.desc || p.shortDesc || 'תיאור המוצר יוצג כאן...'}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function TabFaq({ p, set }) {
  return (
    <Card title="שאלות נפוצות"
      action={<Btn kind="secondary" size="sm" icon={<I.plus size={14}/>} onClick={()=>set({faq:[...p.faq, {q:'', a:''}]})}>שאלה חדשה</Btn>}
    >
      {p.faq.length === 0 ? (
        <EmptyState icon={<I.alert size={20}/>} title="אין שאלות" body="הוסיפו שאלות נפוצות שיופיעו בדף המוצר" />
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {p.faq.map((f, i) => (
            <div key={i} style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:14, alignItems:'flex-start' }}>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                <Input value={f.q} onChange={(v)=>set({faq: p.faq.map((x,k)=>k===i?{...x,q:v}:x)})} placeholder="שאלה" />
                <Textarea value={f.a} onChange={(v)=>set({faq: p.faq.map((x,k)=>k===i?{...x,a:v}:x)})} rows={2} placeholder="תשובה" />
              </div>
              <IconBtn label="מחיקה" onClick={()=>set({faq: p.faq.filter((_,k)=>k!==i)})}><I.trash size={16}/></IconBtn>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

// ────────────────────────────────────────────────────────────────────
// Small reusable inputs
// ────────────────────────────────────────────────────────────────────
function Mini({ label, value, tone }) {
  return (
    <div>
      <div style={{ fontSize:11, color:'var(--muted)' }}>{label}</div>
      <div className="nums" style={{
        fontSize:18, fontWeight:500, marginTop:2,
        color: tone === 'positive' ? 'var(--positive)' : tone === 'warn' ? 'var(--warn)' : tone === 'negative' ? 'var(--negative)' : 'var(--ink)',
      }}>{value}</div>
    </div>
  );
}

function TagInput({ tags=[], onChange, placeholder='הוספת תגית…' }) {
  const [val, setVal] = useState('');
  const add = () => {
    if (!val.trim()) return;
    onChange([...tags, val.trim()]);
    setVal('');
  };
  return (
    <div style={{
      display:'flex', flexWrap:'wrap', gap:6,
      background:'var(--surface)', border:'1px solid var(--rule)',
      borderRadius:10, padding:'6px 10px', minHeight: 40, alignItems:'center',
    }}>
      {tags.map((t, i) => (
        <span key={i} style={{
          display:'inline-flex', alignItems:'center', gap:6,
          background:'var(--surface-2)', padding:'3px 10px',
          borderRadius:999, fontSize:13,
        }}>
          {t}
          <button onClick={()=>onChange(tags.filter((_,k)=>k!==i))} style={{color:'var(--muted)'}}><I.x size={12}/></button>
        </span>
      ))}
      <input
        value={val} onChange={(e)=>setVal(e.target.value)}
        onKeyDown={(e)=>{
          if (e.key === 'Enter') { e.preventDefault(); add(); }
          if (e.key === 'Backspace' && !val && tags.length) onChange(tags.slice(0,-1));
        }}
        placeholder={tags.length === 0 ? placeholder : ''}
        style={{ flex:1, minWidth: 80, fontSize:13 }}
      />
    </div>
  );
}

function SpecRows({ value, onChange }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
      {value.map((s, i) => (
        <div key={i} style={{ display:'grid', gridTemplateColumns:'180px 1fr auto', gap:8 }}>
          <Input value={s.k} onChange={(v)=>onChange(value.map((x,k)=>k===i?{...x,k:v}:x))} placeholder="שם המאפיין" />
          <Input value={s.v} onChange={(v)=>onChange(value.map((x,k)=>k===i?{...x,v:v}:x))} placeholder="ערך" />
          <IconBtn label="מחיקה" onClick={()=>onChange(value.filter((_,k)=>k!==i))}><I.x size={14}/></IconBtn>
        </div>
      ))}
      <Btn kind="ghost" size="sm" icon={<I.plus size={14}/>} onClick={()=>onChange([...value, {k:'',v:''}])} style={{ alignSelf:'flex-start' }}>הוספת מאפיין</Btn>
    </div>
  );
}

function RichText({ value, onChange }) {
  const ref = useRef(null);
  return (
    <div style={{ border:'1px solid var(--rule)', borderRadius:10, overflow:'hidden', background:'var(--surface)' }}>
      <div style={{
        display:'flex', gap:2, padding:6,
        borderBottom:'1px solid var(--rule-soft)',
        background:'var(--surface-2)',
      }}>
        {[
          { l:'B', cmd:'bold', s:{fontWeight:700} },
          { l:'I', cmd:'italic', s:{fontStyle:'italic'} },
          { l:'U', cmd:'underline', s:{textDecoration:'underline'} },
          { l:'• רשימה', cmd:'insertUnorderedList' },
          { l:'1. ממוספרת', cmd:'insertOrderedList' },
          { l:'H2', cmd:'formatBlock', arg:'h2' },
          { l:'¶', cmd:'formatBlock', arg:'p' },
        ].map((b, i) => (
          <button key={i} type="button" onMouseDown={(e)=>e.preventDefault()} onClick={()=>{
            document.execCommand(b.cmd, false, b.arg);
            if (ref.current) onChange(ref.current.innerHTML);
          }}
            style={{ padding:'4px 10px', fontSize:12, borderRadius:6, color:'var(--ink-soft)', ...b.s }}
            onMouseEnter={(e)=>e.currentTarget.style.background='var(--surface)'}
            onMouseLeave={(e)=>e.currentTarget.style.background='transparent'}
          >{b.l}</button>
        ))}
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={(e)=>onChange(e.currentTarget.innerHTML)}
        dangerouslySetInnerHTML={{ __html: value || '' }}
        style={{
          padding:'14px 16px', minHeight:140, fontSize:14, lineHeight:1.6, direction:'rtl',
          outline:'none',
        }}
      />
    </div>
  );
}

function Th({ children }) { return <th style={{ padding:'10px 12px', textAlign:'right', fontSize:11, color:'var(--muted)', fontWeight:500 }}>{children}</th>; }
function Td({ children }) { return <td style={{ padding:'10px 12px', verticalAlign:'middle' }}>{children}</td>; }

Object.assign(window, { ProductEditor });
