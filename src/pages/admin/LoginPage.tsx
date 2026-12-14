import BrandLogo from '../../components/common/BrandLogo';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const { error } = await signIn(email, password);
    if (error) {
      toast.error('Credenciales incorrectas');
    } else {
      navigate('/admin');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-brown-dark flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-terracotta/20 rounded-2xl flex items-center justify-center">
            <Lock size={28} className="text-terracotta" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-white">Administración</h1>
          <BrandLogo light className="mx-auto mt-4 w-48 max-w-full" />
        </div>

        <form onSubmit={handleSubmit} className="bg-white/5 backdrop-blur rounded-2xl p-6 space-y-4 border border-white/10">
          <div>
            <label htmlFor="admin-email" className="block text-sm font-medium text-cream/70 mb-1">Correo electrónico</label>
            <input
              id="admin-email"
              autoComplete="username"
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 bg-white/10 border border-white/10 rounded-lg text-white placeholder-cream/30 focus:outline-none focus:ring-2 focus:ring-terracotta/50 focus:border-terracotta"
              placeholder="admin@ejemplo.com"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="block text-sm font-medium text-cream/70 mb-1">Contraseña</label>
            <input
              id="admin-password"
              autoComplete="current-password"
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-white/10 border border-white/10 rounded-lg text-white placeholder-cream/30 focus:outline-none focus:ring-2 focus:ring-terracotta/50 focus:border-terracotta"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-terracotta text-white rounded-lg font-medium hover:bg-terracotta/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : null}
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
      </div>
    </div>
  );
}
