import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  BarChart3, 
  Bell, 
  Search, 
  Settings,
  Globe,
  ChevronDown,
  X,
  Shield,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import Dashboard from './components/Dashboard';
import MapView from './components/MapView';
import Stats from './components/Stats';
import Alerts from './components/Alerts';

const Modal = ({ isOpen, onClose, title, children }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-md"
        />
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="bg-gray-900 border border-white/10 w-full max-w-lg rounded-[2.5rem] overflow-hidden z-10 shadow-2xl"
        >
          <div className="flex justify-between items-center p-8 border-b border-white/5">
            <h3 className="text-xl font-bold">{title}</h3>
            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl text-white/40 hover:text-white transition-all"><X size={20}/></button>
          </div>
          <div className="p-8">
            {children}
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [city, setCity] = useState('New Delhi');
  const [searchTerm, setSearchTerm] = useState('');
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isChangingCity, setIsChangingCity] = useState(false);

  const availableCities = ['New Delhi', 'Mumbai', 'Bengalaru', 'Singapore', 'London', 'Oslo', 'Manali'];

  const handleCityChange = (newCity) => {
    if (newCity === city) return;
    setIsChangingCity(true);
    setIsCityDropdownOpen(false);
    
    // Simulate data sync delay for premium feel
    setTimeout(() => {
        setCity(newCity);
        setTimeout(() => setIsChangingCity(false), 500);
    }, 400);
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchTerm.trim()) {
        handleCityChange(searchTerm.trim());
        setSearchTerm('');
    }
  };

  useEffect(() => {
    const handleTabChange = (e) => {
      if (e.detail) setActiveTab(e.detail);
    };
    window.addEventListener('changeTab', handleTabChange);
    return () => window.removeEventListener('changeTab', handleTabChange);
  }, []);

  const tabs = [
    { id: 'dashboard', label: 'Twin Overview', icon: <LayoutDashboard size={20} /> },
    { id: 'map', label: 'Digital Twin 3D', icon: <MapIcon size={20} /> },
    { id: 'stats', label: 'Indicator Analysis', icon: <BarChart3 size={20} /> },
    { id: 'alerts', label: 'Risk Monitor', icon: <Bell size={20} /> },
  ];

  return (
    <div className="flex h-screen bg-gray-950 text-white overflow-hidden font-sans">
      
      {/* Sidebar Navigation */}
      <aside className="w-84 border-r border-white/5 flex flex-col p-8 z-20 bg-gray-950">
        <div className="flex items-center gap-3 mb-12 px-2">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
            <Globe size={28} className="animate-pulse" />
          </div>
          <h1 className="text-2xl font-black uppercase tracking-tighter">
            Climate<span className="text-blue-500">Twin</span>
          </h1>
        </div>

        <nav className="flex-1 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`nav-item w-full ${activeTab === tab.id ? 'nav-active' : 'nav-inactive'}`}
            >
              {tab.icon}
              {tab.label}
              {tab.id === 'alerts' && (
                <span className="ml-auto bg-red-500 text-[10px] px-2 py-0.5 rounded-full font-bold">12</span>
              )}
            </button>
          ))}
        </nav>

        <div className="pt-8 mt-auto border-t border-white/5 space-y-4">
          <button 
            onClick={() => setIsProfileOpen(true)}
            className="flex items-center gap-3 px-2 w-full group transition-all duration-300 hover:bg-white/5 py-3 rounded-2xl"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-extrabold shadow-lg shadow-blue-500/20 border border-white/10 group-hover:scale-110 transition-transform">
                CT
            </div>
            <div className="text-left overflow-hidden">
              <p className="text-sm font-bold group-hover:text-blue-400 transition-colors truncate">System Monitor</p>
              <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest leading-none truncate">ClimateTwin Core</p>
            </div>
          </button>
          
          <button 
            onClick={() => setIsSettingsOpen(true)} 
            className="flex items-center gap-2 w-full text-white/40 hover:text-white text-sm transition-all px-2 hover:translate-x-1 py-1 rounded-xl"
          >
            <Settings size={18} /> 
            <span className="font-medium">System Settings</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        
        {/* Top Header */}
        <header className="h-24 border-b border-white/5 flex items-center justify-between px-10 z-10">
          <div className="flex items-center gap-6">
            <div className="relative group/search">
              <button 
                onClick={() => handleSearch({ key: 'Enter' })}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within/search:text-blue-500 transition-colors hover:scale-110 active:scale-90 z-10"
              >
                <Search size={18} />
              </button>
              <input 
                type="text" 
                placeholder="Search any city worldwide (e.g. Tokyo, Paris)..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleSearch}
                className="bg-white/5 border border-white/5 rounded-2xl pl-12 pr-6 py-3 w-80 focus:border-blue-500/30 focus:ring-4 focus:ring-blue-500/5 transition-all outline-none text-sm text-white placeholder:text-white/20"
              />
            </div>
            <div className="h-10 w-px bg-white/5"></div>
            
            <div className="relative">
                <div 
                    onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                    className="flex items-center gap-3 bg-white/5 px-5 py-3 rounded-2xl border border-white/5 cursor-pointer hover:bg-white/10 transition-all select-none group"
                >
                    <span className="text-sm font-bold group-hover:text-blue-400">{city}</span>
                    <ChevronDown size={16} className={`text-white/40 transition-transform duration-300 ${isCityDropdownOpen ? 'rotate-180' : ''}`} />
                </div>
                
                <AnimatePresence>
                    {isCityDropdownOpen && (
                        <motion.div 
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute top-16 left-0 w-56 bg-gray-900 border border-white/10 rounded-2xl shadow-2xl py-3 z-50 backdrop-blur-xl"
                        >
                            {availableCities.map(c => (
                                <button
                                    key={c}
                                    onClick={() => handleCityChange(c)}
                                    className={`w-full text-left px-5 py-3 text-sm transition-colors ${city === c ? 'bg-blue-600 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
                                >
                                    {c}
                                </button>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-4 group cursor-default">
             <div className="flex flex-col text-right">
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest leading-none">Active Stream</p>
                <p className="text-sm font-mono text-emerald-400 font-bold">#LIVE_FED_2910</p>
             </div>
             <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse ring-8 ring-emerald-500/10"></div>
          </div>
        </header>

        {/* Content View */}
        <div className="flex-1 overflow-y-auto p-10 bg-[#020617] relative">
          
          <AnimatePresence>
              {isChangingCity && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-gray-950/80 backdrop-blur-sm z-[40] flex flex-col items-center justify-center p-10 text-center space-y-4"
                  >
                      <div className="w-16 h-16 border-t-4 border-blue-500 rounded-full animate-spin"></div>
                      <div>
                          <p className="text-sm font-bold uppercase tracking-[0.3em] text-blue-400">Synchronizing Geospatial Data</p>
                          <p className="text-xs text-white/40 mt-1">Downloading sector-specific climate telemetry for {city}...</p>
                      </div>
                  </motion.div>
              )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab + city}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {activeTab === 'dashboard' && <Dashboard city={city} />}
              {activeTab === 'map' && <MapView city={city} />}
              {activeTab === 'stats' && <Stats city={city} />}
              {activeTab === 'alerts' && <Alerts city={city} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* BG Effects */}
        <div className="absolute top-1/4 -right-20 w-[600px] h-[600px] bg-blue-600/5 blur-[200px] rounded-full pointer-events-none -z-10"></div>
        <div className="absolute bottom-1/4 -left-20 w-[600px] h-[600px] bg-indigo-600/5 blur-[200px] rounded-full pointer-events-none -z-10"></div>
      </main>

      {/* Modals */}
      <Modal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} title="ClimateTwin System Node">
          <div className="space-y-6">
              <div className="flex items-center gap-6 p-6 bg-white/5 rounded-3xl border border-white/5">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-3xl font-black">CT</div>
                <div className="space-y-1">
                    <h4 className="text-2xl font-bold">Main Console</h4>
                    <p className="text-sm text-blue-400 font-medium">Urban Resilience Intelligence</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-1">
                      <p className="text-[10px] font-bold text-white/40 uppercase">Access Level</p>
                      <p className="text-sm font-bold flex items-center gap-2"><Shield size={14} className="text-emerald-400"/> Operational</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-1">
                      <p className="text-[10px] font-bold text-white/40 uppercase">System Uptime</p>
                      <p className="text-sm font-bold flex items-center gap-2"><Activity size={14} className="text-blue-400"/> 99.98%</p>
                  </div>
              </div>
          </div>
      </Modal>

      <Modal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} title="System Control Hub">
          <div className="space-y-6">
              <div className="space-y-3">
                  <h4 className="text-xs font-bold text-white/40 uppercase tracking-widest ml-1">Visualization Settings</h4>
                  <div className="space-y-2">
                    {[
                        { icon: <Globe size={18}/>, label: 'High Fidelity Map Rendering', active: true },
                        { icon: <Activity size={18}/>, label: 'Real-time Telemetry Processing', active: true },
                        { icon: <Shield size={18}/>, label: 'Intrusion Detection Shield', active: false }
                    ].map((s, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 group">
                            <div className="flex items-center gap-3">
                                <span className={s.active ? 'text-blue-400' : 'text-white/40'}>{s.icon}</span>
                                <span className="text-sm font-medium">{s.label}</span>
                            </div>
                            <div className={`w-10 h-6 rounded-full transition-colors relative ${s.active ? 'bg-blue-600' : 'bg-white/10'}`}>
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${s.active ? 'right-1' : 'left-1'}`}></div>
                            </div>
                        </div>
                    ))}
                  </div>
              </div>
              <div className="pt-4 mt-4 border-t border-white/5">
                <button className="text-sm text-blue-400 hover:text-blue-300 font-bold transition-all underline underline-offset-4">Advanced Developer Config</button>
              </div>
          </div>
      </Modal>

    </div>
  );
}

export default App;
