// AURALUX admin — top-nav shell + page chrome.

const NAV_ITEMS = [
  { key:'dashboard', label:'לוח',     icon: I.dashboard,  path:'/' },
  { key:'products',  label:'מוצרים',  icon: I.box,        path:'/products', sub:[
    { key:'catalog',     label:'קטלוג',      path:'/products' },
    { key:'categories',  label:'קטגוריות',   path:'/categories' },
    { key:'collections', label:'קולקציות',   path:'/collections' },
    { key:'media',       label:'מדיה',       path:'/media' },
  ]},
  { key:'orders',    label:'הזמנות',  icon: I.cart,       path:'/orders', sub:[
    { key:'all',        label:'כל ההזמנות', path:'/orders' },
    { key:'abandoned',  label:'סלים נטושים', path:'/abandoned' },
  ]},
  { key:'customers', label:'לקוחות',  icon: I.users,      path:'/customers' },
  { key:'marketing', label:'שיווק',   icon: I.tag,        path:'/coupons', sub:[
    { key:'coupons',  label:'קופונים',    path:'/coupons' },
    { key:'emails',   label:'אימיילים',   path:'/emails' },
  ]},
  { key:'content',   label:'תוכן',    icon: I.file,       path:'/cms', sub:[
    { key:'pages',  label:'דפי תוכן',   path:'/cms' },
    { key:'menus',  label:'תפריטים',    path:'/menus' },
  ]},
  { key:'reports',   label:'דוחות',   icon: I.bar,        path:'/reports' },
  { key:'settings',  label:'הגדרות',  icon: I.settings,   path:'/settings', sub:[
    { key:'store',  label:'כללי',       path:'/settings' },
    { key:'team',   label:'צוות',       path:'/team' },
    { key:'roles',  label:'תפקידים',    path:'/roles' },
  ]},
];

// Map any path -> { primary, sub }
function routeForPath(path) {
  for (const it of NAV_ITEMS) {
    if (it.sub) {
      for (const s of it.sub) {
        if (path === s.path || path.startsWith(s.path + '/')) {
          return { primary: it.key, sub: s.key, item: it, subItem: s };
        }
      }
    }
    if (path === it.path || path.startsWith(it.path + '/')) {
      return { primary: it.key, sub: it.sub ? it.sub[0].key : null, item: it, subItem: it.sub?.[0] };
    }
  }
  return { primary:'dashboard', sub:null, item: NAV_ITEMS[0] };
}

// ────────────────────────────────────────────────────────────────────
// Topbar (logo + primary nav + utilities)
// ────────────────────────────────────────────────────────────────────
function Topbar({ active, onNav, onSearch, onNotifications, unreadCount, currentUser, onLogout }) {
  return (
    <header style={{
      background:'var(--surface)',
      borderBottom:'1px solid var(--rule-soft)',
      position:'sticky', top:0, zIndex:50,
    }}>
      <div style={{
        maxWidth: 1600, margin:'0 auto',
        padding:'0 32px',
        height: 64,
        display:'flex', alignItems:'center', gap: 32,
      }}>
        {/* Logo (right side in RTL) */}
        <a href="#/" onClick={(e)=>{e.preventDefault(); onNav('/');}} style={{
          display:'inline-flex', alignItems:'baseline', gap: 8, flexShrink:0,
        }}>
          <span className="serif" style={{
            fontWeight: 700, fontSize: 24, letterSpacing:'-0.01em', lineHeight:1,
          }}>אוראלוקס<span style={{ color:'var(--brand)' }}>.</span></span>
          <span style={{
            fontSize: 11, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.06em',
            paddingInlineStart: 8, borderInlineStart:'1px solid var(--rule)',
            marginInlineStart: 4,
          }}>ניהול</span>
        </a>

        {/* Primary nav */}
        <nav style={{ display:'flex', gap: 4, flex:1, justifyContent:'center' }}>
          {NAV_ITEMS.map(it => {
            const isActive = active.primary === it.key;
            return (
              <button key={it.key} onClick={()=>onNav(it.path)}
                style={{
                  padding:'8px 14px', fontSize: 14, borderRadius: 10,
                  display:'inline-flex', alignItems:'center', gap: 8,
                  color: isActive ? 'var(--ink)' : 'var(--ink-soft)',
                  background: isActive ? 'var(--surface-2)' : 'transparent',
                  fontWeight: isActive ? 500 : 400,
                  transition:'background .12s',
                }}
                onMouseEnter={(e)=>{ if (!isActive) e.currentTarget.style.background='var(--surface-2)'; }}
                onMouseLeave={(e)=>{ if (!isActive) e.currentTarget.style.background='transparent'; }}
              >
                <it.icon size={16} />
                {it.label}
              </button>
            );
          })}
        </nav>

        {/* Utilities */}
        <div style={{ display:'flex', gap: 4, alignItems:'center', flexShrink:0 }}>
          <IconBtn onClick={onSearch} label="חיפוש"><I.search size={18}/></IconBtn>
          <span style={{position:'relative'}}>
            <IconBtn onClick={onNotifications} label="התראות"><I.bell size={18}/></IconBtn>
            {unreadCount > 0 && (
              <span style={{
                position:'absolute', top:6, left:6,
                width:18, height:18, borderRadius:999,
                background:'var(--brand)', color:'#fff',
                fontSize:10, fontWeight:600,
                display:'inline-flex', alignItems:'center', justifyContent:'center',
                pointerEvents:'none',
              }}>{unreadCount}</span>
            )}
          </span>
          <a href="index.html" target="_blank" rel="noopener" style={{
            padding:'8px 14px', fontSize:13, color:'var(--ink-soft)',
            display:'inline-flex', alignItems:'center', gap:6, borderRadius:10,
          }} title="צפייה בחנות">
            <I.external size={14}/> חנות
          </a>
          <Menu
            align="left"
            trigger={
              <div style={{
                display:'inline-flex', alignItems:'center', gap:10, padding:'6px 10px 6px 6px',
                borderRadius:999, border:'1px solid var(--rule-soft)', cursor:'pointer',
              }}>
                <div style={{
                  width:30, height:30, borderRadius:999,
                  background:'var(--brand)', color:'#fff',
                  display:'inline-flex', alignItems:'center', justifyContent:'center',
                  fontSize:13, fontWeight:500,
                }}>{currentUser.name.charAt(0)}</div>
                <span style={{ fontSize:13 }}>{currentUser.name}</span>
                <I.chevDown size={14} style={{color:'var(--muted)'}}/>
              </div>
            }
            items={[
              { label:'הפרופיל שלי',  icon:<I.users size={16}/>, onClick:()=>onNav('/team') },
              { label:'הגדרות חנות', icon:<I.settings size={16}/>, onClick:()=>onNav('/settings') },
              '---',
              { label:'יציאה', icon:<I.logout size={16}/>, onClick:onLogout, danger:true },
            ]}
          />
        </div>
      </div>

      {/* Sub-tabs row */}
      {active.item?.sub && (
        <div style={{
          maxWidth: 1600, margin:'0 auto',
          padding:'0 32px',
          borderTop:'1px solid var(--rule-soft)',
          display:'flex', gap:4,
        }}>
          {active.item.sub.map(s => {
            const isActive = active.sub === s.key;
            return (
              <button key={s.key} onClick={()=>onNav(s.path)}
                style={{
                  padding:'10px 14px', fontSize:13,
                  color: isActive ? 'var(--brand)' : 'var(--ink-soft)',
                  borderBottom: isActive ? '2px solid var(--brand)' : '2px solid transparent',
                  marginBottom:-1,
                  fontWeight: isActive ? 500 : 400,
                }}>
                {s.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}

// ────────────────────────────────────────────────────────────────────
// Page container
// ────────────────────────────────────────────────────────────────────
function Page({ children, max=1600 }) {
  return (
    <main style={{ maxWidth: max, margin:'0 auto', padding:'0 32px 96px' }}>
      {children}
    </main>
  );
}

// ────────────────────────────────────────────────────────────────────
// Auth screen
// ────────────────────────────────────────────────────────────────────
function AuthScreen({ onLogin }) {
  const [email, setEmail] = useState('ruth@auralux.co.il');
  const [pw, setPw] = useState('••••••••');
  return (
    <div style={{
      minHeight:'100vh',
      display:'grid',
      gridTemplateColumns:'1fr 1fr',
    }}>
      <div style={{
        background:'var(--brand)', color:'var(--brand-ink)',
        padding:'64px 56px',
        display:'flex', flexDirection:'column', justifyContent:'space-between',
      }}>
        <div className="serif" style={{ fontSize:24, fontWeight:700, letterSpacing:'-0.01em' }}>
          אוראלוקס<span style={{opacity:0.55}}>.</span>
          <span style={{
            marginInlineStart: 12, fontFamily:'Heebo',
            fontSize: 11, opacity:0.7, textTransform:'uppercase', letterSpacing:'0.08em',
          }}>ניהול</span>
        </div>
        <div className="serif" style={{
          fontSize:'clamp(56px, 7vw, 96px)', fontWeight:700, letterSpacing:'-0.04em',
          lineHeight:0.92,
        }}>
          מערכת<br/>הניהול<br/>של הקטלוג.
        </div>
        <div style={{ fontSize:14, opacity:0.85, maxWidth: 360 }}>
          ניהול מוצרים, הזמנות, לקוחות, קופונים ותוכן —<br/>
          כל מה שצריך כדי להפעיל את החנות.
        </div>
      </div>
      <div style={{
        display:'flex', alignItems:'center', justifyContent:'center', padding: 48,
      }}>
        <form onSubmit={(e)=>{e.preventDefault(); onLogin();}} style={{
          width:'100%', maxWidth: 360,
        }}>
          <h1 className="serif" style={{ margin:'0 0 32px', fontSize:36, fontWeight:500, letterSpacing:'-0.01em' }}>
            ברוכים השבים
          </h1>
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <Field label="אימייל">
              <Input value={email} onChange={setEmail} type="email" />
            </Field>
            <Field label="סיסמה">
              <Input value={pw} onChange={setPw} type="password" />
            </Field>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:8 }}>
              <Checkbox value={true} onChange={()=>{}} label="זכור אותי" />
              <a href="#" onClick={(e)=>e.preventDefault()} style={{ fontSize:13, color:'var(--brand)' }}>שכחתי סיסמה</a>
            </div>
            <Btn kind="primary" type="submit" full size="lg" style={{ marginTop: 8 }}>כניסה</Btn>
          </div>
          <div style={{ marginTop: 32, fontSize:12, color:'var(--muted)' }}>
            דמו · ניתן להיכנס עם כל אימייל/סיסמה
          </div>
        </form>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────
// Notifications panel
// ────────────────────────────────────────────────────────────────────
function NotificationsPanel({ open, onClose }) {
  const { notifications } = useDB();
  const groupIcons = {
    order:    <I.cart size={16}/>,
    cart:     <I.cartX size={16}/>,
    stock:    <I.alert size={16}/>,
    customer: <I.users size={16}/>,
  };
  return (
    <Drawer open={open} onClose={onClose} title="התראות" width={420}
      footer={
        <Btn kind="ghost" size="sm" onClick={()=>{
          update(db => db.notifications.forEach(n => n.read = true));
          toast('כל ההתראות סומנו כנקראות');
        }}>סמן הכל כנקרא</Btn>
      }>
      {notifications.length === 0 ? (
        <EmptyState icon={<I.bell size={20}/>} title="אין התראות חדשות" />
      ) : (
        <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:8 }}>
          {notifications.map(n => (
            <li key={n.id} style={{
              display:'flex', gap:12, alignItems:'flex-start',
              padding:14, borderRadius:12,
              background: n.read ? 'transparent' : 'var(--brand-soft)',
              border:'1px solid var(--rule-soft)',
            }}>
              <span style={{
                width:32, height:32, borderRadius:10,
                background:'var(--surface)', display:'inline-flex',
                alignItems:'center', justifyContent:'center',
                color:'var(--brand)', flexShrink:0,
              }}>{groupIcons[n.kind] || <I.bell size={16}/>}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:14, lineHeight:1.4 }}>{n.msg}</div>
                <div style={{ fontSize:12, color:'var(--muted)', marginTop:2 }}>{relTime(n.at)}</div>
              </div>
              {!n.read && <span style={{ width:8, height:8, borderRadius:999, background:'var(--brand)', marginTop:8 }}/>}
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}

// ────────────────────────────────────────────────────────────────────
// Global command search
// ────────────────────────────────────────────────────────────────────
function CommandPalette({ open, onClose, onNav }) {
  const { products, orders, customers, cms } = useDB();
  const [q, setQ] = useState('');
  const results = useMemo(()=>{
    if (!q) return [];
    const Q = q.toLowerCase();
    const matches = [
      ...products.filter(p => p.title.toLowerCase().includes(Q) || p.brand.toLowerCase().includes(Q)).slice(0,4).map(p=>({ kind:'מוצר', label:`${p.brand} · ${p.title}`, path:`/products/${p.id}` })),
      ...orders.filter(o => o.number.includes(q) || o.customer.name.toLowerCase().includes(Q)).slice(0,4).map(o=>({ kind:'הזמנה', label:`${o.number} · ${o.customer.name}`, path:`/orders/${o.id}` })),
      ...customers.filter(c => c.name.toLowerCase().includes(Q) || c.email.toLowerCase().includes(Q)).slice(0,4).map(c=>({ kind:'לקוח', label:c.name, path:`/customers/${c.id}` })),
      ...cms.filter(p => p.title.toLowerCase().includes(Q)).slice(0,4).map(p=>({ kind:'דף', label:p.title, path:`/cms/${p.id}` })),
    ];
    return matches.slice(0, 12);
  }, [q, products, orders, customers, cms]);
  if (!open) return null;
  return (
    <div onClick={onClose} style={{
      position:'fixed', inset:0, zIndex:140,
      background:'rgba(26,24,21,0.4)',
      display:'flex', justifyContent:'center', alignItems:'flex-start',
      padding:'14vh 24px 24px',
    }}>
      <div onClick={(e)=>e.stopPropagation()} style={{
        width: 560, background:'var(--surface)', borderRadius:18,
        overflow:'hidden', boxShadow:'0 30px 60px rgba(0,0,0,0.2)',
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, padding:'16px 20px', borderBottom:'1px solid var(--rule-soft)' }}>
          <I.search size={18} style={{ color:'var(--muted)' }} />
          <input autoFocus value={q} onChange={(e)=>setQ(e.target.value)}
            placeholder="חיפוש מוצרים, הזמנות, לקוחות, דפים…"
            style={{ flex:1, fontSize:16, color:'var(--ink)' }}
            onKeyDown={(e)=>e.key === 'Escape' && onClose()}
          />
          <kbd style={{
            fontSize:11, color:'var(--muted)',
            padding:'2px 6px', borderRadius:4, border:'1px solid var(--rule)',
          }}>ESC</kbd>
        </div>
        <div style={{ maxHeight:'50vh', overflowY:'auto', padding: 8 }}>
          {!q && (
            <div style={{ padding:16, fontSize:13, color:'var(--muted)' }}>
              התחילו להקליד כדי לחפש בכל המערכת
            </div>
          )}
          {q && results.length === 0 && (
            <div style={{ padding:16, fontSize:13, color:'var(--muted)' }}>
              לא נמצאו תוצאות עבור "{q}"
            </div>
          )}
          {results.map((r, i) => (
            <button key={i} onClick={()=>{ onNav(r.path); onClose(); }}
              style={{
                display:'flex', gap:14, alignItems:'center', width:'100%',
                padding:'12px 14px', borderRadius:10, fontSize:14, textAlign:'right',
              }}
              onMouseEnter={(e)=>e.currentTarget.style.background='var(--surface-2)'}
              onMouseLeave={(e)=>e.currentTarget.style.background='transparent'}
            >
              <Badge tone="outline" size="sm">{r.kind}</Badge>
              <span style={{ flex:1 }}>{r.label}</span>
              <I.arrowLeft size={14} style={{ color:'var(--muted)' }} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { NAV_ITEMS, routeForPath, Topbar, Page, AuthScreen, NotificationsPanel, CommandPalette });
