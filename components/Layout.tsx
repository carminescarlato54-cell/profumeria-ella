
import React, { useState, useEffect } from 'react';
import { AppView, AppNotification, StoreSettings, User } from '../types';
import { getNotifications, saveNotifications, getSettings, getUserSession } from '../services/storageService';
import { LogoText } from './Logo';

interface LayoutProps {
  children: React.ReactNode;
  view: AppView;
  setView: (view: AppView) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, view, setView }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [settings, setSettings] = useState<StoreSettings>(getSettings());
  const [currentUser, setCurrentUser] = useState<User | null>(getUserSession());

  useEffect(() => {
    const interval = setInterval(() => {
      setNotifications(getNotifications());
      setSettings(getSettings());
      setCurrentUser(getUserSession());
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isMobileMenuOpen]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAllAsRead = () => {
    const updated = notifications.map(n => ({ ...n, isRead: true }));
    setNotifications(updated);
    saveNotifications(updated);
  };

  const navLinks = [
    { id: 'home' as AppView, label: 'Home' },
    { id: 'catalog' as AppView, label: 'Catalogo' },
    { id: 'blog' as AppView, label: 'Blog' },
    { id: 'admin' as AppView, label: 'Area Admin' },
  ];

  const handleNavClick = (viewId: AppView) => {
    setView(viewId);
    setIsMobileMenuOpen(false);
  };

  const handleProfileClick = () => {
    if (currentUser) {
      setView('profile');
    } else {
      setView('auth');
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-[100]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div 
              className="flex-shrink-0 cursor-pointer flex items-center"
              onClick={() => handleNavClick('home')}
            >
              <LogoText className="text-xl md:text-3xl" />
            </div>
            
            <nav className="hidden md:flex items-center space-x-8">
              {navLinks.map(link => (
                <button 
                  key={link.id}
                  onClick={() => setView(link.id)} 
                  className={`${view === link.id ? 'text-[#b9287d] border-b-2 border-[#b9287d]' : 'text-gray-500 hover:text-[#b9287d]'} px-1 py-2 text-sm font-medium transition-all uppercase tracking-widest`}
                >
                  {link.label}
                </button>
              ))}
              
              <div className="flex items-center space-x-4 border-l pl-8 border-gray-100">
                <button 
                  onClick={handleProfileClick}
                  className={`p-2 transition-colors ${view === 'profile' || view === 'auth' ? 'text-[#b9287d]' : 'text-gray-400 hover:text-[#b9287d]'}`}
                  title={currentUser ? "Il mio Profilo" : "Accedi"}
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                </button>

                <div className="relative">
                  <button onClick={() => { setShowNotifPanel(!showNotifPanel); if (!showNotifPanel) markAllAsRead(); }} className="p-2 text-gray-400 hover:text-[#b9287d] relative transition-colors">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                    {unreadCount > 0 && <span className="absolute top-1 right-1 h-4 w-4 bg-[#b9287d] text-white text-[10px] font-bold rounded-full flex items-center justify-center">{unreadCount}</span>}
                  </button>
                </div>
              </div>
            </nav>

            <div className="md:hidden flex items-center space-x-2">
               <button onClick={handleProfileClick} className={`p-2 ${view === 'profile' || view === 'auth' ? 'text-[#b9287d]' : 'text-gray-400'}`}>
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              </button>
              <button onClick={() => { setShowNotifPanel(!showNotifPanel); if(!showNotifPanel) markAllAsRead(); }} className="p-2 text-gray-400 relative">
                 <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                 {unreadCount > 0 && <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-[#b9287d] rounded-full ring-2 ring-white" />}
              </button>
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`p-2 transition-transform duration-300 ${isMobileMenuOpen ? 'rotate-90' : ''}`}
              >
                {isMobileMenuOpen ? (
                  <svg className="h-7 w-7 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                ) : (
                  <svg className="h-7 w-7 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 8h16M4 16h16" /></svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {showNotifPanel && (
          <div className="absolute right-4 top-20 w-[calc(100%-2rem)] md:w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-[110] animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-serif font-bold text-black">Notifiche</h3>
              <button onClick={() => setShowNotifPanel(false)} className="text-gray-400 hover:text-black"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2"/></svg></button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto">
              {notifications.length === 0 ? <p className="p-8 text-center text-gray-400 text-sm italic">Nessuna notifica</p> : notifications.map(n => (
                <div key={n.id} className={`p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors ${!n.isRead ? 'bg-[#b9287d]/5' : ''}`}>
                  <p className="text-sm font-bold text-gray-900">{n.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{n.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 top-[81px] bg-white z-[150] animate-in slide-in-from-right duration-500 ease-out flex flex-col">
            <div className="flex-grow flex flex-col px-8 pt-12">
              <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-gray-300 mb-12">Navigazione</p>
              <nav className="flex flex-col space-y-8">
                {navLinks.map((link, idx) => (
                  <button 
                    key={link.id}
                    onClick={() => handleNavClick(link.id)}
                    className="flex items-center group"
                    style={{ animation: `slideIn 0.5s ease-out ${idx * 0.1}s forwards`, opacity: 0, transform: 'translateX(20px)' }}
                  >
                    <span className={`text-3xl font-serif font-bold tracking-tight transition-colors ${view === link.id ? 'text-[#b9287d]' : 'text-gray-950 group-hover:text-[#b9287d]'}`}>
                      {link.label}
                    </span>
                    {view === link.id && (
                       <span className="ml-4 h-[2px] w-8 bg-[#b9287d]"></span>
                    )}
                  </button>
                ))}
                
                <button 
                  onClick={handleProfileClick}
                  className="flex items-center group text-3xl font-serif font-bold tracking-tight text-gray-950"
                  style={{ animation: `slideIn 0.5s ease-out 0.4s forwards`, opacity: 0, transform: 'translateX(20px)' }}
                >
                  {currentUser ? 'Il Mio Profilo' : 'Accedi'}
                  {(view === 'profile' || view === 'auth') && <span className="ml-4 h-[2px] w-8 bg-[#b9287d]"></span>}
                </button>
              </nav>
            </div>
            
            <div className="p-8 pb-12 bg-gray-50 mt-auto">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400 mb-6">Info Contatto</p>
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase">Telefono</p>
                  <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="text-sm text-gray-600 hover:text-[#b9287d] transition-colors">{settings.phone}</a>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase">Indirizzo</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{settings.address}, {settings.city}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-grow w-full overflow-x-hidden">{children}</main>

      <footer className="bg-white border-t border-gray-100 text-gray-500 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 text-center md:text-left">
            <div className="md:col-span-1">
              <LogoText className="text-2xl mb-6 inline-block" />
              <p className="text-sm leading-relaxed opacity-80 max-w-xs mx-auto md:mx-0">{settings.footerDescription}</p>
            </div>
            <div>
              <h3 className="text-black font-serif text-lg mb-6 font-bold italic">Orari Negozio</h3>
              <pre className="text-sm whitespace-pre-wrap font-sans opacity-80 leading-relaxed">{settings.hours}</pre>
            </div>
            <div>
              <h3 className="text-black font-serif text-lg mb-6 font-bold italic">Contatti</h3>
              <ul className="text-sm space-y-2 opacity-80 font-medium">
                <li>{settings.address}</li>
                <li>{settings.city}</li>
                <li>Tel: <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="hover:text-[#b9287d] transition-colors">{settings.phone}</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-black font-serif text-lg mb-6 font-bold italic">Feedback</h3>
              <a href={settings.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="inline-block bg-[#b9287d]/10 text-[#b9287d] px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-[#b9287d] hover:text-white transition-all">Lascia una recensione</a>
            </div>
          </div>
          <div className="mt-16 pt-8 border-t border-gray-50 text-center text-[10px] font-bold uppercase tracking-[0.4em] text-gray-300">© 2026 Profumeria Ella | Rende (CS)</div>
        </div>
      </footer>
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
};
