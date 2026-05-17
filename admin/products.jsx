// AURALUX admin — Products list + Categories list + Collections list

function ProductsList({ onNav, initialFilter }) {
  const { products, categories, collections } = useDB();
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [collectionFilter, setCollectionFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState(initialFilter === 'lowstock' ? 'low' : 'all');
  const [selected, setSelected] = useState([]);
  const { Confirm, ask } = useConfirm();

  const filtered = useMemo(() => {
    let arr = [...products];
    if (q) {
      const Q = q.toLowerCase();
      arr = arr.filter(p =>
        p.title.toLowerCase().includes(Q) ||
        p.brand.toLowerCase().includes(Q) ||
        p.sku.toLowerCase().includes(Q));
    }
    if (statusFilter !== 'all') arr = arr.filter(p => p.status === statusFilter);
    if (categoryFilter !== 'all') arr = arr.filter(p => p.category === categoryFilter);
    if (collectionFilter !== 'all') arr = arr.filter(p => p.collection === collectionFilter);
    if (stockFilter === 'low') arr = arr.filter(p => p.stock > 0 && p.stock < 6);
    if (stockFilter === 'oos') arr = arr.filter(p => p.stock === 0);
    if (stockFilter === 'instock') arr = arr.filter(p => p.stock > 0);
    return arr;
  }, [products, q, statusFilter, categoryFilter, collectionFilter, stockFilter]);

  const tabs = [
    { value:'all',      label:'הכל',      count: products.length },
    { value:'active',   label:'פעיל',     count: products.filter(p=>p.status==='active').length },
    { value:'draft',    label:'טיוטה',    count: products.filter(p=>p.status==='draft').length },
    { value:'oos',      label:'אזלו',     count: products.filter(p=>p.stock===0).length },
    { value:'archived', label:'בארכיון',  count: products.filter(p=>p.status==='archived').length },
  ];

  const bulk = (action) => {
    if (action === 'delete') {
      ask({
        title:`מחיקת ${selected.length} מוצרים`,
        body:'הפעולה אינה הפיכה. הזמנות קיימות לא יושפעו.',
        confirmLabel:'מחיקה',
        danger:true,
        onConfirm:()=>{
          update(db => { db.products = db.products.filter(p => !selected.includes(p.id)); });
          toast(`${selected.length} מוצרים נמחקו`);
          setSelected([]);
        },
      });
      return;
    }
    update(db => {
      selected.forEach(id => {
        const p = db.products.find(p => p.id === id);
        if (!p) return;
        if (action === 'publish')   p.status = 'active';
        if (action === 'unpublish') p.status = 'draft';
        if (action === 'archive')   p.status = 'archived';
        if (action === 'duplicate') {
          db.products.push({ ...p, id: uid(), title: p.title + ' (עותק)', slug: p.slug + '-copy', status:'draft', created: new Date().toISOString() });
        }
      });
    });
    toast(`${selected.length} מוצרים עודכנו`);
    setSelected([]);
  };

  const columns = [
    { label:'מוצר', render:(p)=>(
      <div style={{ display:'flex', gap:14, alignItems:'center' }}>
        <div style={{ width:54, flexShrink:0 }}>
          <Placeholder label={p.brand} ratio="1/1" tone={p.tone||'bone'} />
        </div>
        <div style={{ minWidth:0 }}>
          <div className="truncate" style={{ fontSize:14, fontWeight:500 }}>{p.title}</div>
          <div style={{ fontSize:12, color:'var(--muted)' }}>{p.brand} · {p.sku}</div>
        </div>
      </div>
    )},
    { label:'סטטוס', render:(p)=><Badge tone={PRODUCT_STATUS_TONE[p.status]} dot size="sm">{PRODUCT_STATUS[p.status]}</Badge> },
    { label:'מלאי', render:(p)=>(
      <span className="nums" style={{
        color: p.stock === 0 ? 'var(--negative)' : p.stock < 6 ? 'var(--warn)' : 'var(--ink-soft)',
      }}>{p.stock} ביחידה</span>
    )},
    { label:'קטגוריה', render:(p)=><span style={{ color:'var(--ink-soft)', fontSize:13 }}>{p.category}</span> },
    { label:'מחיר', render:(p)=>(
      <div style={{ textAlign:'right' }}>
        <div className="nums" style={{ color:'var(--brand)' }}>{fmtNIS(p.price)}</div>
        {p.compareAt && <div className="nums" style={{ fontSize:11, color:'var(--muted)', textDecoration:'line-through' }}>{fmtNIS(p.compareAt)}</div>}
      </div>
    )},
    { label:'מכירות 30י׳', render:(p)=><span className="nums" style={{ fontSize:13, color:'var(--ink-soft)' }}>{p.sales30}</span> },
    { label:'', width:48, render:(p)=>(
      <div onClick={(e)=>e.stopPropagation()}>
        <Menu
          trigger={<IconBtn size={32} label="פעולות"><I.more size={16}/></IconBtn>}
          items={[
            { label:'עריכה',  icon:<I.edit size={14}/>, onClick:()=>onNav(`/products/${p.id}`) },
            { label:'שכפול',  icon:<I.copy size={14}/>, onClick:()=>bulk_one('duplicate', p.id) },
            { label:'צפייה בחנות', icon:<I.external size={14}/>, onClick:()=>window.open('index.html#/product/'+p.id,'_blank') },
            '---',
            { label:'מחיקה',  icon:<I.trash size={14}/>, danger:true, onClick:()=>askDelete(p) },
          ]}
        />
      </div>
    )},
  ];

  const bulk_one = (action, id) => {
    setSelected([id]);
    setTimeout(()=>bulk(action), 0);
  };
  const askDelete = (p) => {
    ask({
      title:`מחיקת ${p.title}`,
      body:'הפעולה אינה הפיכה.',
      confirmLabel:'מחיקה',
      danger:true,
      onConfirm:()=>{
        update(db => { db.products = db.products.filter(x => x.id !== p.id); });
        toast(`${p.title} נמחק`);
      },
    });
  };

  return (
    <Page>
      <PageHeader
        title="מוצרים"
        subtitle={`${products.length} מוצרים בקטלוג · ${products.filter(p=>p.status==='active').length} פעילים`}
        actions={
          <>
            <Btn kind="secondary" icon={<I.download size={16}/>} onClick={()=>toast('ייצוא CSV התחיל')}>ייצוא</Btn>
            <Btn kind="secondary" icon={<I.upload size={16}/>} onClick={()=>toast('ייבוא CSV')}>ייבוא</Btn>
            <Btn kind="primary" icon={<I.plus size={16}/>} onClick={()=>onNav('/products/new')}>מוצר חדש</Btn>
          </>
        }
      />

      <Tabs tabs={tabs} value={statusFilter} onChange={setStatusFilter} />

      {/* Filters */}
      <div style={{
        display:'flex', gap:12, marginBottom: 16, alignItems:'center', flexWrap:'wrap',
      }}>
        <SearchInput value={q} onChange={setQ} placeholder="חיפוש לפי שם, מותג או מק״ט…" />
        <Select
          value={categoryFilter}
          onChange={setCategoryFilter}
          options={[{value:'all',label:'כל הקטגוריות'}, ...categories.map(c=>({value:c.name, label:c.name}))]}
          style={{ minWidth: 180 }}
        />
        <Select
          value={collectionFilter}
          onChange={setCollectionFilter}
          options={[{value:'all',label:'כל הקולקציות'}, ...collections.map(c=>({value:c.name, label:c.name}))]}
          style={{ minWidth: 180 }}
        />
        <Select
          value={stockFilter}
          onChange={setStockFilter}
          options={[
            {value:'all',label:'כל המלאי'},
            {value:'instock',label:'במלאי'},
            {value:'low',label:'מלאי נמוך'},
            {value:'oos',label:'אזל'},
          ]}
          style={{ minWidth: 140 }}
        />
        {(q || categoryFilter !== 'all' || collectionFilter !== 'all' || stockFilter !== 'all') && (
          <Btn kind="ghost" size="sm" onClick={()=>{setQ(''); setCategoryFilter('all'); setCollectionFilter('all'); setStockFilter('all');}}>נקה סינון</Btn>
        )}
        <div style={{ marginInlineStart:'auto', fontSize:13, color:'var(--muted)' }}>
          {filtered.length} פריטים
        </div>
      </div>

      {/* Bulk action bar */}
      {selected.length > 0 && (
        <div style={{
          display:'flex', gap:8, alignItems:'center', padding:'12px 16px',
          background:'var(--brand-soft)', borderRadius:10, marginBottom: 16,
        }}>
          <span style={{ fontSize:13, fontWeight:500 }}>{selected.length} נבחרו</span>
          <span style={{ height: 18, width: 1, background:'var(--rule)' }}/>
          <Btn kind="ghost" size="sm" onClick={()=>bulk('publish')}>פרסום</Btn>
          <Btn kind="ghost" size="sm" onClick={()=>bulk('unpublish')}>הסתרה</Btn>
          <Btn kind="ghost" size="sm" onClick={()=>bulk('duplicate')}>שכפול</Btn>
          <Btn kind="ghost" size="sm" onClick={()=>bulk('archive')}>ארכיון</Btn>
          <Btn kind="ghost" size="sm" danger onClick={()=>bulk('delete')}>מחיקה</Btn>
          <Btn kind="link" size="sm" onClick={()=>setSelected([])} style={{ marginInlineStart:'auto' }}>ביטול</Btn>
        </div>
      )}

      <Table
        columns={columns}
        rows={filtered}
        selectable
        selected={selected}
        onSelect={setSelected}
        onRowClick={(p)=>onNav(`/products/${p.id}`)}
        emptyState={
          <Card>
            <EmptyState
              icon={<I.box size={20}/>}
              title="לא נמצאו מוצרים"
              body="נסו לשנות מסננים או להוסיף מוצר חדש"
              action={<Btn kind="primary" icon={<I.plus size={16}/>} onClick={()=>onNav('/products/new')}>מוצר חדש</Btn>}
            />
          </Card>
        }
      />

      {Confirm}
    </Page>
  );
}

// ────────────────────────────────────────────────────────────────────
// Categories
// ────────────────────────────────────────────────────────────────────
function CategoriesList({ onNav }) {
  const { categories, products } = useDB();
  const [editing, setEditing] = useState(null);
  const { Confirm, ask } = useConfirm();

  const reorder = (id, dir) => {
    update(db => {
      const i = db.categories.findIndex(c => c.id === id);
      const j = i + dir;
      if (j < 0 || j >= db.categories.length) return;
      [db.categories[i], db.categories[j]] = [db.categories[j], db.categories[i]];
      db.categories.forEach((c, k) => c.order = k + 1);
    });
  };

  const toggleVisible = (id) => {
    update(db => {
      const c = db.categories.find(c => c.id === id);
      if (c) c.visible = !c.visible;
    });
  };

  return (
    <Page>
      <PageHeader
        title="קטגוריות"
        subtitle="ניהול קטגוריות המוצרים שלכם — סדר, נראות, ותמונות"
        actions={
          <Btn kind="primary" icon={<I.plus size={16}/>} onClick={()=>setEditing({ name:'', desc:'', visible:true, image:'cream' })}>קטגוריה חדשה</Btn>
        }
      />

      <Card pad={0}>
        <ul style={{ listStyle:'none', padding:0, margin:0 }}>
          {categories.map((c, i) => {
            const productCount = products.filter(p => p.category === c.name).length;
            return (
              <li key={c.id} style={{
                display:'grid', gridTemplateColumns:'auto 80px 1fr auto auto auto',
                gap:18, alignItems:'center', padding:'14px 20px',
                borderTop: i === 0 ? 'none' : '1px solid var(--rule-soft)',
              }}>
                <button style={{ color:'var(--muted)', cursor:'grab' }} title="גרירה לשינוי סדר"><I.grip size={18}/></button>
                <div style={{ width:64 }}>
                  <Placeholder label={c.name} ratio="1/1" tone={c.image} />
                </div>
                <div>
                  <div style={{ fontSize:15, fontWeight:500 }}>{c.name}</div>
                  <div style={{ fontSize:12, color:'var(--muted)', marginTop:2 }}>{c.desc}</div>
                </div>
                <Badge tone="outline" size="sm">{productCount} מוצרים</Badge>
                <Toggle value={c.visible} onChange={()=>toggleVisible(c.id)} />
                <Menu
                  trigger={<IconBtn size={32} label="פעולות"><I.more size={16}/></IconBtn>}
                  items={[
                    { label:'עריכה',  icon:<I.edit size={14}/>, onClick:()=>setEditing(c) },
                    { label:'הקודם', icon:<I.chevRight size={14}/>, onClick:()=>reorder(c.id, -1) },
                    { label:'הבא',   icon:<I.chevLeft size={14}/>, onClick:()=>reorder(c.id, 1) },
                    '---',
                    { label:'מחיקה', icon:<I.trash size={14}/>, danger:true, onClick:()=>{
                      ask({
                        title:`מחיקת קטגוריה`,
                        body:`${c.name} תוסר. המוצרים המשויכים לא יימחקו.`,
                        confirmLabel:'מחיקה', danger:true,
                        onConfirm:()=>{
                          update(db => { db.categories = db.categories.filter(x => x.id !== c.id); });
                          toast('קטגוריה נמחקה');
                        },
                      });
                    }},
                  ]}
                />
              </li>
            );
          })}
        </ul>
      </Card>

      <Modal open={!!editing} onClose={()=>setEditing(null)}
        title={editing?.id ? 'עריכת קטגוריה' : 'קטגוריה חדשה'}
        size="md"
        footer={<>
          <Btn kind="primary" onClick={()=>{
            update(db => {
              if (editing.id) {
                Object.assign(db.categories.find(c=>c.id===editing.id), editing);
              } else {
                const id = editing.name.replace(/\s+/g,'-').toLowerCase() || uid();
                db.categories.push({ ...editing, id, count:0, order: db.categories.length + 1 });
              }
            });
            toast('נשמר');
            setEditing(null);
          }}>שמירה</Btn>
          <Btn kind="secondary" onClick={()=>setEditing(null)}>ביטול</Btn>
        </>}
      >
        {editing && (
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <Field label="שם הקטגוריה" full>
              <Input value={editing.name} onChange={(v)=>setEditing({...editing, name:v})} />
            </Field>
            <Field label="תיאור קצר" full>
              <Textarea value={editing.desc} onChange={(v)=>setEditing({...editing, desc:v})} rows={3} />
            </Field>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <Field label="גוון תמונה">
                <Select value={editing.image} onChange={(v)=>setEditing({...editing, image:v})}
                  options={[{value:'cream',label:'קרם'},{value:'bone',label:'עצם'},{value:'sand',label:'חול'},{value:'ink',label:'אינק'}]} />
              </Field>
              <div style={{ alignSelf:'flex-end' }}>
                <Toggle value={editing.visible} onChange={(v)=>setEditing({...editing, visible:v})} label="פעילה באתר" />
              </div>
            </div>
          </div>
        )}
      </Modal>

      {Confirm}
    </Page>
  );
}

// ────────────────────────────────────────────────────────────────────
// Collections
// ────────────────────────────────────────────────────────────────────
function CollectionsList({ onNav }) {
  const { collections, products } = useDB();
  return (
    <Page>
      <PageHeader
        title="קולקציות"
        subtitle="קבוצות מוצרים שמופיעות בדף הבית ובדפי קטגוריות"
        actions={<Btn kind="primary" icon={<I.plus size={16}/>}>קולקציה חדשה</Btn>}
      />
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:20 }}>
        {collections.map(c => {
          const count = products.filter(p => p.collection === c.name).length;
          return (
            <Card key={c.id} pad={0}>
              <Placeholder label={c.name} ratio="3/2" tone={c.image} />
              <div style={{ padding:20 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8 }}>
                  <div>
                    <h3 className="serif" style={{ margin:0, fontSize:22, fontWeight:500 }}>{c.name}</h3>
                    <div style={{ fontSize:13, color:'var(--muted)', marginTop:6 }}>{c.desc}</div>
                  </div>
                  {c.featured && <Badge tone="brand" size="sm">מודגשת</Badge>}
                </div>
                <div style={{ marginTop: 18, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <Badge tone="outline" size="sm">{count} מוצרים</Badge>
                  <div style={{ display:'flex', gap:6 }}>
                    <Btn kind="ghost" size="sm">עריכה</Btn>
                    <Btn kind="ghost" size="sm" icon={<I.eye size={14}/>}>צפייה</Btn>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </Page>
  );
}

Object.assign(window, { ProductsList, CategoriesList, CollectionsList });
