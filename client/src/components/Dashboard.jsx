import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Thermometer, 
  Droplets, 
  Wind, 
  AlertTriangle, 
  ChevronRight,
  TrendingUp,
  Map as MapIcon,
  CloudRain
} from 'lucide-react';
const StatItem = ({ icon, label, value }) => (
  <div className="space-y-1">
    <div className="flex items-center gap-2 text-white/40 mb-1">
      {icon}
      <span className="text-xs font-bold uppercase tracking-widest">{label}</span>
    </div>
    <p className="text-2xl font-bold">{value}</p>
  </div>
);

const StatStat = ({ icon, label, value }) => (
  <div className="space-y-1">
    <div className="flex items-center gap-2 text-white/40 mb-1">
      {icon}
      <span className="text-xs font-bold uppercase tracking-widest">{label}</span>
    </div>
    <div className="flex items-center gap-1">
      <p className="text-2xl font-bold">{value}</p>
    </div>
  </div>
);

import { 
  LineChart, 
  Line, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip, 
  AreaChart, 
  Area 
} from 'recharts';
import { getClimateData } from '../services/api';
import { X, FileText, CheckCircle2 } from 'lucide-react';

const ReportModal = ({ isOpen, onClose, data }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-xl" />
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 50 }} 
          animate={{ scale: 1, opacity: 1, y: 0 }} 
          exit={{ scale: 0.9, opacity: 0, y: 50 }}
          className="bg-gray-900 border border-white/10 w-full max-w-2xl rounded-[3rem] overflow-hidden z-10 shadow-3xl"
        >
          <div className="p-10 space-y-8">
            <div className="flex justify-between items-start">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-blue-400 font-black text-[10px] uppercase tracking-[0.3em]">Sector Intelligence</div>
                    <h3 className="text-4xl font-black tracking-tighter">Climate Resilience <br/>Assessment Report</h3>
                </div>
                <button onClick={onClose} className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all"><X size={24}/></button>
            </div>

            <div className="grid grid-cols-2 gap-6">
                {[
                    { label: 'Thermal Stability', value: 'High', color: 'text-emerald-400' },
                    { label: 'Flood Vulnerability', value: 'Minimal', color: 'text-blue-400' },
                    { label: 'Infrastructure Integrity', value: '98.2%', color: 'text-white' },
                    { label: 'Response Readiness', value: 'Instant', color: 'text-white' }
                ].map((stat, i) => (
                    <div key={i} className="bg-white/5 p-6 rounded-3xl border border-white/5">
                        <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">{stat.label}</p>
                        <p className={`text-xl font-black ${stat.color}`}>{stat.value}</p>
                    </div>
                ))}
            </div>

            <div className="space-y-4">
                <h4 className="text-xs font-bold text-white/40 uppercase tracking-widest pl-1">Key Observations</h4>
                <div className="space-y-3">
                    <div className="flex gap-4 p-5 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                        <CheckCircle2 className="text-emerald-500 shrink-0" size={20} />
                        <p className="text-sm font-medium text-emerald-200/80">Urban canopy in {data.city} Sector 7 providing 4.2° reduction compared to surrounding sectors.</p>
                    </div>
                    <div className="flex gap-4 p-5 bg-blue-500/5 border border-blue-500/10 rounded-2xl">
                        <FileText className="text-blue-500 shrink-0" size={20} />
                        <p className="text-sm font-medium text-blue-200/80">Sensor node CT-SN-2921-X has synchronized 4.2GB of telemetry for environmental modeling.</p>
                    </div>
                </div>
            </div>

            <button onClick={onClose} className="w-full bg-blue-600 text-white font-black py-6 rounded-3xl hover:bg-blue-500 transition-all shadow-xl shadow-blue-500/20 uppercase tracking-widest text-sm">
                Acknowledge and Archive Report
            </button>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const Dashboard = ({ city }) => {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await getClimateData(city);
        if (result && !result.message) {
          setData(result);
          if (result.history && result.history.length > 0) {
            const mappedHistory = result.history.map(h => ({
              time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              temp: h.temperature
            }));
            setHistory(mappedHistory);
          } else {
            setHistory(prev => [...prev.slice(-9), { time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), temp: result.temperature }].slice(-10));
          }
        } else {
          setError(result?.message || 'Geospatial node synchronization failed');
        }
      } catch (err) {
        setError('Connection to Atlas telemetry cluster timed out');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 10000); // 10s for real-time
    return () => clearInterval(interval);
  }, [city]);

  if (loading && !data) return (
    <div className="h-full flex flex-col items-center justify-center space-y-4 text-white/50">
        <div className="w-12 h-12 border-t-2 border-blue-500 rounded-full animate-spin"></div>
        <p className="animate-pulse font-mono text-xs uppercase tracking-widest">Initializing Digital Twin...</p>
    </div>
  );

  if (error) return (
    <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="h-[500px] flex flex-col items-center justify-center text-center space-y-6 glass-card border-red-500/20"
    >
        <div className="bg-red-500/20 p-6 rounded-full text-red-500 ring-8 ring-red-500/5">
            <AlertTriangle size={48} />
        </div>
        <div className="space-y-2">
            <h3 className="text-2xl font-bold text-red-500">Telemetry Lost</h3>
            <p className="text-white/40 max-w-sm mx-auto">{error}. <br/> Please check the geospatial index for "{city}".</p>
        </div>
        <button 
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all font-bold text-sm"
        >
            Retry Synchronization
        </button>
    </motion.div>
  );

  if (!data) return null;

  const getRiskColor = (risk) => {
    switch(risk) {
      case 'HIGH': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'MEDIUM': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      default: return 'text-green-500 bg-green-500/10 border-green-500/20';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Live System Status Bar */}
      <div className="flex items-center gap-4 bg-white/5 border border-white/5 rounded-2xl px-6 py-3 overflow-hidden relative">
          <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Stream Online: Monitoring live node packets</span>
          </div>
          <div className="h-1 w-20 bg-white/5 rounded-full overflow-hidden ml-auto">
              <motion.div 
                animate={{ x: [-80, 80] }}
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                className="h-full w-10 bg-blue-500/50"
              />
          </div>
      </div>

      {/* Top Section - Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Hero Card */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="lg:col-span-2 glass-card p-8 flex flex-col justify-between relative overflow-hidden group min-h-[400px]"
        >
          <div className="absolute -right-20 -top-20 w-80 h-80 bg-blue-500/20 blur-[100px] rounded-full pointer-events-none group-hover:bg-blue-400/30 transition-all duration-700"></div>
          
          <div className="flex justify-between items-start z-10">
            <div>
              <p className="text-white/40 font-medium mb-1">Temperature Overview</p>
              <div className="flex items-baseline gap-2">
                <h2 className="text-8xl font-black tracking-tighter">{data.temperature}°</h2>
                <span className="text-3xl text-white/40 font-light">CELSIUS</span>
              </div>
            </div>
            <div className={`px-6 py-3 rounded-2xl border ${getRiskColor(data.risk)} flex items-center gap-3 font-bold uppercase tracking-wider text-sm shadow-xl`}>
              <AlertTriangle size={20} />
              {data.risk} RISK LEVEL
            </div>
          </div>

          <div className="mt-12 flex justify-between items-end z-10">
            <div className="flex gap-10">
              <StatItem icon={<Droplets className="text-blue-400"/>} label="Humidity" value={`${data.humidity}%`} />
              <StatItem icon={<Wind className="text-emerald-400"/>} label="Air Quality" value={data.aqi} />
              <StatStat icon={<CloudRain className="text-cyan-400"/>} label="Rainfall" value={`${data.rainfall}mm`} />
            </div>
            <div className="text-right">
              <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Digital Twin Station</p>
              <p className="font-mono text-sm text-blue-400 font-bold tracking-tighter">#CT-SN-2921-X</p>
            </div>
          </div>
        </motion.div>

        {/* Prediction / Status Side Card */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 flex flex-col gap-6"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold tracking-tight">Active Analytics</h3>
            <div className="bg-white/5 p-2 rounded-xl text-white/60"><TrendingUp size={20}/></div>
          </div>

          <div className="space-y-4 flex-1">
            {data.alerts.length > 0 ? (
              data.alerts.map((alert, idx) => (
                <div key={idx} className="bg-white/5 border border-white/5 p-4 rounded-2xl flex gap-3 group hover:border-white/10 transition-all">
                  <div className="bg-yellow-500/20 p-2 rounded-xl h-fit text-yellow-500"><AlertTriangle size={20}/></div>
                  <p className="text-sm font-medium text-white/80 leading-snug">{alert}</p>
                </div>
              ))
             ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                  <div className="bg-green-500/20 p-6 rounded-full text-green-500 ring-8 ring-green-500/5 animate-pulse"><TrendingUp size={40}/></div>
                  <div className="space-y-1">
                    <p className="text-green-500 font-bold uppercase tracking-widest text-xs">All Systems Nominal</p>
                    <p className="text-white/30 text-xs leading-relaxed">No anomalies detected in the last 24-hour geospatial window.</p>
                  </div>
                </div>
             )}
          </div>
          
          <button 
            onClick={() => setIsReportOpen(true)}
            className="w-full bg-white text-black font-bold py-5 rounded-3xl hover:bg-white/90 active:scale-95 transition-all text-lg tracking-tight shadow-xl shadow-white/10"
          >
            View Sector Report
          </button>
        </motion.div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">
        
        {/* Temperature Trend */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-8 flex flex-col h-[380px]"
        >
          <div className="flex justify-between items-center mb-10">
            <div>
                <h3 className="text-xl font-bold">Temporal Heat Index</h3>
                <p className="text-white/40 text-xs font-medium">Real-time telemetry from Node-Alpha</p>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-bold text-blue-500 bg-blue-500/10 px-3 py-1.5 rounded-full border border-blue-500/20 uppercase tracking-widest">
              Live Stream
            </div>
          </div>
          <div className="w-full mt-auto h-[250px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" hide />
                <YAxis hide domain={['dataMin - 0.5', 'dataMax + 0.5']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', fontSize: '10px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="temp" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorTemp)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Map Preview Overlay */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-1 relative overflow-hidden group cursor-pointer h-[380px]"
          onClick={() => window.dispatchEvent(new CustomEvent('changeTab', { detail: 'map' }))}
        >
          <div className="absolute inset-0 z-0 scale-110 group-hover:scale-100 transition-transform duration-1000 bg-gradient-to-tr from-blue-900/40 to-indigo-900/40 opacity-40"></div>
          
          <div className="absolute inset-0 p-8 flex flex-col z-10">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Spatial Digital Twin</h3>
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/60"><MapIcon size={20} /></div>
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-24 h-24 rounded-full border border-white/10 flex items-center justify-center relative">
                    <div className="absolute inset-0 rounded-full border-t-2 border-blue-500 animate-spin"></div>
                    <MapIcon className="text-white/20" size={40} />
                </div>
                <div>
                    <p className="text-sm font-bold uppercase tracking-widest text-white/60">Launch 3D Environment</p>
                    <p className="text-xs text-white/30">Explore {city} in 4D geospatial resolution</p>
                </div>
            </div>

            <div className="mt-auto flex justify-between items-center">
                <div className="flex gap-4">
                    <span className="text-[10px] font-bold text-white/40 uppercase">Sectors: 14</span>
                    <span className="text-[10px] font-bold text-white/40 uppercase">Active: 100%</span>
                </div>
                <div className="bg-white text-black text-[10px] font-black uppercase px-4 py-2 rounded-full tracking-widest group-hover:px-6 transition-all">ENTER VIRTUAL TWIN</div>
            </div>
          </div>
        </motion.div>

      </div>
      <ReportModal isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} data={data} />
    </div>
  );
};

export default Dashboard;

