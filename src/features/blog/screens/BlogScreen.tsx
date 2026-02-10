import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, X, Send } from 'lucide-react';

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  emoji: string;
}

const INITIAL_POSTS: BlogPost[] = [
  { id: '1', title: 'Mi primera semana con HomeFlow', excerpt: 'Al principio pensé que era otra app...', author: 'María', date: '2025-01-15', emoji: '🌱' },
  { id: '2', title: 'Cómo HomeFlow me ayudó con mi ansiedad', excerpt: 'Siempre me sentía abrumada...', author: 'Carlos', date: '2025-01-10', emoji: '💙' },
];

const SUGGESTED_EMOJIS = ['🌱', '💙', '✨', '🏠', '🧘', '✅', '🌈', '🔋'];

export const BlogScreen: React.FC = () => {
  const navigate = useNavigate();
  
  // --- ESTADOS ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [posts, setPosts] = useState<BlogPost[]>(() => {
    const saved = localStorage.getItem('homeflow_posts');
    return saved ? JSON.parse(saved) : INITIAL_POSTS;
  });
  const [newPost, setNewPost] = useState({ title: '', content: '', author: '', emoji: '✨' });

  // --- PERSISTENCIA ---
  useEffect(() => {
    localStorage.setItem('homeflow_posts', JSON.stringify(posts));
  }, [posts]);

  // --- LÓGICA ---
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const post: BlogPost = {
      id: Date.now().toString(),
      title: newPost.title,
      excerpt: newPost.content,
      author: newPost.author || 'Usuario Anónimo',
      date: new Date().toLocaleDateString('es-ES'),
      emoji: newPost.emoji
    };
    setPosts([post, ...posts]);
    setIsModalOpen(false);
    setNewPost({ title: '', content: '', author: '', emoji: '✨' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 pb-10">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-100 rounded-full transition-colors" aria-label="Volver al panel principal">
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="text-2xl font-bold text-gray-800">💭 Historias</h1>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-purple-600 text-white px-5 py-2 rounded-full font-medium flex items-center gap-2 hover:bg-purple-700 shadow-lg transition-all"
          >
            <Plus className="w-5 h-5" /> Compartir
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Lista de Posts */}
        <div className="space-y-6">
          {posts.map((post, index) => (
            <motion.div 
              key={post.id} 
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-6 shadow-md border border-gray-100"
            >
               <div className="flex items-start gap-4">
                <div className="text-4xl">{post.emoji}</div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-gray-800 mb-2">{post.title}</h2>
                  <p className="text-gray-600 mb-3">{post.excerpt}</p>
                  <div className="text-sm text-gray-500">Por {post.author} • {post.date}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Modal con AnimatePresence */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b flex justify-between items-center bg-purple-50">
                <h3 className="text-xl font-bold text-purple-900">Escribe tu historia ✨</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-700" aria-label="Cerrar modal"><X /></button>
                
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Selector de Emojis */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">¿Cómo te sientes?</label>
                  <div className="flex gap-2 p-2 bg-gray-50 rounded-2xl overflow-x-auto border border-gray-100">
                    {SUGGESTED_EMOJIS.map(emoji => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setNewPost({...newPost, emoji})}
                        className={`text-2xl p-2 rounded-xl transition-all ${newPost.emoji === emoji ? 'bg-white shadow-md scale-110 border-purple-200 border' : 'opacity-50 hover:opacity-100'}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                <input 
                  required
                  placeholder="Título..."
                  className="w-full text-lg font-semibold border-b border-gray-100 focus:border-purple-300 outline-none pb-2"
                  value={newPost.title}
                  onChange={e => setNewPost({...newPost, title: e.target.value})}
                />
                
                <textarea 
                  required
                  placeholder="Tu experiencia..."
                  className="w-full h-32 outline-none resize-none"
                  value={newPost.content}
                  onChange={e => setNewPost({...newPost, content: e.target.value})}
                />

                <div className="flex items-center gap-2 border-t pt-4">
                  <input 
                    placeholder="Tu nombre (opcional)"
                    className="flex-1 text-sm outline-none"
                    value={newPost.author}
                    onChange={e => setNewPost({...newPost, author: e.target.value})}
                  />
                  <button type="submit" className="bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 transition-all" aria-label="Publicar entrada">
                    
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
