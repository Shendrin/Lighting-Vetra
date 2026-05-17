// AURALUX admin — Coupons list + Coupon editor

function CouponsList({ onNav }) {
  const { coupons } = useDB();
  const [q, setQ] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const { Confirm, ask } = useConfirm();

  const filtered = useMemo(() => {
    let arr = [...coupons];
    if (q) arr = arr.filter(c => c.code.toLowerCase().includes(q.toLowerCase()) || c.description.toLowerCase().includes(q.toLowerCase()));
    if (statusTab === 'active') arr = arr.filter(c => c.active);
    if (statusTab === 'scheduled') arr = arr.filter(c => c.active && new Date(c.starts) > new Date());
    if (statusTab === 'expired')   arr = arr.filter(c => c.ends && new Date(c.ends) < new Date());
    if (statusTab === 'inactive')  arr = arr.filter(c => !c.active);
    return arr;
  }, [coupons, q, statusTab]);

  const tabs = [
    { value:'all',       label:'הכל',         count: coupons.length },
    { value:'active',    label:'פעילים',      count: coupons.filter(c=>c.active).length },
    { value:'scheduled', label:'מתוזמנים',   count: coupons.filter(c=>c.active && new Date(c.starts) > new Date()).length },
    { value:'expired',   label:'פגי תוקף',    count: coupons.filter(c=>c.ends && new Date(c.ends) < new Date()).length },
    { value:'inactive',  label:'מושבתים',    count: coupons.filter(c=>!c.active).length },
  ];

  const valueLabel = (c) => {
    if (c.type === 'percent')  return `${c.value}%`;
    if (c.type === 'amount')   return fmtNIS(c.value);
    if (c.type === 'shipping') return 'משלוח חינם';
    return c.value;
  };

  const columns = [
    { label:'קוד', render:(c)=>(
      <div>
        <div className="nums" style={{
          fontFamily:'JetBrains Mono, monospace',
          fontWeight:500, letterSpacing:'0.04em',
          color:'var(--brand)',
        }}>{c.code}</div>
        <div style={{ fontSize:12, color:'var(--muted)', marginTop:2 }}>{c.description}</div>
      </div>
    )},
    { label:'הנחה', render:(c)=>(
      <div>
        <div style={{ fontWeight:500 }}>{valueLabel(c)}</div>
        {c.minOrder > 0 && <div style={{ fontSize:11, color:'var(--muted)' }}>מינ׳ {fmtNIS(c.minOrder)}</div>}
      </div>
    )},
    { label:'תוקף', render:(c)=>{
      const now = new Date();
      const starts = new Date(c.starts);
      const ends = c.ends ? new Date(c.ends) : null;
      if (starts > now) return <Badge tone="info" size="sm">החל מ-{fmtDate(c.starts)}</Badge>;
      if (ends && ends < now) return <Badge tone="muted" size="sm">פג תוקף</Badge>;
      if (ends) return <span style={{ fontSize:13 }}>עד {fmtDate(c.ends)}</span>;
      return <span style={{ fontSize:13 }}>ללא הגבלה</span>;
    }},
    { label:'שימוש', render:(c)=>(
      <div>
        <div className="nums" style={{ fontWeight:500 }}>{c.usage}{c.usageLimit ? `/${c.usageLimit}` : ''}</div>
        {c.usageLimit && (
          <div style={{ marginTop:4, width:80, height:4, borderRadius:4, background:'var(--surface-2)', overflow:'hidden' }}>
            <div style={{ width:`${Math.min(100,(c.usage/c.usageLimit)*100)}%`, height:'100%', background:'var(--brand)' }}/>
          </div>
        )}
      </div>
    )},
    { label:'תחולה', render:(c)=>{
      const scopeLabel = c.scope === 'all' ? 'כל המוצרים' :
        c.scope.startsWith('category:') ? `קטגוריה: ${c.scope.split(':')[1]}` :
        c.scope.startsWith('collection:') ? `קולקציה: ${c.scope.split(':')[1]}` : c.scope;
      return <span style={{ fontSize:13, color:'var(--ink-soft)' }}>{scopeLabel}</span>;
    }},
    { label:'סטטוס', render:(c)=>(
      <Toggle value={c.active} onChange={()=>update(db => { db.coupons.find(x=>x.id===c.id).active = !c.active; })} />
    )},
    { label:'', width:48, render:(c)=>(
      <div onClick={(e)=>e.stopPropagation()}>
        <Menu
          trigger={<IconBtn size={32}><I.more size={16}/></IconBtn>}
          items={[
            { label:'עריכה',  icon:<I.edit size={14}/>, onClick:()=>onNav('/coupons/'+c.id) },
            { label:'שכפול',  icon:<I.copy size={14}/>, onClick:()=>{
              update(db => db.coupons.push({ ...c, id: uid(), code: c.code + '-COPY', usage: 0 }));
              toast('קופון שוכפל');
            }},
            { label:'דוח שימוש', icon:<I.bar size={14}/> },
            '---',
            { label:'מחיקה', icon:<I.trash size={14}/>, danger:true, onClick:()=>{
              ask({ title:'מחיקת קופון', body:`${c.code} יוסר. הזמנות קיימות לא יושפעו.`, confirmLabel:'מחיקה', danger:true, onConfirm:()=>{
                update(db => { db.coupons = db.coupons.filter(x => x.id !== c.id); });
                toast('קופון נמחק');
              }});
            }},
          ]}
        />
      </div>
    )},
  ];

  const totalSavings = coupons.reduce((s,c)=>{
    const avgValue = c.type === 'percent' ? 200 * (c.value/100) : c.type === 'amount' ? c.value : 39;
    return s + c.usage * avgValue;
  }, 0);

  return (
    <Page>
      <PageHeader
        title="קופונים והנחות"
        subtitle={`${coupons.length} קופונים · ${coupons.reduce((s,c)=>s+c.usage,0)} שימושים · ${fmtNIS(totalSavings)} סך הנחה שניתנה`}
        actions={
          <Btn kind="primary" icon={<I.plus size={16}/>} onClick={()=>onNav('/coupons/new')}>קופון חדש</Btn>
        }
      />

      <Tabs tabs={tabs} value={statusTab} onChange={setStatusTab}/>

      <div style={{ display:'flex', gap:12, marginBottom:16, alignItems:'center' }}>
        <SearchInput value={q} onChange={setQ} placeholder="חיפוש קוד או תיאור…" />
        <div style={{ marginInlineStart:'auto', fontSize:13, color:'var(--muted)' }}>{filtered.length} קופונים</div>
      </div>

      <Table
        columns={columns}
        rows={filtered}
        onRowClick={(c)=>onNav('/coupons/'+c.id)}
        emptyState={
          <Card>
            <EmptyState
              icon={<I.tag size={20}/>}
              title="אין קופונים"
              body="צרו את הקופון הראשון כדי לתת הנחות ללקוחות"
              action={<Btn kind="primary" icon={<I.plus size={16}/>} onClick={()=>onNav('/coupons/new')}>קופון חדש</Btn>}
            />
          </Card>
        }
      />

      {Confirm}
    </Page>
  );
}

// ────────────────────────────────────────────────────────────────────
// Coupon Editor
// ────────────────────────────────────────────────────────────────────
function CouponEditor({ couponId, onNav }) {
  const db = useDB();
  const existing = db.coupons.find(c => c.id === couponId);
  const isNew = !existing;
  const [c, setC] = useState(existing || {
    id: uid(), code:'', description:'',
    type:'percent', value:10,
    minOrder:0, maxDiscount:null,
    usageLimit:null, perCustomer:1, usage:0,
    starts: new Date().toISOString(),
    ends: new Date(Date.now() + 30*24*3600*1000).toISOString(),
    active: true,
    scope:'all',
    firstOrderOnly: false,
    auto: false,
    freeShipping: false,
  });
  const set = (patch) => setC(prev => ({ ...prev, ...patch }));

  const save = () => {
    if (!c.code) { toast('קוד קופון חובה'); return; }
    update(db => {
      const idx = db.coupons.findIndex(x => x.id === c.id);
      if (idx >= 0) db.coupons[idx] = c;
      else db.coupons.unshift(c);
    });
    toast(isNew ? 'קופון נוצר' : 'נשמר');
    onNav('/coupons');
  };

  return (
    <Page>
      <PageHeader
        breadcrumb={[
          { label:'קופונים', href:'#/coupons' },
          { label: isNew ? 'קופון חדש' : c.code },
        ]}
        title={isNew ? 'קופון חדש' : c.code}
        actions={
          <>
            <Btn kind="secondary" onClick={()=>onNav('/coupons')}>ביטול</Btn>
            <Btn kind="primary" onClick={save}>שמירה</Btn>
          </>
        }
      />

      <div style={{ display:'grid', gridTemplateColumns:'1fr 360px', gap:24, alignItems:'start' }}>
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <Card title="קוד ותיאור">
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <Field label="קוד הקופון" hint="לקוחות יקלידו זאת בקופה. אותיות גדולות וספרות בלבד.">
                <Input value={c.code} onChange={(v)=>set({code: v.toUpperCase().replace(/[^A-Z0-9-]/g,'')})}
                  placeholder="SUMMER25"
                  inputStyle={{ fontFamily:'JetBrains Mono, monospace', letterSpacing:'0.05em', fontWeight:500, fontSize:16 }}
                  suffix={<Btn kind="link" size="sm" onClick={()=>set({code: 'CODE' + Math.random().toString(36).slice(2,6).toUpperCase()})}>צור אוטומטית</Btn>}
                />
              </Field>
              <Field label="תיאור פנימי" hint="לא מוצג ללקוח">
                <Input value={c.description} onChange={(v)=>set({description:v})} placeholder="לדוגמה: מבצע קיץ 25%" />
              </Field>
            </div>
          </Card>

          <Card title="סוג ההנחה">
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:10 }}>
              {[
                { value:'percent',  label:'אחוז',         icon:'%' },
                { value:'amount',   label:'סכום קבוע',    icon:'₪' },
                { value:'shipping', label:'משלוח חינם',   icon:'⌥' },
              ].map(opt => {
                const on = c.type === opt.value;
                return (
                  <button key={opt.value} onClick={()=>set({type: opt.value, freeShipping: opt.value === 'shipping'})}
                    style={{
                      padding:'14px 16px', borderRadius:12,
                      border:'1.5px solid ' + (on ? 'var(--brand)' : 'var(--rule)'),
                      background: on ? 'var(--brand-soft)' : 'var(--surface)',
                      display:'flex', gap:12, alignItems:'center', textAlign:'right',
                    }}>
                    <span style={{
                      width:36, height:36, borderRadius:10,
                      background: on ? 'var(--brand)' : 'var(--surface-2)',
                      color: on ? '#fff' : 'var(--muted)',
                      display:'inline-flex', alignItems:'center', justifyContent:'center',
                      fontSize:16, fontWeight:500,
                    }}>{opt.icon}</span>
                    <span style={{ fontSize:14, fontWeight: on ? 500 : 400 }}>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {c.type !== 'shipping' && (
              <div style={{ marginTop: 18, display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <Field label={c.type === 'percent' ? 'אחוז הנחה' : 'סכום הנחה'}>
                  <Input value={c.value} onChange={(v)=>set({value: parseFloat(v)||0})} type="number"
                    suffix={<span style={{color:'var(--muted)'}}>{c.type === 'percent' ? '%' : '₪'}</span>}
                  />
                </Field>
                {c.type === 'percent' && (
                  <Field label="מקסימום הנחה" optional>
                    <Input value={c.maxDiscount||''} onChange={(v)=>set({maxDiscount: v ? parseFloat(v) : null})} type="number" prefix={<span style={{color:'var(--muted)'}}>₪</span>} placeholder="ללא תקרה" />
                  </Field>
                )}
              </div>
            )}
          </Card>

          <Card title="תחולה">
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <Field label="חל על">
                <Select value={c.scope.split(':')[0]==='all'?'all':c.scope.split(':')[0]}
                  onChange={(v)=>{
                    if (v === 'all') set({scope:'all'});
                    else if (v === 'category')   set({scope:'category:tables'});
                    else if (v === 'collection') set({scope:'collection:featured'});
                    else if (v === 'products')   set({scope:'products:'});
                  }}
                  options={[
                    {value:'all',label:'כל המוצרים בחנות'},
                    {value:'category',label:'קטגוריה ספציפית'},
                    {value:'collection',label:'קולקציה ספציפית'},
                    {value:'products',label:'מוצרים ספציפיים'},
                  ]}
                />
              </Field>
              {c.scope.startsWith('category:') && (
                <Field label="קטגוריה">
                  <Select value={c.scope.split(':')[1]} onChange={(v)=>set({scope:`category:${v}`})}
                    options={db.categories.map(cat=>({value:cat.name,label:cat.name}))}/>
                </Field>
              )}
              {c.scope.startsWith('collection:') && (
                <Field label="קולקציה">
                  <Select value={c.scope.split(':')[1]} onChange={(v)=>set({scope:`collection:${v}`})}
                    options={db.collections.map(col=>({value:col.name,label:col.name}))}/>
                </Field>
              )}
              <Field label="ערך הזמנה מינימלי" hint="הקופון יחול רק על הזמנות מעל סכום זה">
                <Input value={c.minOrder} onChange={(v)=>set({minOrder: parseFloat(v)||0})} type="number" prefix={<span style={{color:'var(--muted)'}}>₪</span>}/>
              </Field>
            </div>
          </Card>

          <Card title="הגבלות שימוש">
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <Field label="מקסימום שימושים" optional>
                  <Input value={c.usageLimit||''} onChange={(v)=>set({usageLimit: v ? parseInt(v) : null})} type="number" placeholder="ללא הגבלה"/>
                </Field>
                <Field label="מקסימום ללקוח">
                  <Input value={c.perCustomer||''} onChange={(v)=>set({perCustomer: v ? parseInt(v) : null})} type="number" placeholder="ללא הגבלה"/>
                </Field>
              </div>
              <Toggle value={c.firstOrderOnly} onChange={(v)=>set({firstOrderOnly:v})}
                label="הזמנה ראשונה בלבד" description="הקופון יקבל רק מי שמזמין בפעם הראשונה" />
              <Toggle value={c.auto} onChange={(v)=>set({auto:v})}
                label="הנחה אוטומטית" description="תיושם אוטומטית גם בלי הקלדת הקוד בקופה" />
            </div>
          </Card>

          <Card title="תאריכי פעילות">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <Field label="תאריך התחלה">
                <Input value={c.starts.split('T')[0]} onChange={(v)=>set({starts: new Date(v).toISOString()})} type="date" />
              </Field>
              <Field label="תאריך סיום" optional>
                <Input value={c.ends ? c.ends.split('T')[0] : ''} onChange={(v)=>set({ends: v ? new Date(v).toISOString() : null})} type="date" />
              </Field>
            </div>
          </Card>
        </div>

        {/* Preview */}
        <aside style={{ position:'sticky', top:144, display:'flex', flexDirection:'column', gap:16 }}>
          <Card title="תצוגה מקדימה" surfaceTone="cream">
            <div style={{
              border:'2px dashed var(--brand)', borderRadius:14,
              padding:'24px 20px', textAlign:'center',
              background:'var(--surface)',
            }}>
              <div style={{ fontSize:11, color:'var(--brand)', textTransform:'uppercase', letterSpacing:'0.1em' }}>קופון</div>
              <div className="serif" style={{
                fontSize:32, fontWeight:500, marginTop:8,
                fontFamily:'JetBrains Mono, monospace', letterSpacing:'0.05em',
              }}>{c.code || 'CODE'}</div>
              <div style={{ marginTop:12, fontSize:15, fontWeight:500, color:'var(--brand)' }}>
                {c.type === 'percent' ? `${c.value}% הנחה` :
                 c.type === 'amount' ? `${fmtNIS(c.value)} הנחה` :
                 'משלוח חינם'}
              </div>
              <div style={{ marginTop:8, fontSize:12, color:'var(--muted)' }}>
                {c.minOrder > 0 ? `מינ׳ הזמנה ${fmtNIS(c.minOrder)}` : 'ללא הזמנת מינימום'}
              </div>
              {c.ends && (
                <div style={{ marginTop:8, fontSize:11, color:'var(--muted)' }}>
                  בתוקף עד {fmtDate(c.ends)}
                </div>
              )}
            </div>
          </Card>

          <Card title="סיכום">
            <div style={{ display:'flex', flexDirection:'column', gap:10, fontSize:13 }}>
              <SummaryItem label="סוג" value={c.type === 'percent' ? 'אחוז' : c.type === 'amount' ? 'סכום קבוע' : 'משלוח חינם'} />
              <SummaryItem label="ערך" value={c.type === 'shipping' ? '—' : (c.type === 'percent' ? c.value + '%' : fmtNIS(c.value))} />
              <SummaryItem label="הזמנת מינימום" value={c.minOrder ? fmtNIS(c.minOrder) : 'אין'} />
              <SummaryItem label="תחולה" value={c.scope === 'all' ? 'כל החנות' : c.scope.split(':')[1]} />
              <SummaryItem label="הגבלת שימוש" value={c.usageLimit || 'ללא'} />
              <SummaryItem label="ללקוח" value={c.perCustomer || 'ללא הגבלה'} />
            </div>
          </Card>
        </aside>
      </div>
    </Page>
  );
}

function SummaryItem({ label, value }) {
  return (
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline' }}>
      <span style={{ color:'var(--muted)' }}>{label}</span>
      <span style={{ fontWeight:500 }}>{value}</span>
    </div>
  );
}

Object.assign(window, { CouponsList, CouponEditor });
