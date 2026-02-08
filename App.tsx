
import React, { useState, useEffect, useMemo } from 'react';
import { Product, AppView, StoreSettings, User, Reservation } from './types';
import { Layout } from './components/Layout';
import { AdminPanel } from './components/AdminPanel';
import { BlogView } from './components/BlogView';
import { LogoText } from './components/Logo';
import { getProducts, addReservation, getSettings, getUserSession, setUserSession, getReservations, registerUser, loginUser } from './services/storageService';

const ADMIN_PWD_HASH = 'RUxMQTEzMDQyMDA4';
const MAX_ATTEMPTS = 3;
const LOCKOUT_DURATION = 60;
const AUTH_KEY = 'ella_admin_auth';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('home');
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [settings, setSettings] = useState<StoreSettings>(getSettings());
  const [currentUser, setCurrentUser] = useState<User | null>(getUserSession());
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => localStorage.getItem(AUTH_KEY) === 'true');
  const [passwordInput, setPasswordInput] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTimer, setLockTimer] = useState(0);

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tutti');
  const [selectedBrand, setSelectedBrand] = useState('Tutti');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 2000]);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc'>('newest');
  const [showFilters, setShowFilters] = useState(false);

  // Auth local state
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authForm, setAuthForm] = useState({ firstName: '', lastName: '', phone: '' });

  // Form states for reservation
  const [reservationForm, setReservationForm] = useState({ 
    firstName: '', 
    lastName: '', 
    phone: '', 
    date: ''
  });

  useEffect(() => {
    const loadedProducts = getProducts();
    setProducts(loadedProducts);
    setSettings(getSettings());
    if (loadedProducts.length > 0) {
      const max = Math.max(...loadedProducts.map(p => p.price));
      if (priceRange[1] === 2000) setPriceRange([0, Math.ceil(max)]);
    }
  }, [view]);

  useEffect(() => {
    if (currentUser) {
      setReservationForm(prev => ({ 
        ...prev, 
        firstName: currentUser.firstName, 
        lastName: currentUser.lastName, 
        phone: currentUser.phone 
      }));
    }
  }, [currentUser]);

  useEffect(() => {
    let interval: any;
    if (isLocked && lockTimer > 0) interval = setInterval(() => setLockTimer((prev) => prev - 1), 1000);
    else if (lockTimer === 0 && isLocked) { setIsLocked(false); setFailedAttempts(0); }
    return () => clearInterval(interval);
  }, [isLocked, lockTimer]);

  const validatePhone = (phone: string) => /^\d{10}$/.test(phone);

  const handleReservation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || (selectedProduct.quantity || 0) <= 0) return;
    if (!validatePhone(reservationForm.phone)) {
      alert("Inserisci un numero di cellulare valido di 10 cifre.");
      return;
    }
    
    if (!currentUser) {
      const existing = loginUser(reservationForm.phone);
      if (existing) {
        setUserSession(existing);
        setCurrentUser(existing);
      } else {
        const newUser: User = { 
          firstName: reservationForm.firstName, 
          lastName: reservationForm.lastName, 
          phone: reservationForm.phone
        };
        registerUser(newUser);
        setUserSession(newUser);
        setCurrentUser(newUser);
      }
    }

    addReservation({ 
      productId: selectedProduct.id, 
      productName: selectedProduct.name, 
      customerFirstName: reservationForm.firstName,
      customerLastName: reservationForm.lastName,
      customerPhone: reservationForm.phone,
      pickupDate: reservationForm.date
    });
    
    setSelectedProduct(null);
    setShowSuccessMessage(true);
    setProducts(getProducts());
    setTimeout(() => setShowSuccessMessage(false), 5000);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePhone(authForm.phone)) {
      alert("Inserisci un numero di cellulare valido di 10 cifre.");
      return;
    }

    if (authMode === 'register') {
      if (!authForm.firstName || !authForm.lastName) {
        alert("Nome e Cognome sono obbligatori per la registrazione.");
        return;
      }
      const res = registerUser({ ...authForm });
      if (res.success) {
        setUserSession({ ...authForm });
        setCurrentUser({ ...authForm });
        setView('profile');
      } else {
        alert(res.message);
      }
    } else {
      const user = loginUser(authForm.phone);
      if (user) {
        setUserSession(user);
        setCurrentUser(user);
        setView('profile');
      } else {
        alert("Utente non trovato su questo dispositivo. Se è la prima volta che usi questo telefono per prenotare, per favore registrati.");
        setAuthMode('register');
      }
    }
  };

  const handleUserLogout = () => {
    setUserSession(null);
    setCurrentUser(null);
    setView('home');
  };

  const openWhatsAppSupport = () => {
    const storePhone = settings.phone.replace(/\s+/g, '');
    const message = encodeURIComponent(`Ciao Profumeria Ella, ho problemi ad accedere al mio account con il numero ${authForm.phone || '[inserisci numero]'}. Potete aiutarmi?`);
    window.open(`https://wa.me/39${storePhone}?text=${message}`, '_blank');
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    if (window.btoa(passwordInput) === ADMIN_PWD_HASH) {
        setIsAdminAuthenticated(true);
        localStorage.setItem(AUTH_KEY, 'true');
        setFailedAttempts(0);
    } else {
        const newAttempts = failedAttempts + 1;
        setFailedAttempts(newAttempts);
        if (newAttempts >= MAX_ATTEMPTS) { setIsLocked(true); setLockTimer(LOCKOUT_DURATION); }
    }
    setPasswordInput('');
  };

  const handleLogout = () => { setIsAdminAuthenticated(false); localStorage.removeItem(AUTH_KEY); setView('home'); };

  const availableBrands = useMemo(() => {
    const brands = Array.from(new Set(products.map(p => p.brand))).sort();
    return ['Tutti', ...brands];
  }, [products]);

  const categories = ['Tutti', 'Abbigliamento', 'Accessori', 'Borse', 'Costumi', 'Profumi', 'Make-up'];

  const filteredProducts = useMemo(() => {
    let result = products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.brand.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'Tutti' || p.category === selectedCategory;
      const matchesBrand = selectedBrand === 'Tutti' || p.brand === selectedBrand;
      const matchesPrice = p.price >= priceRange[0] && p.price <= priceRange[1];
      const matchesStock = !onlyAvailable || (p.quantity || 0) > 0;
      return matchesSearch && matchesCategory && matchesBrand && matchesPrice && matchesStock;
    });

    if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
    else result.sort((a, b) => b.id.localeCompare(a.id));

    return result;
  }, [products, searchTerm, selectedCategory, selectedBrand, priceRange, onlyAvailable, sortBy]);

  const userOrders = useMemo(() => {
    if (!currentUser) return [];
    return getReservations().filter(r => r.customerPhone === currentUser.phone).sort((a,b) => b.createdAt - a.createdAt);
  }, [currentUser, view]);

  const featuredProducts = products.filter(p => p.isFeatured);

  const renderView = () => {
    switch (view) {
      case 'home':
        return (
          <div className="animate-in fade-in duration-1000">
            <div className="relative min-h-[500px] md:h-[750px] flex items-center justify-center text-center text-white overflow-hidden py-20">
              <img src={settings.heroImage} className="absolute inset-0 w-full h-full object-cover brightness-[0.4] scale-105" alt="Background" />
              <div className="relative z-10 px-4 max-w-5xl flex flex-col items-center">
                <div className="mb-6 md:mb-10 animate-in slide-in-from-bottom-8 duration-1000"><LogoText light={true} className="text-4xl md:text-9xl" /></div>
                <h2 className="text-xl md:text-4xl lg:text-5xl font-serif mb-10 md:mb-16 italic leading-tight text-white/90 drop-shadow-2xl max-w-4xl mx-auto opacity-80">{settings.heroSubtitle}</h2>
                <button onClick={() => setView('catalog')} className="bg-[#b9287d] text-white px-8 md:px-16 py-4 md:py-6 rounded-full font-bold uppercase tracking-[0.2em] hover:bg-black transition-all shadow-2xl text-base md:xl hover:scale-105 active:scale-95 duration-300">Scopri Collezione</button>
              </div>
            </div>
            <div className="bg-white max-w-7xl mx-auto px-4 py-20 md:py-32">
              <div className="text-center mb-16 md:mb-24">
                <h3 className="text-4xl md:text-6xl font-serif font-bold text-black italic">La nostra selezione</h3>
                <div className="w-16 md:w-24 h-1 md:h-1.5 bg-[#b9287d] mx-auto mt-6 md:mt-8"></div>
              </div>
              {featuredProducts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-20">
                  {featuredProducts.map(product => (
                    <div key={product.id} className={`group cursor-pointer ${(product.quantity || 0) <= 0 ? 'opacity-50' : ''}`} onClick={() => { if((product.quantity || 0) > 0) { setSelectedProduct(product); } }}>
                      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] md:rounded-[3rem] mb-6 md:mb-10 shadow-xl ring-1 ring-black/5"><img src={product.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out" alt={product.name} /></div>
                      <p className="text-[#b9287d] text-[10px] md:text-[11px] uppercase font-bold tracking-[0.3em] mb-2 md:mb-3">{product.brand}</p>
                      <h4 className="font-serif text-2xl md:text-3xl font-bold text-gray-950 mb-2 md:mb-3">{product.name}</h4>
                      <p className="text-lg md:text-xl font-bold text-black opacity-80">€{product.price.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-12 md:p-24 bg-gray-50 rounded-[2rem] md:rounded-[4rem] border border-dashed border-gray-200">
                  <p className="text-gray-400 font-serif italic text-xl md:text-2xl">I prodotti selezionati per te appariranno qui.</p>
                </div>
              )}
            </div>
          </div>
        );

      case 'catalog':
        return (
          <div className="max-w-7xl mx-auto px-4 py-12 md:py-20 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
              <div>
                <h2 className="text-5xl md:text-7xl font-serif font-bold mb-4 italic">Catalogo</h2>
                <p className="text-gray-400 text-sm md:text-lg max-w-xl">Scopri la nostra selezione esclusiva di bellezza e stile. Prenota oggi e ritira comodamente in negozio.</p>
              </div>
              <div className="flex items-center gap-4">
                 <div className="relative group flex-grow md:flex-grow-0">
                    <input 
                      type="text" 
                      placeholder="Cerca prodotto o brand..." 
                      className="w-full md:w-80 pl-12 pr-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-[#b9287d]/20 transition-all shadow-sm font-medium" 
                      value={searchTerm} 
                      onChange={e => setSearchTerm(e.target.value)} 
                    />
                    <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                 </div>
                 <button 
                  onClick={() => setShowFilters(true)}
                  className="flex items-center gap-2 bg-black text-white px-6 py-4 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-[#b9287d] transition-all shadow-lg active:scale-95"
                 >
                   <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
                   Filtra
                 </button>
              </div>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
                {filteredProducts.map(product => (
                  <div key={product.id} className="group flex flex-col bg-white rounded-[2.5rem] p-5 hover:shadow-2xl transition-all border border-gray-50 duration-500 relative overflow-hidden">
                    {(product.quantity || 0) <= 0 && (
                      <div className="absolute top-8 right-8 z-10 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest text-gray-400 border border-gray-100">Esaurito</div>
                    )}
                    <div className={`aspect-[4/5] relative overflow-hidden rounded-[2rem] mb-6 shadow-md transition-all duration-700 ${product.quantity <= 0 ? 'grayscale' : 'group-hover:shadow-2xl'}`}>
                      <img src={product.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out" alt={product.name} />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </div>
                    <div className="flex flex-col flex-grow px-2">
                      <p className="text-[10px] uppercase tracking-[0.4em] font-extrabold text-[#b9287d] mb-2">{product.brand}</p>
                      <h3 className="text-xl font-serif font-bold text-gray-950 mb-3 leading-tight group-hover:text-[#b9287d] transition-colors">{product.name}</h3>
                      <div className="mt-auto pt-5 border-t border-gray-50 flex justify-between items-center">
                        <p className="text-xl font-bold text-black italic">€{product.price.toFixed(2)}</p>
                        <button 
                          disabled={(product.quantity || 0) <= 0} 
                          onClick={() => setSelectedProduct(product)} 
                          className={`px-6 py-3.5 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all shadow-sm ${(product.quantity || 0) > 0 ? 'bg-black text-white hover:bg-[#b9287d] hover:shadow-lg active:scale-95' : 'bg-gray-50 text-gray-300 border border-gray-100 cursor-not-allowed'}`}
                        >
                          {(product.quantity || 0) > 0 ? 'Prenota' : 'Non disp.'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-40 bg-gray-50/50 rounded-[4rem] border border-dashed border-gray-200">
                <div className="bg-white w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl border border-gray-50">
                  <svg className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
                <h3 className="text-3xl font-serif font-bold text-gray-950 mb-4">Nessun prodotto trovato</h3>
                <p className="text-gray-400 mb-10 max-w-sm mx-auto">Prova a cambiare i filtri di ricerca o la categoria selezionata.</p>
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('Tutti');
                    setSelectedBrand('Tutti');
                    setPriceRange([0, 2000]);
                    setOnlyAvailable(false);
                  }}
                  className="bg-black text-white px-10 py-4 rounded-full font-bold uppercase tracking-widest text-xs"
                >
                  Resetta Filtri
                </button>
              </div>
            )}

            {showFilters && (
              <div className="fixed inset-0 z-[250] animate-in fade-in duration-300">
                <div className="absolute inset-0 bg-black/40 backdrop-blur-md" onClick={() => setShowFilters(false)} />
                <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl animate-in slide-in-from-right duration-500 overflow-y-auto">
                  <div className="p-8 md:p-12">
                    <div className="flex justify-between items-center mb-12">
                      <h3 className="text-3xl font-serif font-bold italic">Filtra Catalogo</h3>
                      <button onClick={() => setShowFilters(false)} className="bg-gray-50 hover:bg-gray-100 p-3 rounded-full transition-colors">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>

                    <div className="space-y-12">
                      {/* Ordinamento */}
                      <section>
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-[#b9287d] mb-6">Ordina Per</p>
                        <div className="flex flex-wrap gap-3">
                          {[
                            { id: 'newest', label: 'Nuovi Arrivi' },
                            { id: 'price-asc', label: 'Prezzo: Basso-Alto' },
                            { id: 'price-desc', label: 'Prezzo: Alto-Basso' }
                          ].map(opt => (
                            <button 
                              key={opt.id}
                              onClick={() => setSortBy(opt.id as any)}
                              className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all border ${sortBy === opt.id ? 'bg-black text-white border-black shadow-lg' : 'bg-gray-50 text-gray-500 border-gray-100 hover:bg-white'}`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </section>

                      {/* Categorie */}
                      <section>
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-[#b9287d] mb-6">Categoria</p>
                        <div className="grid grid-cols-2 gap-3">
                          {categories.map(cat => (
                            <button 
                              key={cat}
                              onClick={() => setSelectedCategory(cat)}
                              className={`px-5 py-4 rounded-2xl text-xs font-bold transition-all border text-left ${selectedCategory === cat ? 'bg-[#b9287d] text-white border-[#b9287d] shadow-lg shadow-[#b9287d]/20' : 'bg-gray-50 text-gray-500 border-gray-100 hover:border-[#b9287d]/30'}`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </section>

                      {/* Brand */}
                      <section>
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-[#b9287d] mb-6">Marchio</p>
                        <select 
                          value={selectedBrand} 
                          onChange={e => setSelectedBrand(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-100 p-5 rounded-2xl outline-none focus:ring-2 focus:ring-[#b9287d]/20 text-sm font-bold appearance-none"
                        >
                          {availableBrands.map(brand => (
                            <option key={brand} value={brand}>{brand}</option>
                          ))}
                        </select>
                      </section>

                      {/* Prezzo */}
                      <section>
                        <div className="flex justify-between items-center mb-6">
                           <p className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-[#b9287d]">Fascia di Prezzo</p>
                           <p className="text-xs font-bold text-gray-900 italic">fino a €{priceRange[1]}</p>
                        </div>
                        <input 
                          type="range" 
                          min="0" 
                          max="2000" 
                          step="10" 
                          value={priceRange[1]} 
                          onChange={e => setPriceRange([0, parseInt(e.target.value)])}
                          className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#b9287d]"
                        />
                      </section>

                      {/* Solo Disponibili */}
                      <section className="flex items-center justify-between p-6 bg-gray-50 rounded-[2rem] border border-gray-100">
                        <div>
                          <p className="text-sm font-bold text-gray-950">Solo Disponibili</p>
                          <p className="text-[10px] text-gray-400 font-medium">Mostra solo prodotti pronti al ritiro</p>
                        </div>
                        <button 
                          onClick={() => setOnlyAvailable(!onlyAvailable)}
                          className={`w-14 h-8 rounded-full transition-all relative ${onlyAvailable ? 'bg-[#b9287d]' : 'bg-gray-200'}`}
                        >
                          <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all shadow-md ${onlyAvailable ? 'left-7' : 'left-1'}`} />
                        </button>
                      </section>
                    </div>

                    <div className="mt-16 sticky bottom-8 flex gap-4">
                       <button 
                        onClick={() => {
                          setSearchTerm('');
                          setSelectedCategory('Tutti');
                          setSelectedBrand('Tutti');
                          setPriceRange([0, 2000]);
                          setOnlyAvailable(false);
                          setSortBy('newest');
                        }}
                        className="flex-1 py-5 rounded-2xl text-[10px] font-bold uppercase tracking-widest text-gray-400 bg-gray-50 hover:bg-gray-100 transition-all"
                       >
                         Resetta
                       </button>
                       <button 
                        onClick={() => setShowFilters(false)}
                        className="flex-[2] py-5 rounded-2xl text-[10px] font-bold uppercase tracking-widest bg-black text-white shadow-xl hover:bg-[#b9287d] transition-all"
                       >
                         Mostra Risultati
                       </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 'blog': return <BlogView />;

      case 'auth':
        return (
          <div className="max-w-md mx-auto my-24 p-8 bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 animate-in zoom-in duration-300 mx-4 text-center">
            <div className="flex bg-gray-100 p-1.5 rounded-2xl mb-10">
              <button 
                onClick={() => setAuthMode('login')} 
                className={`flex-1 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${authMode === 'login' ? 'bg-white shadow-sm text-black' : 'text-gray-500'}`}
              >
                Accesso
              </button>
              <button 
                onClick={() => setAuthMode('register')} 
                className={`flex-1 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${authMode === 'register' ? 'bg-white shadow-sm text-black' : 'text-gray-500'}`}
              >
                Registrazione
              </button>
            </div>

            <h2 className="text-4xl font-serif font-bold mb-2 italic">{authMode === 'login' ? 'Bentornata' : 'Benvenuta'}</h2>
            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-6">Area Clienti</p>
            
            <div className="bg-gray-50 p-4 rounded-xl mb-10 text-[10px] text-gray-500 leading-relaxed italic border border-gray-100">
              Nota: I tuoi dati sono salvati nella memoria di questo dispositivo. Se cambi telefono dovrai registrarti nuovamente o chiedere al gestore di trasferire il tuo account.
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-6 text-left">
              {authMode === 'register' && (
                <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-top-2">
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 block">Nome</label>
                    <input required type="text" className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-[#b9287d] font-medium" value={authForm.firstName} onChange={e => setAuthForm({...authForm, firstName: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 block">Cognome</label>
                    <input required type="text" className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-[#b9287d] font-medium" value={authForm.lastName} onChange={e => setAuthForm({...authForm, lastName: e.target.value})} />
                  </div>
                </div>
              )}
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 block">Cellulare</label>
                <div className="flex items-center bg-gray-50 border border-gray-100 rounded-2xl px-6 overflow-hidden focus-within:ring-1 focus-within:ring-[#b9287d]">
                  <span className="text-gray-400 font-bold mr-2">+39</span>
                  <input required type="tel" maxLength={10} className="w-full bg-transparent py-4 outline-none font-bold text-lg" value={authForm.phone} onChange={e => setAuthForm({...authForm, phone: e.target.value.replace(/\D/g, '')})} />
                </div>
              </div>
              <button type="submit" className="w-full bg-black text-white py-5 rounded-2xl font-bold uppercase tracking-widest hover:bg-[#b9287d] transition-all shadow-xl active:scale-95 duration-200">
                {authMode === 'login' ? 'Accedi' : 'Completa Registrazione'}
              </button>
            </form>

            <div className="mt-12 pt-8 border-t border-gray-100">
               <p className="text-gray-400 text-xs font-medium mb-4 italic">Hai problemi di accesso?</p>
               <button 
                onClick={openWhatsAppSupport}
                className="flex items-center justify-center gap-3 w-full text-[#25D366] font-bold uppercase tracking-widest text-[10px] border-2 border-[#25D366]/20 py-4 rounded-2xl hover:bg-[#25D366] hover:text-white transition-all shadow-sm"
               >
                 <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                 Contattaci su WhatsApp
               </button>
            </div>
          </div>
        );

      case 'profile':
        if (!currentUser) { setView('auth'); return null; }
        return (
          <div className="max-w-4xl mx-auto px-4 py-20 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-16 text-center md:text-left">
              <div>
                <h2 className="text-5xl font-serif font-bold italic text-black">Ciao, {currentUser.firstName}</h2>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Le tue prenotazioni in negozio</p>
              </div>
              <button onClick={handleUserLogout} className="text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-red-500 transition-colors border-b border-gray-100 pb-1">Esci</button>
            </div>

            <div className="space-y-6">
              {userOrders.length > 0 ? (
                userOrders.map((order: Reservation) => (
                  <div key={order.id} className="bg-white p-6 md:p-8 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-widest ${
                          order.status === 'completato' ? 'bg-green-50 text-green-600' : 'bg-[#b9287d]/5 text-[#b9287d]'
                        }`}>{order.status}</span>
                        <span className="text-[10px] text-gray-400 font-bold tracking-widest">#{order.id}</span>
                      </div>
                      <h4 className="text-xl font-serif font-bold text-gray-950 mb-1">{order.productName}</h4>
                      <p className="text-xs text-gray-400">Ritiro previsto: {new Date(order.pickupDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-20 bg-gray-50/50 rounded-[2rem] border border-dashed border-gray-200">
                  <p className="text-xl font-serif italic text-gray-400">Non hai ancora prenotato nulla.</p>
                  <button onClick={() => setView('catalog')} className="mt-8 bg-black text-white px-10 py-4 rounded-full font-bold uppercase tracking-widest text-xs">Vai al Catalogo</button>
                </div>
              )}
            </div>
          </div>
        );

      case 'admin':
        if (!isAdminAuthenticated) return (
            <div className="max-w-md mx-auto my-24 p-8 md:p-16 bg-white rounded-[2rem] shadow-2xl border border-gray-50 text-center animate-in zoom-in duration-300">
                <h2 className="text-3xl font-serif font-bold mb-6">Area Gestore</h2>
                <form onSubmit={handleAdminLogin} className="space-y-6">
                    <input type="password" autoFocus placeholder="Codice" className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-5 text-center font-bold text-2xl outline-none focus:ring-1 focus:ring-[#b9287d]" value={passwordInput} onChange={e => setPasswordInput(e.target.value)} />
                    <button type="submit" className="w-full bg-black text-white py-5 rounded-2xl font-bold uppercase tracking-widest hover:bg-[#b9287d] transition-all">Accedi</button>
                </form>
            </div>
        );
        return <AdminPanel onLogout={handleLogout} />;

      default: return null;
    }
  };

  return (
    <Layout view={view} setView={setView}>
      {renderView()}
      
      {showSuccessMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[300] bg-black text-white px-8 py-4 rounded-full shadow-2xl font-bold uppercase tracking-widest text-xs animate-in slide-in-from-top-4 duration-500">
          Prenotazione effettuata! Ti aspettiamo in negozio.
        </div>
      )}

      {selectedProduct && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[200] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-[2.5rem] w-full max-w-xl my-auto shadow-2xl animate-in zoom-in duration-300 overflow-hidden">
            <div className="relative h-48 md:h-64"><img src={selectedProduct.image} className="w-full h-full object-cover" alt="" /><button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 bg-black/40 text-white rounded-full p-2.5 hover:bg-[#b9287d] transition-colors"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5"/></svg></button></div>
            <form onSubmit={handleReservation} className="px-8 py-10 md:px-12">
              <div className="mb-8 text-center"><p className="text-[#b9287d] text-[10px] font-bold uppercase tracking-[0.4em] mb-2">{selectedProduct.brand}</p><h3 className="text-2xl md:text-3xl font-serif italic text-black leading-tight">{selectedProduct.name}</h3></div>
              
              <div className="space-y-4">
                  {!currentUser && (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Nome</label><input required type="text" className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-[#b9287d] font-medium" value={reservationForm.firstName} onChange={e => setReservationForm({...reservationForm, firstName: e.target.value})} /></div>
                        <div><label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Cognome</label><input required type="text" className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-[#b9287d] font-medium" value={reservationForm.lastName} onChange={e => setReservationForm({...reservationForm, lastName: e.target.value})} /></div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Cellulare</label>
                        <div className="flex items-center bg-gray-50 border border-gray-100 rounded-2xl px-6 overflow-hidden focus-within:ring-1 focus-within:ring-[#b9287d]">
                          <span className="text-gray-400 font-bold mr-2">+39</span>
                          <input required type="tel" maxLength={10} className="w-full bg-transparent py-4 outline-none font-bold text-lg" value={reservationForm.phone} onChange={e => setReservationForm({...reservationForm, phone: e.target.value.replace(/\D/g, '')})} />
                        </div>
                      </div>
                    </>
                  )}
                  
                  <div><label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Data Ritiro</label><input required type="date" min={new Date().toISOString().split('T')[0]} className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-[#b9287d] font-medium" value={reservationForm.date} onChange={e => setReservationForm({...reservationForm, date: e.target.value})} /></div>
              </div>
              <button type="submit" className="w-full bg-black text-white py-5 rounded-2xl font-bold uppercase tracking-widest shadow-2xl hover:bg-[#b9287d] transition-all mt-8 active:scale-95">Conferma Prenotazione</button>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
