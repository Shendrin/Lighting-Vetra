// AURALUX admin — Store Settings

function Settings({ onNav }) {
  const db = useDB();
  const [s, setS] = useState(db.settings);
  const [dirty, setDirty] = useState(false);
  const set = (patch) => { setS(prev => ({...prev, ...patch})); setDirty(true); };

  const save = () => {
    update(db => { db.settings = s; });
    setDirty(false);
    toast('הגדרות נשמרו');
  };

  return (
    <Page>
      <PageHeader
        title="הגדרות חנות"
        subtitle="פרטי החנות, מטבע, מע״מ, משלוחים ודיוור"
        actions={<Btn kind="primary" onClick={save} disabled={!dirty}>שמירה</Btn>}
      />

      <div style={{ display:'grid', gridTemplateColumns:'240px 1fr', gap:32, alignItems:'start' }}>
        {/* Side nav */}
        <nav style={{ position:'sticky', top:144 }}>
          {[
            { id:'general',  label:'כללי',         icon:<I.store size={16}/> },
            { id:'contact',  label:'פרטי קשר',    icon:<I.mail size={16}/> },
            { id:'finance',  label:'מטבע ומע״מ',   icon:<I.credit size={16}/> },
            { id:'shipping', label:'משלוחים',      icon:<I.truck size={16}/> },
            { id:'email',    label:'אימייל',       icon:<I.send size={16}/> },
            { id:'social',   label:'רשתות',        icon:<I.globe size={16}/> },
            { id:'seo',      label:'SEO ראשי',     icon:<I.search size={16}/> },
          ].map(item => (
            <a key={item.id} href={`#${item.id}`}
              style={{
                display:'flex', alignItems:'center', gap:10,
                padding:'10px 14px', borderRadius:8, fontSize:14,
                color:'var(--ink-soft)',
              }}
              onMouseEnter={(e)=>e.currentTarget.style.background='var(--surface-2)'}
              onMouseLeave={(e)=>e.currentTarget.style.background='transparent'}
            >{item.icon} {item.label}</a>
          ))}
        </nav>

        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <Card title="פרטי החנות" id="general">
            <div style={{ display:'grid', gridTemplateColumns:'140px 1fr', gap:24, alignItems:'flex-start' }}>
              <div>
                <Placeholder label="LOGO" ratio="1/1" tone="cream"/>
                <Btn kind="ghost" size="sm" icon={<I.upload size={14}/>} style={{marginTop:8}}>החלפת לוגו</Btn>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                <Field label="שם החנות"><Input value={s.name} onChange={(v)=>set({name:v})}/></Field>
                <Field label="כתובת"><Input value={s.address} onChange={(v)=>set({address:v})}/></Field>
              </div>
            </div>
          </Card>

          <Card title="פרטי קשר" id="contact">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <Field label="אימייל"><Input value={s.email} onChange={(v)=>set({email:v})} type="email"/></Field>
              <Field label="טלפון"><Input value={s.phone} onChange={(v)=>set({phone:v})}/></Field>
              <Field label="WhatsApp" optional><Input value={s.whatsapp} onChange={(v)=>set({whatsapp:v})}/></Field>
            </div>
          </Card>

          <Card title="מטבע ומע״מ" id="finance">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <Field label="מטבע">
                <Select value={s.currency} onChange={(v)=>set({currency:v})} options={[
                  {value:'NIS',label:'₪ שקל ישראלי'},
                  {value:'USD',label:'$ דולר אמריקאי'},
                  {value:'EUR',label:'€ יורו'},
                ]}/>
              </Field>
              <Field label="מע״מ (%)">
                <Input value={s.vat} onChange={(v)=>set({vat:parseFloat(v)||0})} type="number" suffix={<span style={{color:'var(--muted)'}}>%</span>}/>
              </Field>
            </div>
          </Card>

          <Card title="הגדרות משלוח" id="shipping">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <Field label="עלות משלוח רגיל">
                <Input value={s.shipping} onChange={(v)=>set({shipping:parseFloat(v)||0})} type="number" prefix={<span style={{color:'var(--muted)'}}>₪</span>}/>
              </Field>
              <Field label="משלוח חינם החל מ-">
                <Input value={s.freeShipFrom} onChange={(v)=>set({freeShipFrom:parseFloat(v)||0})} type="number" prefix={<span style={{color:'var(--muted)'}}>₪</span>}/>
              </Field>
            </div>
            <div style={{ marginTop:18, fontSize:13, color:'var(--ink-soft)', padding:14, background:'var(--surface-2)', borderRadius:10 }}>
              💡 הזמנות מעל {fmtNIS(s.freeShipFrom)} מקבלות משלוח חינם אוטומטית.
            </div>
          </Card>

          <Card title="הגדרות אימייל" id="email">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <Field label="שם שולח"><Input value={s.emailFromName} onChange={(v)=>set({emailFromName:v})}/></Field>
              <Field label="כתובת השולח"><Input value={s.emailFrom} onChange={(v)=>set({emailFrom:v})}/></Field>
            </div>
            <div style={{ marginTop:14 }}>
              <Btn kind="secondary" size="sm" icon={<I.send size={14}/>} onClick={()=>toast('נשלח אימייל בדיקה ל-' + s.email)}>שליחת מייל בדיקה</Btn>
            </div>
          </Card>

          <Card title="רשתות חברתיות" id="social">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14 }}>
              <Field label="Instagram">
                <Input value={s.social.instagram} onChange={(v)=>set({social:{...s.social, instagram:v}})} prefix={<span style={{color:'var(--muted)', fontSize:13}}>@</span>}/>
              </Field>
              <Field label="Facebook">
                <Input value={s.social.facebook} onChange={(v)=>set({social:{...s.social, facebook:v}})}/>
              </Field>
              <Field label="TikTok" optional>
                <Input value={s.social.tiktok} onChange={(v)=>set({social:{...s.social, tiktok:v}})} prefix={<span style={{color:'var(--muted)', fontSize:13}}>@</span>}/>
              </Field>
            </div>
          </Card>

          <Card title="SEO ראשי" id="seo">
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <Field label="כותרת ראשית">
                <Input value={s.seoTitle} onChange={(v)=>set({seoTitle:v})}/>
              </Field>
              <Field label="תיאור">
                <Textarea value={s.seoDesc} onChange={(v)=>set({seoDesc:v})} rows={2}/>
              </Field>
            </div>
          </Card>

          <Card title="פעולות מסוכנות" surfaceTone="cream">
            <div style={{ display:'flex', gap:10 }}>
              <Btn kind="secondary" size="sm" icon={<I.refresh size={14}/>} onClick={()=>{
                if (confirm('להחזיר את המערכת למצב התחלתי? כל השינויים יאבדו.')) {
                  resetDB();
                  toast('המערכת אופסה');
                }
              }}>איפוס מערכת לדמו</Btn>
            </div>
          </Card>
        </div>
      </div>
    </Page>
  );
}

Object.assign(window, { Settings });
