import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, 
  AlertTriangle, 
  MapPin, 
  Calendar, 
  Filter, 
  ChevronDown, 
  Megaphone,
  CheckCircle2,
  X,
  Droplets,
  Thermometer,
  Wind
} from 'lucide-react';
import { getAlerts, reportIncident } from '../services/api';

const TabButton = ({ active, onClick, label, count }) => (
    <button onClick={onClick} className={`px-6 py-3 rounded-xl transition-all flex items-center gap-2 font-bold ${active ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/60'}`}>
        {label}
        {count !== undefined && <span className={`text-[10px] px-2 py-0.5 rounded-full ${active ? 'bg-white text-black' : 'bg-white/10'}`}>{count}</span>}
    </button>
);

const StatBadge = ({ icon, value }) => (
    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 text-white/60 text-xs font-bold border border-white/5">
        {icon}
        {value}
    </div>
);

const SystemMetric = ({ label, value, color }) => (
    <div className="flex justify-between items-center group cursor-default">
        <span className="text-sm font-medium text-white/50">{label}</span>
        <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold">{value}</span>
            <div className={`w-1.5 h-1.5 rounded-full ${color} opacity-50 group-hover:scale-150 transition-transform`}></div>
        </div>
    </div>
);

const Alerts = ({ city }) => {
  const [alerts, setAlerts] = useState([]);
  const [activeTab, setActiveTab] = useState('active');
  const [showReportModal, setShowReportModal] = useState(false);
  const [formData, setFormData] = useState({
    location: '',
    type: 'WATERLOGGING',
    description: '',
    reportedBy: ''
  });

  useEffect(() => {
    const fetchAlerts = async () => {
        const result = await getAlerts();
        setAlerts(result);
    };
    fetchAlerts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await reportIncident(formData);
    if (res) {
        setShowReportModal(false);
        // Add optimistic update or re-fetch logic if needed
        alert("Thank you for reporting. Our twin will process the local data soon.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      
      {/* Left - Alerts Feed */}
      <div className="lg:col-span-2 space-y-4 h-full flex flex-col">
        <div className="flex justify-between items-center mb-2">
            <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5">
                <TabButton active={activeTab === 'active'} onClick={() => setActiveTab('active')} label="Active Alerts" count={alerts.length} />
                <TabButton active={activeTab === 'resolved'} onClick={() => setActiveTab('resolved')} label="Past Monitoring" />
            </div>
            <button className="nav-item flex items-center gap-2 text-sm font-bold bg-white/5 px-4 py-2 border border-white/5">
                <Filter size={18} /> Filter List
            </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-4">
            <AnimatePresence>
                {alerts.length > 0 ? (
                    alerts.map((alert, idx) => (
                        <motion.div 
                            key={idx}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className={`glass-card p-6 flex items-start gap-4 border-l-4 transition-all hover:scale-[1.01] ${alert.risk === 'HIGH' ? 'border-l-red-500 bg-red-500/5' : 'border-l-yellow-500 bg-yellow-500/5'}`}
                        >
                            <div className={`p-3 rounded-2xl ${alert.risk === 'HIGH' ? 'bg-red-500/20 text-red-500' : 'bg-yellow-500/20 text-yellow-500'}`}>
                                <AlertTriangle size={24} />
                            </div>
                            <div className="flex-1 space-y-2">
                                <div className="flex justify-between items-center">
                                    <h4 className="font-bold text-lg text-white/90 uppercase tracking-tight">
                                        {alert.alerts[0] || "General Alert"}
                                    </h4>
                                    <span className="text-white/40 text-xs font-medium font-mono">
                                        {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <div className="flex gap-4 items-center">
                                    <StatBadge icon={<Thermometer size={14}/>} value={`${alert.temperature}°C`} />
                                    <StatBadge icon={<Droplets size={14}/>} value={`${alert.humidity}% HUM`} />
                                    <StatBadge icon={<Wind size={14}/>} value={`${alert.aqi} AQI`} />
                                </div>
                                <div className="flex items-center gap-2 pt-2">
                                    <MapPin size={14} className="text-white/30" />
                                    <span className="text-sm font-medium text-white/40 italic">{alert.city} - Monitoring Sub-sector B-12</span>
                                </div>
                                <div className="pt-2 flex gap-2">
                                    <button className="text-xs font-bold uppercase tracking-widest bg-white/10 hover:bg-white/20 transition-all px-4 py-2 rounded-xl">View Details</button>
                                    <button className="text-xs font-bold uppercase tracking-widest text-white/40 hover:text-white transition-all px-4 py-2">Dismiss</button>
                                </div>
                            </div>
                        </motion.div>
                    ))
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-30 py-20">
                        <CheckCircle2 size={64} className="mb-4" />
                        <h3 className="text-2xl font-bold">Climate Safe</h3>
                        <p>No active critical alerts in this sector.</p>
                    </div>
                )}
            </AnimatePresence>
        </div>
      </div>

      {/* Right - Community / Stats */}
      <div className="space-y-6">
        
        {/* Report Card */}
        <motion.div 
            whileHover={{ y: -5 }}
            className="glass-card p-8 bg-gradient-to-br from-blue-600/20 to-indigo-600/20 border-blue-500/20 relative overflow-hidden group cursor-pointer"
            onClick={() => setShowReportModal(true)}
        >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform">
                <Megaphone size={120} />
            </div>
            <div className="relative z-10">
                <div className="bg-white p-3 rounded-2xl w-fit mb-6 text-blue-600 shadow-xl shadow-blue-500/20">
                    <Megaphone size={28} />
                </div>
                <h3 className="text-2xl font-bold mb-2">Report Observation</h3>
                <p className="text-white/60 text-sm leading-relaxed mb-6 font-medium">
                    Seen waterlogging or extreme heat in your local street? Report it directly to the digital twin system.
                </p>
                <div className="flex items-center gap-2 text-white font-bold group-hover:gap-4 transition-all">
                    Initiate Report <ChevronDown size={18} className="-rotate-90" />
                </div>
            </div>
        </motion.div>

        {/* Global Stats */}
        <div className="glass-card p-6 flex flex-col gap-4 border-none bg-white/5">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                <Calendar size={14}/> Network Status (Last 24h)
            </h4>
            <div className="space-y-4 pt-2">
                <SystemMetric label="Total Indicators" value="1.2k" color="bg-blue-400" />
                <SystemMetric label="Risk Detections" value="14" color="bg-red-400" />
                <SystemMetric label="Community Verified" value="92%" color="bg-green-400" />
            </div>
        </div>

      </div>

      {/* Report Modal */}
      <AnimatePresence>
        {showReportModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/80 backdrop-blur-md"
                    onClick={() => setShowReportModal(false)}
                ></motion.div>
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="relative w-full max-w-lg glass-card p-8 bg-climate-bg border-white/10 shadow-[0_0_100px_rgba(59,130,246,0.3)]"
                >
                    <button onClick={() => setShowReportModal(false)} className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                    <h2 className="text-3xl font-bold mb-6">Climate Report</h2>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2 text-left">
                            <label className="text-xs font-bold uppercase tracking-widest text-white/40 block ml-1">Type of Issue</label>
                            <select 
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 focus:border-blue-500/50 transition-all outline-none appearance-none"
                                value={formData.type}
                                onChange={(e) => setFormData({...formData, type: e.target.value})}
                            >
                                <option value="WATERLOGGING">Waterlogging / Flood</option>
                                <option value="HEAT_ZONE">Extreme Heat Zone</option>
                                <option value="POLLUTION_PEAK">High Pollution Area</option>
                                <option value="OTHER">Other Climate Observation</option>
                            </select>
                        </div>
                        <div className="space-y-2 text-left">
                            <label className="text-xs font-bold uppercase tracking-widest text-white/40 block ml-1">Location Details</label>
                            <input 
                                placeholder="e.g. Sector 5 Mall Road"
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 focus:border-blue-500/50 transition-all outline-none"
                                value={formData.location}
                                onChange={(e) => setFormData({...formData, location: e.target.value})}
                                required
                            />
                        </div>
                        <div className="space-y-2 text-left">
                            <label className="text-xs font-bold uppercase tracking-widest text-white/40 block ml-1">Observation</label>
                            <textarea 
                                rows="3"
                                placeholder="Describe what you see..."
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 focus:border-blue-500/50 transition-all outline-none resize-none"
                                value={formData.description}
                                onChange={(e) => setFormData({...formData, description: e.target.value})}
                                required
                            />
                        </div>
                        <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-5 rounded-3xl shadow-xl shadow-blue-600/20 transition-all active:scale-95 text-lg">
                            Submit Citizen Report
                        </button>
                    </form>
                </motion.div>
            </div>
        )}
      </AnimatePresence>

    </div>
  );
};



export default Alerts;
