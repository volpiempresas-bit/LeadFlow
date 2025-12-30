
import React, { useState, useMemo } from 'react';
import { Search, Filter, Download, X, Calendar, Check, Trash2, Tag as TagIcon, Star } from 'lucide-react';
import { Contact, LeadStatus } from '../types';
import { STATUS_COLORS, STATUS_COLORS_STRONG, LEAD_ORIGINS } from '../constants';
import { dbService } from '../services/dbService';
import WhatsAppButton from './WhatsAppButton';
import * as XLSX from 'xlsx';

interface ContactListProps {
  contacts: Contact[];
  onSelectContact: (contact: Contact) => void;
  onOpenImport: () => void;
  onRefresh: () => void;
}

const ContactList: React.FC<ContactListProps> = ({ contacts, onSelectContact, onOpenImport, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<LeadStatus[]>([]);
  const [selectedOrigins, setSelectedOrigins] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [isTogglingFavorite, setIsTogglingFavorite] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    contacts.forEach(c => {
      c.tags?.forEach(t => tags.add(t));
    });
    return Array.from(tags).sort();
  }, [contacts]);

  const filteredContacts = useMemo(() => {
    return contacts.filter(c => {
      const term = search.toLowerCase();
      const matchesSearch = 
        c.name.toLowerCase().includes(term) || 
        c.phone.includes(term) ||
        (c.email && c.email.toLowerCase().includes(term));
      
      const matchesStatus = selectedStatus.length === 0 || selectedStatus.includes(c.status);
      const matchesOrigin = selectedOrigins.length === 0 || selectedOrigins.includes(c.origin);
      const matchesTags = selectedTags.length === 0 || selectedTags.some(t => c.tags?.includes(t));
      const createdAt = new Date(c.createdAt).toISOString().split('T')[0];
      const matchesStartDate = !dateRange.start || createdAt >= dateRange.start;
      const matchesEndDate = !dateRange.end || createdAt <= dateRange.end;

      return matchesSearch && matchesStatus && matchesOrigin && matchesTags && matchesStartDate && matchesEndDate;
    });
  }, [contacts, search, selectedStatus, selectedOrigins, selectedTags, dateRange]);

  const toggleFavorite = async (e: React.MouseEvent, contact: Contact) => {
    e.stopPropagation();
    if (isTogglingFavorite) return;
    
    setIsTogglingFavorite(contact.id);
    try {
      await dbService.updateContact(contact.id, { isFavorite: !contact.isFavorite });
      onRefresh();
    } catch (err) {
      console.error("Erro ao favoritar:", err);
    } finally {
      setIsTogglingFavorite(null);
    }
  };

  const clearAllFilters = () => {
    setSelectedStatus([]);
    setSelectedOrigins([]);
    setSelectedTags([]);
    setDateRange({ start: '', end: '' });
    setSearch('');
  };

  const handleExportToExcel = () => {
    if (filteredContacts.length === 0) return;

    const exportData = filteredContacts.map(c => ({
      'Nome do Lead': c.name,
      'WhatsApp': c.phone,
      'E-mail': c.email || 'Não informado',
      'Origem': c.origin,
      'Status Atual': c.status,
      'Tags': c.tags?.join(', ') || '',
      'Favorito': c.isFavorite ? 'Sim' : 'Não',
      'Data de Cadastro': new Date(c.createdAt).toLocaleDateString('pt-BR'),
      'Observações': c.observations || ''
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leads Filtrados");
    XLSX.writeFile(workbook, `LeadFlow_Export_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const activeFiltersCount = selectedStatus.length + selectedOrigins.length + selectedTags.length + (dateRange.start ? 1 : 0) + (dateRange.end ? 1 : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-3xl">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Pesquisar por nome, telefone ou e-mail..."
            className="w-full pl-14 pr-6 py-5 bg-white border border-gray-200 rounded-[1.8rem] focus:ring-2 focus:ring-red-800 outline-none transition-all shadow-sm font-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-6 py-5 rounded-[1.5rem] text-xs font-black uppercase tracking-widest transition-all border ${
              showFilters || activeFiltersCount > 0 
                ? 'bg-red-800 border-red-800 text-white shadow-xl shadow-red-100' 
                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Filter size={18} />
            Configurar Filtros
          </button>
          <button
            onClick={handleExportToExcel}
            className="flex items-center justify-center w-[60px] h-[60px] bg-gray-900 hover:bg-black text-white rounded-[1.5rem] transition-all shadow-lg active:scale-95"
          >
            <Download size={20} />
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-200 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-black text-gray-900 uppercase tracking-widest text-sm flex items-center gap-2">
              <div className="w-1 h-4 bg-red-800 rounded-full"></div>
              Refinar Pipeline
            </h3>
            {activeFiltersCount > 0 && (
              <button onClick={clearAllFilters} className="text-[10px] font-black text-red-700 hover:bg-red-50 px-4 py-2 rounded-xl uppercase tracking-widest">
                Limpar Filtros
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-4">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Fase do Funil</label>
              <div className="flex flex-wrap gap-2">
                {Object.values(LeadStatus).map(s => (
                  <button
                    key={s}
                    onClick={() => setSelectedStatus(prev => prev.includes(s) ? prev.filter(st => st !== s) : [...prev, s])}
                    className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-tighter border transition-all ${
                      selectedStatus.includes(s) ? 'bg-red-800 border-red-800 text-white shadow-lg' : 'bg-gray-50 text-gray-500 border-gray-100'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            {/* Outros filtros simplificados */}
            <div className="space-y-4">
               <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Período de Entrada</label>
               <div className="space-y-2">
                  <input 
                    type="date" 
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl p-2 text-xs font-bold text-gray-700"
                    value={dateRange.start}
                    onChange={(e) => setDateRange(prev => ({...prev, start: e.target.value}))}
                  />
                  <input 
                    type="date" 
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl p-2 text-xs font-bold text-gray-700"
                    value={dateRange.end}
                    onChange={(e) => setDateRange(prev => ({...prev, end: e.target.value}))}
                  />
               </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-[2.5rem] border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-10 py-7 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Identificação</th>
                <th className="px-10 py-7 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Segmentação</th>
                <th className="px-10 py-7 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Status</th>
                <th className="px-10 py-7 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">Contato</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredContacts.map((contact) => (
                <tr 
                  key={contact.id} 
                  className="hover:bg-red-50/20 cursor-pointer transition-all group"
                  onClick={() => onSelectContact(contact)}
                >
                  <td className="px-10 py-7">
                    <div className="flex items-center gap-5">
                      <button 
                        onClick={(e) => toggleFavorite(e, contact)}
                        className={`transition-all ${contact.isFavorite ? 'text-amber-400 scale-125' : 'text-gray-200 hover:text-gray-400'}`}
                      >
                        <Star size={18} fill={contact.isFavorite ? "currentColor" : "none"} strokeWidth={contact.isFavorite ? 0 : 2} />
                      </button>
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-sm ${STATUS_COLORS_STRONG[contact.status] || 'bg-red-800'}`}>
                        {contact.name[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="font-black text-gray-900 text-lg group-hover:text-red-800 transition-colors">{contact.name}</div>
                        <div className="text-[10px] text-gray-400 font-black tracking-widest mt-0.5">{contact.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-7">
                    <div className="inline-flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">
                      <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">{contact.origin}</span>
                    </div>
                  </td>
                  <td className="px-10 py-7">
                    <span className={`inline-flex px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-black/5 ${STATUS_COLORS[contact.status]}`}>
                      {contact.status}
                    </span>
                  </td>
                  <td className="px-10 py-7 text-right">
                    <WhatsAppButton 
                      phone={contact.phone} 
                      name={contact.name} 
                      showText={false} 
                      className="!p-0 !w-14 !h-14 !flex !items-center !justify-center !rounded-2xl !bg-red-800 hover:!bg-red-900 shadow-xl shadow-red-50 !border-none group-hover:scale-105 transition-transform" 
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ContactList;
