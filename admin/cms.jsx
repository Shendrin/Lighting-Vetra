// AURALUX admin — CMS pages list

function CmsList({ onNav }) {
  const { cms } = useDB();
  const [q, setQ] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const { Confirm, ask } = useConfirm();

  const filtered = useMemo(() => {
    let arr = [...cms];
    if (q) arr = arr.filter(p => p.title.toLowerCase().includes(q.toLowerCase()) || p.slug.toLowerCase().includes(q.toLowerCase()));
    if (statusTab !== 'all') arr = arr.filter(p => p.status === statusTab);
    return arr.sort((a,b)=> new Date(b.updated) - new Date(a.updated));
  }, [cms, q, statusTab]);

  const tabs = [
    { value:'all',       label:'הכל',      count: cms.length },
    { value:'published', label:'פורסם',    count: cms.filter(p=>p.status==='published').length },
    { value:'draft',     label:'טיוטות',   count: cms.filter(p=>p.status==='draft').length },
  ];

  const columns = [
    { label:'דף', render:(p)=>(
      <div style={{ display:'flex', gap:14, alignItems:'center' }}>
        <div style={{ width:54 }}>
          <Placeholder label={p.title} ratio="1/1" tone={p.featuredImage||'bone'} />
        </div>
        <div>
          <div style={{ fontSize:14, fontWeight:500 }}>{p.title}</div>
          <div style={{ fontSize:12, color:'var(--muted)', direction:'ltr', textAlign:'right' }}>{p.slug}</div>
        </div>
      </div>
    )},
    { label:'בלוקים', render:(p)=><Badge tone="outline" size="sm">{p.blocks?.length || 0} בלוקים</Badge> },
    { label:'סטטוס', render:(p)=>(
      <Badge tone={p.status==='published'?'positive':'muted'} dot size="sm">
        {p.status==='published'?'פורסם':'טיוטה'}
      </Badge>
    )},
    { label:'עודכן', render:(p)=>(
      <div>
        <div style={{ fontSize:13 }}>{relTime(p.updated)}</div>
        <div style={{ fontSize:11, color:'var(--muted)' }}>על ידי {p.editor}</div>
      </div>
    )},
    { label:'', width:48, render:(p)=>(
      <div onClick={(e)=>e.stopPropagation()}>
        <Menu trigger={<IconBtn size={32}><I.more size={16}/></IconBtn>}
          items={[
            { label:'עריכה',   icon:<I.edit size={14}/>, onClick:()=>onNav('/cms/'+p.id) },
            { label:'צפייה',   icon:<I.eye size={14}/>, onClick:()=>window.open('index.html'+p.slug,'_blank') },
            { label:'שכפול',   icon:<I.copy size={14}/>, onClick:()=>{
              update(db => db.cms.push({ ...p, id: uid(), title: p.title + ' (עותק)', slug: p.slug + '-copy', status:'draft', updated: new Date().toISOString() }));
              toast('דף שוכפל');
            }},
            '---',
            { label:'מחיקה', icon:<I.trash size={14}/>, danger:true, onClick:()=>{
              ask({ title:'מחיקת דף', body:`${p.title} ימחק לצמיתות.`, confirmLabel:'מחיקה', danger:true, onConfirm:()=>{
                update(db => { db.cms = db.cms.filter(x => x.id !== p.id); });
                toast('דף נמחק');
              }});
            }},
          ]}
        />
      </div>
    )},
  ];

  return (
    <Page>
      <PageHeader
        title="דפי תוכן"
        subtitle={`${cms.length} דפים · ${cms.filter(p=>p.status==='published').length} פורסמו`}
        actions={
          <Btn kind="primary" icon={<I.plus size={16}/>} onClick={()=>onNav('/cms/new')}>דף חדש</Btn>
        }
      />

      <Tabs tabs={tabs} value={statusTab} onChange={setStatusTab} />

      <div style={{ display:'flex', gap:12, marginBottom:16, alignItems:'center' }}>
        <SearchInput value={q} onChange={setQ} placeholder="חיפוש לפי כותרת או כתובת…"/>
        <div style={{ marginInlineStart:'auto', fontSize:13, color:'var(--muted)' }}>{filtered.length} דפים</div>
      </div>

      <Table
        columns={columns}
        rows={filtered}
        onRowClick={(p)=>onNav('/cms/'+p.id)}
        emptyState={
          <Card><EmptyState icon={<I.file size={20}/>} title="אין דפים"/></Card>
        }
      />

      {Confirm}
    </Page>
  );
}

Object.assign(window, { CmsList });
