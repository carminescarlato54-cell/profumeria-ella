import React, { useState, useEffect } from 'react';
import { BlogPost } from '../types';
import { getBlogPosts } from '../services/storageService';

export const BlogView: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [copyFeedback, setCopyFeedback] = useState(false);

  useEffect(() => {
    const loadedPosts = getBlogPosts();
    setPosts([...loadedPosts].sort((a: BlogPost, b: BlogPost) => b.date - a.date));
  }, []);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  if (selectedPost) {
    const shareUrl = window.location.href;
    const shareTitle = selectedPost.title;

    return (
      <div className="max-w-4xl mx-auto px-4 py-20 animate-in fade-in duration-500">
        <button 
          onClick={() => setSelectedPost(null)}
          className="mb-12 flex items-center gap-2 text-[#b9287d] font-bold uppercase tracking-widest text-xs hover:gap-4 transition-all"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M15 19l-7-7 7-7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Torna al blog
        </button>
        
        <div className="rounded-[3rem] overflow-hidden shadow-2xl mb-12 h-[500px]">
          <img src={selectedPost.image} alt={selectedPost.title} className="w-full h-full object-cover" />
        </div>
        
        <div className="flex items-center gap-4 mb-8">
          <span className="bg-[#b9287d]/10 text-[#b9287d] px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest">
            {selectedPost.category}
          </span>
          <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">
            {new Date(selectedPost.date).toLocaleDateString()}
          </span>
        </div>
        
        <h1 className="text-6xl font-serif font-bold text-gray-950 mb-6 italic leading-tight">{selectedPost.title}</h1>

        <div className="flex flex-wrap items-center gap-4 mb-12 pb-8 border-b border-gray-100">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mr-2">Condividi:</p>
          
          <a 
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-[#1877F2] hover:bg-[#1877F2]/5 transition-all border border-gray-100"
            title="Condividi su Facebook"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z"/></svg>
          </a>

          <a 
            href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-black hover:bg-black/5 transition-all border border-gray-100"
            title="Condividi su X"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
          </a>

          <a 
            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareTitle + ' ' + shareUrl)}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-[#25D366] hover:bg-[#25D366]/5 transition-all border border-gray-100"
            title="Condividi su WhatsApp"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
          </a>

          <button 
            onClick={handleCopyLink}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${copyFeedback ? 'bg-green-500 text-white' : 'bg-gray-50 text-gray-400 hover:text-[#b9287d] border border-gray-100'}`}
          >
            {copyFeedback ? (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M5 13l4 4L19 7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Link Copiato!
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Copia Link
              </>
            )}
          </button>
        </div>
        
        <div className="prose prose-lg max-w-none text-gray-600 leading-relaxed space-y-6">
          {selectedPost.content.split('\n').map((para: string, i: number) => (
            <p key={i}>{para}</p>
          ))}
        </div>
        
        <div className="mt-20 pt-10 border-t border-gray-100 flex justify-end items-center">
          <button 
            onClick={() => setSelectedPost(null)}
            className="text-[10px] font-extrabold uppercase tracking-widest border-b-2 border-[#b9287d] pb-1 hover:text-[#b9287d] transition-all"
          >
            Torna alla lista articoli
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-32 animate-in fade-in duration-1000">
      <div className="text-center mb-24">
         <h2 className="text-7xl font-serif font-bold italic mb-6">Il Blog di Ella</h2>
         <p className="text-gray-400 font-bold uppercase tracking-[0.4em] text-xs">Storie di bellezza e stile</p>
         <div className="w-24 h-1.5 bg-[#b9287d] mx-auto mt-10"></div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16">
        {posts.map(post => (
          <div 
            key={post.id} 
            className="group cursor-pointer"
            onClick={() => setSelectedPost(post)}
          >
            <div className="aspect-[4/5] rounded-[3rem] overflow-hidden shadow-2xl mb-8 ring-1 ring-black/5">
              <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out" />
            </div>
            <div className="px-4">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-[#b9287d] text-[10px] font-bold uppercase tracking-[0.2em]">{post.category}</span>
                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                <span className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em]">{new Date(post.date).toLocaleDateString()}</span>
              </div>
              <h3 className="text-3xl font-serif font-bold text-gray-950 mb-4 group-hover:text-[#b9287d] transition-colors leading-snug">{post.title}</h3>
              <p className="text-gray-500 line-clamp-2 leading-relaxed mb-6">{post.excerpt}</p>
              <button className="text-[10px] font-extrabold uppercase tracking-widest border-b-2 border-[#b9287d] pb-1 hover:text-[#b9287d] transition-all">Leggi di più</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};