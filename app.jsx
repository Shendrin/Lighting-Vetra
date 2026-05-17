// AURALUX root app — hash-routed SPA with shared header/footer, cart, search, tweaks.

const { useState, useEffect, useMemo } = React;

const DEFAULTS = /*EDITMODE-BEGIN*/{
  "palette": "vermillion",
  "headlineSerif": true,
  "density": "comfortable"
}/*EDITMODE-END*/;

const PALETTES = {
  vermillion: { bg:'#F5F1EA', ink:'#1A1815', brand:'#E84A1F', brandInk:'#F5F1EA', rule:'rgba(26,24,21,0.18)', ruleSoft:'rgba(26,24,21,0.08)', muted:'rgba(26,24,21,0.55)' },
  ember:      { bg:'#F4EFE7', ink:'#1A1815', brand:'#C53B17', brandInk:'#F4EFE7', rule:'rgba(26,24,21,0.18)', ruleSoft:'rgba(26,24,21,0.08)', muted:'rgba(26,24,21,0.55)' },
  amber:      { bg:'#F6F2E9', ink:'#1A1815', brand:'#D98A1B', brandInk:'#F6F2E9', rule:'rgba(26,24,21,0.18)', ruleSoft:'rgba(26,24,21,0.08)', muted:'rgba(26,24,21,0.55)' },
  ink:        { bg:'#F5F1EA', ink:'#1A1815', brand:'#1A1815', brandInk:'#F5F1EA', rule:'rgba(26,24,21,0.18)', ruleSoft:'rgba(26,24,21,0.08)', muted:'rgba(26,24,21,0.55)' },
  chartreuse: { bg:'#F5F1EA', ink:'#1A1815', brand:'#7A8F1C', brandInk:'#F5F1EA', rule:'rgba(26,24,21,0.18)', ruleSoft:'rgba(26,24,21,0.08)', muted:'rgba(26,24,21,0.55)' },
};

function applyPalette(p) {
  const root = document.documentElement;
  root.style.setProperty('--bg', p.bg);
  root.style.setProperty('--ink', p.ink);
  root.style.setProperty('--brand', p.brand);
  root.style.setProperty('--brand-ink', p.brandInk);
  root.style.setProperty('--rule', p.rule);
  root.style.setProperty('--rule-soft', p.ruleSoft);
  root.style.setProperty('--muted', p.muted);
}

// Parse `#/shop`, `#/product/:id`, `#/cart` -> { name, param }
function parseHash() {
  const h = (window.location.hash || '#/').replace(/^#/, '');
  if (h === '/' || h === '' || h === '/home') return { name: 'home' };
  if (h.startsWith('/shop'))    return { name: 'shop' };
  if (h.startsWith('/cart'))    return { name: 'cart' };
  if (h.startsWith('/product/')) return { name: 'product', id: h.replace('/product/','') };
  return { name: 'home' };
}

function HomePage({ onAdd, onOpen }) {
  return (
    <>
      <Hero />
      <Marquee />
      <Brands />
      <ProductRow eyebrow="אייקונים נבחרים" products={FEATURED} onAdd={onAdd} onOpen={onOpen} />
      <Categories />
      <DesignIconsBlock />
      <IconicBrands />
      <ProductRow eyebrow="חדש בקטלוג" products={NEW_PRODUCTS} onAdd={onAdd} onOpen={onOpen} />
      <JournalBlock />
      <ValueProps />
      <InstagramStrip />
    </>
  );
}

function App() {
  const [t, setTweak] = useTweaks(DEFAULTS);
  useEffect(()=>{ applyPalette(PALETTES[t.palette] || PALETTES.vermillion); }, [t.palette]);

  useEffect(()=>{
    const css = document.getElementById('headline-font-css') || (() => {
      const s = document.createElement('style');
      s.id = 'headline-font-css';
      document.head.appendChild(s);
      return s;
    })();
    css.textContent = t.headlineSerif
      ? ``
      : `[data-headline]{font-family:'Heebo',sans-serif !important; font-weight: 900 !important;}`;
  }, [t.headlineSerif]);

  // Hash routing
  const [route, setRoute] = useState(parseHash());
  useEffect(()=>{
    const onHash = () => {
      setRoute(parseHash());
      window.scrollTo({top:0, behavior:'instant'});
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const nav = (path) => { window.location.hash = path; };

  // Cart — persisted to localStorage
  const [cart, setCart] = useState(()=>{
    try { return JSON.parse(localStorage.getItem('auralux:cart') || '[]'); } catch { return []; }
  });
  useEffect(()=>{ localStorage.setItem('auralux:cart', JSON.stringify(cart)); }, [cart]);

  const [search, setSearch] = useState(false);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState('');

  const addToCart = (p) => {
    // normalize to catalog entry if we can match by name
    const match = CATALOG.find(c => c.id === p.id || c.name === p.name);
    const item = match
      ? { id:match.id, name:match.name, brand:match.brand, price:match.price, tone:match.tone, colors:match.colors }
      : { id: p.id || p.name, name: p.name, brand: p.brand, price: parseInt(String(p.price).replace(/[^\d]/g,''),10) || 0, tone: p.tone, colors: p.colors };
    setCart(c => [...c, item]);
    setToast(`נוסף לסל: ${item.name}`);
    setTimeout(()=>setToast(''), 1800);
  };

  const removeFromCart = (i) => setCart(c => c.filter((_,j)=>j!==i));

  const setQty = (id, qty) => {
    setCart(c => {
      const others = c.filter(it => (it.id||it.name) !== id);
      const sample = c.find(it => (it.id||it.name) === id);
      if (!sample || qty <= 0) return others;
      return [...others, ...Array(qty).fill(sample)];
    });
  };

  const openProduct = (p) => {
    if (p && p.id) nav('/product/' + p.id);
  };

  return (
    <div id="top">
      <Header
        cartCount={cart.length}
        onSearch={()=>setSearch(true)}
        onMenu={()=>setMenu(true)}
        route={route.name}
      />

      {route.name === 'home'    && <HomePage onAdd={addToCart} onOpen={openProduct} />}
      {route.name === 'shop'    && <ShopPage onOpenProduct={openProduct} />}
      {route.name === 'cart'    && <CartPage cart={cart} onRemove={removeFromCart} onSetQty={setQty} onOpenProduct={openProduct} />}
      {route.name === 'product' && <ProductPage productId={route.id} onAdd={addToCart} onOpenProduct={openProduct} />}

      <Footer />

      <SearchOverlay open={search} onClose={()=>setSearch(false)} />
      <MenuOverlay open={menu} onClose={()=>setMenu(false)} />
      <Toast msg={toast} />

      <TweaksPanel title="Tweaks">
        <TweakSection label="Palette">
          <TweakColor
            label="Brand color"
            value={PALETTES[t.palette].brand}
            onChange={(hex)=>{
              const name = Object.keys(PALETTES).find(k => PALETTES[k].brand.toLowerCase() === String(hex).toLowerCase()) || 'vermillion';
              setTweak('palette', name);
            }}
            options={Object.values(PALETTES).map(p => p.brand)}
          />
          <TweakSelect
            label="Named palette"
            value={t.palette}
            onChange={(v)=>setTweak('palette', v)}
            options={[
              { value:'vermillion', label:'Vermillion' },
              { value:'ember',      label:'Ember' },
              { value:'amber',      label:'Amber' },
              { value:'ink',        label:'Ink' },
              { value:'chartreuse', label:'Chartreuse' },
            ]}
          />
        </TweakSection>
        <TweakSection label="Typography">
          <TweakToggle
            label="Wordmark in serif"
            value={t.headlineSerif}
            onChange={(v)=>setTweak('headlineSerif', v)}
          />
        </TweakSection>
        <TweakSection label="Navigate">
          <TweakSelect
            label="Jump to"
            value={route.name === 'product' ? 'product:'+route.id : route.name}
            onChange={(v)=>{
              if (v === 'home') nav('/');
              else if (v === 'shop') nav('/shop');
              else if (v === 'cart') nav('/cart');
              else if (v.startsWith('product:')) nav('/product/' + v.split(':')[1]);
            }}
            options={[
              { value:'home', label:'Home' },
              { value:'shop', label:'All products' },
              { value:'cart', label:'Cart' },
              { value:'product:wire-table', label:'Product · Wire Table' },
              { value:'product:flowerpot-vp2', label:'Product · Flowerpot' },
              { value:'product:arco', label:'Product · Arco' },
            ]}
          />
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
