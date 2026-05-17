// AURALUX admin — CMS Page Builder. The signature flow.
// Block-based editor with drag-reorder, inline editing, and live preview.

const BLOCK_TYPES = [
  { type:'hero',         label:'גיבור',           icon:'★',  desc:'כותרת ראשית עם רקע, באנר עליון של דף' },
  { type:'text',         label:'טקסט',            icon:'¶',  desc:'פסקת טקסט עשירה' },
  { type:'imagetext',    label:'תמונה + טקסט',   icon:'▤',  desc:'תמונה לצד טקסט, אפשר משמאל או מימין' },
  { type:'video',        label:'וידאו',           icon:'▶',  desc:'הטמעת וידאו (YouTube/Vimeo/קובץ)' },
  { type:'carousel',     label:'קרוסלת מוצרים',  icon:'⏵',  desc:'מוצרים נבחרים בגלילה אופקית' },
  { type:'collection',   label:'רשת קולקציה',     icon:'▦',  desc:'תצוגת רשת של מוצרי קולקציה' },
  { type:'faq',          label:'שאלות נפוצות',   icon:'?',  desc:'אקורדיון של שאלות-תשובות' },
  { type:'testimonials', label:'המלצות',          icon:'❝',  desc:'ציטוטים מלקוחות' },
  { type:'features',     label:'רשת תכונות',      icon:'◰',  desc:'4-6 קלפיות עם איקון וטקסט' },
  { type:'cta',          label:'קריאה לפעולה',    icon:'→',  desc:'באנר עם כותרת וכפתור' },
  { type:'banner',       label:'באנר טקסט',       icon:'═',  desc:'שורת מידע צרה' },
  { type:'gallery',      label:'גלריית תמונות',   icon:'⊞',  desc:'4-8 תמונות ברשת' },
];

const defaultData = (type) => ({
  hero:         { title:'כותרת', subtitle:'תת-כותרת', eyebrow:'', ctaLabel:'', ctaHref:'', image:'cream', layout:'right' },
  text:         { body:'פסקת טקסט. תוכלו לעצב, להוסיף הדגשות ולקשר לדפים אחרים.', align:'right' },
  imagetext:    { title:'כותרת', body:'גוף הטקסט', image:'bone', layout:'right', ctaLabel:'', ctaHref:'' },
  video:        { url:'https://www.youtube.com/embed/...', caption:'', ratio:'16/9' },
  carousel:     { title:'מוצרים נבחרים', collectionId:'featured', limit:8 },
  collection:   { title:'קולקציה', collectionId:'new', columns:4 },
  faq:          { title:'שאלות נפוצות', items:[{q:'שאלה ראשונה?', a:'תשובה.'}, {q:'שאלה שנייה?', a:'תשובה.'}] },
  testimonials: { title:'מה אומרים עלינו', items:[{quote:'הציטוט המעולה ביותר.', author:'שם הלקוח', role:'תפקיד'}] },
  features:     { title:'למה אנחנו', items:[{icon:'★', title:'תכונה', body:'תיאור קצר'},{icon:'★', title:'תכונה', body:'תיאור קצר'},{icon:'★', title:'תכונה', body:'תיאור קצר'}] },
  cta:          { title:'הצטרפו לקהילה', body:'10% מתנה בהזמנה הראשונה', ctaLabel:'הרשמה', ctaHref:'/signup', tone:'brand' },
  banner:       { text:'משלוח חינם מעל ₪400 · החזרה תוך 30 יום', tone:'cream' },
  gallery:      { title:'גלריה', items:[{tone:'cream', label:'תמונה 1'},{tone:'bone', label:'תמונה 2'},{tone:'sand', label:'תמונה 3'},{tone:'ink', label:'תמונה 4'}] },
}[type] || {});

function PageBuilder({ pageId, onNav }) {
  const db = useDB();
  const existing = db.cms.find(p => p.id === pageId);
  const isNew = !existing;
  const [p, setP] = useState(() => existing || {
    id: uid(), title:'דף חדש', slug:'/new-page', status:'draft', editor:'רות כהן',
    seoTitle:'', seoDesc:'', featuredImage:'cream', blocks:[],
    updated: new Date().toISOString(),
  });
  const [seoOpen, setSeoOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState('desktop');
  const [collapsed, setCollapsed] = useState({});
  const [dirty, setDirty] = useState(false);
  const [drag, setDrag] = useState(null);
  const set = (patch) => { setP(prev => ({...prev, ...patch})); setDirty(true); };

  const save = (publishNow) => {
    const out = { ...p, status: publishNow ? 'published' : p.status, updated: new Date().toISOString() };
    update(db => {
      const idx = db.cms.findIndex(x => x.id === p.id);
      if (idx >= 0) db.cms[idx] = out;
      else db.cms.unshift(out);
    });
    setDirty(false);
    toast(publishNow ? 'הדף פורסם' : 'נשמר כטיוטה');
    if (isNew) onNav('/cms/' + p.id);
  };

  const addBlock = (type) => {
    const block = { id: uid(), type, data: defaultData(type) };
    set({ blocks: [...p.blocks, block] });
    setAddOpen(false);
  };
  const removeBlock = (id) => set({ blocks: p.blocks.filter(b => b.id !== id) });
  const dupBlock = (id) => {
    const i = p.blocks.findIndex(b => b.id === id);
    const block = p.blocks[i];
    set({ blocks: [...p.blocks.slice(0, i+1), { ...block, id: uid() }, ...p.blocks.slice(i+1)] });
  };
  const moveBlock = (id, dir) => {
    const i = p.blocks.findIndex(b => b.id === id);
    const j = i + dir;
    if (j < 0 || j >= p.blocks.length) return;
    const arr = [...p.blocks];
    [arr[i], arr[j]] = [arr[j], arr[i]];
    set({ blocks: arr });
  };
  const updateBlock = (id, dataPatch) => {
    set({ blocks: p.blocks.map(b => b.id === id ? { ...b, data: { ...b.data, ...dataPatch } } : b) });
  };

  // DnD
  const onDragStart = (e, id) => { setDrag(id); e.dataTransfer.effectAllowed = 'move'; };
  const onDragOver = (e, id) => {
    e.preventDefault();
    if (!drag || drag === id) return;
    const i = p.blocks.findIndex(b => b.id === drag);
    const j = p.blocks.findIndex(b => b.id === id);
    if (i < 0 || j < 0) return;
    const arr = [...p.blocks];
    const [moved] = arr.splice(i, 1);
    arr.splice(j, 0, moved);
    set({ blocks: arr });
  };
  const onDragEnd = () => setDrag(null);

  return (
    <Page max={1800}>
      {/* Page-builder topbar */}
      <div style={{
        display:'flex', alignItems:'center', justifyContent:'space-between',
        gap:24, padding:'24px 0 16px',
        borderBottom:'1px solid var(--rule-soft)',
        marginBottom: 20,
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:14, minWidth:0, flex:1 }}>
          <button onClick={()=>onNav('/cms')} style={{ color:'var(--muted)' }} title="חזרה">
            <I.arrowRight size={20}/>
          </button>
          <div style={{ minWidth:0 }}>
            <input value={p.title} onChange={(e)=>set({title:e.target.value})}
              className="serif"
              style={{
                fontSize:'clamp(24px, 2.4vw, 32px)', fontWeight:500, letterSpacing:'-0.01em',
                lineHeight:1.1, color:'var(--ink)', width:'100%',
              }}
              placeholder="כותרת הדף"
            />
            <div style={{ display:'flex', alignItems:'center', gap:10, marginTop:4 }}>
              <span style={{ fontSize:13, color:'var(--muted)', direction:'ltr' }}>auralux.co.il</span>
              <input value={p.slug} onChange={(e)=>set({slug:e.target.value})}
                style={{ fontSize:13, color:'var(--brand)', direction:'ltr', minWidth: 200 }}
              />
              <Badge tone={p.status==='published'?'positive':'muted'} dot size="sm">
                {p.status==='published'?'פורסם':'טיוטה'}
              </Badge>
              {dirty && <Badge tone="warn" size="sm">לא נשמר</Badge>}
            </div>
          </div>
        </div>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          {/* Preview width toggle */}
          <div style={{ display:'flex', gap:2, padding:3, background:'var(--surface-2)', borderRadius:8 }}>
            {[
              { v:'mobile',  l:'נייד',  size: 18 },
              { v:'tablet',  l:'טאבלט', size: 18 },
              { v:'desktop', l:'שולחני',size: 18 },
            ].map(o => (
              <button key={o.v} onClick={()=>setPreviewMode(o.v)} title={o.l}
                style={{
                  padding:'4px 10px', fontSize:12, borderRadius:6,
                  background: previewMode === o.v ? 'var(--surface)' : 'transparent',
                  color: previewMode === o.v ? 'var(--ink)' : 'var(--muted)',
                  boxShadow: previewMode === o.v ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                }}>{o.l}</button>
            ))}
          </div>
          <Btn kind="ghost" icon={<I.settings size={16}/>} onClick={()=>setSeoOpen(true)}>SEO והגדרות</Btn>
          <Btn kind="ghost" icon={<I.eye size={16}/>} onClick={()=>{
            // Save draft & open preview
            save(false);
            setTimeout(()=>window.open('index.html' + p.slug, '_blank'), 100);
          }}>תצוגה מקדימה</Btn>
          <Btn kind="secondary" onClick={()=>save(false)} disabled={!dirty && !isNew}>שמור טיוטה</Btn>
          <Btn kind="primary" onClick={()=>save(true)}>פרסום</Btn>
        </div>
      </div>

      {/* Editor + Preview */}
      <div style={{ display:'grid', gridTemplateColumns:'420px 1fr', gap:20, alignItems:'flex-start' }}>

        {/* ===== LEFT: BLOCK LIST ===== */}
        <div style={{ position:'sticky', top:144, maxHeight:'calc(100vh - 160px)', overflowY:'auto' }} className="no-scrollbar">
          <Card title={`בלוקים (${p.blocks.length})`} pad={0}>
            {p.blocks.length === 0 ? (
              <div style={{ padding:'40px 20px', textAlign:'center' }}>
                <div style={{
                  display:'inline-flex', width:48, height:48, borderRadius:14,
                  background:'var(--surface-2)', alignItems:'center', justifyContent:'center',
                  color:'var(--muted)', marginBottom:14,
                }}><I.file size={20}/></div>
                <div style={{ fontSize:14, marginBottom:6 }}>אין בלוקים בדף</div>
                <div style={{ fontSize:12, color:'var(--muted)', marginBottom:14 }}>התחילו על-ידי הוספת בלוק ראשון</div>
                <Btn kind="primary" size="sm" icon={<I.plus size={14}/>} onClick={()=>setAddOpen(true)}>הוספת בלוק</Btn>
              </div>
            ) : (
              <>
                <ul style={{ listStyle:'none', padding:0, margin:0 }}>
                  {p.blocks.map((b, i) => {
                    const meta = BLOCK_TYPES.find(t => t.type === b.type);
                    const isCollapsed = collapsed[b.id];
                    const isDragging = drag === b.id;
                    return (
                      <li key={b.id}
                        draggable
                        onDragStart={(e)=>onDragStart(e, b.id)}
                        onDragOver={(e)=>onDragOver(e, b.id)}
                        onDragEnd={onDragEnd}
                        style={{
                          borderTop: i === 0 ? 'none' : '1px solid var(--rule-soft)',
                          opacity: isDragging ? 0.5 : 1,
                          background: isDragging ? 'var(--brand-soft)' : 'transparent',
                          transition:'background .15s',
                        }}
                      >
                        <div style={{
                          display:'flex', alignItems:'center', gap:10,
                          padding:'12px 16px', cursor:'grab',
                        }}>
                          <I.grip size={16} style={{ color:'var(--muted)' }}/>
                          <span style={{
                            width:28, height:28, borderRadius:8,
                            background:'var(--surface-2)', display:'inline-flex',
                            alignItems:'center', justifyContent:'center',
                            fontSize:14, color:'var(--ink-soft)',
                          }}>{meta?.icon}</span>
                          <div style={{ flex:1, minWidth:0 }}>
                            <div style={{ fontSize:13, fontWeight:500 }} className="truncate">{meta?.label}</div>
                            <div style={{ fontSize:11, color:'var(--muted)' }} className="truncate">
                              {blockSummary(b)}
                            </div>
                          </div>
                          <button onClick={()=>setCollapsed({...collapsed, [b.id]: !isCollapsed})}
                            style={{ color:'var(--muted)' }}>
                            <I.chevDown size={16} style={{ transform: isCollapsed ? 'rotate(-90deg)' : 'none', transition:'transform .15s' }}/>
                          </button>
                          <Menu
                            trigger={<IconBtn size={28}><I.more size={14}/></IconBtn>}
                            items={[
                              { label:'שכפול', icon:<I.copy size={14}/>, onClick:()=>dupBlock(b.id) },
                              { label:'הזזה למעלה', icon:<I.chevDown size={14} style={{transform:'rotate(180deg)'}}/>, onClick:()=>moveBlock(b.id, -1) },
                              { label:'הזזה למטה', icon:<I.chevDown size={14}/>, onClick:()=>moveBlock(b.id, 1) },
                              '---',
                              { label:'מחיקה', icon:<I.trash size={14}/>, danger:true, onClick:()=>removeBlock(b.id) },
                            ]}
                          />
                        </div>
                        {!isCollapsed && (
                          <div style={{ padding:'4px 16px 18px 16px' }}>
                            <BlockEditor b={b} update={(patch)=>updateBlock(b.id, patch)} db={db} />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <div style={{ padding:16, borderTop:'1px solid var(--rule-soft)' }}>
                  <Btn kind="secondary" full icon={<I.plus size={16}/>} onClick={()=>setAddOpen(true)}>
                    הוספת בלוק
                  </Btn>
                </div>
              </>
            )}
          </Card>
        </div>

        {/* ===== RIGHT: PREVIEW ===== */}
        <div style={{
          background:'var(--surface)', borderRadius:14, overflow:'hidden',
          border:'1px solid var(--rule-soft)',
        }}>
          <div style={{
            padding:'10px 16px', background:'var(--surface-2)',
            borderBottom:'1px solid var(--rule-soft)',
            display:'flex', justifyContent:'space-between', alignItems:'center',
            fontSize:12, color:'var(--muted)',
          }}>
            <span>תצוגה חיה · {previewMode === 'mobile' ? 'נייד' : previewMode === 'tablet' ? 'טאבלט' : 'שולחני'}</span>
            <span>auralux.co.il{p.slug}</span>
          </div>
          <div style={{
            background: '#1A1815',
            padding: previewMode === 'mobile' ? '40px 18%' : previewMode === 'tablet' ? '24px 14%' : '0',
          }}>
            <div style={{
              maxWidth: previewMode === 'mobile' ? 360 : previewMode === 'tablet' ? 768 : 1200,
              margin:'0 auto', background:'var(--bg)',
              minHeight: 600,
              transition:'max-width .2s',
            }}>
              {p.blocks.length === 0 ? (
                <div style={{ padding:'80px 32px', textAlign:'center', color:'var(--muted)' }}>
                  הדף ריק. הוסיפו בלוק ראשון להתחיל.
                </div>
              ) : (
                p.blocks.map(b => <BlockPreview key={b.id} b={b} db={db}/>)
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SEO panel */}
      <Drawer open={seoOpen} onClose={()=>setSeoOpen(false)} title="הגדרות הדף" width={520}
        footer={<>
          <Btn kind="primary" onClick={()=>{setSeoOpen(false); toast('נשמר');}}>סגירה</Btn>
        </>}>
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <Field label="כותרת SEO" hint="עד 60 תווים" full>
            <Input value={p.seoTitle} onChange={(v)=>set({seoTitle:v})} placeholder={p.title}/>
          </Field>
          <Field label="תיאור SEO" hint="עד 160 תווים" full>
            <Textarea value={p.seoDesc} onChange={(v)=>set({seoDesc:v})} rows={3}/>
          </Field>
          <Field label="תמונה מודגשת" full>
            <Select value={p.featuredImage} onChange={(v)=>set({featuredImage:v})}
              options={[{value:'cream',label:'קרם'},{value:'bone',label:'עצם'},{value:'sand',label:'חול'},{value:'ink',label:'אינק'}]}
            />
          </Field>
          <div style={{ padding:18, borderRadius:10, background:'var(--surface-2)' }}>
            <div style={{ fontSize:11, color:'var(--muted)', marginBottom:4 }}>תצוגה בגוגל:</div>
            <div style={{ direction:'ltr', textAlign:'left' }}>
              <div style={{ fontSize:18, color:'#1A0DAB' }}>{p.seoTitle || p.title}</div>
              <div style={{ fontSize:13, color:'#006621', marginTop:2 }}>auralux.co.il{p.slug}</div>
              <div style={{ fontSize:13, color:'#4D5156', marginTop:4 }}>{p.seoDesc || 'תיאור...'}</div>
            </div>
          </div>
        </div>
      </Drawer>

      {/* Add block modal */}
      <Modal open={addOpen} onClose={()=>setAddOpen(false)} title="הוספת בלוק לדף" size="lg">
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:12 }}>
          {BLOCK_TYPES.map(t => (
            <button key={t.type} onClick={()=>addBlock(t.type)}
              style={{
                padding:'18px', borderRadius:14,
                border:'1px solid var(--rule)', background:'var(--surface)',
                textAlign:'right', cursor:'pointer',
                transition:'border-color .15s, background .15s',
              }}
              onMouseEnter={(e)=>{ e.currentTarget.style.borderColor='var(--brand)'; e.currentTarget.style.background='var(--brand-soft)';}}
              onMouseLeave={(e)=>{ e.currentTarget.style.borderColor='var(--rule)'; e.currentTarget.style.background='var(--surface)';}}
            >
              <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
                <span style={{
                  width:36, height:36, borderRadius:10,
                  background:'var(--surface-2)', display:'inline-flex',
                  alignItems:'center', justifyContent:'center',
                  fontSize:18, color:'var(--ink-soft)', flexShrink:0,
                }}>{t.icon}</span>
                <div>
                  <div style={{ fontSize:14, fontWeight:500 }}>{t.label}</div>
                  <div style={{ fontSize:12, color:'var(--muted)', marginTop:4, lineHeight:1.4 }}>{t.desc}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </Modal>
    </Page>
  );
}

// ────────────────────────────────────────────────────────────────────
// Per-block editor (form fields)
// ────────────────────────────────────────────────────────────────────
function BlockEditor({ b, update, db }) {
  const { data } = b;
  const set = (patch) => update(patch);

  if (b.type === 'hero') {
    return (
      <Fields>
        <Field label="לפני הכותרת" optional><Input value={data.eyebrow} onChange={(v)=>set({eyebrow:v})}/></Field>
        <Field label="כותרת"><Input value={data.title} onChange={(v)=>set({title:v})}/></Field>
        <Field label="תת-כותרת"><Textarea value={data.subtitle} onChange={(v)=>set({subtitle:v})} rows={2}/></Field>
        <Row>
          <Field label="כיתוב כפתור"><Input value={data.ctaLabel} onChange={(v)=>set({ctaLabel:v})}/></Field>
          <Field label="קישור"><Input value={data.ctaHref} onChange={(v)=>set({ctaHref:v})}/></Field>
        </Row>
        <Row>
          <Field label="תמונה"><ToneSelect value={data.image} onChange={(v)=>set({image:v})}/></Field>
          <Field label="פריסה"><Select value={data.layout} onChange={(v)=>set({layout:v})} options={[{value:'right',label:'תמונה מימין'},{value:'left',label:'תמונה משמאל'},{value:'full',label:'מלא רוחב'}]}/></Field>
        </Row>
      </Fields>
    );
  }

  if (b.type === 'text') {
    return (
      <Fields>
        <Field label="גוף הטקסט">
          <Textarea value={data.body} onChange={(v)=>set({body:v})} rows={6}/>
        </Field>
        <Field label="יישור">
          <Select value={data.align} onChange={(v)=>set({align:v})} options={[
            {value:'right',label:'ימינה'},{value:'center',label:'מרכז'},{value:'left',label:'שמאלה'},
          ]}/>
        </Field>
      </Fields>
    );
  }

  if (b.type === 'imagetext') {
    return (
      <Fields>
        <Field label="כותרת"><Input value={data.title} onChange={(v)=>set({title:v})}/></Field>
        <Field label="גוף הטקסט"><Textarea value={data.body} onChange={(v)=>set({body:v})} rows={4}/></Field>
        <Row>
          <Field label="כיתוב כפתור" optional><Input value={data.ctaLabel} onChange={(v)=>set({ctaLabel:v})}/></Field>
          <Field label="קישור" optional><Input value={data.ctaHref} onChange={(v)=>set({ctaHref:v})}/></Field>
        </Row>
        <Row>
          <Field label="תמונה"><ToneSelect value={data.image} onChange={(v)=>set({image:v})}/></Field>
          <Field label="פריסה"><Select value={data.layout} onChange={(v)=>set({layout:v})} options={[
            {value:'right',label:'תמונה מימין'},{value:'left',label:'תמונה משמאל'},
          ]}/></Field>
        </Row>
      </Fields>
    );
  }

  if (b.type === 'video') {
    return (
      <Fields>
        <Field label="כתובת URL"><Input value={data.url} onChange={(v)=>set({url:v})} placeholder="YouTube / Vimeo / קובץ"/></Field>
        <Field label="כיתוב מתחת" optional><Input value={data.caption} onChange={(v)=>set({caption:v})}/></Field>
        <Field label="יחס תצוגה"><Select value={data.ratio} onChange={(v)=>set({ratio:v})} options={['16/9','4/3','1/1','21/9']}/></Field>
      </Fields>
    );
  }

  if (b.type === 'carousel' || b.type === 'collection') {
    return (
      <Fields>
        <Field label="כותרת"><Input value={data.title} onChange={(v)=>set({title:v})}/></Field>
        <Field label="קולקציה">
          <Select value={data.collectionId} onChange={(v)=>set({collectionId:v})}
            options={db.collections.map(c=>({value:c.id, label:c.name}))}/>
        </Field>
        <Field label={b.type === 'collection' ? 'עמודות' : 'מס׳ מוצרים'}>
          <Input value={b.type === 'collection' ? data.columns : data.limit}
            onChange={(v)=>set(b.type === 'collection' ? {columns:parseInt(v)||4} : {limit:parseInt(v)||8})}
            type="number"/>
        </Field>
      </Fields>
    );
  }

  if (b.type === 'faq') {
    return (
      <Fields>
        <Field label="כותרת"><Input value={data.title} onChange={(v)=>set({title:v})}/></Field>
        <div>
          <div style={{ fontSize:13, color:'var(--ink-soft)', marginBottom:8 }}>שאלות ותשובות</div>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {(data.items||[]).map((item, i)=>(
              <div key={i} style={{ padding:10, border:'1px solid var(--rule-soft)', borderRadius:8, background:'var(--surface)' }}>
                <Input value={item.q} onChange={(v)=>set({items: data.items.map((x,k)=>k===i?{...x,q:v}:x)})} placeholder="שאלה"/>
                <div style={{ marginTop:6 }}>
                  <Textarea value={item.a} onChange={(v)=>set({items: data.items.map((x,k)=>k===i?{...x,a:v}:x)})} placeholder="תשובה" rows={2}/>
                </div>
                <Btn kind="link" size="sm" danger onClick={()=>set({items: data.items.filter((_,k)=>k!==i)})}>הסרת שאלה</Btn>
              </div>
            ))}
            <Btn kind="ghost" size="sm" icon={<I.plus size={14}/>} onClick={()=>set({items:[...(data.items||[]), {q:'',a:''}]})}>הוספת שאלה</Btn>
          </div>
        </div>
      </Fields>
    );
  }

  if (b.type === 'testimonials') {
    return (
      <Fields>
        <Field label="כותרת"><Input value={data.title} onChange={(v)=>set({title:v})}/></Field>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {(data.items||[]).map((item, i)=>(
            <div key={i} style={{ padding:10, border:'1px solid var(--rule-soft)', borderRadius:8 }}>
              <Textarea value={item.quote} onChange={(v)=>set({items: data.items.map((x,k)=>k===i?{...x,quote:v}:x)})} placeholder="ציטוט" rows={2}/>
              <div style={{ marginTop:6, display:'grid', gridTemplateColumns:'1fr 1fr', gap:6 }}>
                <Input value={item.author} onChange={(v)=>set({items: data.items.map((x,k)=>k===i?{...x,author:v}:x)})} placeholder="שם"/>
                <Input value={item.role} onChange={(v)=>set({items: data.items.map((x,k)=>k===i?{...x,role:v}:x)})} placeholder="תפקיד"/>
              </div>
              <Btn kind="link" size="sm" danger onClick={()=>set({items: data.items.filter((_,k)=>k!==i)})}>הסרה</Btn>
            </div>
          ))}
          <Btn kind="ghost" size="sm" icon={<I.plus size={14}/>} onClick={()=>set({items:[...(data.items||[]), {quote:'',author:'',role:''}]})}>הוספת ציטוט</Btn>
        </div>
      </Fields>
    );
  }

  if (b.type === 'features') {
    return (
      <Fields>
        <Field label="כותרת"><Input value={data.title} onChange={(v)=>set({title:v})}/></Field>
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {(data.items||[]).map((item, i)=>(
            <div key={i} style={{ padding:10, border:'1px solid var(--rule-soft)', borderRadius:8 }}>
              <Row>
                <Field label="איקון"><Input value={item.icon} onChange={(v)=>set({items: data.items.map((x,k)=>k===i?{...x,icon:v}:x)})}/></Field>
                <Field label="כותרת"><Input value={item.title} onChange={(v)=>set({items: data.items.map((x,k)=>k===i?{...x,title:v}:x)})}/></Field>
              </Row>
              <div style={{ marginTop:6 }}>
                <Textarea value={item.body} onChange={(v)=>set({items: data.items.map((x,k)=>k===i?{...x,body:v}:x)})} rows={2}/>
              </div>
              <Btn kind="link" size="sm" danger onClick={()=>set({items: data.items.filter((_,k)=>k!==i)})}>הסרה</Btn>
            </div>
          ))}
          <Btn kind="ghost" size="sm" icon={<I.plus size={14}/>} onClick={()=>set({items:[...(data.items||[]), {icon:'★',title:'',body:''}]})}>הוספת תכונה</Btn>
        </div>
      </Fields>
    );
  }

  if (b.type === 'cta') {
    return (
      <Fields>
        <Field label="כותרת"><Input value={data.title} onChange={(v)=>set({title:v})}/></Field>
        <Field label="גוף"><Textarea value={data.body} onChange={(v)=>set({body:v})} rows={2}/></Field>
        <Row>
          <Field label="כיתוב כפתור"><Input value={data.ctaLabel} onChange={(v)=>set({ctaLabel:v})}/></Field>
          <Field label="קישור"><Input value={data.ctaHref} onChange={(v)=>set({ctaHref:v})}/></Field>
        </Row>
        <Field label="גוון"><Select value={data.tone} onChange={(v)=>set({tone:v})} options={[
          {value:'brand',label:'מותג'},{value:'ink',label:'אינק'},{value:'cream',label:'קרם'},
        ]}/></Field>
      </Fields>
    );
  }

  if (b.type === 'banner') {
    return (
      <Fields>
        <Field label="טקסט"><Input value={data.text} onChange={(v)=>set({text:v})}/></Field>
        <Field label="גוון"><Select value={data.tone} onChange={(v)=>set({tone:v})} options={[
          {value:'cream',label:'קרם'},{value:'brand',label:'מותג'},{value:'ink',label:'אינק'},
        ]}/></Field>
      </Fields>
    );
  }

  if (b.type === 'gallery') {
    return (
      <Fields>
        <Field label="כותרת"><Input value={data.title} onChange={(v)=>set({title:v})}/></Field>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:8 }}>
          {(data.items||[]).map((item, i)=>(
            <div key={i} style={{ position:'relative' }}>
              <Placeholder label={item.label} ratio="1/1" tone={item.tone}/>
              <button onClick={()=>set({items: data.items.filter((_,k)=>k!==i)})}
                style={{ position:'absolute', top:4, right:4, width:22, height:22, borderRadius:999, background:'rgba(0,0,0,0.5)', color:'#fff' }}>
                <I.x size={12}/>
              </button>
            </div>
          ))}
          <button onClick={()=>set({items:[...(data.items||[]), {tone:'bone',label:'תמונה'}]})}
            style={{ aspectRatio:'1/1', border:'1.5px dashed var(--rule)', borderRadius:8, color:'var(--muted)' }}>
            <I.plus size={16}/>
          </button>
        </div>
      </Fields>
    );
  }

  return null;
}

const Fields = ({ children }) => <div style={{ display:'flex', flexDirection:'column', gap:10 }}>{children}</div>;
const Row = ({ children }) => <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>{children}</div>;
const ToneSelect = ({ value, onChange }) => (
  <Select value={value} onChange={onChange} options={[
    {value:'cream',label:'קרם'},{value:'bone',label:'עצם'},{value:'sand',label:'חול'},{value:'ink',label:'אינק'},
  ]}/>
);

// ────────────────────────────────────────────────────────────────────
// Block summary (for the list)
// ────────────────────────────────────────────────────────────────────
function blockSummary(b) {
  const d = b.data || {};
  if (b.type === 'hero')         return d.title || d.subtitle || 'ללא כותרת';
  if (b.type === 'text')         return (d.body||'').slice(0,40);
  if (b.type === 'imagetext')    return d.title || (d.body||'').slice(0,30);
  if (b.type === 'video')        return d.caption || 'וידאו';
  if (b.type === 'carousel')     return d.title || 'קרוסלת מוצרים';
  if (b.type === 'collection')   return d.title || 'קולקציה';
  if (b.type === 'faq')          return `${(d.items||[]).length} שאלות`;
  if (b.type === 'testimonials') return `${(d.items||[]).length} ציטוטים`;
  if (b.type === 'features')     return `${(d.items||[]).length} תכונות`;
  if (b.type === 'cta')          return d.title || 'קריאה לפעולה';
  if (b.type === 'banner')       return d.text;
  if (b.type === 'gallery')      return `${(d.items||[]).length} תמונות`;
  return '';
}

// ────────────────────────────────────────────────────────────────────
// Block preview (rendered)
// ────────────────────────────────────────────────────────────────────
function BlockPreview({ b, db }) {
  const d = b.data || {};

  if (b.type === 'hero') {
    return (
      <section style={{
        background:'var(--bg)',
        padding:'48px 56px',
        display:'grid', gridTemplateColumns: d.layout === 'full' ? '1fr' : '1fr 1fr',
        gap:48, alignItems:'center',
      }}>
        <div style={{ order: d.layout === 'left' ? 2 : 1 }}>
          {d.eyebrow && <div style={{ fontSize:13, color:'var(--brand)', marginBottom:14 }}>{d.eyebrow}</div>}
          <h1 className="serif" style={{
            margin:0, fontWeight:500,
            fontSize:'clamp(48px, 6vw, 88px)',
            letterSpacing:'-0.03em', lineHeight:0.95,
          }}>{d.title}</h1>
          {d.subtitle && <p style={{ marginTop:18, fontSize:18, lineHeight:1.5, color:'var(--ink-soft)', maxWidth:480 }}>{d.subtitle}</p>}
          {d.ctaLabel && (
            <a href={d.ctaHref} style={{
              display:'inline-flex', marginTop:24,
              padding:'14px 28px', background:'var(--brand)', color:'#fff',
              borderRadius:999, fontSize:14, fontWeight:500,
            }}>{d.ctaLabel}</a>
          )}
        </div>
        {d.layout !== 'full' && (
          <div style={{ order: d.layout === 'left' ? 1 : 2 }}>
            <Placeholder label="HERO IMAGE" ratio="4/5" tone={d.image||'cream'}/>
          </div>
        )}
      </section>
    );
  }

  if (b.type === 'text') {
    return (
      <section style={{ padding:'40px 56px' }}>
        <p style={{
          margin:0, maxWidth:680, fontSize:17, lineHeight:1.7,
          textAlign: d.align, color:'var(--ink-soft)',
          marginInline: d.align === 'center' ? 'auto' : d.align === 'left' ? 'auto 0' : '0 auto',
        }}>{d.body}</p>
      </section>
    );
  }

  if (b.type === 'imagetext') {
    return (
      <section style={{ padding:'56px' }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:48, alignItems:'center' }}>
          <div style={{ order: d.layout === 'left' ? 2 : 1 }}>
            <h2 className="serif" style={{ margin:0, fontSize:'clamp(28px,3vw,44px)', fontWeight:500, letterSpacing:'-0.01em' }}>{d.title}</h2>
            <p style={{ marginTop:18, fontSize:15, lineHeight:1.7, color:'var(--ink-soft)' }}>{d.body}</p>
            {d.ctaLabel && (
              <a href={d.ctaHref} style={{ display:'inline-block', marginTop:18, fontSize:14, color:'var(--brand)', borderBottom:'1px solid' }}>{d.ctaLabel}</a>
            )}
          </div>
          <div style={{ order: d.layout === 'left' ? 1 : 2 }}>
            <Placeholder label="IMAGE" ratio="4/5" tone={d.image}/>
          </div>
        </div>
      </section>
    );
  }

  if (b.type === 'video') {
    return (
      <section style={{ padding:'40px 56px' }}>
        <div style={{ background:'#1A1815', aspectRatio: d.ratio, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', borderRadius:8 }}>
          <div style={{ textAlign:'center' }}>
            <I.eye size={48} style={{ opacity:0.4 }}/>
            <div style={{ marginTop:8, fontSize:13, opacity:0.6, direction:'ltr' }}>{d.url}</div>
          </div>
        </div>
        {d.caption && <div style={{ marginTop:14, fontSize:13, color:'var(--muted)', textAlign:'center' }}>{d.caption}</div>}
      </section>
    );
  }

  if (b.type === 'carousel') {
    const tones = ['cream','bone','sand','cream','bone','sand'];
    return (
      <section style={{ padding:'40px 56px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom:18 }}>
          <h3 style={{ margin:0, fontSize:14, color:'var(--brand)' }}>{d.title}</h3>
          <a href="#" style={{ fontSize:13, color:'var(--brand)', borderBottom:'1px solid' }}>כל המוצרים</a>
        </div>
        <div style={{ display:'flex', gap:18, overflowX:'auto' }} className="no-scrollbar">
          {Array.from({length: d.limit || 6}).map((_,i)=>(
            <div key={i} style={{ width:200, flexShrink:0 }}>
              <Placeholder label="LAMP" ratio="1/1.05" tone={tones[i%6]}/>
              <div style={{ marginTop:10, fontSize:12, color:'var(--muted)' }}>מותג</div>
              <div style={{ fontSize:14 }}>שם המוצר</div>
              <div style={{ fontSize:13, color:'var(--brand)', marginTop:4 }}>₪999</div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (b.type === 'collection') {
    const tones = ['cream','bone','sand','cream','bone','sand','cream','bone'];
    return (
      <section style={{ padding:'40px 56px' }}>
        <h3 style={{ margin:'0 0 18px', fontSize:14, color:'var(--brand)' }}>{d.title}</h3>
        <div style={{ display:'grid', gridTemplateColumns:`repeat(${d.columns||4}, 1fr)`, gap:18 }}>
          {Array.from({length: (d.columns||4) * 2}).map((_,i)=>(
            <div key={i}>
              <Placeholder label="LAMP" ratio="1/1.05" tone={tones[i%8]}/>
              <div style={{ marginTop:10, fontSize:14 }}>שם המוצר</div>
              <div style={{ fontSize:13, color:'var(--brand)' }}>₪999</div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (b.type === 'faq') {
    return (
      <section style={{ padding:'56px' }}>
        <h2 className="serif" style={{ margin:'0 0 32px', fontSize:'clamp(28px,3vw,40px)', fontWeight:500 }}>{d.title}</h2>
        <div>
          {(d.items||[]).map((item, i)=>(
            <details key={i} style={{ borderTop:'1px solid var(--rule)', padding:'18px 0' }} open={i===0}>
              <summary style={{ fontSize:16, fontWeight:500, cursor:'pointer', display:'flex', justifyContent:'space-between' }}>
                {item.q}
                <span style={{ color:'var(--brand)' }}>+</span>
              </summary>
              <p style={{ marginTop:10, fontSize:14, color:'var(--ink-soft)', lineHeight:1.6 }}>{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    );
  }

  if (b.type === 'testimonials') {
    return (
      <section style={{ padding:'56px', background:'var(--surface-2)' }}>
        <h3 style={{ margin:'0 0 28px', fontSize:14, color:'var(--brand)' }}>{d.title}</h3>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:24 }}>
          {(d.items||[]).map((item, i)=>(
            <blockquote key={i} style={{ margin:0 }}>
              <p className="serif" style={{ margin:0, fontSize:22, fontWeight:500, lineHeight:1.3, letterSpacing:'-0.01em' }}>"{item.quote}"</p>
              <footer style={{ marginTop:14, fontSize:13 }}>
                <div style={{ fontWeight:500 }}>{item.author}</div>
                <div style={{ color:'var(--muted)' }}>{item.role}</div>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    );
  }

  if (b.type === 'features') {
    return (
      <section style={{ padding:'56px' }}>
        <h3 style={{ margin:'0 0 28px', fontSize:14, color:'var(--brand)' }}>{d.title}</h3>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:24 }}>
          {(d.items||[]).map((item, i)=>(
            <div key={i}>
              <span style={{
                display:'inline-flex', width:44, height:44, borderRadius:12,
                background:'var(--surface-2)', alignItems:'center', justifyContent:'center',
                fontSize:18, color:'var(--brand)',
              }}>{item.icon}</span>
              <div className="serif" style={{ marginTop:14, fontSize:22, fontWeight:500 }}>{item.title}</div>
              <p style={{ marginTop:6, fontSize:14, color:'var(--ink-soft)', lineHeight:1.6 }}>{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (b.type === 'cta') {
    const bg = d.tone === 'brand' ? 'var(--brand)' : d.tone === 'ink' ? 'var(--ink)' : 'var(--surface-2)';
    const fg = (d.tone === 'brand' || d.tone === 'ink') ? '#fff' : 'var(--ink)';
    return (
      <section style={{ background: bg, color: fg, padding:'56px', textAlign:'center' }}>
        <h2 className="serif" style={{ margin:0, fontSize:'clamp(32px, 4vw, 56px)', fontWeight:500, letterSpacing:'-0.02em' }}>{d.title}</h2>
        <p style={{ margin:'14px 0 0', fontSize:16, opacity:0.85 }}>{d.body}</p>
        {d.ctaLabel && (
          <a href={d.ctaHref} style={{
            display:'inline-block', marginTop:24,
            padding:'14px 34px',
            background: d.tone === 'brand' ? '#fff' : 'var(--brand)',
            color: d.tone === 'brand' ? 'var(--brand)' : '#fff',
            borderRadius:999, fontSize:14, fontWeight:500,
          }}>{d.ctaLabel}</a>
        )}
      </section>
    );
  }

  if (b.type === 'banner') {
    const bg = d.tone === 'brand' ? 'var(--brand)' : d.tone === 'ink' ? 'var(--ink)' : 'var(--surface-2)';
    const fg = (d.tone === 'brand' || d.tone === 'ink') ? '#fff' : 'var(--ink-soft)';
    return (
      <section style={{ background:bg, color:fg, padding:'14px 56px', fontSize:13, textAlign:'center' }}>
        {d.text}
      </section>
    );
  }

  if (b.type === 'gallery') {
    return (
      <section style={{ padding:'56px' }}>
        <h3 style={{ margin:'0 0 18px', fontSize:14, color:'var(--brand)' }}>{d.title}</h3>
        <div style={{ display:'grid', gridTemplateColumns:`repeat(${Math.min(4,(d.items||[]).length)}, 1fr)`, gap:14 }}>
          {(d.items||[]).map((item, i)=>(
            <div key={i}><Placeholder label={item.label} ratio="1/1" tone={item.tone}/></div>
          ))}
        </div>
      </section>
    );
  }

  return null;
}

Object.assign(window, { PageBuilder, BLOCK_TYPES });
