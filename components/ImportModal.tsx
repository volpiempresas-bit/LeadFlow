
import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { Upload, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { Contact, LeadStatus, PurchaseCategory } from '../types';
import { PURCHASE_CATEGORIES, ASSET_VALUE_LIMITS } from '../constants';

interface ImportModalProps {
  userId: string;
  onClose: () => void;
  onImport: (contacts: Contact[]) => void;
}

const ImportModal: React.FC<ImportModalProps> = ({ userId, onClose, onImport }) => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatPhone = (phone: any): string => {
    let cleaned = String(phone).replace(/\D/g, '');
    if (cleaned.length === 11) return `55${cleaned}`;
    if (cleaned.length === 10) return `55${cleaned}`;
    if (cleaned.length === 13 && cleaned.startsWith('55')) return cleaned;
    return cleaned;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFile(file);
    setError(null);
  };

  const processFile = () => {
    if (!file) return;
    setLoading(true);
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet) as any[];

        const mappedContacts: Contact[] = rows.map((row, index) => {
          const name = row.Nome || row.Name || row.name || row.nome || 'Sem Nome';
          const phone = formatPhone(row.Telefone || row.Phone || row.Celular || row.phone || row.tel || '');
          const email = row.Email || row.email || '';
          const origin = row.Origem || row.Source || row.origin || 'Planilha';
          const observations = row.Observações || row.Notes || row.obs || '';
          
          // Mapeamento de Categoria
          const rawCategory = row.Categoria || row.Category || row.Tipo || '';
          let category: PurchaseCategory = 'Automóvel';
          if (PURCHASE_CATEGORIES.includes(rawCategory as PurchaseCategory)) {
            category = rawCategory as PurchaseCategory;
          }

          // Mapeamento de Valor
          const rawValue = row.Valor || row.Value || row.Preço || 0;
          let assetValue = Number(rawValue);
          if (isNaN(assetValue) || assetValue < ASSET_VALUE_LIMITS.MIN) assetValue = ASSET_VALUE_LIMITS.MIN;
          if (assetValue > ASSET_VALUE_LIMITS.MAX) assetValue = ASSET_VALUE_LIMITS.MAX;

          const tagStr = row.Tags || row.Tag || '';
          const tags = tagStr ? String(tagStr).split(',').map((t: string) => t.trim()) : [];

          return {
            id: `import-${Date.now()}-${index}`,
            userId,
            name,
            phone,
            email,
            origin,
            observations,
            category,
            assetValue,
            tags,
            status: LeadStatus.PROSPECCAO,
            notes: [],
            isFavorite: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
        });

        onImport(mappedContacts);
        onClose();
      } catch (err) {
        setError('Erro ao processar arquivo. Verifique se o formato está correto.');
      } finally {
        setLoading(false);
      }
    };

    reader.onerror = () => {
      setError('Erro na leitura do arquivo.');
      setLoading(false);
    };

    reader.readAsBinaryString(file);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl border border-gray-100 overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-red-800 text-white rounded-xl">
               <Upload size={20} />
             </div>
             <h2 className="text-xl font-black text-gray-900 tracking-tighter">
                Importar Leads
             </h2>
          </div>
          <button onClick={onClose} className="p-2.5 hover:bg-gray-200 rounded-full transition-colors text-gray-400">
            <X size={20} />
          </button>
        </div>

        <div className="p-8">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-8 leading-relaxed">
            Suba um arquivo Excel (.xlsx) ou CSV. Você pode incluir colunas como <span className="text-red-800">Categoria</span> (Imóvel, Automóvel...) e <span className="text-red-800">Valor</span>.
          </p>

          <div className="relative border-2 border-dashed border-gray-200 rounded-[2rem] p-10 flex flex-col items-center justify-center transition-all hover:border-red-800 hover:bg-red-50/30 group">
            <input
              type="file"
              accept=".xlsx, .csv"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="p-4 bg-gray-50 rounded-2xl mb-4 group-hover:bg-red-800 group-hover:text-white transition-all">
               <Upload className="text-gray-400 group-hover:text-white" size={32} />
            </div>
            <span className="text-xs font-black uppercase tracking-widest text-center text-gray-400 group-hover:text-red-800">
              {file ? file.name : "Arraste sua planilha aqui"}
            </span>
          </div>

          {error && (
            <div className="mt-6 p-4 bg-red-50 text-red-800 text-[10px] font-black uppercase tracking-widest rounded-2xl flex items-center gap-3 border border-red-100">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <div className="mt-10 flex gap-4">
            <button
              onClick={onClose}
              className="flex-1 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:bg-gray-50 rounded-2xl transition-all"
            >
              Cancelar
            </button>
            <button
              onClick={processFile}
              disabled={!file || loading}
              className="flex-1 py-5 bg-red-800 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-red-900 disabled:opacity-50 flex items-center justify-center gap-3 shadow-xl shadow-red-100 transition-all active:scale-95"
            >
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : (
                <>
                  <CheckCircle2 size={18} />
                  Confirmar
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportModal;