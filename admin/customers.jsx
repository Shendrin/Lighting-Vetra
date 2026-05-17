// AURALUX admin — Customers list + Customer detail

function CustomersList({ onNav }) {
  const { customers, orders } = useDB();
  const [q, setQ] = useState('');
  const [tagFilter, setTagFilter] = useState('all');
  const [selected, setSelected] = useState([]);

  const filtered = useMemo(() => {
    let arr = [...customers];
    if (q) {
      const Q = q.toLowerCase();
      arr = arr.filter(c =>
        c.name.toLowerCase().includes(Q) ||
        c.email.toLowerCase().includes(Q) ||
        c.phone.includes(q)
      );
    }
    if (tagFilter !== 'all') arr = arr.filter(c => c.tags.includes(tagFilter));
    return arr.sort((a,b)=>b.totalSpent - a.totalSpent);
  }, [customers, q, tagFilter]);

  const allTags = [...new Set(customers.flatMap(c => c.tags))];

  const columns = [
    { label:'לקוח', render:(c)=>(
      <div style={{ display:'flex', gap:14, alignItems:'center' }}>
        <div style={{
          width:36, height:36, borderRadius:999,
          background:'var(--brand)', color:'#fff',
          display:'inline-flex', alignItems:'center', justifyContent:'center',
          fontSize:13, fontWeight:500, flexShrink:0,
        }}>{c.name.charAt(0)}</div>
        <div style={{ minWidth:0 }}>
          <div className="truncate" style={{ fontSize:14, fontWeight:500 }}>{c.name}</div>
          <div style={{ fontSize:12, color:'var(--muted)' }}>{c.city}</div>
        </div>
      </div>
    )},
    { label:'יצירת קשר', render:(c)=>(
      <div>
        <div style={{ fontSize:13, direction:'ltr', textAlign:'right' }}>{c.email}</div>
        <div style={{ fontSize:12, color:'var(--muted)', direction:'ltr', textAlign:'right' }}>{c.phone}</div>
      </div>
    )},
    { label:'הזמנות', render:(c)=><span className="nums">{c.orders}</span> },
    { label:'סך הוצאות', render:(c)=><span className="nums" style={{ color:'var(--brand)', fontWeight:500 }}>{fmtNIS(c.totalSpent)}</span> },
    { label:'הזמנה אחרונה', render:(c)=><span style={{ fontSize:13, color:'var(--muted)' }}>{relTime(c.lastOrder)}</span> },
    { label:'תגיות', render:(c)=>(
      <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
        {c.tags.length === 0 && <span style={{ fontSize:12, color:'var(--muted)' }}>—</span>}
        {c.tags.map(t => <Badge key={t} tone={t==='VIP'?'brand':'outline'} size="sm">{t}</Badge>)}
      </div>
    )},
    { label:'שיווק', render:(c)=>(
      c.marketing
        ? <Badge tone="positive" size="sm" dot>מנוי</Badge>
        : <Badge tone="muted" size="sm">לא מנוי</Badge>
    )},
  ];

  const totalRevenue = customers.reduce((s,c)=>s+c.totalSpent, 0);
  const avgSpend = customers.length ? Math.round(totalRevenue / customers.length) : 0;

  return (
    <Page>
      <PageHeader
        title="לקוחות"
        subtitle={`${customers.length} לקוחות · ערך הזמנה ממוצע ${fmtNIS(avgSpend)}`}
        actions={
          <>
            <Btn kind="secondary" icon={<I.download size={16}/>} onClick={()=>toast('ייצוא CSV')}>ייצוא</Btn>
            <Btn kind="primary" icon={<I.plus size={16}/>} onClick={()=>toast('לקוח חדש')}>לקוח חדש</Btn>
          </>
        }
      />

      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16, marginBottom:24 }}>
        <StatCard label="סך לקוחות" value={customers.length} icon={<I.users size={18}/>} />
        <StatCard label="VIP" value={customers.filter(c=>c.tags.includes('VIP')).length} icon={<I.star size={18}/>} />
        <StatCard label="מנויים לדיוור" value={customers.filter(c=>c.marketing).length} icon={<I.mail size={18}/>} />
        <StatCard label="חדשים ב-30 יום" value={customers.filter(c => new Date(c.created) > new Date(Date.now()-30*24*3600*1000)).length} icon={<I.plus size={18}/>} />
      </div>

      <div style={{ display:'flex', gap:12, marginBottom:16, alignItems:'center', flexWrap:'wrap' }}>
        <SearchInput value={q} onChange={setQ} placeholder="חיפוש לפי שם, אימייל או טלפון…" />
        <Select value={tagFilter} onChange={setTagFilter}
          options={[{value:'all',label:'כל התגיות'}, ...allTags.map(t=>({value:t,label:t}))]}
          style={{ minWidth: 140 }}
        />
        <div style={{ marginInlineStart:'auto', fontSize:13, color:'var(--muted)' }}>{filtered.length} לקוחות</div>
      </div>

      <Table
        columns={columns}
        rows={filtered}
        selectable
        selected={selected}
        onSelect={setSelected}
        onRowClick={(c)=>onNav(`/customers/${c.id}`)}
      />
    </Page>
  );
}

// ────────────────────────────────────────────────────────────────────
// Customer Detail
// ────────────────────────────────────────────────────────────────────
function CustomerDetail({ customerId, onNav }) {
  const { customers, orders } = useDB();
  const c = customers.find(x => x.id === customerId);
  const [tab, setTab] = useState('orders');
  const [notes, setNotes] = useState(c?.notes || '');

  if (!c) return <Page><EmptyState title="לקוח לא נמצא"/></Page>;

  const customerOrders = orders.filter(o => o.customer.id === c.id);

  return (
    <Page>
      <PageHeader
        breadcrumb={[
          { label:'לקוחות', href:'#/customers' },
          { label: c.name },
        ]}
        title={c.name}
        subtitle={
          <span>
            לקוח מאז {fmtDate(c.created)} · {customerOrders.length} הזמנות ·
            <span style={{ color:'var(--brand)' }} className="nums"> {fmtNIS(c.totalSpent)} סה״כ</span>
          </span>
        }
        actions={
          <>
            <Btn kind="secondary" icon={<I.mail size={16}/>} onClick={()=>toast('פתח חלון אימייל')}>שלח אימייל</Btn>
            <Btn kind="primary" icon={<I.plus size={16}/>} onClick={()=>toast('הזמנה חדשה')}>הזמנה חדשה</Btn>
          </>
        }
      />

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:24 }}>
        <div>
          <Tabs value={tab} onChange={setTab}
            tabs={[
              { value:'orders',  label:'הזמנות', count: customerOrders.length },
              { value:'address', label:'כתובות' },
              { value:'notes',   label:'הערות' },
            ]}
          />

          {tab === 'orders' && (
            customerOrders.length === 0 ? (
              <Card><EmptyState icon={<I.cart size={20}/>} title="אין הזמנות" /></Card>
            ) : (
              <Card pad={0}>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
                  <thead style={{ background:'var(--surface-2)' }}>
                    <tr>
                      <Th>הזמנה</Th>
                      <Th>תאריך</Th>
                      <Th>פריטים</Th>
                      <Th>סטטוס</Th>
                      <Th>סכום</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerOrders.map(o => (
                      <tr key={o.id} onClick={()=>onNav('/orders/'+o.id)} style={{ borderTop:'1px solid var(--rule-soft)', cursor:'pointer' }}>
                        <Td><span className="nums" style={{ color:'var(--brand)', fontWeight:500 }}>{o.number}</span></Td>
                        <Td>{fmtDate(o.created)}</Td>
                        <Td>{o.items.length}</Td>
                        <Td><Badge tone={ORDER_STATUS_TONE[o.status]} dot size="sm">{STATUS_LABELS[o.status]}</Badge></Td>
                        <Td><span className="nums" style={{ fontWeight:500 }}>{fmtNIS(o.total)}</span></Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            )
          )}

          {tab === 'address' && (
            <Card title="ספר כתובות"
              action={<Btn kind="secondary" size="sm" icon={<I.plus size={14}/>}>כתובת חדשה</Btn>}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                <div style={{ border:'1px solid var(--rule-soft)', borderRadius:10, padding:16 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                    <Badge tone="brand" size="sm">ראשית</Badge>
                    <IconBtn size={28} label="עריכה"><I.edit size={14}/></IconBtn>
                  </div>
                  <div style={{ marginTop:14, fontSize:13, lineHeight:1.6 }}>
                    <div style={{ fontWeight:500 }}>{c.name}</div>
                    <div style={{ color:'var(--ink-soft)' }}>{c.address}</div>
                    <div style={{ color:'var(--ink-soft)' }}>{c.phone}</div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {tab === 'notes' && (
            <Card title="הערות פנימיות" surfaceTone="cream">
              <Textarea value={notes} onChange={setNotes} rows={6} placeholder="הערות שרק הצוות רואה…" />
              <div style={{ display:'flex', justifyContent:'flex-end', marginTop:12 }}>
                <Btn kind="primary" size="sm" onClick={()=>{
                  update(db => { db.customers.find(x=>x.id===c.id).notes = notes; });
                  toast('הערה נשמרה');
                }}>שמירה</Btn>
              </div>
            </Card>
          )}
        </div>

        <aside style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <Card>
            <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:16 }}>
              <div style={{
                width:56, height:56, borderRadius:999,
                background:'var(--brand)', color:'#fff',
                display:'inline-flex', alignItems:'center', justifyContent:'center',
                fontSize:22, fontWeight:500,
              }}>{c.name.charAt(0)}</div>
              <div>
                <div style={{ fontSize:16, fontWeight:500 }}>{c.name}</div>
                <div style={{ fontSize:12, color:'var(--muted)' }}>{c.city}</div>
              </div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:8, fontSize:13 }}>
              <Detail label="אימייל" value={<span style={{ direction:'ltr', textAlign:'right' }}>{c.email}</span>} />
              <Detail label="טלפון" value={c.phone} />
              <Detail label="לקוח מאז" value={fmtDate(c.created)} />
              <Detail label="שיווק" value={c.marketing ? 'מנוי' : 'לא מנוי'} />
            </div>
          </Card>

          <Card title="תגיות" pad={16}>
            <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
              {c.tags.map(t => <Badge key={t} tone={t==='VIP'?'brand':'outline'}>{t}</Badge>)}
              <button style={{
                padding:'3px 10px', fontSize:12, color:'var(--muted)',
                border:'1px dashed var(--rule)', borderRadius:999,
              }}>+ הוספה</button>
            </div>
          </Card>

          <Card title="סטטיסטיקה">
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <Mini label="סך הוצאות" value={fmtNIS(c.totalSpent)} tone="positive" />
              <Mini label="ערך הזמנה ממוצע" value={fmtNIS(Math.round(c.totalSpent / (c.orders||1)))} />
              <Mini label="הזמנה אחרונה" value={relTime(c.lastOrder)} />
            </div>
          </Card>
        </aside>
      </div>
    </Page>
  );
}

function Detail({ label, value }) {
  return (
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', gap:8 }}>
      <span style={{ color:'var(--muted)' }}>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function Mini({ label, value, tone }) {
  return (
    <div>
      <div style={{ fontSize:12, color:'var(--muted)' }}>{label}</div>
      <div className="nums" style={{
        fontSize:18, fontWeight:500, marginTop:2,
        color: tone === 'positive' ? 'var(--positive)' : 'var(--ink)',
      }}>{value}</div>
    </div>
  );
}

function Th({ children }) { return <th style={{ padding:'12px 16px', textAlign:'right', fontSize:12, color:'var(--muted)', fontWeight:500 }}>{children}</th>; }
function Td({ children }) { return <td style={{ padding:'14px 16px', verticalAlign:'middle' }}>{children}</td>; }

Object.assign(window, { CustomersList, CustomerDetail });
