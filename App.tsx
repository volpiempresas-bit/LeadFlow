
import React, { useState, useEffect, useCallback } from 'react';
import { LayoutDashboard, Users, UserPlus, LogOut, Search, PlusCircle, Layout as LayoutIcon, ShieldCheck, Target, Mail, Shield, ArrowRight, ArrowLeft, BarChart3, Loader2, Plus } from 'lucide-react';
import { AuthState, User as UserType, Contact } from './types';
import { authService } from './services/authService';
import { dbService } from './services/dbService';
import Dashboard from './components/Dashboard';
import ContactList from './components/ContactList';
import ContactDetails from './components/ContactDetails';
import ImportModal from './components/ImportModal';
import AddContactModal from './components/AddContactModal';
import Reports from './components/Reports';

type ActiveTab = 'dashboard' | 'contacts' | 'reports';
type AuthMode = 'login' | 'register';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({ user: null, isAuthenticated: false });
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await dbService.getContacts();
      setContacts(data);
    } catch (err) {
      console.error("Erro ao carregar dados:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      setAuth({ user, isAuthenticated: true });
      loadData();
    } else {
      setIsLoading(false);
    }
  }, [loadData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const user = await authService.login(email, password);
      if (user) {
        setAuth({ user, isAuthenticated: true });
        await loadData();
      } else {
        setError('E-mail ou senha incorretos.');
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao entrar.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name || !email || !password) {
      setError('Preencha todos os campos.');
      return;
    }
    setIsLoading(true);
    try {
      const user = await authService.register(name, email, password);
      setAuth({ user, isAuthenticated: true });
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Erro ao criar conta.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    setAuth({ user: null, isAuthenticated: false });
    setAuthMode('login');
    setContacts([]);
    setEmail('');
    setPassword('');
    setName('');
  };

  const onImport = async (newContacts: Contact[]) => {
    try {
      await dbService.saveContacts(newContacts);
      await loadData();
    } catch (err) {
      setError("Falha na importação.");
    }
  };

  if (isLoading && !auth.isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <Loader2 className="text-red-800 animate-spin mb-4" size={48} />
        <p className="text-gray-500 font-medium italic">Iniciando LeadFlow CRM...</p>
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white p-10 rounded-[3rem] shadow-2xl shadow-red-100/50 space-y-8 border border-gray-100">
          <div className="text-center">
            <div className="mx-auto w-24 h-24 bg-red-800 rounded-[2.5rem] flex items-center justify-center mb-6 shadow-2xl shadow-red-200 relative group overflow-hidden transition-all hover:rotate-3">
              <ShieldCheck className="text-white relative transition-transform group-hover:scale-110" size={52} />
              <div className="absolute top-0 right-0 w-8 h-8 bg-red-700/50 blur-xl rounded-full"></div>
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tighter">LeadFlow</h1>
            <p className="mt-2 text-red-800 text-xs font-black uppercase tracking-[0.4em]">CRM PROFISSIONAL</p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs font-bold rounded-xl text-center border border-red-100">
              {error}
            </div>
          )}

          {authMode === 'login' ? (
            <form className="space-y-4" onSubmit={handleLogin}>
              <div className="space-y-3">
                <input
                  type="email"
                  required
                  className="block w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-800 outline-none transition-all text-sm font-medium"
                  placeholder="E-mail corporativo"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <input
                  type="password"
                  required
                  className="block w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-800 outline-none transition-all text-sm font-medium"
                  placeholder="Sua senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 py-5 px-4 border border-transparent text-sm font-black rounded-2xl text-white bg-red-800 hover:bg-red-900 transition-all shadow-xl shadow-red-100 disabled:opacity-50 active:scale-[0.98]"
              >
                {isLoading ? <Loader2 className="animate-spin" size={18} /> : 'ACESSAR CRM'}
              </button>

              <div className="text-center">
                <button 
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className="text-xs text-red-800 font-bold uppercase tracking-widest hover:underline"
                >
                  Registrar Consultor
                </button>
              </div>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleRegister}>
              <div className="space-y-3">
                <input
                  type="text"
                  required
                  className="block w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-800 outline-none transition-all text-sm font-medium"
                  placeholder="Seu Nome Completo"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <input
                  type="email"
                  required
                  className="block w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-800 outline-none transition-all text-sm font-medium"
                  placeholder="E-mail profissional"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <input
                  type="password"
                  required
                  className="block w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-800 outline-none transition-all text-sm font-medium"
                  placeholder="Crie sua senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 py-5 px-4 border border-transparent text-sm font-black rounded-2xl text-white bg-red-800 hover:bg-red-900 transition-all shadow-xl shadow-red-100 disabled:opacity-50 active:scale-[0.98]"
              >
                {isLoading ? <Loader2 className="animate-spin" size={18} /> : 'CRIAR MINHA CONTA'}
              </button>

              <div className="text-center">
                <button 
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="text-xs text-gray-500 font-bold uppercase tracking-widest hover:underline"
                >
                  Voltar para o login
                </button>
              </div>
            </form>
          )}

          <div className="text-center pt-6 border-t border-gray-50">
            <span className="text-[10px] text-gray-300 uppercase font-black tracking-[0.2em] flex items-center justify-center gap-2">
              <Shield size={12} className="text-gray-200" /> DADOS PROTEGIDOS RLS
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      <aside className="hidden md:flex w-72 bg-white border-r border-gray-200 flex-col">
        <div className="p-8">
          <div className="flex items-center gap-4 text-red-800 mb-12 group cursor-default">
            <div className="relative w-14 h-14 bg-red-800 rounded-2xl flex items-center justify-center shadow-xl shadow-red-100 overflow-hidden">
              <ShieldCheck size={28} className="text-white transition-transform group-hover:scale-110" />
            </div>
            <div>
              <span className="text-2xl font-black text-gray-900 tracking-tighter block leading-none">LeadFlow</span>
              <span className="text-[9px] font-black text-red-800 uppercase tracking-[0.2em] mt-1">EXECUTIVE CRM</span>
            </div>
          </div>
          
          <nav className="space-y-3">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${activeTab === 'dashboard' ? 'bg-red-800 text-white font-black shadow-xl shadow-red-100' : 'text-gray-500 hover:bg-red-50 font-bold'}`}
            >
              <LayoutDashboard size={22} />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('contacts')}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${activeTab === 'contacts' ? 'bg-red-800 text-white font-black shadow-xl shadow-red-100' : 'text-gray-500 hover:bg-red-50 font-bold'}`}
            >
              <Users size={22} />
              Gestão de Leads
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${activeTab === 'reports' ? 'bg-red-800 text-white font-black shadow-xl shadow-red-100' : 'text-gray-500 hover:bg-red-50 font-bold'}`}
            >
              <BarChart3 size={22} />
              Relatórios
            </button>
          </nav>
        </div>

        <div className="mt-auto p-8 border-t border-gray-50">
          <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 rounded-[1.8rem] border border-gray-100">
            <div className="w-12 h-12 rounded-full bg-red-800 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-red-100">
              {auth.user?.name[0].toUpperCase()}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-black truncate text-gray-900">{auth.user?.name}</p>
              <p className="text-[9px] text-red-700 uppercase font-black tracking-widest">SISTEMA ATIVO</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-6 py-3 text-xs text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all font-black uppercase tracking-widest"
          >
            <LogOut size={16} />
            FINALIZAR
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto relative custom-scrollbar">
        <div className="p-4 md:p-10 max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tighter">
                {activeTab === 'dashboard' ? 'Performance Estratégica' : activeTab === 'contacts' ? 'Pipeline de Conversão' : 'Análise de Resultados'}
              </h1>
              <p className="text-red-800 text-xs font-black uppercase tracking-[0.4em] mt-2">CRM PROFISSIONAL</p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center justify-center gap-3 bg-white border border-gray-200 hover:border-red-800 text-red-800 px-8 py-5 rounded-[1.8rem] font-black uppercase tracking-widest text-xs transition-all shadow-xl active:scale-95"
              >
                <Plus size={20} />
                Novo Lead
              </button>
              <button 
                onClick={() => setIsImportOpen(true)}
                className="flex items-center justify-center gap-3 bg-red-800 hover:bg-red-900 text-white px-8 py-5 rounded-[1.8rem] font-black uppercase tracking-widest text-xs transition-all shadow-2xl shadow-red-100 active:scale-95"
              >
                <PlusCircle size={20} />
                Importar Dados
              </button>
            </div>
          </div>

          {activeTab === 'dashboard' && <Dashboard contacts={contacts} />}
          {activeTab === 'contacts' && (
            <ContactList 
              contacts={contacts} 
              onSelectContact={setSelectedContact}
              onOpenImport={() => setIsImportOpen(true)}
              onRefresh={loadData}
            />
          )}
          {activeTab === 'reports' && <Reports contacts={contacts} />}
        </div>
      </main>

      {isImportOpen && (
        <ImportModal 
          userId={auth.user?.id || ''} 
          onClose={() => setIsImportOpen(false)} 
          onImport={onImport}
        />
      )}

      {isAddModalOpen && (
        <AddContactModal 
          onClose={() => setIsAddModalOpen(false)} 
          onSuccess={loadData}
        />
      )}

      {selectedContact && (
        <ContactDetails 
          contact={selectedContact} 
          onClose={() => setSelectedContact(null)} 
          onUpdate={async () => {
            await loadData();
            if (selectedContact) {
              const updatedList = await dbService.getContacts();
              const fresh = updatedList.find(c => c.id === selectedContact.id);
              if (fresh) setSelectedContact(fresh);
            }
          }}
        />
      )}
    </div>
  );
};

export default App;
