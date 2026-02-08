
import React, { useState, useEffect, useRef } from 'react';
import { Product, Reservation, ReservationStatus, StoreSettings, BlogPost } from '../types';
import { 
  getProducts, saveProducts, 
  getReservations, saveReservations, 
  addNotification, 
  getSettings, saveSettings, 
  getBlogPosts, saveBlogPosts,
  exportAllData,
  importAllData
} from '../services/storageService';
import { generateProductDetails, generateBlogContent } from '../services/geminiService';

interface AdminPanelProps {
  onLogout: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'products' | 'reservations' | 'settings' | 'blog'>('reservations');
  const [products, setProducts] = useState<Product[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(getSettings());
  
  // UI states
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingPost, setIsAddingPost] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // File refs
  const productFileRef = useRef<HTMLInputElement>(null);
  const postFileRef = useRef<HTMLInputElement>(null);
  const heroFileRef = useRef<HTMLInputElement>(null);
  const importFileRef = useRef<HTMLInputElement>(null);

  // Forms
  const [productForm, setProductForm] = useState<Partial<Product>>({
    name: '', brand: '', price: 0, category: 'Profumi', description: '', notes: [], image: '', quantity: 1, isFeatured: false
  });
  
  const [postForm, setPostForm] = useState<Partial<BlogPost>>({
    title: '', excerpt: '', content: '', image: '', category: 'Beauty'
  });

  useEffect(() => {
    setProducts(getProducts());
    setReservations(getReservations());
    setBlogPosts(getBlogPosts());
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (base64: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        callback(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const success = await importAllData(file);
      if (success) {
        alert("Dati importati correttamente! La pagina verrà ricaricata.");
        window.location.reload();
      } else {
        alert("Errore durante l'importazione del file.");
      }
    }
  };

  // --- Prodotti ---
  const handleSaveProduct = () => {
    if (!productForm.name || !productForm.brand) { alert("Nome e Marchio sono obbligatori"); return; }
    let updated: Product[];
    if (editingProduct) {
      updated = products.map(p => p.id === editingProduct.id ? { ...p, ...productForm as Product } : p);
    } else {
      const productToAdd: Product = { 
        ...productForm as Product, 
        id: Math.random().toString(36).substr(2, 9),
        quantity: Number(productForm.quantity) || 0,
        isFeatured: !!productForm.isFeatured
      };
      updated = [...products, productToAdd];
    }
    setProducts(updated);
    saveProducts(updated);
    setIsAddingProduct(false);
    setEditingProduct(null);
  };

  const useGeminiProduct = async () => {
    if (!productForm.name || !productForm.brand) { alert("Inserisci Nome e Marchio prima!"); return; }
    setIsGenerating(true);
    const data = await generateProductDetails(productForm.name, productForm.brand);
    if (data) {
      setProductForm(prev => ({ ...prev, description: data.description, notes: data.notes, category: data.category }));
    }
    setIsGenerating(false);
  };

  // --- Blog ---
  const handleSavePost = () => {
    if (!postForm.title) { alert("Il titolo è obbligatorio"); return; }
    let updated: BlogPost[];
    if (editingPost) {
      updated = blogPosts.map(p => p.id === editingPost.id ? { ...p, ...postForm as BlogPost } : p);
    } else {
      const postToAdd: BlogPost = { 
        ...postForm as BlogPost, 
        id: Math.random().toString(36).substr(2, 9),
        date: Date.now()
      };
      updated = [postToAdd, ...blogPosts];
    }
    setBlogPosts(updated);
    saveBlogPosts(updated);
    setIsAddingPost(false);
    setEditingPost(null);
  };

  const useGeminiBlog = async () => {
    if (!postForm.title) { alert("Inserisci un titolo per l'articolo!"); return; }
    setIsGenerating(true);
    const data = await generateBlogContent(postForm.title);
    if (data) {
      setPostForm(prev => ({ ...prev, excerpt: data.excerpt, content: data.content, category: data.category }));
    }
    setIsGenerating(false);
  };

  const deletePost = (id: string) => {
    if (confirm("Eliminare definitivamente questo articolo?")) {
      const updated = blogPosts.filter(p => p.id !== id);
      setBlogPosts(updated);
      saveBlogPosts(updated);
    }
  };

  // --- Ordini ---
  const handleUpdateStatus = (id: string, newStatus: ReservationStatus) => {
    const res = reservations.find(r => r.id === id);
    if (!res) return;
    const updated = reservations.map(r => r.id === id ? { ...r, status: newStatus } : r);
    setReservations(updated);
    saveReservations(updated);
    if (newStatus === 'pronto per il ritiro') {
      addNotification("Ordine Pronto", `Ciao ${res.customerFirstName}, la tua prenotazione è pronta per il ritiro in negozio!`, 'order');
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 pb-32 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h2 className="text-4xl font-serif font-bold text-gray-950">Area Gestore</h2>
          <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">Controllo totale Profumeria Ella</p>
        </div>
        <button onClick={onLogout} className="bg-red-50 text-red-500 px-6 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-red-100 transition-colors">Disconnetti</button>
      </div>

      <div className="flex flex-wrap bg-gray-100 p-1.5 rounded-[2rem] w-fit mb-12 shadow-inner">
        {[
          { id: 'reservations', label: 'Ordini' }, 
          { id: 'products', label: 'Magazzino' }, 
          { id: 'blog', label: 'Blog' }, 
          { id: 'settings', label: 'Sito' }
        ].map(tab => (
          <button 
            key={tab.id} 
            onClick={() => setActiveTab(tab.id as any)} 
            className={`px-8 py-3.5 rounded-[1.5rem] text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-white shadow-xl text-[#b9287d]' : 'text-gray-500 hover:text-gray-800'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'reservations' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {reservations.length > 0 ? (
            reservations.sort((a,b) => b.createdAt - a.createdAt).map(res => (
              <div key={res.id} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <p className="font-serif font-bold text-xl text-gray-950 leading-tight">{res.customerFirstName} {res.customerLastName}</p>
                    <p className="text-xs font-bold text-[#b9287d] mt-1">+39 {res.customerPhone}</p>
                  </div>
                  <span className="bg-gray-50 text-gray-400 px-3 py-1 rounded-full text-[9px] font-bold tracking-widest">#{res.id}</span>
                </div>
                <div className="bg-gray-50/50 p-5 rounded-2xl mb-8 flex-grow">
                  <p className="text-sm font-bold text-gray-800 mb-1">{res.productName}</p>
                  <p className="text-[10px] text-gray-400 uppercase tracking-widest">Ritiro: {new Date(res.pickupDate).toLocaleDateString()}</p>
                </div>
                <div className="space-y-4">
                  <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Stato Ordine</p>
                  <select 
                    value={res.status} 
                    onChange={(e) => handleUpdateStatus(res.id, e.target.value as any)} 
                    className="w-full bg-white border border-gray-100 rounded-2xl p-4 text-[10px] font-extrabold uppercase outline-none focus:ring-2 focus:ring-[#b9287d]/20 transition-all cursor-pointer"
                  >
                    {['ricevuto', 'in preparazione', 'pronto per il ritiro', 'completato', 'annullato'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center bg-gray-50 rounded-[3rem] border border-dashed border-gray-200 text-gray-400 italic font-serif text-xl">Nessun ordine presente.</div>
          )}
        </div>
      )}

      {activeTab === 'products' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h3 className="text-3xl font-serif font-bold italic">Magazzino Ella</h3>
            <button onClick={() => { setIsAddingProduct(true); setEditingProduct(null); setProductForm({ name: '', brand: '', price: 0, category: 'Profumi', description: '', notes: [], image: '', quantity: 1, isFeatured: false }); }} className="bg-black text-white px-8 py-4 rounded-2xl font-bold text-[10px] uppercase tracking-widest hover:bg-[#b9287d] transition-all shadow-lg shadow-black/10">+ Nuovo Prodotto</button>
          </div>
          <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-gray-50/50 text-[10px] uppercase font-bold text-gray-400 tracking-[0.2em]">
                <tr><th className="px-8 py-6">Prodotto</th><th className="px-8 py-6">Prezzo</th><th className="px-8 py-6">Stock</th><th className="px-8 py-6 text-right">Azioni</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50/30 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <img src={p.image || 'https://images.unsplash.com/photo-1549041000-0255c2765330?q=80&w=100'} className="w-12 h-12 rounded-xl object-cover shadow-sm" alt=""/>
                        <div>
                          <p className="font-bold text-gray-950 text-sm">{p.name}</p>
                          <p className="text-[10px] text-[#b9287d] uppercase font-bold">{p.brand} {p.isFeatured && '• Featured'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 font-bold text-sm italic">€{p.price.toFixed(2)}</td>
                    <td className="px-8 py-5"><span className={`px-3 py-1 rounded-full text-[10px] font-bold ${p.quantity > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>{p.quantity} pz</span></td>
                    <td className="px-8 py-5 text-right">
                       <button onClick={() => { setEditingProduct(p); setProductForm(p); setIsAddingProduct(true); }} className="text-gray-300 hover:text-black transition-colors"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" strokeWidth="2.5"/></svg></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'blog' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h3 className="text-3xl font-serif font-bold italic">Gestione Blog</h3>
            <button onClick={() => { setIsAddingPost(true); setEditingPost(null); setPostForm({ title: '', excerpt: '', content: '', image: '', category: 'Beauty' }); }} className="bg-black text-white px-8 py-4 rounded-2xl font-bold text-[10px] uppercase tracking-widest hover:bg-[#b9287d] transition-all shadow-lg">+ Scrivi Articolo</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {blogPosts.map(post => (
              <div key={post.id} className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm flex flex-col">
                <img src={post.image || 'https://images.unsplash.com/photo-1544467328-345179a4573b?q=80&w=400'} className="h-48 w-full object-cover" alt=""/>
                <div className="p-8 flex flex-col flex-grow">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[10px] font-bold text-[#b9287d] uppercase tracking-widest">{post.category}</span>
                    <span className="text-[10px] text-gray-400 font-bold">{new Date(post.date).toLocaleDateString()}</span>
                  </div>
                  <h4 className="text-2xl font-serif font-bold text-gray-950 mb-3">{post.title}</h4>
                  <p className="text-sm text-gray-400 line-clamp-2 mb-8">{post.excerpt}</p>
                  <div className="mt-auto flex gap-3">
                    <button onClick={() => { setEditingPost(post); setPostForm(post); setIsAddingPost(true); }} className="flex-1 bg-gray-50 text-gray-800 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-gray-100 transition-all">Modifica</button>
                    <button onClick={() => deletePost(post.id)} className="bg-red-50 text-red-500 px-4 rounded-xl hover:bg-red-100 transition-all"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="2"/></svg></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
           <div className="space-y-12">
             <section className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-8">
               <h4 className="text-2xl font-serif font-bold italic">Banner Home (Hero)</h4>
               <div className="space-y-6">
                 <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Immagine Copertura</label>
                    <div className="flex gap-3">
                        <div className="relative flex-grow">
                          <input type="text" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d] text-sm pr-12" placeholder="URL Immagine" value={settings.heroImage} onChange={e => setSettings({...settings, heroImage: e.target.value})}/>
                          <button onClick={() => heroFileRef.current?.click()} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#b9287d] hover:scale-110 transition-transform"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
                        </div>
                        <input ref={heroFileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (base64) => setSettings({...settings, heroImage: base64}))} />
                    </div>
                 </div>
                 <div><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Titolo Grande</label><input type="text" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d] text-sm" value={settings.heroTitle} onChange={e => setSettings({...settings, heroTitle: e.target.value})}/></div>
                 <div><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Sottotitolo</label><input type="text" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d] text-sm" value={settings.heroSubtitle} onChange={e => setSettings({...settings, heroSubtitle: e.target.value})}/></div>
               </div>
             </section>

             <section className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-8">
               <h4 className="text-2xl font-serif font-bold italic">Info Negozio</h4>
               <div className="space-y-6">
                 <div><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Cellulare WhatsApp</label><input type="text" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d] text-sm" value={settings.phone} onChange={e => setSettings({...settings, phone: e.target.value})}/></div>
                 <div><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Indirizzo</label><input type="text" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d] text-sm" value={settings.address} onChange={e => setSettings({...settings, address: e.target.value})}/></div>
                 <div><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Città & CAP</label><input type="text" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d] text-sm" value={settings.city} onChange={e => setSettings({...settings, city: e.target.value})}/></div>
                 <div><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Google Maps Link</label><input type="text" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d] text-sm" value={settings.googleMapsUrl} onChange={e => setSettings({...settings, googleMapsUrl: e.target.value})}/></div>
               </div>
             </section>
           </div>

           <div className="space-y-12">
             <section className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-8 h-full flex flex-col">
               <h4 className="text-2xl font-serif font-bold italic">Backup e Ripristino</h4>
               <p className="text-xs text-gray-400 leading-relaxed italic">Usa queste funzioni per spostare i dati (prodotti, ordini, utenti) tra diversi dispositivi o browser.</p>
               <div className="grid grid-cols-2 gap-4">
                 <button 
                  onClick={exportAllData}
                  className="bg-gray-50 text-gray-950 py-4 rounded-2xl text-[10px] font-bold uppercase tracking-widest border border-gray-100 hover:bg-gray-100 flex flex-col items-center gap-2"
                 >
                   <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                   Esporta Backup
                 </button>
                 <button 
                  onClick={() => importFileRef.current?.click()}
                  className="bg-gray-50 text-gray-950 py-4 rounded-2xl text-[10px] font-bold uppercase tracking-widest border border-gray-100 hover:bg-gray-100 flex flex-col items-center gap-2"
                 >
                   <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                   Importa Backup
                 </button>
                 <input ref={importFileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
               </div>

               <div className="mt-8 pt-8 border-t border-gray-50">
                 <h4 className="text-2xl font-serif font-bold italic mb-6">Orari & Footer</h4>
                 <div className="space-y-6 flex-grow">
                   <div><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Orari Apertura (Uno per riga)</label><textarea rows={6} className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d] text-sm font-mono" value={settings.hours} onChange={e => setSettings({...settings, hours: e.target.value})}/></div>
                   <div><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Descrizione Piè di Pagina</label><textarea rows={4} className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d] text-sm" value={settings.footerDescription} onChange={e => setSettings({...settings, footerDescription: e.target.value})}/></div>
                 </div>
               </div>
               <button onClick={() => { saveSettings(settings); alert('Sito aggiornato con successo!'); }} className="w-full bg-black text-white py-6 rounded-[1.5rem] font-bold uppercase tracking-widest shadow-2xl hover:bg-[#b9287d] transition-all active:scale-95 duration-200 mt-4">Salva Tutte le Modifiche</button>
             </section>
           </div>
        </div>
      )}

      {/* Modal Prodotto */}
      {isAddingProduct && (
         <div className="fixed inset-0 bg-black/60 backdrop-blur-xl z-[250] flex items-center justify-center p-4">
           <div className="bg-white rounded-[3rem] w-full max-w-2xl p-10 md:p-14 max-h-[90vh] overflow-y-auto animate-in zoom-in duration-300">
             <div className="flex justify-between items-center mb-10">
                <h2 className="text-3xl font-serif font-bold italic">{editingProduct ? 'Modifica Prodotto' : 'Nuovo Prodotto'}</h2>
                <button onClick={() => setIsAddingProduct(false)} className="text-gray-300 hover:text-black transition-colors"><svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5"/></svg></button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
               <div className="space-y-6">
                 <input type="text" placeholder="Nome Prodotto" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d]" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})}/>
                 <input type="text" placeholder="Marchio" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d]" value={productForm.brand} onChange={e => setProductForm({...productForm, brand: e.target.value})}/>
                 <div className="grid grid-cols-2 gap-4">
                   <input type="number" placeholder="Prezzo (€)" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl" value={productForm.price} onChange={e => setProductForm({...productForm, price: parseFloat(e.target.value) || 0})}/>
                   <input type="number" placeholder="Stock" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl" value={productForm.quantity} onChange={e => setProductForm({...productForm, quantity: parseInt(e.target.value) || 0})}/>
                 </div>
                 <div className="relative">
                    <input type="text" placeholder="URL Immagine" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl pr-12" value={productForm.image} onChange={e => setProductForm({...productForm, image: e.target.value})}/>
                    <button onClick={() => productFileRef.current?.click()} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#b9287d] hover:scale-110 transition-transform"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
                    <input ref={productFileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (base64) => setProductForm({...productForm, image: base64}))} />
                 </div>
                 <label className="flex items-center gap-3 cursor-pointer p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <input type="checkbox" className="w-5 h-5 accent-[#b9287d]" checked={productForm.isFeatured} onChange={e => setProductForm({...productForm, isFeatured: e.target.checked})}/>
                    <span className="text-xs font-bold uppercase tracking-widest text-gray-500">In evidenza (Home)</span>
                 </label>
               </div>
               <div className="space-y-6">
                 <div className="relative">
                    <textarea placeholder="Descrizione del prodotto..." rows={8} className="w-full bg-gray-50 border border-gray-100 p-6 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d] text-sm" value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})}/>
                    <button 
                      onClick={useGeminiProduct} 
                      disabled={isGenerating}
                      className="absolute bottom-4 right-4 bg-[#b9287d]/10 text-[#b9287d] px-4 py-2 rounded-xl text-[9px] font-bold uppercase tracking-widest hover:bg-[#b9287d] hover:text-white transition-all disabled:opacity-50"
                    >
                      {isGenerating ? 'Generando...' : 'Scrivi con AI'}
                    </button>
                 </div>
                 <select className="w-full bg-gray-50 border border-gray-100 p-4 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d] text-sm font-bold" value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})}>
                    {['Profumi', 'Make-up', 'Accessori', 'Abbigliamento', 'Borse', 'Costumi'].map(c => <option key={c} value={c}>{c}</option>)}
                 </select>
               </div>
             </div>
             <button onClick={handleSaveProduct} className="w-full bg-black text-white py-6 rounded-[2rem] font-bold uppercase tracking-widest shadow-2xl hover:bg-[#b9287d] transition-all active:scale-95 duration-200">Salva Prodotto</button>
           </div>
         </div>
      )}

      {/* Modal Blog */}
      {isAddingPost && (
         <div className="fixed inset-0 bg-black/60 backdrop-blur-xl z-[250] flex items-center justify-center p-4">
           <div className="bg-white rounded-[3rem] w-full max-w-3xl p-10 md:p-14 max-h-[90vh] overflow-y-auto animate-in zoom-in duration-300">
             <div className="flex justify-between items-center mb-10">
                <h2 className="text-3xl font-serif font-bold italic">{editingPost ? 'Modifica Articolo' : 'Nuovo Articolo'}</h2>
                <button onClick={() => setIsAddingPost(false)} className="text-gray-300 hover:text-black transition-colors"><svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5"/></svg></button>
             </div>
             <div className="space-y-6 mb-10">
               <div className="flex gap-4">
                 <input type="text" placeholder="Titolo dell'articolo" className="flex-grow bg-gray-50 border border-gray-100 p-5 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d] font-bold" value={postForm.title} onChange={e => setPostForm({...postForm, title: e.target.value})}/>
                 <button 
                  onClick={useGeminiBlog}
                  disabled={isGenerating}
                  className="bg-[#b9287d] text-white px-8 rounded-2xl font-bold uppercase tracking-widest text-[10px] hover:bg-black transition-all shadow-lg shadow-[#b9287d]/20 disabled:opacity-50"
                 >
                   {isGenerating ? 'AI sta scrivendo...' : 'Scrittore AI'}
                 </button>
               </div>
               <div className="grid grid-cols-2 gap-4">
                 <div className="relative">
                    <input type="text" placeholder="URL Immagine Copertina" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-xl outline-none focus:ring-1 focus:ring-[#b9287d] pr-12" value={postForm.image} onChange={e => setPostForm({...postForm, image: e.target.value})}/>
                    <button onClick={() => postFileRef.current?.click()} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#b9287d] hover:scale-110 transition-transform"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
                    <input ref={postFileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (base64) => setPostForm({...postForm, image: base64}))} />
                 </div>
                 <input type="text" placeholder="Categoria (es. Fragranze)" className="w-full bg-gray-50 border border-gray-100 p-4 rounded-xl outline-none focus:ring-1 focus:ring-[#b9287d]" value={postForm.category} onChange={e => setPostForm({...postForm, category: e.target.value})}/>
               </div>
               <textarea placeholder="Riassunto (Excerpt)..." rows={2} className="w-full bg-gray-50 border border-gray-100 p-5 rounded-2xl outline-none focus:ring-1 focus:ring-[#b9287d] text-sm italic" value={postForm.excerpt} onChange={e => setPostForm({...postForm, excerpt: e.target.value})}/>
               <textarea placeholder="Contenuto completo dell'articolo..." rows={12} className="w-full bg-gray-50 border border-gray-100 p-6 rounded-3xl outline-none focus:ring-1 focus:ring-[#b9287d] text-sm leading-relaxed" value={postForm.content} onChange={e => setPostForm({...postForm, content: e.target.value})}/>
             </div>
             <button onClick={handleSavePost} className="w-full bg-black text-white py-6 rounded-[2rem] font-bold uppercase tracking-widest shadow-2xl hover:bg-[#b9287d] transition-all active:scale-95 duration-200">Pubblica Articolo</button>
           </div>
         </div>
      )}
    </div>
  );
};
