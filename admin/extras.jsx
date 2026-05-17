// AURALUX admin — Extra modules:
// AbandonedCarts, EmailTemplates list+editor, Reports, Media, Team, Roles, MenusEditor

// ════════════════════════════════════════════════════════════════════
// ABANDONED CARTS
// ════════════════════════════════════════════════════════════════════
function AbandonedCarts({ onNav }) {
  const { abandoned, coupons } = useDB();
  const [q, setQ] = useState('');
  const [statusTab, setStatusTab] = useState('all');

  const filtered = useMemo(()=>{
    let arr = [...abandoned];
    if (statusTab !== 'all') arr = arr.filter(c => c.status === statusTab);
    if (q) {
      const Q = q.toLowerCase();
      arr = arr.filter(c => (c.customer?.name||'').toLowerCase().includes(Q) || (c.email||'').toLowerCase().includes(Q));
    }
    return arr;
  }, [abandoned, q, statusTab]);

  const tabs = [
    { value:'all',       label:'הכל',         count: abandoned.length },
    { value:'active',    label:'פעילים',      count: abandoned.filter(a=>a.status==='active').length },
    { value:'sent',      label:'נשלחה התראה', count: abandoned.filter(a=>a.status==='sent').length },
    { value:'recovered', label:'שוחזרו',      count: abandoned.filter(a=>a.status==='recovered').length },
  ];

  const sendRecovery = (id) => {
    update(db => {
      const a = db.abandoned.find(x => x.id === id);
      if (a) { a.status = 'sent'; a.recoveryCoupon = a.recoveryCoupon || 'RECOVER10'; }
    });
    toast('הודעת שחזור נשלחה');
  };

  const markRecovered = (id) => {
    update(db => { const a = db.abandoned.find(x => x.id === id); if (a) a.status = 'recovered'; });
    toast('סומן כשוחזר');
  };

  const totalValue = abandoned.reduce((s,a)=>s+a.value, 0);
  const recoveredValue = abandoned.filter(a=>a.status==='recovered').reduce((s,a)=>s+a.value, 0);

  const columns = [
    { label:'לקוח', render:(a)=>(
      <div>
        <div style={{ fontSize:14, fontWeight: a.customer ? 500 : 400 }}>
          {a.customer?.name || 'אורח'}
        </div>
        <div style={{ fontSize:12, color:'var(--muted)' }}>{a.email || a.phone || 'ללא פרטי קשר'}</div>
      </div>
    )},
    { label:'פריטים', render:(a)=>(
      <div style={{ display:'flex', gap:4 }}>
        {a.items.slice(0,3).map((it,i)=>(
          <div key={i} style={{ width:32 }}>
            <Placeholder label={it.brand} ratio="1/1" tone={it.tone||'bone'}/>
          </div>
        ))}
        {a.items.length > 3 && <div style={{
          width:32, height:32, borderRadius:6,
          background:'var(--surface-2)', fontSize:11,
          display:'inline-flex', alignItems:'center', justifyContent:'center',
          color:'var(--muted)',
        }}>+{a.items.length-3}</div>}
      </div>
    )},
    { label:'ערך', render:(a)=><span className="nums" style={{ color:'var(--brand)', fontWeight:500 }}>{fmtNIS(a.value)}</span> },
    { label:'פעילות אחרונה', render:(a)=><span style={{fontSize:13, color:'var(--muted)'}}>{relTime(a.lastActivity)}</span> },
    { label:'סטטוס', render:(a)=>(
      <Badge tone={a.status==='recovered'?'positive':a.status==='sent'?'info':'warn'} dot size="sm">
        {a.status==='recovered'?'שוחזר':a.status==='sent'?'נשלח':'פעיל'}
      </Badge>
    )},
    { label:'', width:200, render:(a)=>(
      <div style={{ display:'flex', gap:6 }} onClick={(e)=>e.stopPropagation()}>
        {a.status !== 'recovered' && (
          <>
            <Btn kind="secondary" size="sm" icon={<I.mail size={14}/>} onClick={()=>sendRecovery(a.id)} disabled={!a.email}>
              שליחת הודעה
            </Btn>
            <Btn kind="link" size="sm" onClick={()=>markRecovered(a.id)}>סמן כשוחזר</Btn>
          </>
        )}
      </div>
    )},
  ];

  return (
    <Page>
      <PageHeader
        title="סלים ננטשים"
        subtitle="מעקב אחר סלי קנייה שלא הושלמו ושליחת הודעות שחזור"
        actions={
          <Btn kind="primary" icon={<I.mail size={16}/>}>הודעה לכולם</Btn>
        }
      />

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16, marginBottom:24 }}>
        <StatCard label="סלים פעילים" value={abandoned.filter(a=>a.status==='active').length} icon={<I.cartX size={18}/>} />
        <StatCard label="ערך כולל" value={fmtNIS(totalValue)} icon={<I.tag size={18}/>} accent />
        <StatCard label="שוחזרו" value={abandoned.filter(a=>a.status==='recovered').length} icon={<I.check size={18}/>} delta={fmtNIS(recoveredValue)} deltaTone="positive" />
        <StatCard label="שיעור שחזור" value={`${Math.round(abandoned.filter(a=>a.status==='recovered').length / abandoned.length * 100)}%`} icon={<I.refresh size={18}/>} />
      </div>

      <Tabs tabs={tabs} value={statusTab} onChange={setStatusTab}/>

      <div style={{ display:'flex', gap:12, marginBottom:16, alignItems:'center' }}>
        <SearchInput value={q} onChange={setQ} placeholder="חיפוש לפי שם או אימייל…"/>
        <div style={{ marginInlineStart:'auto', fontSize:13, color:'var(--muted)' }}>{filtered.length} סלים</div>
      </div>

      <Table columns={columns} rows={filtered}/>
    </Page>
  );
}

// ════════════════════════════════════════════════════════════════════
// EMAIL TEMPLATES
// ════════════════════════════════════════════════════════════════════
function EmailTemplatesList({ onNav }) {
  const { emails } = useDB();

  const groupIcons = {
    order_confirmation:'✓', payment_received:'✓', order_shipped:'⌥', order_completed:'★',
    order_cancelled:'✕', refund:'↺', abandoned_cart:'↩', welcome:'☆', coupon:'🏷', marketing:'📣',
  };

  return (
    <Page>
      <PageHeader
        title="תבניות אימייל"
        subtitle="ניהול אימיילים אוטומטיים ושיווקיים שנשלחים ללקוחות"
        actions={
          <Btn kind="primary" icon={<I.plus size={16}/>}>תבנית חדשה</Btn>
        }
      />

      <div style={{ display:'grid', gridTemplateColumns:'repeat(2, 1fr)', gap:14 }}>
        {emails.map(e => (
          <button key={e.id} onClick={()=>onNav('/emails/'+e.id)}
            style={{
              padding:18, background:'var(--surface)',
              border:'1px solid var(--rule-soft)', borderRadius:14,
              textAlign:'right', transition:'border-color .15s',
            }}
            onMouseEnter={(ev)=>ev.currentTarget.style.borderColor='var(--brand)'}
            onMouseLeave={(ev)=>ev.currentTarget.style.borderColor='var(--rule-soft)'}
          >
            <div style={{ display:'flex', gap:14, alignItems:'flex-start' }}>
              <span style={{
                width:40, height:40, borderRadius:10,
                background: e.active ? 'var(--brand-soft)' : 'var(--surface-2)',
                color: e.active ? 'var(--brand)' : 'var(--muted)',
                display:'inline-flex', alignItems:'center', justifyContent:'center',
                fontSize:18, flexShrink:0,
              }}>{groupIcons[e.key] || '✉'}</span>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8 }}>
                  <h3 style={{ margin:0, fontSize:16, fontWeight:500 }}>{e.name}</h3>
                  <Badge tone={e.active?'positive':'muted'} size="sm" dot>{e.active?'פעיל':'מושבת'}</Badge>
                </div>
                <div style={{ fontSize:13, color:'var(--muted)', marginTop:6 }}>{e.subject}</div>
                <div style={{ fontSize:12, color:'var(--muted)', marginTop:8, fontFamily:'JetBrains Mono, monospace' }}>{e.key}</div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </Page>
  );
}

function EmailEditor({ emailId, onNav }) {
  const { emails } = useDB();
  const existing = emails.find(e => e.id === emailId);
  const [e, setE] = useState(existing);
  const [dirty, setDirty] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const set = (patch) => { setE(prev => ({...prev, ...patch})); setDirty(true); };

  if (!e) return <Page><EmptyState title="תבנית לא נמצאה"/></Page>;

  const save = () => {
    update(db => { const idx = db.emails.findIndex(x=>x.id===e.id); db.emails[idx] = e; });
    setDirty(false);
    toast('תבנית נשמרה');
  };

  const previewBody = (e.body || '')
    .replace(/{{customer_name}}/g, 'דניאל לוי')
    .replace(/{{order_number}}/g, '#10242')
    .replace(/{{order_total}}/g, '₪1,890')
    .replace(/{{tracking_number}}/g, 'IL10003567')
    .replace(/{{coupon_code}}/g, 'WELCOME10')
    .replace(/{{store_name}}/g, 'אוראלוקס')
    .replace(/{{product_name}}/g, 'מנורת ארקו');

  return (
    <Page>
      <PageHeader
        breadcrumb={[{label:'תבניות אימייל', href:'#/emails'}, {label:e.name}]}
        title={e.name}
        subtitle={<span style={{ fontFamily:'JetBrains Mono, monospace', fontSize:12 }}>{e.key}</span>}
        actions={
          <>
            <Btn kind="secondary" icon={<I.send size={16}/>} onClick={()=>toast('נשלח בדיקה ל-ruth@auralux.co.il')}>שליחת בדיקה</Btn>
            <Btn kind="secondary" icon={<I.eye size={16}/>} onClick={()=>setPreviewOpen(true)}>תצוגה מקדימה</Btn>
            <Btn kind="primary" onClick={save} disabled={!dirty}>שמירה</Btn>
          </>
        }
      />

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:24 }}>
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <Card title="שורת נושא ותצוגה">
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <Field label="שורת נושא"><Input value={e.subject} onChange={(v)=>set({subject:v})}/></Field>
              <Field label="טקסט תצוגה (preview)" hint="הטקסט שמופיע מתחת לשורת הנושא בתיבת הדואר"><Input value={e.preview} onChange={(v)=>set({preview:v})}/></Field>
            </div>
          </Card>

          <Card title="גוף ההודעה">
            <Textarea value={e.body} onChange={(v)=>set({body:v})} rows={14}
              style={{ fontFamily:'JetBrains Mono, monospace', fontSize:13, lineHeight:1.7 }}/>
            <div style={{ marginTop:14, fontSize:12, color:'var(--muted)' }}>
              השתמשו במשתנים — לחצו כדי להעתיק:
            </div>
            <div style={{ marginTop:8, display:'flex', flexWrap:'wrap', gap:6 }}>
              {['{{customer_name}}','{{order_number}}','{{order_total}}','{{tracking_number}}','{{coupon_code}}','{{store_name}}','{{product_name}}'].map(v => (
                <button key={v} onClick={()=>{navigator.clipboard?.writeText(v); toast('הועתק: ' + v);}}
                  style={{
                    padding:'3px 8px', fontSize:12, borderRadius:6,
                    background:'var(--surface-2)', color:'var(--ink-soft)',
                    fontFamily:'JetBrains Mono, monospace',
                  }}>{v}</button>
              ))}
            </div>
          </Card>
        </div>

        <aside style={{ position:'sticky', top:144, display:'flex', flexDirection:'column', gap:16 }}>
          <Card title="סטטוס">
            <Toggle value={e.active} onChange={(v)=>set({active:v})}
              label={e.active ? 'תבנית פעילה' : 'תבנית מושבתת'}
              description="אימיילים יישלחו אוטומטית רק אם התבנית פעילה"/>
          </Card>

          <Card title="תצוגה מקדימה" pad={0}>
            <div style={{ padding:14, borderBottom:'1px solid var(--rule-soft)' }}>
              <div style={{ fontSize:11, color:'var(--muted)' }}>מאת אוראלוקס</div>
              <div style={{ fontSize:14, fontWeight:500, marginTop:4 }}>{e.subject.replace('{{order_number}}','#10242')}</div>
              <div style={{ fontSize:12, color:'var(--muted)', marginTop:2 }}>{e.preview}</div>
            </div>
            <div style={{ padding:16, fontSize:13, lineHeight:1.6, whiteSpace:'pre-wrap', maxHeight:240, overflow:'auto' }}>
              {previewBody}
            </div>
          </Card>
        </aside>
      </div>

      <Modal open={previewOpen} onClose={()=>setPreviewOpen(false)} title="תצוגה מקדימה של אימייל" size="md">
        <div style={{ border:'1px solid var(--rule)', borderRadius:10, overflow:'hidden' }}>
          <div style={{ padding:14, background:'var(--surface-2)', borderBottom:'1px solid var(--rule-soft)' }}>
            <div style={{ fontSize:12 }}><strong>מאת:</strong> {e.subject ? 'אוראלוקס <orders@auralux.co.il>' : ''}</div>
            <div style={{ fontSize:12 }}><strong>אל:</strong> daniel@example.com</div>
            <div style={{ fontSize:14, fontWeight:500, marginTop:8 }}>{e.subject.replace('{{order_number}}','#10242')}</div>
          </div>
          <div style={{ padding:24, fontSize:14, lineHeight:1.7, whiteSpace:'pre-wrap' }}>
            {previewBody}
          </div>
        </div>
      </Modal>
    </Page>
  );
}

// ════════════════════════════════════════════════════════════════════
// REPORTS
// ════════════════════════════════════════════════════════════════════
function Reports({ onNav }) {
  const { orders, products, customers, coupons } = useDB();
  const [range, setRange] = useState('30d');

  const days = { '7d':7, '30d':30, '90d':90, '365d':365 }[range] || 30;
  const cutoff = Date.now() - days * 24*3600*1000;
  const orderInRange = orders.filter(o => new Date(o.created).getTime() > cutoff);

  // Sales by day
  const byDay = Array.from({length: days}, (_,i) => {
    const start = cutoff + i * 24*3600*1000;
    const end = start + 24*3600*1000;
    const slice = orders.filter(o => {
      const t = new Date(o.created).getTime();
      return t >= start && t < end;
    });
    return { label: i+1, value: slice.reduce((s,o)=>s+o.total, 0) };
  });

  // Sales by category
  const byCategory = {};
  orderInRange.forEach(o => o.items.forEach(it => {
    const p = products.find(x => x.id === it.productId);
    if (!p) return;
    byCategory[p.category] = (byCategory[p.category] || 0) + it.price * it.qty;
  }));
  const catRows = Object.entries(byCategory).sort((a,b)=>b[1]-a[1]);

  // Bestsellers
  const productSales = new Map();
  orderInRange.forEach(o => o.items.forEach(it => {
    productSales.set(it.productId, (productSales.get(it.productId) || 0) + it.qty);
  }));
  const best = [...productSales.entries()]
    .map(([id, qty]) => ({ p: products.find(p=>p.id===id), qty }))
    .filter(x => x.p).sort((a,b)=>b.qty-a.qty).slice(0,10);

  // Slow movers
  const slow = products.filter(p => !productSales.has(p.id)).slice(0,8);

  // By coupon
  const byCoupon = {};
  orderInRange.forEach(o => {
    if (o.couponCode) byCoupon[o.couponCode] = (byCoupon[o.couponCode] || 0) + 1;
  });

  // Inventory value
  const inventoryValue = products.reduce((s,p)=>s + p.cost * p.stock, 0);

  return (
    <Page>
      <PageHeader
        title="דוחות"
        subtitle="ביצועי המכירה, המלאי והקופונים"
        actions={
          <>
            <Select value={range} onChange={setRange} options={[
              {value:'7d',label:'7 ימים'},{value:'30d',label:'30 ימים'},
              {value:'90d',label:'90 ימים'},{value:'365d',label:'שנה'},
            ]} style={{ width: 140 }}/>
            <Btn kind="secondary" icon={<I.download size={16}/>}>ייצוא CSV</Btn>
          </>
        }
      />

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16, marginBottom:20 }}>
        <StatCard label="הכנסות" value={fmtNIS(orderInRange.reduce((s,o)=>s+o.total, 0))} accent />
        <StatCard label="הזמנות" value={orderInRange.length} />
        <StatCard label="ערך הזמנה ממוצע" value={fmtNIS(orderInRange.length ? Math.round(orderInRange.reduce((s,o)=>s+o.total,0)/orderInRange.length) : 0)} />
        <StatCard label="שווי מלאי בעלות" value={fmtNIS(inventoryValue)} icon={<I.box size={18}/>}/>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:20, marginBottom:20 }}>
        <Card title="מכירות יומיות">
          <BarChart data={byDay} height={220}/>
        </Card>

        <Card title="מכירות לפי קטגוריה">
          <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:12 }}>
            {catRows.map(([cat, val]) => {
              const max = Math.max(...catRows.map(r=>r[1]));
              return (
                <li key={cat}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom:4 }}>
                    <span style={{ fontSize:13 }}>{cat}</span>
                    <span className="nums" style={{ fontSize:13, color:'var(--brand)' }}>{fmtNIS(val)}</span>
                  </div>
                  <div style={{ height:6, background:'var(--surface-2)', borderRadius:4, overflow:'hidden' }}>
                    <div style={{ width:`${(val/max)*100}%`, height:'100%', background:'var(--brand)' }}/>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
        <Card title="10 הרבי-מכר" pad={0}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <thead style={{ background:'var(--surface-2)' }}>
              <tr><Th>#</Th><Th>מוצר</Th><Th>יחידות</Th><Th>הכנסות</Th></tr>
            </thead>
            <tbody>
              {best.map(({p, qty}, i) => (
                <tr key={p.id} onClick={()=>onNav('/products/'+p.id)} style={{ borderTop:'1px solid var(--rule-soft)', cursor:'pointer' }}>
                  <Td><span style={{color:'var(--muted)'}}>{i+1}</span></Td>
                  <Td>{p.title}</Td>
                  <Td><span className="nums">{qty}</span></Td>
                  <Td><span className="nums" style={{color:'var(--brand)'}}>{fmtNIS(qty * p.price)}</span></Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card title="מוצרים ללא מכירות" pad={0}>
          {slow.length === 0 ? (
            <EmptyState title="כל המוצרים נמכרים" />
          ) : (
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
              <thead style={{ background:'var(--surface-2)' }}>
                <tr><Th>מוצר</Th><Th>מלאי</Th><Th>הוספה</Th></tr>
              </thead>
              <tbody>
                {slow.map(p => (
                  <tr key={p.id} onClick={()=>onNav('/products/'+p.id)} style={{ borderTop:'1px solid var(--rule-soft)', cursor:'pointer' }}>
                    <Td>{p.title}</Td>
                    <Td><span className="nums">{p.stock}</span></Td>
                    <Td><span style={{fontSize:11, color:'var(--muted)'}}>{relTime(p.created)}</span></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      <Card title="שימוש בקופונים">
        {Object.keys(byCoupon).length === 0 ? (
          <EmptyState title="לא נעשה שימוש בקופונים בתקופה" />
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <thead><tr><Th>קוד</Th><Th>שימושים בתקופה</Th><Th>הכנסות שנובעות</Th></tr></thead>
            <tbody>
              {Object.entries(byCoupon).map(([code, count]) => {
                const couponOrders = orderInRange.filter(o => o.couponCode === code);
                const rev = couponOrders.reduce((s,o)=>s+o.total, 0);
                return (
                  <tr key={code} style={{ borderTop:'1px solid var(--rule-soft)' }}>
                    <Td><span style={{fontFamily:'JetBrains Mono, monospace', color:'var(--brand)'}}>{code}</span></Td>
                    <Td><span className="nums">{count}</span></Td>
                    <Td><span className="nums">{fmtNIS(rev)}</span></Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </Page>
  );
}

// ════════════════════════════════════════════════════════════════════
// MEDIA LIBRARY
// ════════════════════════════════════════════════════════════════════
function MediaLibrary({ onNav }) {
  const { media } = useDB();
  const [q, setQ] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const filtered = media.filter(m => {
    if (typeFilter !== 'all' && m.type !== typeFilter) return false;
    if (q && !m.filename.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <Page>
      <PageHeader
        title="מדיה"
        subtitle={`${media.length} קבצים סה״כ · ${(media.reduce((s,m)=>s+m.size,0)/1024).toFixed(1)}MB`}
        actions={
          <>
            <Btn kind="secondary" icon={<I.upload size={16}/>}>העלאה</Btn>
            <Btn kind="primary" icon={<I.plus size={16}/>}>תיקייה חדשה</Btn>
          </>
        }
      />

      <div style={{ display:'flex', gap:12, marginBottom:20, alignItems:'center' }}>
        <SearchInput value={q} onChange={setQ} placeholder="חיפוש קובץ…"/>
        <Select value={typeFilter} onChange={setTypeFilter} options={[
          {value:'all',label:'כל הסוגים'},
          {value:'image',label:'תמונות'},
          {value:'pdf',label:'PDF'},
          {value:'video',label:'וידאו'},
        ]} style={{ minWidth: 140 }}/>
        <div style={{ marginInlineStart:'auto', fontSize:13, color:'var(--muted)' }}>{filtered.length} קבצים</div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(6, 1fr)', gap:14 }}>
        {filtered.map(m => (
          <button key={m.id} onClick={()=>setSelected(m)}
            style={{
              background:'var(--surface)', border:'1px solid var(--rule-soft)', borderRadius:10,
              overflow:'hidden', textAlign:'right',
            }}>
            {m.type === 'image' ? (
              <Placeholder label={m.label} ratio="1/1" tone={m.tone}/>
            ) : (
              <div style={{ aspectRatio:'1/1', background:'var(--surface-2)', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--muted)' }}>
                <I.file size={32}/>
              </div>
            )}
            <div style={{ padding:'8px 10px' }}>
              <div style={{ fontSize:12, fontFamily:'JetBrains Mono, monospace', direction:'ltr' }} className="truncate">{m.filename}</div>
              <div style={{ fontSize:11, color:'var(--muted)', marginTop:2 }}>{m.size} KB</div>
            </div>
          </button>
        ))}
      </div>

      <Drawer open={!!selected} onClose={()=>setSelected(null)} title={selected?.filename || ''} width={420}>
        {selected && (
          <div>
            {selected.type === 'image'
              ? <Placeholder label={selected.label} ratio="1/1" tone={selected.tone}/>
              : <div style={{aspectRatio:'1/1',background:'var(--surface-2)',display:'flex',alignItems:'center',justifyContent:'center'}}><I.file size={48} style={{color:'var(--muted)'}}/></div>}
            <div style={{ marginTop:18, display:'flex', flexDirection:'column', gap:10, fontSize:13 }}>
              <Detail label="סוג" value={selected.type === 'image' ? 'תמונה' : selected.type === 'pdf' ? 'PDF' : selected.type}/>
              <Detail label="גודל" value={`${selected.size} KB`}/>
              <Detail label="הועלה" value={fmtDate(selected.uploaded)}/>
              <div style={{ marginTop:8 }}>
                <div style={{ fontSize:12, color:'var(--muted)', marginBottom:8 }}>בשימוש ב:</div>
                {selected.usedIn.map((u, i) => (
                  <Badge key={i} tone="outline" size="sm">{u.kind === 'product' ? 'מוצר' : 'דף'}: {u.title}</Badge>
                ))}
              </div>
            </div>
            <div style={{ marginTop:24, display:'flex', gap:8 }}>
              <Btn kind="secondary" size="sm" icon={<I.copy size={14}/>} onClick={()=>{navigator.clipboard?.writeText('/media/'+selected.filename); toast('URL הועתק');}}>העתקת URL</Btn>
              <Btn kind="secondary" size="sm" icon={<I.download size={14}/>}>הורדה</Btn>
              <Btn kind="ghost" size="sm" danger icon={<I.trash size={14}/>}>מחיקה</Btn>
            </div>
          </div>
        )}
      </Drawer>
    </Page>
  );
}

// ════════════════════════════════════════════════════════════════════
// TEAM (Admin Users)
// ════════════════════════════════════════════════════════════════════
function TeamList({ onNav }) {
  const { admins } = useDB();
  const [inviteOpen, setInviteOpen] = useState(false);

  return (
    <Page>
      <PageHeader
        title="צוות"
        subtitle="ניהול חברי צוות, הזמנות והרשאות"
        actions={<Btn kind="primary" icon={<I.plus size={16}/>} onClick={()=>setInviteOpen(true)}>הזמנת חבר צוות</Btn>}
      />

      <Card pad={0}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
          <thead style={{ background:'var(--surface-2)' }}>
            <tr>
              <Th>חבר צוות</Th>
              <Th>תפקיד</Th>
              <Th>פעילות אחרונה</Th>
              <Th>סטטוס</Th>
              <Th width="48"></Th>
            </tr>
          </thead>
          <tbody>
            {admins.map(u => (
              <tr key={u.id} style={{ borderTop:'1px solid var(--rule-soft)' }}>
                <Td>
                  <div style={{ display:'flex', gap:14, alignItems:'center' }}>
                    <div style={{
                      width:36, height:36, borderRadius:999,
                      background:'var(--brand)', color:'#fff',
                      display:'inline-flex', alignItems:'center', justifyContent:'center',
                      fontSize:13, fontWeight:500,
                    }}>{u.name.charAt(0)}</div>
                    <div>
                      <div style={{ fontSize:14, fontWeight:500 }}>{u.name}</div>
                      <div style={{ fontSize:12, color:'var(--muted)', direction:'ltr', textAlign:'right' }}>{u.email}</div>
                    </div>
                  </div>
                </Td>
                <Td><Badge tone={u.role === 'בעלים' ? 'brand' : 'outline'}>{u.role}</Badge></Td>
                <Td><span style={{ fontSize:13, color:'var(--muted)' }}>{relTime(u.lastSeen)}</span></Td>
                <Td>
                  <Badge tone={u.active?'positive':'muted'} dot size="sm">
                    {u.active?'פעיל':'מושבת'}
                  </Badge>
                </Td>
                <Td>
                  <Menu trigger={<IconBtn size={32}><I.more size={16}/></IconBtn>}
                    items={[
                      { label:'עריכת תפקיד', icon:<I.edit size={14}/> },
                      { label:u.active?'השבתה':'הפעלה', icon:<I.shield size={14}/> },
                      '---',
                      { label:'הסרת חבר צוות', icon:<I.trash size={14}/>, danger:true },
                    ]}
                  />
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal open={inviteOpen} onClose={()=>setInviteOpen(false)} title="הזמנת חבר צוות" size="md"
        footer={<>
          <Btn kind="primary" onClick={()=>{setInviteOpen(false); toast('הזמנה נשלחה');}}>שליחת הזמנה</Btn>
          <Btn kind="secondary" onClick={()=>setInviteOpen(false)}>ביטול</Btn>
        </>}>
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <Field label="אימייל"><Input placeholder="member@auralux.co.il"/></Field>
          <Field label="תפקיד">
            <Select value="manager" onChange={()=>{}} options={ROLES.map(r=>({value:r.id,label:r.name}))}/>
          </Field>
          <div style={{ padding:14, background:'var(--surface-2)', borderRadius:10, fontSize:13, color:'var(--ink-soft)' }}>
            ההזמנה תישלח בדואר אלקטרוני עם קישור הצטרפות. הקישור בתוקף 7 ימים.
          </div>
        </div>
      </Modal>
    </Page>
  );
}

// ════════════════════════════════════════════════════════════════════
// ROLES & PERMISSIONS
// ════════════════════════════════════════════════════════════════════
function RolesList() {
  const PERMS = [
    { id:'products',  label:'מוצרים' },
    { id:'orders',    label:'הזמנות' },
    { id:'customers', label:'לקוחות' },
    { id:'coupons',   label:'קופונים' },
    { id:'cms',       label:'CMS' },
    { id:'reports',   label:'דוחות' },
    { id:'media',     label:'מדיה' },
    { id:'settings',  label:'הגדרות' },
    { id:'team',      label:'צוות' },
    { id:'delete',    label:'מחיקת נתונים' },
  ];
  return (
    <Page>
      <PageHeader
        title="תפקידים והרשאות"
        subtitle="הגדרת הרשאות לכל תפקיד במערכת"
        actions={<Btn kind="primary" icon={<I.plus size={16}/>}>תפקיד חדש</Btn>}
      />

      <Card pad={0}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
          <thead style={{ background:'var(--surface-2)' }}>
            <tr>
              <Th>תפקיד</Th>
              {PERMS.map(p => <Th key={p.id}>{p.label}</Th>)}
            </tr>
          </thead>
          <tbody>
            {ROLES.map(r => (
              <tr key={r.id} style={{ borderTop:'1px solid var(--rule-soft)' }}>
                <Td>
                  <div style={{ fontWeight:500 }}>{r.name}</div>
                  <div style={{ fontSize:11, color:'var(--muted)', marginTop:2 }}>{r.description}</div>
                </Td>
                {PERMS.map(p => {
                  const has = r.perms === '*' || r.perms.includes(p.id);
                  return (
                    <Td key={p.id}>
                      <span style={{
                        width:22, height:22, borderRadius:6,
                        display:'inline-flex', alignItems:'center', justifyContent:'center',
                        background: has ? 'var(--positive-soft)' : 'var(--surface-2)',
                        color: has ? 'var(--positive)' : 'var(--muted)',
                      }}>
                        {has ? <I.check size={12}/> : <I.x size={10}/>}
                      </span>
                    </Td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Page>
  );
}

// ════════════════════════════════════════════════════════════════════
// MENUS — Header / Footer navigation editor
// ════════════════════════════════════════════════════════════════════
function MenusEditor() {
  const { menus } = useDB();
  const [active, setActive] = useState('header');
  const items = menus[active] || [];

  const update_menu = (mutator) => {
    update(db => mutator(db.menus[active]));
  };

  const addItem = () => update_menu(arr => arr.push({ id: uid(), label:'פריט חדש', href:'#', children:[] }));
  const removeItem = (id) => update_menu(arr => {
    const i = arr.findIndex(x => x.id === id);
    if (i >= 0) arr.splice(i, 1);
  });
  const editItem = (id, patch) => update_menu(arr => {
    const item = arr.find(x => x.id === id);
    if (item) Object.assign(item, patch);
  });

  return (
    <Page>
      <PageHeader
        title="תפריטי ניווט"
        subtitle="עריכת תפריטי כותרת ותחתית באתר"
      />

      <Tabs value={active} onChange={setActive}
        tabs={[
          { value:'header', label:'תפריט עליון', count: menus.header?.length },
          { value:'footer', label:'תפריט תחתית', count: menus.footer?.length },
        ]}/>

      <Card pad={0}
        action={<Btn kind="secondary" size="sm" icon={<I.plus size={14}/>} onClick={addItem}>הוספת פריט</Btn>}
        title={`פריטי ${active === 'header' ? 'תפריט עליון' : 'תפריט תחתית'}`}
      >
        <ul style={{ listStyle:'none', padding:0, margin:0 }}>
          {items.map((it, i) => (
            <li key={it.id} style={{
              borderTop: i === 0 ? 'none' : '1px solid var(--rule-soft)',
              padding:16, display:'grid', gridTemplateColumns:'auto 1fr 1fr auto',
              gap:14, alignItems:'center',
            }}>
              <I.grip size={16} style={{color:'var(--muted)', cursor:'grab'}}/>
              <Input value={it.label} onChange={(v)=>editItem(it.id, {label:v})} placeholder="תווית"/>
              <Input value={it.href} onChange={(v)=>editItem(it.id, {href:v})} placeholder="קישור" prefix={<I.link size={14} style={{color:'var(--muted)'}}/>}/>
              <div style={{ display:'flex', gap:6 }}>
                {it.children && it.children.length > 0 && (
                  <Badge tone="outline" size="sm">{it.children.length} תתי-קישורים</Badge>
                )}
                <IconBtn label="מחיקה" onClick={()=>removeItem(it.id)}><I.trash size={14}/></IconBtn>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <div style={{ marginTop:16, padding:14, background:'var(--surface-2)', borderRadius:10, fontSize:13, color:'var(--ink-soft)' }}>
        💡 שינויים בתפריטים נכנסים מיד לתוקף באתר. ניתן לקשר לדפי CMS, קטגוריות, קולקציות או כתובת חיצונית.
      </div>
    </Page>
  );
}

function Detail({ label, value }) {
  return <div style={{ display:'flex', justifyContent:'space-between' }}><span style={{color:'var(--muted)'}}>{label}</span><span>{value}</span></div>;
}
function Th({ children, width }) { return <th style={{ padding:'12px 16px', textAlign:'right', fontSize:12, color:'var(--muted)', fontWeight:500, width }}>{children}</th>; }
function Td({ children }) { return <td style={{ padding:'14px 16px', verticalAlign:'middle' }}>{children}</td>; }

Object.assign(window, { AbandonedCarts, EmailTemplatesList, EmailEditor, Reports, MediaLibrary, TeamList, RolesList, MenusEditor });
