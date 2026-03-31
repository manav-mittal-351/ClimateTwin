import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  TrendingUp, 
  PieChart, 
  Activity,
  History,
  CloudRain,
  Thermometer,
  Wind,
  RefreshCw
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart as RPieChart,
  Pie
} from 'recharts';
import { getClimateData } from '../services/api';

const LegendItem = ({ color, label }) => (
    <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${color}`}></div>
        <span className="text-xs font-bold uppercase tracking-widest text-white/40">{label}</span>
    </div>
);

const RiskBar = ({ label, percentage, color }) => (
    <div className="space-y-1 w-full text-left">
        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-white/40">
            <span>{label}</span>
            <span>{percentage}%</span>
        </div>
        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
             <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                className={`h-full ${color}`}
             ></motion.div>
        </div>
    </div>
);

const MetricBox = ({ icon, label, value, meta, color }) => (
    <div className="bg-white/5 border border-white/5 p-6 rounded-3xl group hover:border-white/10 transition-all">
        <div className={`${color} mb-4`}>{icon}</div>
        <p className="text-xs font-bold uppercase tracking-widest text-white/40 mb-1">{label}</p>
        <h4 className="text-3xl font-bold mb-2">{value}</h4>
        <p className="text-[10px] font-bold font-mono tracking-tighter opacity-40">{meta}</p>
    </div>
);

const Stats = ({ city }) => {
  const [loading, setLoading] = useState(true);
  const [climate, setClimate] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      const res = await getClimateData(city);
      if (res && !res.message) {
        setClimate(res);
        if (res.history) {
           const mapped = res.history.map(h => ({
              name: new Date(h.timestamp).toLocaleDateString([], { weekday: 'short' }),
              heat: h.temperature,
              flood: h.rainfall * 2,
              pollution: h.aqi / 2
           }));
           setHistory(mapped);
        }
      }
      setLoading(false);
    };
    fetchStats();
  }, [city]);

  if (loading) return (
    <div className="h-full flex items-center justify-center space-y-4 flex-col">
        <RefreshCw className="animate-spin text-blue-500" size={40} />
        <p className="text-white/40 font-bold text-xs uppercase tracking-widest">Compiling Analytical Telemetry...</p>
    </div>
  );

  const pieData = [
    { name: 'Thermal Risk', value: climate?.temperature || 30, color: '#ef4444' },
    { name: 'Hydraulic Risk', value: (climate?.rainfall || 5) * 5, color: '#3b82f6' },
    { name: 'Carbon Index', value: climate?.aqi || 50, color: '#10b981' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-20">
      
      {/* Historical Summary */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass-card p-8 bg-slate-900/40"
      >
        <div className="flex justify-between items-center mb-10">
            <div>
                 <h3 className="text-2xl font-bold tracking-tight">Temporal Indicators</h3>
                 <p className="text-white/40 text-sm font-medium">Historical telemetry for {city}</p>
            </div>
            <div className="bg-blue-600/20 p-3 rounded-2xl text-blue-400">
                <History size={24} />
            </div>
        </div>
        
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={history.length > 0 ? history : []}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'rgba(255,255,255,0.4)', fontSize: 10}} />
                    <YAxis hide />
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}
                        cursor={{fill: 'rgba(255,255,255,0.02)'}}
                    />
                    <Bar dataKey="heat" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={10} />
                    <Bar dataKey="flood" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={10} />
                    <Bar dataKey="pollution" fill="#10b981" radius={[4, 4, 0, 0]} barSize={10} />
                </BarChart>
            </ResponsiveContainer>
        </div>
        
        <div className="mt-8 flex gap-6">
            <LegendItem color="bg-red-500" label="Heat" />
            <LegendItem color="bg-blue-500" label="Precip" />
            <LegendItem color="bg-green-500" label="Carbon" />
        </div>
      </motion.div>

      {/* Distribution Pie */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-8 flex flex-col items-center justify-center text-center bg-slate-900/40"
      >
        <div className="w-full text-left mb-6">
            <h3 className="text-2xl font-bold tracking-tight">Risk Distribution</h3>
            <p className="text-white/40 text-sm font-medium">Factor contribution for {city}</p>
        </div>
        <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <RPieChart>
                    <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={8}
                        dataKey="value"
                    >
                        {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '16px' }} />
                </RPieChart>
            </ResponsiveContainer>
        </div>
        <div className="space-y-4 w-full pt-4">
             <RiskBar label="Thermal Load" percentage={Math.min(100, Math.round((climate?.temperature || 0)*2))} color="bg-red-500" />
             <RiskBar label="Hydraulic Saturation" percentage={Math.min(100, Math.round((climate?.rainfall || 0)*10))} color="bg-blue-500" />
             <RiskBar label="Carbon Indexing" percentage={Math.min(100, Math.round((climate?.aqi || 0)))} color="bg-green-500" />
        </div>
      </motion.div>

      {/* Advanced Prediction Log */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="lg:col-span-2 glass-card p-8 bg-slate-900/40"
      >
        <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-3">
                 <div className="bg-emerald-500/20 p-3 rounded-2xl text-emerald-400"><Activity size={24}/></div>
                 <h3 className="text-2xl font-bold tracking-tight">Geospatial Confidence Engine</h3>
            </div>
            <span className="bg-white/5 border border-white/5 px-4 py-2 rounded-xl text-xs font-bold opacity-60">
                STATION ID: #CT-{city.substring(0,3).toUpperCase()}-422
            </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MetricBox icon={<Thermometer size={20}/>} label="Node Temp" value={`${climate?.temperature}°C`} meta="Synchronized Live" color="text-red-400" />
            <MetricBox icon={<CloudRain size={20}/>} label="Precip Index" value={`${climate?.rainfall}mm`} meta="Real-time Meter" color="text-blue-400" />
            <MetricBox icon={<Wind size={20}/>} label="Sensor Integrity" value="99.8%" meta="Ultra High Fidelity" color="text-emerald-400" />
        </div>
      </motion.div>

    </div>
  );
};

export default Stats;
