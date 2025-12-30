
import React, { useState } from 'react';
import { X, User, Phone, Mail, MapPin, AlignLeft, CheckCircle2, Loader2, Plus, Briefcase, DollarSign } from 'lucide-react';
import { LeadStatus, PurchaseCategory } from '../types';
import { LEAD_ORIGINS, PURCHASE_CATEGORIES, ASSET_VALUE_LIMITS } from '../constants';
import { dbService } from '../services/dbService';

interface AddContactModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const AddContactModal: React.FC<AddContactModalProps> = ({ onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    origin: LEAD_ORIGINS[0],
    status: LeadStatus.PROSPECCAO,
    category: PURCHASE_CATEGORIES[1], // Automóvel por padrão
    assetValue: ASSET_VALUE_LIMITS.MIN,
    observations: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      setError('Nome e Telefone são obrigatórios.');
      return;
    }

    if (formData.assetValue < ASSET_VALUE_LIMITS.MIN || formData.assetValue > ASSET_VALUE_LIMITS.MAX) {
      setError(`O valor do bem deve estar entre R$ ${ASSET_VALUE_LIMITS.MIN.toLocaleString()} e R$ ${ASSET_VALUE_LIMITS.MAX.toLocaleString()}.`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await dbService.createContact({
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        origin: formData.origin,
        status: formData.status,
        category: formData.category as PurchaseCategory,
        assetValue: Number(formData.assetValue),
        observations: formData.observations,
        tags: []
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Erro ao salvar o lead.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl border border-gray-100 overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-red-800 text-white rounded-xl shadow-lg shadow-red-100">
               <Plus size={20} />
             </div>
             <h2 className="text-xl font-black text-gray-900 tracking-tighter">
                Novo Lead Estratégico
             </h2>
          </div>
          <button onClick={onClose} className="p-2.5 hover:bg-gray-200 rounded-full transition-colors text-gray-400">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <User size={12} className="text-red-800" /> Identificação do Lead
              </label>
              <input
                type="text"
                placeholder="Nome Completo"
                required
                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-800 outline-none transition-all text-sm font-medium"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    placeholder="WhatsApp (ex: 55...)"
                    required
                    className="w-full pl-12 pr-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-800 outline-none transition-all text-sm font-medium"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    placeholder="E-mail (Opcional)"
                    className="w-full pl-12 pr-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-800 outline-none transition-all text-sm font-medium"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <Briefcase size={12} className="text-red-800" /> Categoria de Compra
                </label>
                <select
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-800 outline-none transition-all text-sm font-medium appearance-none"
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value as PurchaseCategory })}
                >
                  {PURCHASE_CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <DollarSign size={12} className="text-red-800" /> Valor do Bem (R$)
                </label>
                <input
                  type="number"
                  min={ASSET_VALUE_LIMITS.MIN}
                  max={ASSET_VALUE_LIMITS.MAX}
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-800 outline-none transition-all text-sm font-medium"
                  value={formData.assetValue}
                  onChange={e => setFormData({ ...formData, assetValue: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <MapPin size={12} className="text-red-800" /> Origem do Lead
                </label>
                <select
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-800 outline-none transition-all text-sm font-medium appearance-none"
                  value={formData.origin}
                  onChange={e => setFormData({ ...formData, origin: e.target.value })}
                >
                  {LEAD_ORIGINS.map(o => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <CheckCircle2 size={12} className="text-red-800" /> Status Inicial
                </label>
                <select
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-800 outline-none transition-all text-sm font-medium appearance-none"
                  value={formData.status}
                  onChange={e => setFormData({ ...formData, status: e.target.value as LeadStatus })}
                >
                  {Object.values(LeadStatus).map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <AlignLeft size={12} className="text-red-800" /> Observações
              </label>
              <textarea
                rows={4}
                placeholder="Detalhes adicionais, histórico ou perfil do lead..."
                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-800 outline-none transition-all text-sm font-medium resize-none"
                value={formData.observations}
                onChange={e => setFormData({ ...formData, observations: e.target.value })}
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-800 text-[10px] font-black uppercase tracking-widest rounded-2xl border border-red-100">
                {error}
              </div>
            )}

            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:bg-gray-50 rounded-2xl transition-all"
              >
                Descartar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-5 bg-red-800 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-red-900 disabled:opacity-50 flex items-center justify-center gap-3 shadow-xl shadow-red-100 transition-all active:scale-95"
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : (
                  <>
                    <CheckCircle2 size={18} />
                    Cadastrar Lead
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddContactModal;