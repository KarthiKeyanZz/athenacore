import { Shield, Bell, Activity, WifiOff } from 'lucide-react';
import { useStore } from '../state/store';

export default function Navbar() {
  const isConnected = useStore(state => state.isConnected);

  return (
    <nav className="glass-panel py-4 px-6 mb-6 flex justify-between items-center z-10 sticky top-0">
      <div className="flex items-center space-x-3 text-primary">
        <Shield size={32} />
        <h1 className="text-2xl font-bold tracking-tight text-white">Athena<span className="text-primary italic">Core</span></h1>
      </div>
      <div className="flex items-center space-x-6">
        <div className={`flex items-center space-x-2 cursor-pointer transition ${isConnected ? 'text-secondary' : 'text-danger'}`}>
          {isConnected ? <Activity size={20} /> : <WifiOff size={20} />}
          <span className="font-semibold text-sm">
            {isConnected ? 'Live' : 'Reconnecting...'}
          </span>
          <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-secondary animate-pulse' : 'bg-danger animate-pulse'}`}></span>
        </div>
        <div className="relative cursor-pointer text-gray-400 hover:text-white transition">
          <Bell size={24} />
          <span className="absolute -top-1 -right-1 bg-danger w-3 h-3 rounded-full border-2 border-surface animate-pulse"></span>
        </div>
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-secondary overflow-hidden border-2 border-white/20 shadow-md">
           {/* Placeholder Avatar */}
        </div>
      </div>
    </nav>
  );
}
