
import React, { useState, useMemo } from 'react';
import { Contact, LeadStatus } from '../types';
import { X, Calendar, User, Tag as TagIcon, Mail, Phone, MapPin, Send, Trash2, Plus, MessageSquareText, PenLine, Info, Loader2, ShieldCheck, Briefcase, DollarSign } from 'lucide-react';
import { STATUS_COLORS, SALE_SCRIPTS } from '../constants';
import WhatsAppButton from './WhatsAppButton';
import { dbService } from '../services/dbService';

interface ContactDetailsProps {
  contact: Contact;
  onClose: () => void;
  onUpdate: () => void;
}

const ContactDetails: React.FC<ContactDetailsProps> = ({ contact, onClose, onUpdate }) => {
  const [newNote, setNewNote] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<LeadStatus>(contact.status);

  const filteredScripts = useMemo(() => {
    return SALE_SCRIPTS.filter(section => 
      section.stage.toLowerCase().includes(contact.status.toLowerCase())
    );
  }, [contact.status]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setIsUpdating(true);
    try {
      await dbService.addNote(contact.id, newNote);
      setNewNote('');
      onUpdate();
    } finally {
      setIsUpdating(false);
    }
  };

  const handleStatusChange = async (status: LeadStatus) => {
    setIsUpdating(true);
    try {
      setCurrentStatus(status);
      await dbService.updateContact(contact.id, { status });
      onUpdate();
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTag = tagInput.trim();
    if (!cleanTag) return;
    
    if (!contact.tags.includes(cleanTag)) {
      setIsUpdating(true);
      try {
        const updatedTags = [...contact.tags, cleanTag];
        await dbService.updateContact(contact.id, { tags: updatedTags });
        onUpdate();
      } finally {
        setIsUpdating(false);
      }
    }
    setTagInput('');
  };

  const handleDelete = async () => {
    if (confirm("Deseja mesmo arquivar permanentemente este lead?")) {
      setIsUpdating(true);
      try {
        await dbService.deleteContact(contact.id);
        onClose();
        onUpdate();
      } finally {
        setIsUpdating(false);
      }
    }
  };

  const handleSelectScriptAsNote = (scriptText: string) => {
    const formatted = scriptText.replace(/{Nome}/g, contact.name);
    setNewNote(formatted);
    const input = document.getElementById('note-input');
    if (input) {
      input.focus();
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const formatCurrency = (val: number) => {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-end z-50">
      <div className="bg-white w-full max-w-xl h-full shadow-2xl overflow-y-auto flex flex-col relative animate-in slide-in-from-right duration-300">
        {isUpdating && (
          <div className="absolute inset-0 bg-white/60 z-[60] flex items-center justify-center backdrop-blur-[2px]">
             <Loader2 className="text-red-800 animate-spin" size={40} />
          </div>
        )}

        {/* Header */}
        <div className="p-8 border-b flex items-center justify-between sticky top-0 bg-white z-20 shadow-sm">
          <div className="flex items-center gap-5">
            <button onClick={onClose} className="p-2.5 hover:bg-gray-100 rounded-2xl transition-all">
              <X size={22} className="text-gray-400" />
            </button>
            <div>
              <h2 className="text-2xl font-black truncate max-w-[240px] leading-tight text-gray-900">{contact.name}</h2>
              <div className="flex items-center gap-1.5 mt-1">
                <ShieldCheck size={12} className="text-red-800" />
                <p className="text-[10px] text-red-800 font-black uppercase tracking-widest">Lead Qualificado</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleDelete}
              className="p-3 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all"
              title="Arquivar Lead"
            >
              <Trash2 size={20} />
            </button>
            <WhatsAppButton phone={contact.phone} name={contact.name} className="!bg-red-800 hover:!bg-red-900 !rounded-[1.2rem] !px-6" />
          </div>
        </div>

        <div className="p-8 space-y-10 flex-1 custom-scrollbar">
          {/* Status Select */}
          <div className="space-y-4">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Avançar Etapa</label>
            <div className="flex flex-wrap gap-2">
              {Object.values(LeadStatus).map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status)}
                  className={`px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-tighter border transition-all ${
                    currentStatus === status 
                      ? `${STATUS_COLORS[status]} border-transparent scale-105 shadow-md` 
                      : 'bg-white border-gray-100 text-gray-400 hover:border-red-100 hover:text-red-800'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Business Intent Grid */}
          <div className="p-8 bg-gray-900 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-800/20 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-red-800/40 transition-all"></div>
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
               <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-red-500 mb-1">Intenção de Compra</p>
                  <div className="flex items-center gap-3">
                    <Briefcase size={24} className="text-white" />
                    <h4 className="text-3xl font-black tracking-tighter">{contact.category}</h4>
                  </div>
               </div>
               <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-red-500 mb-1">Ticket Médio</p>
                  <div className="flex items-center gap-2 justify-end">
                    <DollarSign size={20} className="text-white" />
                    <span className="text-2xl font-black">{formatCurrency(contact.assetValue)}</span>
                  </div>
               </div>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="p-6 bg-red-50 rounded-[1.8rem] border border-red-100/50 space-y-3">
                <div className="flex items-center gap-3">
                   <Phone size={16} className="text-red-800" />
                   <span className="text-sm font-black text-red-900 tracking-tight">{contact.phone}</span>
                </div>
                <div className="flex items-center gap-3">
                   <Mail size={16} className="text-red-800" />
                   <span className="text-sm font-bold text-red-900/70 truncate">{contact.email || 'N/A'}</span>
                </div>
             </div>
             <div className="p-6 bg-gray-50 rounded-[1.8rem] border border-gray-100 space-y-3">
                <div className="flex items-center gap-3">
                   <MapPin size={16} className="text-gray-400" />
                   <span className="text-sm font-bold text-gray-600">{contact.origin}</span>
                </div>
                <div className="flex items-center gap-3">
                   <Calendar size={16} className="text-gray-400" />
                   <span className="text-xs font-bold text-gray-500">{new Date(contact.createdAt).toLocaleDateString('pt-BR')}</span>
                </div>
             </div>
          </div>

          {/* Observations */}
          {contact.observations && (
            <div className="space-y-3">
              <h3 className="text-xs font-black text-gray-900 flex items-center gap-2 uppercase tracking-widest">
                <PenLine size={18} className="text-red-800" /> Perfil e Observações
              </h3>
              <div className="p-6 bg-gray-50 border border-gray-100 rounded-[1.8rem] text-sm text-gray-700 leading-relaxed italic">
                {contact.observations}
              </div>
            </div>
          )}

          {/* Scripts Section */}
          <div className="space-y-5">
            <h3 className="text-xs font-black text-gray-900 flex items-center gap-2 uppercase tracking-widest">
              <MessageSquareText size={18} className="text-red-800" /> Scripts Estratégicos
            </h3>
            
            <div className="space-y-3">
              {filteredScripts.length > 0 ? (
                filteredScripts.map((section) => (
                  <div key={section.stage} className="border border-red-100 rounded-[2rem] overflow-hidden bg-white shadow-sm">
                    <div className="bg-red-50 p-4 border-b border-red-100/50">
                      <span className="text-[10px] font-black text-red-800 uppercase tracking-[0.2em]">
                        {section.stage}
                      </span>
                    </div>
                    
                    <div className="p-4 space-y-4">
                      {section.messages.map((msg) => (
                        <div key={msg.id} className="p-4 bg-white border border-gray-100 rounded-2xl space-y-3 hover:border-red-200 transition-colors">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{msg.label}</span>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleSelectScriptAsNote(msg.text)}
                                className="p-2 text-gray-300 hover:text-red-800 hover:bg-red-50 rounded-xl transition-all"
                              >
                                <PenLine size={16} />
                              </button>
                              <WhatsAppButton 
                                phone={contact.phone} 
                                name={contact.name} 
                                customMessage={msg.text}
                                className="!py-1.5 !px-3 !text-[9px] !bg-red-800 hover:!bg-red-900"
                                showText={true}
                              />
                            </div>
                          </div>
                          <p className="text-xs text-gray-600 italic leading-relaxed">"{msg.text.replace(/{Nome}/g, contact.name)}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 bg-gray-50 border border-dashed border-gray-200 rounded-[2rem] flex items-center gap-3 text-gray-400">
                  <Info size={20} />
                  <p className="text-xs font-medium italic">Status "{contact.status}" sem scripts vinculados.</p>
                </div>
              )}
            </div>
          </div>

          {/* Notes Section */}
          <div className="space-y-5">
            <h3 className="text-xs font-black text-gray-900 flex items-center gap-2 uppercase tracking-widest">
              <Calendar size={18} className="text-red-800" /> Linha do Tempo
            </h3>
            
            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                id="note-input"
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Registrar nova interação..."
                className="flex-1 px-5 py-4 border border-gray-200 rounded-[1.5rem] focus:ring-2 focus:ring-red-800 outline-none text-sm transition-all"
              />
              <button
                type="submit"
                disabled={isUpdating}
                className="p-4 bg-red-800 text-white rounded-[1.5rem] hover:bg-red-900 transition-colors shadow-xl shadow-red-50 disabled:opacity-50"
              >
                {isUpdating ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
              </button>
            </form>

            <div className="space-y-6 pt-4">
              {contact.notes.map((note) => (
                <div key={note.id} className="relative pl-8 border-l-2 border-red-50 py-2">
                  <div className="absolute left-[-6px] top-4 w-2.5 h-2.5 rounded-full bg-red-800 border-2 border-white shadow-sm"></div>
                  <p className="text-sm text-gray-800 font-bold leading-relaxed">{note.content}</p>
                  <p className="text-[9px] text-gray-400 mt-2 uppercase font-black tracking-widest">
                    {new Date(note.createdAt).toLocaleString('pt-BR')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactDetails;