// AURALUX admin — UI primitives. All RTL-aware. Lightly opinionated.

const { useState, useEffect, useRef, useMemo, useCallback } = React;

// ────────────────────────────────────────────────────────────────────
// Button
// ────────────────────────────────────────────────────────────────────
function Btn({ kind = 'secondary', size = 'md', icon, iconRight, children, full, danger, onClick, type='button', disabled, style, ...rest }) {
  const sizes = {
    sm: { padding:'6px 12px', fontSize:13, gap:6, height:32, radius:8 },
    md: { padding:'9px 16px', fontSize:14, gap:8, height:38, radius:10 },
    lg: { padding:'12px 22px', fontSize:15, gap:10, height:46, radius:12 },
  }[size];

  const kinds = {
    primary: { bg:'var(--brand)', color:'var(--brand-ink)', border:'1px solid var(--brand)' },
    secondary: { bg:'var(--surface)', color:'var(--ink)', border:'1px solid var(--rule)' },
    ghost:   { bg:'transparent', color:'var(--ink)', border:'1px solid transparent' },
    soft:    { bg:'var(--surface-2)', color:'var(--ink)', border:'1px solid transparent' },
    link:    { bg:'transparent', color:'var(--brand)', border:'1px solid transparent', textDecoration:'underline', padding:0, height:'auto' },
    danger:  { bg:'var(--negative)', color:'#fff', border:'1px solid var(--negative)' },
    'danger-ghost': { bg:'transparent', color:'var(--negative)', border:'1px solid var(--rule)' },
  }[danger ? 'danger' : kind];

  return (
    <button type={type} onClick={onClick} disabled={disabled}
      style={{
        display:'inline-flex', alignItems:'center', justifyContent:'center',
        gap: sizes.gap, padding: kinds.padding ?? sizes.padding,
        fontSize: sizes.fontSize, height: kinds.height ?? sizes.height,
        borderRadius: sizes.radius,
        background: kinds.bg, color: kinds.color, border: kinds.border,
        fontWeight: kind === 'primary' || kind === 'danger' ? 500 : 400,
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        width: full ? '100%' : 'auto',
        whiteSpace:'nowrap', transition:'background .12s, border-color .12s',
        textDecoration: kinds.textDecoration,
        ...style,
      }}
      onMouseEnter={(e)=>{ if (disabled) return;
        if (kind === 'secondary') e.currentTarget.style.background = 'var(--surface-2)';
        else if (kind === 'ghost') e.currentTarget.style.background = 'var(--surface-2)';
        else if (kind === 'primary') e.currentTarget.style.background = '#D43E15';
      }}
      onMouseLeave={(e)=>{ e.currentTarget.style.background = kinds.bg; }}
      {...rest}
    >
      {icon}
      {children}
      {iconRight}
    </button>
  );
}

function IconBtn({ children, label, onClick, size = 36, style }) {
  return (
    <button onClick={onClick} aria-label={label} title={label}
      style={{
        width: size, height: size, borderRadius: 10,
        display:'inline-flex', alignItems:'center', justifyContent:'center',
        color:'var(--ink-soft)', border:'1px solid transparent',
        transition:'background .12s',
        ...style,
      }}
      onMouseEnter={(e)=>e.currentTarget.style.background='var(--surface-2)'}
      onMouseLeave={(e)=>e.currentTarget.style.background='transparent'}
    >{children}</button>
  );
}

// ────────────────────────────────────────────────────────────────────
// Form fields
// ────────────────────────────────────────────────────────────────────
function Field({ label, hint, error, children, full, optional }) {
  return (
    <label style={{ display:'block', width: full ? '100%' : 'auto' }}>
      {label && (
        <div style={{
          fontSize:13, color:'var(--ink-soft)', marginBottom:6,
          display:'flex', justifyContent:'space-between',
        }}>
          <span>{label}</span>
          {optional && <span style={{color:'var(--muted)', fontSize:12}}>אופציונלי</span>}
        </div>
      )}
      {children}
      {hint && !error && <div style={{ fontSize:12, color:'var(--muted)', marginTop:6 }}>{hint}</div>}
      {error && <div style={{ fontSize:12, color:'var(--negative)', marginTop:6 }}>{error}</div>}
    </label>
  );
}

function Input({ value, onChange, placeholder, type='text', prefix, suffix, error, style, inputStyle, ...rest }) {
  return (
    <div style={{
      display:'flex', alignItems:'center', gap:8,
      background:'var(--surface)', border:`1px solid ${error?'var(--negative)':'var(--rule)'}`,
      borderRadius:10, padding:'0 12px', height: 40,
      transition:'border-color .12s',
      ...style,
    }}>
      {prefix}
      <input type={type} value={value ?? ''} onChange={(e)=>onChange && onChange(e.target.value)}
        placeholder={placeholder}
        style={{ flex:1, height:'100%', fontSize:14, ...inputStyle }}
        {...rest}
      />
      {suffix}
    </div>
  );
}

function Textarea({ value, onChange, placeholder, rows=4, style, ...rest }) {
  return (
    <textarea value={value ?? ''} onChange={(e)=>onChange && onChange(e.target.value)}
      placeholder={placeholder} rows={rows}
      style={{
        width:'100%', resize:'vertical',
        background:'var(--surface)', border:'1px solid var(--rule)',
        borderRadius:10, padding:'10px 14px',
        fontSize:14, lineHeight:1.55, fontFamily:'inherit', color:'var(--ink)',
        ...style,
      }}
      {...rest}
    />
  );
}

function Select({ value, onChange, options, placeholder, style }) {
  return (
    <div style={{ position:'relative', ...style }}>
      <select value={value ?? ''} onChange={(e)=>onChange && onChange(e.target.value)}
        style={{
          width:'100%', height:40,
          background:'var(--surface)', border:'1px solid var(--rule)',
          borderRadius:10, padding:'0 36px 0 14px',
          fontSize:14, fontFamily:'inherit', color:'var(--ink)',
          appearance:'none', cursor:'pointer',
        }}>
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {options.map(o => typeof o === 'object'
          ? <option key={o.value} value={o.value}>{o.label}</option>
          : <option key={o} value={o}>{o}</option>)}
      </select>
      <span style={{
        position:'absolute', left:12, top:'50%', transform:'translateY(-50%)',
        color:'var(--muted)', pointerEvents:'none',
      }}><I.chevDown size={16} /></span>
    </div>
  );
}

function Toggle({ value, onChange, label, description }) {
  return (
    <label style={{
      display:'flex', alignItems:'flex-start', gap:14, cursor:'pointer',
    }}>
      <button type="button" onClick={()=>onChange && onChange(!value)}
        role="switch" aria-checked={!!value}
        style={{
          width:38, height:22, borderRadius:999,
          background: value ? 'var(--brand)' : 'var(--surface-3)',
          position:'relative', transition:'background .15s',
          flexShrink:0, marginTop:2,
        }}>
        <span style={{
          position:'absolute', top:2, right: value ? 2 : 18, /* RTL: knob slides left when off */
          width:18, height:18, borderRadius:999, background:'#fff',
          transition:'right .15s',
          boxShadow:'0 1px 2px rgba(0,0,0,0.2)',
        }}/>
      </button>
      {label && (
        <div>
          <div style={{fontSize:14}}>{label}</div>
          {description && <div style={{fontSize:12, color:'var(--muted)', marginTop:2}}>{description}</div>}
        </div>
      )}
    </label>
  );
}

function Checkbox({ value, onChange, label, size = 18 }) {
  return (
    <label style={{display:'inline-flex', alignItems:'center', gap:10, cursor:'pointer'}}>
      <span onClick={(e)=>{e.preventDefault(); onChange && onChange(!value);}}
        style={{
          width:size, height:size, borderRadius:5,
          background: value ? 'var(--ink)' : 'var(--surface)',
          border: `1px solid ${value ? 'var(--ink)' : 'var(--rule)'}`,
          display:'inline-flex', alignItems:'center', justifyContent:'center',
          color:'#fff', flexShrink:0,
        }}>
        {value && <I.check size={size - 6} />}
      </span>
      {label && <span style={{fontSize:14}}>{label}</span>}
    </label>
  );
}

// ────────────────────────────────────────────────────────────────────
// Badge / Pill
// ────────────────────────────────────────────────────────────────────
function Badge({ tone = 'muted', children, dot, size='md' }) {
  const tones = {
    muted:    { bg:'var(--surface-2)',  color:'var(--ink-soft)', dot:'var(--muted)' },
    positive: { bg:'var(--positive-soft)', color:'var(--positive)', dot:'var(--positive)' },
    warn:     { bg:'var(--warn-soft)',  color:'var(--warn)', dot:'var(--warn)' },
    negative: { bg:'var(--negative-soft)',color:'var(--negative)', dot:'var(--negative)' },
    info:     { bg:'var(--info-soft)',  color:'var(--info)', dot:'var(--info)' },
    brand:    { bg:'var(--brand-soft)', color:'var(--brand)', dot:'var(--brand)' },
    outline:  { bg:'transparent',       color:'var(--ink-soft)', dot:'var(--muted)' },
  }[tone] || { bg:'var(--surface-2)', color:'var(--ink-soft)', dot:'var(--muted)' };
  const sizes = { sm: { padding:'2px 8px', fontSize:11, height:20 }, md:{padding:'3px 10px', fontSize:12, height:24} }[size];
  return (
    <span style={{
      display:'inline-flex', alignItems:'center', gap:6,
      background: tones.bg, color: tones.color,
      borderRadius: 999, ...sizes,
      border: tone === 'outline' ? '1px solid var(--rule)' : 'none',
      whiteSpace:'nowrap',
    }}>
      {dot && <span style={{ width:6, height:6, borderRadius:999, background: tones.dot }}/>}
      {children}
    </span>
  );
}

// ────────────────────────────────────────────────────────────────────
// Card
// ────────────────────────────────────────────────────────────────────
function Card({ title, action, footer, children, pad=20, style, surfaceTone }) {
  return (
    <section style={{
      background: surfaceTone === 'cream' ? 'var(--surface-2)' : 'var(--surface)',
      border:'1px solid var(--rule-soft)',
      borderRadius:14,
      overflow:'hidden',
      ...style,
    }}>
      {(title || action) && (
        <header style={{
          padding:'14px 20px', display:'flex', justifyContent:'space-between', alignItems:'center',
          borderBottom: children ? '1px solid var(--rule-soft)' : 'none',
        }}>
          <div style={{ fontSize:14, fontWeight:500 }}>{title}</div>
          <div>{action}</div>
        </header>
      )}
      {children && <div style={{ padding: pad }}>{children}</div>}
      {footer && <footer style={{ padding:'12px 20px', borderTop:'1px solid var(--rule-soft)', background:'var(--surface-2)' }}>{footer}</footer>}
    </section>
  );
}

// ────────────────────────────────────────────────────────────────────
// PageHeader
// ────────────────────────────────────────────────────────────────────
function PageHeader({ title, subtitle, breadcrumb, actions, eyebrow }) {
  return (
    <header style={{
      display:'flex', justifyContent:'space-between', alignItems:'flex-end',
      gap:24, padding:'32px 0 24px',
      borderBottom:'1px solid var(--rule-soft)',
      marginBottom: 32,
    }}>
      <div style={{ minWidth:0, flex:1 }}>
        {breadcrumb && (
          <nav style={{ display:'flex', gap:8, fontSize:13, color:'var(--muted)', marginBottom: 8 }}>
            {breadcrumb.map((b,i)=>(
              <React.Fragment key={i}>
                {i > 0 && <span style={{opacity:0.5}}>/</span>}
                {b.href ? <a href={b.href} style={{color:'inherit'}}>{b.label}</a> : <span>{b.label}</span>}
              </React.Fragment>
            ))}
          </nav>
        )}
        {eyebrow && <div style={{fontSize:13, color:'var(--brand)', marginBottom:8}}>{eyebrow}</div>}
        <h1 className="serif" style={{
          margin:0, fontWeight:700,
          fontSize:'clamp(32px, 3.4vw, 48px)',
          letterSpacing:'-0.01em', lineHeight:1.05, color:'var(--ink)',
        }}>{title}</h1>
        {subtitle && <p style={{ margin:'8px 0 0', color:'var(--muted)', fontSize:14, maxWidth: 720 }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display:'flex', gap:8, flexShrink:0 }}>{actions}</div>}
    </header>
  );
}

// ────────────────────────────────────────────────────────────────────
// Stats Card (KPI)
// ────────────────────────────────────────────────────────────────────
function StatCard({ label, value, delta, deltaTone, icon, foot, accent }) {
  const tone = deltaTone || (delta && delta.startsWith('+') ? 'positive' : delta && delta.startsWith('-') ? 'negative' : 'muted');
  return (
    <Card pad={20} style={{ height:'100%' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:12 }}>
        <div>
          <div style={{fontSize:13, color:'var(--muted)'}}>{label}</div>
          <div className="serif nums" style={{
            fontSize: 'clamp(28px, 2.6vw, 36px)', fontWeight: 500,
            color: accent ? 'var(--brand)' : 'var(--ink)',
            letterSpacing:'-0.01em', marginTop: 6,
          }}>{value}</div>
        </div>
        {icon && (
          <div style={{
            width:36, height:36, borderRadius:10,
            background:'var(--surface-2)', color:'var(--ink-soft)',
            display:'inline-flex', alignItems:'center', justifyContent:'center',
          }}>{icon}</div>
        )}
      </div>
      {(delta || foot) && (
        <div style={{ marginTop:14, display:'flex', alignItems:'center', gap:10 }}>
          {delta && <Badge tone={tone} size="sm">{delta}</Badge>}
          {foot && <span style={{fontSize:12, color:'var(--muted)'}}>{foot}</span>}
        </div>
      )}
    </Card>
  );
}

// ────────────────────────────────────────────────────────────────────
// Modal / Drawer
// ────────────────────────────────────────────────────────────────────
function Modal({ open, onClose, title, children, footer, size='md' }) {
  useEffect(()=>{
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose && onClose();
    window.addEventListener('keydown', onKey);
    return ()=>window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  const widths = { sm: 420, md: 560, lg: 760, xl: 980 };
  return (
    <div onClick={onClose} style={{
      position:'fixed', inset:0, zIndex:120,
      background:'rgba(26,24,21,0.4)',
      display:'flex', justifyContent:'center', alignItems:'flex-start',
      padding:'8vh 24px 24px',
      animation:'fadeIn .15s ease',
    }}>
      <div onClick={(e)=>e.stopPropagation()} style={{
        width: widths[size], maxWidth:'100%',
        background:'var(--surface)', borderRadius:18, overflow:'hidden',
        boxShadow:'0 20px 60px rgba(0,0,0,0.2)',
        display:'flex', flexDirection:'column', maxHeight:'88vh',
        animation:'modalIn .2s ease',
      }}>
        <header style={{
          padding:'18px 24px', display:'flex', justifyContent:'space-between', alignItems:'center',
          borderBottom:'1px solid var(--rule-soft)',
        }}>
          <h2 className="serif" style={{ margin:0, fontSize:22, fontWeight:500 }}>{title}</h2>
          <IconBtn onClick={onClose} label="סגירה"><I.x size={18} /></IconBtn>
        </header>
        <div style={{ padding: 24, overflowY:'auto' }}>{children}</div>
        {footer && (
          <footer style={{
            padding:'14px 24px', borderTop:'1px solid var(--rule-soft)',
            background:'var(--surface-2)',
            display:'flex', justifyContent:'flex-start', gap:10,
          }}>{footer}</footer>
        )}
      </div>
      <style>{`
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes modalIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
      `}</style>
    </div>
  );
}

function Drawer({ open, onClose, title, children, footer, width=520 }) {
  if (!open) return null;
  return (
    <div onClick={onClose} style={{
      position:'fixed', inset:0, zIndex:130,
      background:'rgba(26,24,21,0.4)',
      display:'flex', justifyContent:'flex-start',
    }}>
      <div onClick={(e)=>e.stopPropagation()} style={{
        width, maxWidth:'100%', height:'100%',
        background:'var(--surface)',
        display:'flex', flexDirection:'column',
        animation:'drawerIn .2s ease',
      }}>
        <header style={{
          padding:'18px 24px', display:'flex', justifyContent:'space-between', alignItems:'center',
          borderBottom:'1px solid var(--rule-soft)',
        }}>
          <h2 className="serif" style={{ margin:0, fontSize:22, fontWeight:500 }}>{title}</h2>
          <IconBtn onClick={onClose} label="סגירה"><I.x size={18} /></IconBtn>
        </header>
        <div style={{ padding: 24, overflowY:'auto', flex:1 }}>{children}</div>
        {footer && (
          <footer style={{
            padding:'14px 24px', borderTop:'1px solid var(--rule-soft)',
            background:'var(--surface-2)',
            display:'flex', justifyContent:'flex-start', gap:10,
          }}>{footer}</footer>
        )}
      </div>
      <style>{`@keyframes drawerIn{from{transform:translateX(-100%)}to{transform:translateX(0)}}`}</style>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────
// Confirm
// ────────────────────────────────────────────────────────────────────
function useConfirm() {
  const [state, setState] = useState(null);
  const Confirm = state ? (
    <Modal open={true} onClose={()=>setState(null)} title={state.title} size="sm"
      footer={<>
        <Btn kind="primary" danger={state.danger} onClick={()=>{ state.onConfirm(); setState(null); }}>{state.confirmLabel || 'אישור'}</Btn>
        <Btn kind="secondary" onClick={()=>setState(null)}>ביטול</Btn>
      </>}
    >
      <p style={{margin:0, fontSize:14, lineHeight:1.6, color:'var(--ink-soft)'}}>{state.body}</p>
    </Modal>
  ) : null;
  const ask = (opts) => setState(opts);
  return { Confirm, ask };
}

// ────────────────────────────────────────────────────────────────────
// Toast — global emitter
// ────────────────────────────────────────────────────────────────────
const toastBus = { subs: new Set() };
function toast(msg, tone='success') {
  const id = uid();
  const item = { id, msg, tone };
  toastBus.subs.forEach(fn => fn(item));
  setTimeout(() => toastBus.subs.forEach(fn => fn({ id, remove:true })), 3000);
}
function ToastHost() {
  const [items, setItems] = useState([]);
  useEffect(()=>{
    const fn = (it) => setItems((prev) => it.remove ? prev.filter(p=>p.id!==it.id) : [...prev, it]);
    toastBus.subs.add(fn);
    return () => toastBus.subs.delete(fn);
  }, []);
  return (
    <div style={{ position:'fixed', bottom:24, right:24, zIndex:200, display:'flex', flexDirection:'column', gap:8 }}>
      {items.map(it => (
        <div key={it.id} style={{
          background:'var(--ink)', color:'var(--bg)', padding:'12px 18px', borderRadius:12,
          fontSize:13, animation:'toastIn .2s ease',
          maxWidth: 360,
          boxShadow:'0 8px 20px rgba(0,0,0,0.15)',
        }}>{it.msg}</div>
      ))}
      <style>{`@keyframes toastIn{from{transform:translateY(8px);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────
// Tabs
// ────────────────────────────────────────────────────────────────────
function Tabs({ tabs, value, onChange }) {
  return (
    <div style={{
      display:'flex', gap:4, borderBottom:'1px solid var(--rule-soft)',
      marginBottom: 24,
    }}>
      {tabs.map(t => (
        <button key={t.value} onClick={()=>onChange(t.value)}
          style={{
            padding:'10px 16px', fontSize:14,
            color: value === t.value ? 'var(--brand)' : 'var(--ink-soft)',
            borderBottom: value === t.value ? '2px solid var(--brand)' : '2px solid transparent',
            marginBottom:-1,
            fontWeight: value === t.value ? 500 : 400,
            display:'inline-flex', gap:8, alignItems:'center',
          }}>
          {t.label}
          {t.count != null && (
            <span style={{
              fontSize:11, color: value === t.value ? 'var(--brand)' : 'var(--muted)',
              background: value === t.value ? 'var(--brand-soft)' : 'var(--surface-2)',
              padding:'1px 7px', borderRadius:999,
            }}>{t.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────
// Dropdown menu (positioned)
// ────────────────────────────────────────────────────────────────────
function Menu({ trigger, items, align='right' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(()=>{
    if (!open) return;
    const onClick = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    setTimeout(()=>document.addEventListener('click', onClick), 0);
    return ()=>document.removeEventListener('click', onClick);
  }, [open]);
  return (
    <div ref={ref} style={{ position:'relative', display:'inline-flex' }}>
      <span onClick={()=>setOpen(o=>!o)} style={{cursor:'pointer'}}>{trigger}</span>
      {open && (
        <div style={{
          position:'absolute', top:'calc(100% + 6px)',
          [align]: 0,
          background:'var(--surface)', border:'1px solid var(--rule)',
          borderRadius:12, padding:6,
          minWidth: 200, zIndex:90,
          boxShadow:'0 12px 30px rgba(0,0,0,0.10)',
          animation:'menuIn .15s ease',
        }}>
          {items.map((it, i) => it === '---' ? (
            <div key={i} style={{height:1, background:'var(--rule-soft)', margin:'4px 0'}}/>
          ) : (
            <button key={i} onClick={()=>{ setOpen(false); it.onClick && it.onClick(); }}
              style={{
                display:'flex', gap:10, alignItems:'center', width:'100%',
                padding:'8px 12px', borderRadius:8, fontSize:14,
                color: it.danger ? 'var(--negative)' : 'var(--ink-soft)',
                transition:'background .12s',
              }}
              onMouseEnter={(e)=>e.currentTarget.style.background='var(--surface-2)'}
              onMouseLeave={(e)=>e.currentTarget.style.background='transparent'}
            >
              {it.icon}
              <span>{it.label}</span>
            </button>
          ))}
          <style>{`@keyframes menuIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}`}</style>
        </div>
      )}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────
// Empty state
// ────────────────────────────────────────────────────────────────────
function EmptyState({ icon, title, body, action }) {
  return (
    <div style={{
      padding:'72px 32px', textAlign:'center',
      display:'flex', flexDirection:'column', alignItems:'center', gap:12,
    }}>
      {icon && <div style={{
        width:56, height:56, borderRadius:14,
        background:'var(--surface-2)', display:'inline-flex',
        alignItems:'center', justifyContent:'center', color:'var(--muted)',
      }}>{icon}</div>}
      <h3 className="serif" style={{ margin:0, fontSize:24, fontWeight:500 }}>{title}</h3>
      {body && <p style={{margin:0, color:'var(--muted)', fontSize:14, maxWidth:380}}>{body}</p>}
      {action && <div style={{ marginTop: 8 }}>{action}</div>}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────
// Sparkline (no deps, pure SVG)
// ────────────────────────────────────────────────────────────────────
function Sparkline({ data, width=240, height=64, color='var(--brand)', fill='var(--brand-soft)' }) {
  if (!data || data.length === 0) return null;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i/(data.length-1)) * width;
    const y = height - ((v - min)/range) * (height - 8) - 4;
    return [x, y];
  });
  const path = pts.map((p,i)=>`${i===0?'M':'L'} ${p[0]},${p[1]}`).join(' ');
  const area = `${path} L ${width},${height} L 0,${height} Z`;
  return (
    <svg width={width} height={height} style={{display:'block', overflow:'visible'}}>
      <path d={area} fill={fill} opacity={0.5} />
      <path d={path} fill="none" stroke={color} strokeWidth={1.5} />
    </svg>
  );
}

// ────────────────────────────────────────────────────────────────────
// Chart — simple bar
// ────────────────────────────────────────────────────────────────────
function BarChart({ data, height=240, color='var(--brand)' }) {
  const max = Math.max(...data.map(d => d.value));
  return (
    <div style={{ display:'grid', gridTemplateColumns: `repeat(${data.length}, 1fr)`, gap: 8, height, alignItems:'end' }}>
      {data.map((d,i)=>(
        <div key={i} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, height:'100%', justifyContent:'flex-end' }}>
          <div style={{
            width:'100%', maxWidth:38,
            height: `${(d.value/max)*100}%`,
            background: color,
            borderRadius: '4px 4px 0 0',
            transition:'height .3s ease',
          }} title={`${d.label}: ${d.value}`}/>
          <div style={{ fontSize:11, color:'var(--muted)' }}>{d.label}</div>
        </div>
      ))}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────
// Tile placeholder (uses Placeholder from main app) — re-export with brand defaults
// ────────────────────────────────────────────────────────────────────
function MediaTile({ tone='bone', label, ratio='1/1', size }) {
  return (
    <div style={{ width: size }}>
      <Placeholder tone={tone} label={label} ratio={ratio} />
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────
// Search input
// ────────────────────────────────────────────────────────────────────
function SearchInput({ value, onChange, placeholder='חיפוש…' }) {
  return (
    <Input
      value={value} onChange={onChange} placeholder={placeholder}
      prefix={<I.search size={16} style={{color:'var(--muted)'}} />}
      style={{ minWidth: 260 }}
    />
  );
}

// ────────────────────────────────────────────────────────────────────
// Table primitive
// ────────────────────────────────────────────────────────────────────
function Table({ columns, rows, onRowClick, selectable, selected = [], onSelect, emptyState }) {
  if (!rows.length && emptyState) return emptyState;
  const allSelected = selectable && rows.length > 0 && selected.length === rows.length;
  return (
    <div style={{ background:'var(--surface)', border:'1px solid var(--rule-soft)', borderRadius:14, overflow:'hidden' }}>
      <div style={{ overflowX:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
          <thead>
            <tr style={{ background:'var(--surface-2)' }}>
              {selectable && (
                <th style={{ padding:'12px 16px', textAlign:'right', width:40 }}>
                  <Checkbox value={allSelected} onChange={(v)=>onSelect && onSelect(v ? rows.map(r=>r.id) : [])} />
                </th>
              )}
              {columns.map((c,i)=>(
                <th key={i} style={{
                  padding:'12px 16px', textAlign:'right',
                  fontSize:12, fontWeight:500, color:'var(--muted)',
                  textTransform:'none', letterSpacing:'0',
                  width: c.width,
                }}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const isSelected = selectable && selected.includes(row.id);
              return (
                <tr key={row.id || i}
                  onClick={()=>onRowClick && onRowClick(row)}
                  style={{
                    borderTop:'1px solid var(--rule-soft)',
                    cursor: onRowClick ? 'pointer' : 'default',
                    background: isSelected ? 'var(--brand-soft)' : 'transparent',
                    transition:'background .12s',
                  }}
                  onMouseEnter={(e)=>{ if (!isSelected) e.currentTarget.style.background = 'var(--surface-2)'; }}
                  onMouseLeave={(e)=>{ if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                >
                  {selectable && (
                    <td style={{ padding:'14px 16px' }} onClick={(e)=>e.stopPropagation()}>
                      <Checkbox value={isSelected} onChange={(v)=>{
                        onSelect && onSelect(v ? [...selected, row.id] : selected.filter(id => id !== row.id));
                      }} />
                    </td>
                  )}
                  {columns.map((c,j)=>(
                    <td key={j} style={{ padding:'14px 16px', verticalAlign:'middle' }}>
                      {c.render ? c.render(row) : row[c.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

Object.assign(window, {
  Btn, IconBtn, Field, Input, Textarea, Select, Toggle, Checkbox,
  Badge, Card, PageHeader, StatCard, Modal, Drawer, useConfirm,
  toast, ToastHost, Tabs, Menu, EmptyState, Sparkline, BarChart,
  MediaTile, SearchInput, Table,
});
