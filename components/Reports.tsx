
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Contact, LeadStatus } from '../types';
import { LEAD_ORIGINS } from '../constants';
import { Layers, MapPin, ListOrdered, CalendarCheck, TrendingUp } from 'lucide-react';

interface ReportsProps {
  contacts: Contact[];
}

const Reports: React.FC<ReportsProps> = ({ contacts }) => {
  const originStats = useMemo(() => {
    const originCounts: Record<string, number> = {};
    LEAD_ORIGINS.forEach(origin => originCounts[origin] = 0);
    
    contacts.forEach(c => {
      if (originCounts[c.origin] !== undefined) {
        originCounts[c.origin]++;
      } else {
        originCounts['Outros'] = (originCounts['Outros'] || 0) + 1;
      }
    });

    return Object.entries(originCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [contacts]);

  const statusStats = useMemo(() => {
    const counts: Record<string, number> = {};
    Object.values(LeadStatus).forEach(s => counts[s] = 0);
    contacts.forEach(c => counts[c.status]++);
    
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [contacts]);

  // Nova paleta executiva variando do vermelho escuro ao preto
  const COLORS = ['#7F1D1D', '#991B1B', '#450A0A', '#111827', '#DC2626', '#1F2937', '#9CA3AF', '#B91C1C'];

  return (
    <div className="space-y-8">
      {/* Comparativo de Origens */}
      <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm">
        <div className="flex items-center gap-4 mb-10">
          <div className="p-3 bg-red-50 text-red-800 rounded-2xl">
            <TrendingUp size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-black text-gray-900 tracking-tighter">Performance por Canal</h3>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">Volume de Captação Estratégica</p>
          </div>
        </div>
        
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={originStats} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                angle={-45} 
                textAnchor="end" 
                interval={0} 
                height={80} 
                tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }}
              />
              <YAxis tick={{ fontSize: 12, fill: '#cbd5e1', fontWeight: 600 }} />
              <Tooltip 
                cursor={{ fill: '#fff5f5' }}
                contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="value" name="Volume Leads" radius={[12, 12, 0, 0]} barSize={40}>
                {originStats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Resumo Numérico */}
        <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
             <div className="p-3 bg-gray-50 text-red-800 rounded-2xl">
                <ListOrdered size={28} />
              </div>
            <h3 className="text-2xl font-black text-gray-900 tracking-tighter">Top Canais</h3>
          </div>
          <div className="space-y-4">
            {originStats.slice(0, 5).map((stat, idx) => (
              <div key={stat.name} className="flex items-center justify-between p-5 bg-gray-50/50 rounded-[2rem] border border-gray-100 group hover:border-red-100 transition-all">
                <div className="flex items-center gap-5">
                  <span className="text-xl font-black text-red-100 group-hover:text-red-800 transition-colors">0{idx + 1}</span>
                  <div>
                    <p className="font-black text-gray-900 text-sm uppercase tracking-tight">{stat.name}</p>
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Origem Confirmada</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-red-800">{stat.value}</p>
                  <p className="text-[9px] text-red-700/50 font-black uppercase tracking-widest">Registros</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Status Breakdown */}
        <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
             <div className="p-3 bg-red-800 text-white rounded-2xl">
                <CalendarCheck size={28} />
              </div>
            <h3 className="text-2xl font-black text-gray-900 tracking-tighter">Distribuição</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
             {statusStats.map((stat, idx) => (
               <div key={stat.name} className="p-6 bg-white border border-gray-100 rounded-[2rem] flex flex-col items-center justify-center text-center hover:shadow-lg transition-all">
                  <p className="text-4xl font-black text-gray-900 tracking-tighter">{stat.value}</p>
                  <p className="text-[9px] font-black text-red-800 uppercase tracking-[0.2em] mt-2 leading-none">{stat.name}</p>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
