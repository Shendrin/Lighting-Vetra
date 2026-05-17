// AURALUX admin — App router & shell wiring.

const { useState: useStateA, useEffect: useEffectA } = React;

function parseAdminHash() {
  const h = (window.location.hash || '#/').replace(/^#/, '');
  return h || '/';
}

function AdminApp() {
  const [authed, setAuthed] = useStateA(() => {
    try { return localStorage.getItem('auralux:admin:auth') === '1'; } catch { return false; }
  });
  const [path, setPath] = useStateA(parseAdminHash());
  useEffectA(() => {
    const onHash = () => { setPath(parseAdminHash()); window.scrollTo({top:0, behavior:'instant'}); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const nav = (p) => { window.location.hash = '#' + p; };
  const route = routeForPath(path);

  // Current user (matches the first seeded admin)
  const db = useDB();
  const currentUser = db.admins[0];

  const [searchOpen, setSearchOpen] = useStateA(false);
  const [notifOpen, setNotifOpen] = useStateA(false);

  // Keyboard shortcut: ⌘K / Ctrl+K to open search
  useEffectA(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(o => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const unreadNotifications = db.notifications.filter(n => !n.read).length;

  if (!authed) {
    return (
      <>
        <AuthScreen onLogin={() => {
          localStorage.setItem('auralux:admin:auth', '1');
          setAuthed(true);
          toast('ברוכים השבים');
        }} />
        <ToastHost />
      </>
    );
  }

  return (
    <>
      <Topbar
        active={route}
        onNav={nav}
        onSearch={()=>setSearchOpen(true)}
        onNotifications={()=>setNotifOpen(true)}
        unreadCount={unreadNotifications}
        currentUser={currentUser}
        onLogout={()=>{
          localStorage.removeItem('auralux:admin:auth');
          setAuthed(false);
        }}
      />

      <Router path={path} nav={nav} />

      <ToastHost />
      <NotificationsPanel open={notifOpen} onClose={()=>setNotifOpen(false)}/>
      <CommandPalette open={searchOpen} onClose={()=>setSearchOpen(false)} onNav={nav}/>
    </>
  );
}

function Router({ path, nav }) {
  // Routes
  if (path === '/' || path === '/dashboard') return <Dashboard onNav={nav}/>;

  // Products
  if (path === '/products') return <ProductsList onNav={nav}/>;
  if (path === '/products?filter=lowstock') return <ProductsList onNav={nav} initialFilter="lowstock"/>;
  if (path === '/products/new') return <ProductEditor productId={null} onNav={nav}/>;
  if (path.startsWith('/products/')) {
    const id = path.split('/')[2];
    return <ProductEditor productId={id} onNav={nav}/>;
  }
  if (path === '/categories') return <CategoriesList onNav={nav}/>;
  if (path === '/collections') return <CollectionsList onNav={nav}/>;
  if (path === '/media') return <MediaLibrary onNav={nav}/>;

  // Orders
  if (path === '/orders') return <OrdersList onNav={nav}/>;
  if (path.startsWith('/orders/')) {
    const id = path.split('/')[2];
    return <OrderDetail orderId={id} onNav={nav}/>;
  }
  if (path === '/abandoned') return <AbandonedCarts onNav={nav}/>;

  // Customers
  if (path === '/customers') return <CustomersList onNav={nav}/>;
  if (path.startsWith('/customers/')) {
    const id = path.split('/')[2];
    return <CustomerDetail customerId={id} onNav={nav}/>;
  }

  // Marketing
  if (path === '/coupons') return <CouponsList onNav={nav}/>;
  if (path === '/coupons/new') return <CouponEditor couponId={null} onNav={nav}/>;
  if (path.startsWith('/coupons/')) {
    const id = path.split('/')[2];
    return <CouponEditor couponId={id} onNav={nav}/>;
  }
  if (path === '/emails') return <EmailTemplatesList onNav={nav}/>;
  if (path.startsWith('/emails/')) {
    const id = path.split('/')[2];
    return <EmailEditor emailId={id} onNav={nav}/>;
  }

  // Content
  if (path === '/cms') return <CmsList onNav={nav}/>;
  if (path === '/cms/new') return <PageBuilder pageId={null} onNav={nav}/>;
  if (path.startsWith('/cms/')) {
    const id = path.split('/')[2];
    return <PageBuilder pageId={id} onNav={nav}/>;
  }
  if (path === '/menus') return <MenusEditor/>;

  // Reports
  if (path === '/reports') return <Reports onNav={nav}/>;

  // Settings
  if (path === '/settings') return <Settings onNav={nav}/>;
  if (path === '/team') return <TeamList onNav={nav}/>;
  if (path === '/roles') return <RolesList/>;

  // 404
  return (
    <Page>
      <EmptyState
        icon={<I.alert size={20}/>}
        title="הדף לא נמצא"
        body={`הנתיב ${path} לא קיים במערכת.`}
        action={<Btn kind="primary" onClick={()=>nav('/')}>חזרה ללוח</Btn>}
      />
    </Page>
  );
}

// Render
ReactDOM.createRoot(document.getElementById('root')).render(<AdminApp />);
