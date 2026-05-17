// AURALUX admin — Orders list + Order detail

function OrdersList({ onNav }) {
  const { orders } = useDB();
  const [q, setQ] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [dateRange, setDateRange] = useState('30d');
  const [selected, setSelected] = useState([]);

  const filtered = useMemo(() => {
    let arr = [...orders];
    if (q) {
      const Q = q.toLowerCase();
      arr = arr.filter(o =>
        o.number.includes(q) ||
        o.customer.name.toLowerCase().includes(Q) ||
        o.customer.email.toLowerCase().includes(Q) ||
        (o.customer.phone||'').includes(q)
      );
    }
    if (statusTab !== 'all') arr = arr.filter(o => o.status === statusTab);
    if (paymentFilter !== 'all') arr = arr.filter(o => o.paymentStatus === paymentFilter);
    if (dateRange !== 'all') {
      const days = { '7d':7, '30d':30, '90d':90 }[dateRange];
      if (days) {
        const cutoff = Date.now() - days * 24*3600*1000;
        arr = arr.filter(o => new Date(o.created).getTime() > cutoff);
      }
    }
    return arr.sort((a,b)=>new Date(b.created)-new Date(a.created));
  }, [orders, q, statusTab, paymentFilter, dateRange]);

  const tabs = [
    { value:'all',        label:'הכל',         count: orders.length },
    { value:'pending',    label:'ממתינות',     count: orders.filter(o=>o.status==='pending').length },
    { value:'paid',       label:'שולמו',       count: orders.filter(o=>o.status==='paid').length },
    { value:'processing', label:'בהכנה',       count: orders.filter(o=>o.status==='processing').length },
    { value:'shipped',    label:'נשלחו',       count: orders.filter(o=>o.status==='shipped').length },
    { value:'completed',  label:'הושלמו',      count: orders.filter(o=>o.status==='completed').length },
    { value:'cancelled',  label:'בוטלו',       count: orders.filter(o=>o.status==='cancelled').length },
    { value:'refunded',   label:'הוחזרו',      count: orders.filter(o=>o.status==='refunded').length },
  ];

  const columns = [
    { label:'הזמנה', render:(o)=>(
      <div>
        <div className="nums" style={{ fontWeight:500 }}>{o.number}</div>
        <div style={{ fontSize:11, color:'var(--muted)' }}>{fmtDateTime(o.created)}</div>
      </div>
    )},
    { label:'לקוח', render:(o)=>(
      <div>
        <div style={{ fontSize:14 }}>{o.customer.name}</div>
        <div style={{ fontSize:11, color:'var(--muted)' }}>{o.shipTo.city}</div>
      </div>
    )},
    { label:'פריטים', render:(o)=>(
      <div style={{ display:'flex', gap:4 }}>
        {o.items.slice(0,3).map((it, i)=>(
          <div key={i} style={{ width:32 }}>
            <Placeholder label={it.brand} ratio="1/1" tone={it.tone||'bone'} />
          </div>
        ))}
        {o.items.length > 3 && <div style={{
          width:32, height:32, borderRadius:6,
          background:'var(--surface-2)', fontSize:11,
          display:'inline-flex', alignItems:'center', justifyContent:'center',
          color:'var(--muted)',
        }}>+{o.items.length - 3}</div>}
      </div>
    )},
    { label:'סטטוס', render:(o)=><Badge tone={ORDER_STATUS_TONE[o.status]} dot size="sm">{STATUS_LABELS[o.status]}</Badge> },
    { label:'תשלום', render:(o)=>(
      <Badge tone={o.paymentStatus==='paid'?'positive':o.paymentStatus==='pending'?'warn':'muted'} size="sm">
        {o.paymentStatus==='paid'?'שולם':o.paymentStatus==='pending'?'ממתין':'בוטל'}
      </Badge>
    )},
    { label:'משלוח', render:(o)=>(
      <span style={{ fontSize:13, color:'var(--ink-soft)' }}>{o.fulfillmentStatus}</span>
    )},
    { label:'סכום', render:(o)=>(
      <span className="nums" style={{ color:'var(--brand)', fontWeight:500 }}>{fmtNIS(o.total)}</span>
    )},
  ];

  return (
    <Page>
      <PageHeader
        title="הזמנות"
        subtitle={`${orders.length} הזמנות סה״כ · ${orders.filter(o=>o.status==='pending').length} ממתינות לטיפול`}
        actions={
          <>
            <Btn kind="secondary" icon={<I.download size={16}/>} onClick={()=>toast('ייצוא CSV התחיל')}>ייצוא</Btn>
            <Btn kind="secondary" icon={<I.print size={16}/>} onClick={()=>toast('הדפסה')}>הדפסה</Btn>
            <Btn kind="primary" icon={<I.plus size={16}/>} onClick={()=>toast('יצירת הזמנה ידנית')}>הזמנה ידנית</Btn>
          </>
        }
      />

      <Tabs tabs={tabs} value={statusTab} onChange={setStatusTab} />

      <div style={{ display:'flex', gap:12, marginBottom:16, alignItems:'center', flexWrap:'wrap' }}>
        <SearchInput value={q} onChange={setQ} placeholder="חיפוש מס׳ הזמנה, שם, אימייל או טלפון…" />
        <Select value={paymentFilter} onChange={setPaymentFilter}
          options={[
            {value:'all',label:'כל מצב תשלום'},
            {value:'paid',label:'שולם'},
            {value:'pending',label:'ממתין'},
            {value:'cancelled',label:'בוטל'},
          ]}
          style={{ minWidth: 160 }}
        />
        <Select value={dateRange} onChange={setDateRange}
          options={[
            {value:'all',label:'כל הזמן'},
            {value:'7d',label:'7 ימים'},
            {value:'30d',label:'30 ימים'},
            {value:'90d',label:'90 ימים'},
          ]}
          style={{ minWidth: 130 }}
        />
        <div style={{ marginInlineStart:'auto', display:'flex', alignItems:'center', gap:14 }}>
          <span style={{ fontSize:13, color:'var(--muted)' }}>{filtered.length} הזמנות</span>
          <span style={{ fontSize:13, color:'var(--brand)' }} className="nums">סך {fmtNIS(filtered.reduce((s,o)=>s+o.total,0))}</span>
        </div>
      </div>

      <Table
        columns={columns}
        rows={filtered}
        selectable
        selected={selected}
        onSelect={setSelected}
        onRowClick={(o)=>onNav(`/orders/${o.id}`)}
        emptyState={
          <Card>
            <EmptyState icon={<I.cart size={20}/>} title="לא נמצאו הזמנות" body="נסו לשנות מסננים" />
          </Card>
        }
      />
    </Page>
  );
}

// ────────────────────────────────────────────────────────────────────
// Order Detail
// ────────────────────────────────────────────────────────────────────
function OrderDetail({ orderId, onNav }) {
  const { orders, products } = useDB();
  const o = orders.find(x => x.id === orderId);
  const [notesInternal, setNotesInternal] = useState(o?.notesInternal || '');
  const [tracking, setTracking] = useState(o?.tracking || '');
  const { Confirm, ask } = useConfirm();

  if (!o) {
    return <Page><EmptyState title="הזמנה לא נמצאה" /></Page>;
  }

  const updateStatus = (status) => {
    update(db => {
      const order = db.orders.find(x => x.id === orderId);
      if (!order) return;
      order.status = status;
      order.updated = new Date().toISOString();
      order.timeline.push({
        type: status, at: new Date().toISOString(),
        msg: `סטטוס שונה ל-${STATUS_LABELS[status]}`,
      });
      if (['paid','processing','shipped','completed'].includes(status)) {
        order.paymentStatus = 'paid';
      }
      if (status === 'shipped' || status === 'completed') {
        order.fulfillmentStatus = 'נשלח';
      }
    });
    toast('הסטטוס עודכן');
  };

  const saveTracking = () => {
    update(db => {
      const order = db.orders.find(x => x.id === orderId);
      if (!order) return;
      order.tracking = tracking;
      if (tracking && order.status !== 'shipped') {
        order.timeline.push({ type:'shipped', at: new Date().toISOString(), msg: `הזמנה נשלחה · ${tracking}` });
      }
    });
    toast('מספר מעקב נשמר');
  };

  const sendEmail = (key) => {
    toast(`אימייל "${key}" נשלח ל-${o.customer.email}`);
  };

  return (
    <Page>
      <PageHeader
        breadcrumb={[
          { label:'הזמנות', href:'#/orders' },
          { label: o.number },
        ]}
        title={<span className="nums">{o.number}</span>}
        subtitle={
          <span style={{ display:'inline-flex', gap:10, alignItems:'center' }}>
            <Badge tone={ORDER_STATUS_TONE[o.status]} dot>{STATUS_LABELS[o.status]}</Badge>
            <span style={{ color:'var(--muted)' }}>· {fmtDateTime(o.created)}</span>
            <span style={{ color:'var(--muted)' }}>· {o.paymentMethod}</span>
          </span>
        }
        actions={
          <>
            <Btn kind="secondary" icon={<I.print size={16}/>} onClick={()=>window.print()}>הדפסה</Btn>
            <Btn kind="secondary" icon={<I.download size={16}/>} onClick={()=>toast('חשבונית הורדה')}>חשבונית</Btn>
            <Menu align="left"
              trigger={<Btn kind="secondary" iconRight={<I.chevDown size={14}/>}>שינוי סטטוס</Btn>}
              items={[
                { label:'סמן כשולמה',  icon:<I.check size={14}/>,   onClick:()=>updateStatus('paid') },
                { label:'בהכנה',        icon:<I.box size={14}/>,     onClick:()=>updateStatus('processing') },
                { label:'מוכן למשלוח',  icon:<I.shield size={14}/>,  onClick:()=>updateStatus('ready') },
                { label:'נשלחה',        icon:<I.truck size={14}/>,   onClick:()=>updateStatus('shipped') },
                { label:'הושלמה',       icon:<I.check size={14}/>,   onClick:()=>updateStatus('completed') },
                '---',
                { label:'ביטול',        icon:<I.x size={14}/>,       danger:true, onClick:()=>{
                  ask({ title:'ביטול הזמנה', body:`הזמנה ${o.number} תסומן כמבוטלת.`, confirmLabel:'ביטול הזמנה', danger:true, onConfirm:()=>updateStatus('cancelled')});
                }},
                { label:'החזר תשלום',  icon:<I.refresh size={14}/>, danger:true, onClick:()=>{
                  ask({ title:'החזר תשלום', body:`הזמנה ${o.number} תסומן כמוחזרת. סך ההחזר: ${fmtNIS(o.total)}.`, confirmLabel:'אישור החזר', danger:true, onConfirm:()=>updateStatus('refunded')});
                }},
              ]}
            />
            <Menu align="left"
              trigger={<IconBtn label="עוד"><I.more size={18}/></IconBtn>}
              items={[
                { label:'שלח אישור הזמנה',  icon:<I.send size={14}/>, onClick:()=>sendEmail('order_confirmation') },
                { label:'שלח עדכון משלוח',  icon:<I.truck size={14}/>, onClick:()=>sendEmail('order_shipped') },
                '---',
                { label:'ארכיון',  icon:<I.file size={14}/>, onClick:()=>toast('הועבר לארכיון') },
                { label:'מחיקה',   icon:<I.trash size={14}/>, danger:true, onClick:()=>{
                  ask({ title:'מחיקת הזמנה', body:'פעולה זו אינה הפיכה.', confirmLabel:'מחיקה', danger:true, onConfirm:()=>{
                    update(db => { db.orders = db.orders.filter(x => x.id !== o.id); });
                    toast('הזמנה נמחקה'); onNav('/orders');
                  }});
                }},
              ]}
            />
          </>
        }
      />

      <div style={{ display:'grid', gridTemplateColumns:'1fr 360px', gap:24, alignItems:'start' }}>
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* Items */}
          <Card title="פריטים בהזמנה" pad={0}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
              <thead style={{ background:'var(--surface-2)' }}>
                <tr>
                  <Th>מוצר</Th>
                  <Th>מק״ט</Th>
                  <Th>כמות</Th>
                  <Th>מחיר ליחידה</Th>
                  <Th>סך הכל</Th>
                </tr>
              </thead>
              <tbody>
                {o.items.map(it => {
                  const prod = products.find(p => p.id === it.productId);
                  return (
                    <tr key={it.id} style={{ borderTop:'1px solid var(--rule-soft)' }}>
                      <Td>
                        <div style={{ display:'flex', gap:14, alignItems:'center' }}>
                          <div style={{ width: 54 }}>
                            <Placeholder label={it.brand} ratio="1/1" tone={it.tone||'bone'} />
                          </div>
                          <div>
                            <button onClick={()=>onNav('/products/'+it.productId)} style={{ fontWeight:500, fontSize:14 }}>{it.title}</button>
                            <div style={{ fontSize:12, color:'var(--muted)' }}>
                              {it.brand}{it.variantTitle ? ` · ${it.variantTitle}` : ''}
                            </div>
                          </div>
                        </div>
                      </Td>
                      <Td><span style={{ fontSize:12, color:'var(--muted)' }} className="nums">{it.sku}</span></Td>
                      <Td><span className="nums">{it.qty}</span></Td>
                      <Td><span className="nums">{fmtNIS(it.price)}</span></Td>
                      <Td><span className="nums" style={{ fontWeight:500 }}>{fmtNIS(it.price * it.qty)}</span></Td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div style={{ padding:'20px 24px', borderTop:'1px solid var(--rule-soft)', background:'var(--surface-2)' }}>
              <div style={{ marginInlineStart:'auto', maxWidth: 320, display:'flex', flexDirection:'column', gap:8 }}>
                <SummaryRow label="סה״כ ביניים" value={fmtNIS(o.subtotal)} />
                {o.couponDiscount > 0 && <SummaryRow label={`הנחה (${o.couponCode})`} value={`-${fmtNIS(o.couponDiscount)}`} tone="positive" />}
                <SummaryRow label="משלוח" value={o.shipping === 0 ? 'חינם' : fmtNIS(o.shipping)} />
                <SummaryRow label={`מע״מ (17%)`} value={fmtNIS(o.vat)} />
                <SummaryRow label="סך הכל" value={fmtNIS(o.total)} strong />
              </div>
            </div>
          </Card>

          {/* Fulfillment */}
          <Card title="משלוח ומעקב">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <Field label="מספר מעקב">
                <Input value={tracking} onChange={setTracking} placeholder="IL12345678" />
              </Field>
              <Field label="מצב משלוח">
                <Select value={o.fulfillmentStatus} onChange={(v)=>update(db=>{ const x=db.orders.find(x=>x.id===o.id); x.fulfillmentStatus=v;})}
                  options={['לא נשלח','מוכן','נשלח','נמסר']} />
              </Field>
            </div>
            <div style={{ marginTop:14, display:'flex', gap:8 }}>
              <Btn kind="secondary" size="sm" icon={<I.send size={14}/>} onClick={()=>sendEmail('order_shipped')}>שלח עדכון משלוח ללקוח</Btn>
              <Btn kind="primary" size="sm" onClick={saveTracking}>שמור מעקב</Btn>
            </div>
          </Card>

          {/* Timeline */}
          <Card title="ציר הזמן">
            <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:14 }}>
              {[...o.timeline].reverse().map((ev, i) => (
                <li key={i} style={{ display:'flex', gap:14 }}>
                  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:0, flexShrink:0 }}>
                    <span style={{
                      width:10, height:10, borderRadius:999,
                      background: i === 0 ? 'var(--brand)' : 'var(--rule)',
                      marginTop: 4,
                    }}/>
                    {i < o.timeline.length - 1 && <span style={{ width:1, flex:1, background:'var(--rule-soft)', marginTop:4 }}/>}
                  </div>
                  <div style={{ flex:1, paddingBottom: 8 }}>
                    <div style={{ fontSize:14 }}>{ev.msg}</div>
                    <div style={{ fontSize:11, color:'var(--muted)', marginTop:2 }}>{fmtDateTime(ev.at)}</div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          {/* Internal notes */}
          <Card title="הערות פנימיות" surfaceTone="cream">
            <Textarea value={notesInternal} onChange={setNotesInternal} rows={3} placeholder="הערות שרק הצוות רואה…" />
            <div style={{ display:'flex', justifyContent:'flex-end', marginTop:12 }}>
              <Btn kind="primary" size="sm" onClick={()=>{
                update(db => { const x = db.orders.find(x=>x.id===o.id); x.notesInternal = notesInternal; });
                toast('הערה נשמרה');
              }}>שמירה</Btn>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <aside style={{ position:'sticky', top:144, display:'flex', flexDirection:'column', gap:16 }}>
          <Card title="לקוח">
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14 }}>
              <div style={{
                width:40, height:40, borderRadius:999,
                background:'var(--brand)', color:'#fff',
                display:'inline-flex', alignItems:'center', justifyContent:'center',
                fontSize:15, fontWeight:500,
              }}>{o.customer.name.charAt(0)}</div>
              <div>
                <button onClick={()=>onNav('/customers/'+o.customer.id)} style={{ fontWeight:500 }}>{o.customer.name}</button>
                <div style={{ fontSize:12, color:'var(--muted)' }}>{o.customer.email}</div>
              </div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:8, fontSize:13 }}>
              <Detail label="טלפון" value={o.customer.phone} />
              <Detail label="הזמנות קודמות" value="3" />
              <Detail label="סך הוצאות" value={fmtNIS(8200)} />
            </div>
          </Card>

          <Card title="כתובת משלוח">
            <div style={{ fontSize:13, lineHeight:1.6 }}>
              <div>{o.shipTo.name}</div>
              <div style={{ color:'var(--ink-soft)' }}>{o.shipTo.address}</div>
              <div style={{ color:'var(--ink-soft)' }}>{o.shipTo.phone}</div>
            </div>
          </Card>

          <Card title="תשלום">
            <div style={{ display:'flex', flexDirection:'column', gap:8, fontSize:13 }}>
              <Detail label="אמצעי" value={o.paymentMethod} />
              <Detail label="מצב" value={
                <Badge tone={o.paymentStatus==='paid'?'positive':'warn'} size="sm">
                  {o.paymentStatus==='paid'?'שולם':'ממתין'}
                </Badge>
              } />
              <Detail label="קופון" value={o.couponCode || '—'} />
            </div>
          </Card>

          {o.notesCustomer && (
            <Card title="הערה מהלקוח" surfaceTone="cream">
              <p style={{ margin:0, fontSize:13, lineHeight:1.6, fontStyle:'italic' }}>"{o.notesCustomer}"</p>
            </Card>
          )}
        </aside>
      </div>

      {Confirm}
    </Page>
  );
}

function SummaryRow({ label, value, strong, tone }) {
  return (
    <div style={{
      display:'flex', justifyContent:'space-between', alignItems:'baseline',
      fontSize: strong ? 16 : 14,
      fontWeight: strong ? 500 : 400,
      paddingTop: strong ? 10 : 0,
      borderTop: strong ? '1px solid var(--rule)' : 'none',
    }}>
      <span style={{ color: tone === 'positive' ? 'var(--positive)' : 'var(--ink-soft)' }}>{label}</span>
      <span className="nums" style={{ color: strong ? 'var(--brand)' : 'inherit' }}>{value}</span>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline' }}>
      <span style={{ color:'var(--muted)' }}>{label}</span>
      <span className="nums">{value}</span>
    </div>
  );
}

function Th({ children }) { return <th style={{ padding:'12px 16px', textAlign:'right', fontSize:12, color:'var(--muted)', fontWeight:500 }}>{children}</th>; }
function Td({ children }) { return <td style={{ padding:'14px 16px', verticalAlign:'middle' }}>{children}</td>; }

Object.assign(window, { OrdersList, OrderDetail });
