import React, { useRef, useState, useEffect, Suspense, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Stars, Float, Text, MeshDistortMaterial, MeshWobbleMaterial, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { getClimateData } from '../services/api';

const LegendItem = ({ color, label }) => (
    <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${color} shadow-lg shadow-current/20`}></div>
        <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">{label}</span>
    </div>
);

const ControlButton = ({ label, active, onClick }) => (
    <button 
      onClick={onClick}
      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${active ? 'bg-white text-black shadow-lg shadow-white/20' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}
    >
        {label}
    </button>
);

const RiskPoint = ({ position, risk, label, showLabel }) => {
  const meshRef = useRef();
  
  const colors = {
    HIGH: '#ef4444',
    MEDIUM: '#f59e0b',
    LOW: '#10b981'
  };

  useFrame((state) => {
    if (meshRef.current) {
        meshRef.current.rotation.y += 0.01;
    }
  });

  return (
    <group position={position}>
      {showLabel && (
        <Text
          position={[0, 1.5, 0]}
          fontSize={0.3}
          color="white"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/outfit/v11/QGYsz_X72zVVOT_6DeXNcIs.woff2"
        >
          {label}
        </Text>
      )}
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.5, 32, 32]} />
        <MeshDistortMaterial
          color={colors[risk] || colors.LOW}
          speed={2}
          distort={0.4}
          radius={1}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]}>
        <circleGeometry args={[0.8, 32]} />
        <meshBasicMaterial color={colors[risk]} transparent opacity={0.2} />
      </mesh>
    </group>
  );
};

// Use city as a seed for consistent but unique architecture
const CityArchitecture = ({ citySeed }) => {
    const buildings = useMemo(() => {
        // Simple deterministic random based on string seed
        let seed = citySeed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        let rand = () => {
            const x = Math.sin(seed++) * 10000;
            return x - Math.floor(x);
        };

        return Array.from({ length: 45 }).map((_, i) => ({
            position: [
                (rand() - 0.5) * 45,
                0,
                (rand() - 0.5) * 45
            ],
            scale: [
                1 + rand() * 2,
                rand() * 10 + 2,
                1 + rand() * 2
            ],
            color: rand() > 0.82 ? '#3b82f6' : '#1e3a8a'
        }));
    }, [citySeed]);

    return (
        <group position={[0, -1, 0]}>
            {buildings.map((b, i) => (
                <mesh key={i} position={[b.position[0], b.scale[1]/2, b.position[2]]}>
                    <boxGeometry args={[b.scale[0], b.scale[1], b.scale[2]]} />
                    <meshStandardMaterial 
                        color={b.color} 
                        opacity={0.85} 
                        transparent 
                        metalness={0.8}
                        roughness={0.2}
                    />
                    <mesh position={[0, 0, 0]} >
                        <boxGeometry args={[b.scale[0]+0.15, b.scale[1]+0.15, b.scale[2]+0.15]} />
                        <meshBasicMaterial color="#ffffff" wireframe opacity={0.06} transparent />
                    </mesh>
                </mesh>
            ))}
        </group>
    );
};

const Landscape = () => {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.05, 0]} receiveShadow>
      <planeGeometry args={[150, 150]} />
      <meshStandardMaterial color="#020617" metalness={0.5} roughness={0.5} />
    </mesh>
  );
};

const CityGrid = () => {
    return (
        <gridHelper args={[150, 60, "#1e40af", "#0f172a"]} position={[0, -1, 0]} />
    );
};

const MapView = ({ city }) => {
  const [data, setData] = useState(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showZones, setShowZones] = useState(true);
  const [recalibrating, setRecalibrating] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setRecalibrating(true);
      const result = await getClimateData(city);
      if (result) setData(result);
      setTimeout(() => setRecalibrating(false), 800);
    };
    fetchData();
  }, [city]);

  return (
    <div className="h-full glass-card overflow-hidden relative group bg-slate-950/50">
      {/* Recalibration Overlay */}
      {recalibrating && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-3xl transition-all duration-700">
            <div className="w-24 h-24 rounded-full border-t-2 border-blue-500 animate-spin mb-6 shadow-2xl shadow-blue-500/20"></div>
            <div className="text-center space-y-2">
                <p className="text- blue-500 font-black text-xs uppercase tracking-[0.5em] animate-pulse">Recalibrating Geospatial Resolution</p>
                <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Synchronizing sensors for {city} Sector Index</p>
            </div>
        </div>
      )}

      <div className="absolute top-6 left-6 z-10 space-y-2 pointer-events-none">
        <h2 className="text-2xl font-bold">Digital Twin Viewer</h2>
        <div className="flex gap-2">
            <span className="bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">Sectors At Risk: 3</span>
            <span className="bg-blue-500/20 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">Sensor Health: 98%</span>
        </div>
      </div>

      <div className="absolute top-6 right-6 z-10 pointer-events-none text-right">
        <p className="text-white/40 text-xs font-bold uppercase tracking-tighter">Interactive Map</p>
        <p className="text-white font-mono text-sm tracking-widest">4D GEOSPATIAL FEED: {city.toUpperCase()}</p>
      </div>

      <div className="absolute bottom-6 left-6 z-10 glass-card bg-black/40 p-4 border-none backdrop-blur-md">
        <div className="flex items-center gap-6">
            <LegendItem color="bg-red-500" label="Critical Risk" />
            <LegendItem color="bg-yellow-500" label="Heightened" />
            <LegendItem color="bg-green-500" label="Stable" />
        </div>
      </div>

      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[20, 20, 20]} fov={45} />
        <OrbitControls 
            enablePan={false}
            autoRotate={autoRotate}
            autoRotateSpeed={0.3}
            maxPolarAngle={Math.PI / 2.1}
            minDistance={10}
            maxDistance={50}
        />
        
        <Stars radius={150} depth={60} count={6000} factor={6} saturation={0} fade speed={1.5} />
        <Environment preset="night" />
        
        <ambientLight intensity={1.5} />
        <pointLight position={[20, 20, 20]} intensity={8} castShadow />
        <spotLight position={[-20, 40, 20]} angle={0.15} penumbra={1} intensity={10} castShadow />
        <directionalLight position={[10, 20, 10]} intensity={3} color="#3b82f6" />
 
        <Suspense fallback={null}>
          <Float speed={2.5} rotationIntensity={0.6} floatIntensity={0.6}>
            <RiskPoint position={[0, 1, 0]} risk={data?.risk || 'LOW'} label={`${city} Core Node`} showLabel={showLabels} />
          </Float>
          
          {showZones && (
            <group>
                <RiskPoint position={[-15, 0.5, 10]} risk="HIGH" label="Energy Grid Alpha" showLabel={showLabels} />
                <RiskPoint position={[18, 0.5, -12]} risk="MEDIUM" label="Water Terminal B" showLabel={showLabels} />
                <RiskPoint position={[-10, 0.5, -20]} risk="LOW" label="Resilience Sector 4" showLabel={showLabels} />
            </group>
          )}
          
          <CityArchitecture citySeed={city} />
          <CityGrid />
          <Landscape />
        </Suspense>

        <ContactShadows resolution={1024} scale={50} blur={2.5} opacity={0.4} far={10} color="#000" />
      </Canvas>
      
      {/* Controls Overlay */}
      <div className="absolute bottom-6 right-6 z-10 flex flex-col gap-2">
            <ControlButton label="Rotate" active={autoRotate} onClick={() => setAutoRotate(!autoRotate)} />
            <ControlButton label="Sensors" active={showLabels} onClick={() => setShowLabels(!showLabels)} />
            <ControlButton label="Zones" active={showZones} onClick={() => setShowZones(!showZones)} />
      </div>
    </div>
  );
};

export default MapView;

