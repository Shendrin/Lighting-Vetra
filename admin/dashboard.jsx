// AURALUX admin — Dashboard

function Dashboard({ onNav }) {
  const db = useDB();
  const { orders, products, customers, abandoned, activityLog } = db;

  // KPIs
  const total = orders.reduce((s,o)=>s + o.total, 0);
  const todays = orders.filter(o => new Date(o.created) > new Date(Date.now() - 24*3600*1000));
  const todayRev = todays.reduce((s,o)=>s+o.total,0);
  const pending = orders.filter(o => o.status === 'pending');
  const aov = orders.length ? Math.round(total / orders.length) : 0;
  const conversionRate = '2.8%'; // mock

  // Sparkline data (sales by week)
  const weeks = Array.from({length:12}, (_,i)=>{
    const wStart = Date.now() - (12-i)*7*24*3600*1000;
    const wEnd = wStart + 7*24*3600*1000;
    const slice = orders.filter(o => {
      const t = new Date(o.created).getTime();
      return t >= wStart && t < wEnd;
    });
    return { label: `שבוע ${i+1}`, value: slice.reduce((s,o)=>s+o.total,0) };
  });
  const trend = weeks.map(w => w.value);

  // Bestsellers
  const productSales = new Map();
  orders.forEach(o => o.items.forEach(it => {
    productSales.set(it.productId, (productSales.get(it.productId) || 0) + it.qty);
  }));
  const bestsellers = [...productSales.entries()]
    .map(([id, qty]) => ({ p: products.find(p=>p.id===id), qty }))
    .filter(x => x.p)
    .sort((a,b)=>b.qty-a.qty)
    .slice(0,5);

  // Low stock
  const lowStock = products.filter(p => p.trackInventory && p.stock > 0 && p.stock < 6).slice(0,5);
  const oosCount = products.filter(p => p.stock === 0).length;

  // Recent orders
  const recent = [...orders].sort((a,b)=>new Date(b.created)-new Date(a.created)).slice(0,6);

  // Recent activity
  const recentActivity = activityLog.slice(0,5);

  return (
    <Page>
      <PageHeader
        eyebrow="בוקר טוב, רות"
        title="לוח הבקרה"
        subtitle="תמונת מצב של החנות ב-30 הימים האחרונים"
        actions={
          <>
            <Btn kind="secondary" icon={<I.download size={16}/>} onClick={()=>toast('דוח יורד')}>ייצוא דוח</Btn>
            <Btn kind="primary" icon={<I.plus size={16}/>} onClick={()=>onNav('/products/new')}>מוצר חדש</Btn>
          </>
        }
      />

      {/* KPI grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap: 20, marginBottom: 24 }}>
        <StatCard
          label="הכנסות 30 ימים"
          value={fmtNIS(total)}
          delta="+12.4%"
          deltaTone="positive"
          icon={<I.bar size={18}/>}
          foot="לעומת התקופה הקודמת"
          accent
        />
        <StatCard
          label="הכנסות היום"
          value={fmtNIS(todayRev)}
          delta={`${todays.length} הזמנות`}
          deltaTone="info"
          icon={<I.trend size={18}/>}
        />
        <StatCard
          label="המתנה לטיפול"
          value={pending.length}
          delta={pending.length > 0 ? 'צריך טיפול' : 'הכל בסדר'}
          deltaTone={pending.length > 0 ? 'warn' : 'positive'}
          icon={<I.cart size={18}/>}
        />
        <StatCard
          label="ערך הזמנה ממוצע"
          value={fmtNIS(aov)}
          delta="+5.1%"
          deltaTone="positive"
          icon={<I.tag size={18}/>}
        />
      </div>

      {/* Secondary row */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Sales chart */}
        <Card
          title="מכירות 12 שבועות"
          action={
            <div style={{ display:'flex', gap:6 }}>
              <Badge tone="brand" dot>שבועי</Badge>
              <button style={{ fontSize:13, color:'var(--muted)' }}>חודשי</button>
              <button style={{ fontSize:13, color:'var(--muted)' }}>שנתי</button>
            </div>
          }
        >
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom: 16 }}>
            <div>
              <div className="serif nums" style={{ fontSize: 40, fontWeight:500, letterSpacing:'-0.01em', color:'var(--brand)' }}>
                {fmtNIS(weeks.reduce((s,w)=>s+w.value,0))}
              </div>
              <div style={{ fontSize:12, color:'var(--muted)', marginTop:4 }}>סה״כ ב-12 שבועות</div>
            </div>
            <div style={{ display:'flex', gap:24 }}>
              <Sparkline data={trend} width={280} height={64} />
            </div>
          </div>
          <BarChart data={weeks.map(w=>({ label: w.label.replace('שבוע ',''), value: w.value }))} />
        </Card>

        {/* Conversion + AOV mini */}
        <div style={{ display:'flex', flexDirection:'column', gap: 20 }}>
          <Card title="המרה ולקוחות">
            <div style={{ display:'flex', flexDirection:'column', gap: 18 }}>
              <KpiRow label="שיעור המרה" value={conversionRate} hint="+0.3% מהשבוע שעבר" />
              <KpiRow label="לקוחות חדשים" value={customers.filter(c => new Date(c.created) > new Date(Date.now() - 30*24*3600*1000)).length} hint="ב-30 ימים" />
              <KpiRow label="מבקרים השבוע" value="2,184" hint="+8.4% השבוע" />
              <KpiRow label="לקוחות חוזרים" value="38%" hint="מתוך כל ההזמנות" />
            </div>
          </Card>
          <Card title="מצב מלאי" surfaceTone={oosCount > 0 ? 'cream' : null}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <KpiRow label="פריטים במלאי" value={products.filter(p=>p.stock>0).length} />
              <KpiRow label="אזלו" value={oosCount} tone={oosCount > 0 ? 'warn' : 'positive'} />
              <KpiRow label="מלאי נמוך" value={lowStock.length} tone="warn" />
              <KpiRow label="כל המוצרים" value={products.length} />
            </div>
          </Card>
        </div>
      </div>

      {/* Recent orders + Bestsellers + Activity */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap: 20, marginBottom: 24 }}>
        <Card
          title="הזמנות אחרונות"
          action={<Btn kind="link" onClick={()=>onNav('/orders')}>צפייה בכל ההזמנות ←</Btn>}
          pad={0}
        >
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
            <thead style={{ background:'var(--surface-2)' }}>
              <tr>
                <Th>הזמנה</Th>
                <Th>לקוח</Th>
                <Th>סכום</Th>
                <Th>סטטוס</Th>
                <Th>מתי</Th>
              </tr>
            </thead>
            <tbody>
              {recent.map(o => (
                <tr key={o.id}
                  onClick={()=>onNav(`/orders/${o.id}`)}
                  style={{ borderTop:'1px solid var(--rule-soft)', cursor:'pointer' }}
                  onMouseEnter={(e)=>e.currentTarget.style.background='var(--surface-2)'}
                  onMouseLeave={(e)=>e.currentTarget.style.background='transparent'}
                >
                  <Td><span className="nums" style={{ color:'var(--brand)' }}>{o.number}</span></Td>
                  <Td>{o.customer.name}</Td>
                  <Td><span className="nums">{fmtNIS(o.total)}</span></Td>
                  <Td><Badge tone={ORDER_STATUS_TONE[o.status]} dot size="sm">{STATUS_LABELS[o.status]}</Badge></Td>
                  <Td><span style={{color:'var(--muted)'}}>{relTime(o.created)}</span></Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card title="פעילות אחרונה">
          <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:14 }}>
            {recentActivity.map(a => (
              <li key={a.id} style={{ display:'flex', gap:12 }}>
                <div style={{
                  width:28, height:28, borderRadius:999,
                  background:'var(--brand)', color:'#fff',
                  display:'inline-flex', alignItems:'center', justifyContent:'center',
                  fontSize:11, fontWeight:500, flexShrink:0,
                }}>{a.user.charAt(0)}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13 }}>
                    <strong style={{ fontWeight:500 }}>{a.user}</strong>
                    <span style={{ color:'var(--muted)' }}> {a.action} </span>
                    {a.target}
                  </div>
                  <div style={{ fontSize:12, color:'var(--muted)', marginTop:2 }}>{relTime(a.at)}</div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Bestsellers + Low stock + Abandoned */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap: 20 }}>
        <Card title="רבי מכר" action={<Btn kind="link" onClick={()=>onNav('/reports')}>דוח מלא ←</Btn>}>
          <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:12 }}>
            {bestsellers.map(({ p, qty }, i) => (
              <li key={p.id} onClick={()=>onNav(`/products/${p.id}`)}
                style={{ display:'flex', gap:12, alignItems:'center', cursor:'pointer' }}
                onMouseEnter={(e)=>e.currentTarget.style.opacity=0.8}
                onMouseLeave={(e)=>e.currentTarget.style.opacity=1}
              >
                <div style={{
                  width:18, fontSize:12, color:'var(--muted)', fontWeight:500, textAlign:'center',
                }}>{i+1}</div>
                <div style={{ width: 44, flexShrink:0 }}>
                  <Placeholder label={p.brand} ratio="1/1" tone={p.tone||'bone'} />
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13 }} className="truncate">{p.title}</div>
                  <div style={{ fontSize:11, color:'var(--muted)' }}>{p.brand}</div>
                </div>
                <div className="nums" style={{ fontSize:13, color:'var(--brand)' }}>{qty} יח׳</div>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="מלאי נמוך" action={<Btn kind="link" onClick={()=>onNav('/products?filter=lowstock')}>הצגה ←</Btn>}>
          {lowStock.length === 0 ? (
            <EmptyState title="הכל בסדר" body="אין פריטים במלאי נמוך" />
          ) : (
            <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:12 }}>
              {lowStock.map(p => (
                <li key={p.id} onClick={()=>onNav(`/products/${p.id}`)}
                  style={{ display:'flex', gap:12, alignItems:'center', cursor:'pointer' }}>
                  <div style={{ width: 44, flexShrink:0 }}>
                    <Placeholder label={p.brand} ratio="1/1" tone={p.tone||'bone'} />
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:13 }} className="truncate">{p.title}</div>
                    <div style={{ fontSize:11, color:'var(--muted)' }}>{p.brand}</div>
                  </div>
                  <Badge tone="warn" size="sm">{p.stock} ביחידה</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="סלים ננטשים" action={<Btn kind="link" onClick={()=>onNav('/abandoned')}>הצגה ←</Btn>}>
          {abandoned.length === 0 ? (
            <EmptyState title="הכל בסדר" />
          ) : (
            <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:12 }}>
              {abandoned.slice(0,5).map(a => (
                <li key={a.id} style={{ display:'flex', gap:12, alignItems:'center' }}>
                  <div style={{ width: 44, flexShrink:0 }}>
                    <Placeholder label={a.items[0].brand} ratio="1/1" tone={a.items[0].tone||'bone'} />
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:13 }} className="truncate">{a.customer?.name || a.email || 'אורח'}</div>
                    <div style={{ fontSize:11, color:'var(--muted)' }}>{a.items.length} פריטים · {relTime(a.lastActivity)}</div>
                  </div>
                  <div className="nums" style={{ fontSize:13, color:'var(--brand)' }}>{fmtNIS(a.value)}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Quick actions */}
      <Card title="פעולות מהירות" style={{ marginTop: 24 }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16 }}>
          <QuickAction icon={<I.plus size={18}/>} label="הוספת מוצר" onClick={()=>onNav('/products/new')} />
          <QuickAction icon={<I.tag size={18}/>}  label="קופון חדש"   onClick={()=>onNav('/coupons/new')} />
          <QuickAction icon={<I.file size={18}/>} label="דף תוכן חדש" onClick={()=>onNav('/cms/new')} />
          <QuickAction icon={<I.image size={18}/>} label="העלאת מדיה" onClick={()=>onNav('/media')} />
        </div>
      </Card>
    </Page>
  );
}

function Th({ children }) { return <th style={{ padding:'12px 16px', textAlign:'right', fontSize:12, color:'var(--muted)', fontWeight:500 }}>{children}</th>; }
function Td({ children }) { return <td style={{ padding:'14px 16px', verticalAlign:'middle' }}>{children}</td>; }

function KpiRow({ label, value, hint, tone }) {
  return (
    <div>
      <div style={{ fontSize:12, color:'var(--muted)' }}>{label}</div>
      <div className="nums" style={{
        fontSize: 22, fontWeight:500, marginTop:2,
        color: tone === 'warn' ? 'var(--warn)' : tone === 'positive' ? 'var(--positive)' : 'var(--ink)',
      }}>{value}</div>
      {hint && <div style={{ fontSize:11, color:'var(--muted)', marginTop:2 }}>{hint}</div>}
    </div>
  );
}

function QuickAction({ icon, label, onClick }) {
  return (
    <button onClick={onClick} style={{
      display:'flex', gap:14, alignItems:'center',
      padding:'18px 20px', borderRadius:12,
      background:'var(--surface-2)', border:'1px solid var(--rule-soft)',
      textAlign:'right', transition:'background .12s',
    }}
      onMouseEnter={(e)=>e.currentTarget.style.background='var(--brand-soft)'}
      onMouseLeave={(e)=>e.currentTarget.style.background='var(--surface-2)'}
    >
      <span style={{
        width:40, height:40, borderRadius:10,
        background:'var(--surface)', color:'var(--brand)',
        display:'inline-flex', alignItems:'center', justifyContent:'center',
      }}>{icon}</span>
      <span style={{ fontSize:14, fontWeight:500 }}>{label}</span>
      <I.arrowLeft size={14} style={{ color:'var(--muted)', marginInlineStart:'auto' }}/>
    </button>
  );
}

Object.assign(window, { Dashboard });
