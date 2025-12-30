
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Contact, LeadStatus } from '../types';
import { STATUS_COLORS } from '../constants';
import { Users, PhoneOutgoing, CheckCircle, Target, TrendingUp } from 'lucide-react';

interface DashboardProps {
  contacts: Contact[];
}

const Dashboard: React.FC<DashboardProps> = ({ contacts }) => {
  const stats = useMemo(() => {
    const counts: Record<LeadStatus, number> = {
      [LeadStatus.PROSPECCAO]: 0,
      [LeadStatus.ABORDAGEM]: 0,
      [LeadStatus.NEGOCIACAO]: 0,
      [LeadStatus.OFERTA]: 0,
      [LeadStatus.FECHAMENTO]: 0,
      [LeadStatus.PERDIDO]: 0,
    };

    contacts.forEach(c => counts[c.status]++);

    const statusColorsMap: Record<string, string> = {
      [LeadStatus.PROSPECCAO]: '#991B1B', // Red-800
      [LeadStatus.ABORDAGEM]: '#7F1D1D', // Red-900
      [LeadStatus.NEGOCIACAO]: '#450A0A', // Darker Red
      [LeadStatus.OFERTA]: '#EAB308', // Yellow
      [LeadStatus.FECHAMENTO]: '#166534', // Green-800
      [LeadStatus.PERDIDO]: '#000000', // Black for contrast
    };

    const chartData = Object.entries(counts).map(([name, value]) => ({ 
      name, 
      value,
      fill: statusColorsMap[name]
    }));

    const total = contacts.length;
    const closed = counts[LeadStatus.FECHAMENTO];
    const conversionRate = total > 0 ? ((closed / total) * 100).toFixed(1) : 0;

    return { counts, chartData, total, closed, conversionRate };
  }, [contacts]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total de Leads" value={stats.total} icon={<Users className="text-red-800" />} />
        <StatCard title="Vendas (Fechado)" value={stats.closed} icon={<CheckCircle className="text-green-700" />} />
        <StatCard title="Taxa Conversão" value={`${stats.conversionRate}%`} icon={<Target className="text-red-900" />} />
        <StatCard title="Em Negociação" value={stats.counts[LeadStatus.NEGOCIACAO]} icon={<PhoneOutgoing className="text-amber-600" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm h-[450px] flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="text-red-800" size={20} />
            <h3 className="text-lg font-bold text-gray-800">Pipeline Estratégico</h3>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData} layout="vertical" margin={{ left: 20, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={100} 
                  tick={{ fontSize: 12, fontWeight: 700, fill: '#64748b' }}
                />
                <Tooltip 
                  cursor={{ fill: '#fff1f2' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[0, 12, 12, 0]} barSize={32}>
                  {stats.chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm h-[450px] flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-2.5 h-2.5 rounded-full bg-red-800"></div>
            <h3 className="text-lg font-bold text-gray-800">Análise de Funil (%)</h3>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={1500}
                >
                  {stats.chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                />
                <Legend 
                  verticalAlign="bottom" 
                  align="center"
                  iconType="circle"
                  wrapperStyle={{ paddingTop: '20px' }}
                  formatter={(value) => <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon }: { title: string, value: string | number, icon: React.ReactNode }) => (
  <div className="bg-white p-6 rounded-[1.8rem] border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-lg transition-all hover:-translate-y-1">
    <div className="p-3.5 bg-gray-50 rounded-2xl">{icon}</div>
    <div>
      <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none mb-1">{title}</p>
      <p className="text-2xl font-black text-gray-900 leading-none">{value}</p>
    </div>
  </div>
);

export default Dashboard;
