import { useState } from 'react';
import { logAPI } from '../services/api';
import { Rocket, Server, Database, ShieldOff } from 'lucide-react';

export default function SimulationPanel() {
    const [loading, setLoading] = useState(false);
    
    const triggerAttack = async (type) => {
        setLoading(true);
        let payload = {};
        
        // Construct mock structured log
        if (type === 'ddos') {
            payload = { source_ip: '192.168.1.100', destination_ip: '10.0.0.1', port: 80, protocol: 'TCP', payload_size: 25000, request_data: { method: 'GET' }};
        } else if (type === 'sql') {
            payload = { source_ip: '203.0.113.45', destination_ip: '10.0.0.5', port: 443, protocol: 'HTTPS', payload_size: 500, request_data: { query: 'SELECT * FROM users WHERE id = 1 OR 1=1--' }};
        } else {
            payload = { source_ip: '10.0.0.99', destination_ip: '10.0.0.1', port: 3389, protocol: 'RDP', payload_size: 1500, request_data: { user: 'admin', tries: 50 }};
        }
        
        try {
            await logAPI.ingestMockAttack(payload);
            // This just sends to queue; the websocket will receive the threat & log
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };
    
    return (
        <div className="glass-panel p-5 h-full">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Rocket className="text-purple-400" size={20} />
                    Attack Simulator
                </h2>
            </div>
            
            <div className="space-y-4">
                <p className="text-sm text-gray-400 mb-4">Trigger synthetic cyber-attacks to test AthenaCore pipeline.</p>
                
                <button 
                    onClick={() => triggerAttack('ddos')}
                    disabled={loading}
                    className="w-full flex items-center justify-between p-4 rounded-lg bg-surface hover:bg-surface/80 border border-white/5 hover:border-purple-500/30 transition group">
                    <div className="flex items-center gap-3 text-white">
                        <Server className="text-blue-400 group-hover:scale-110 transition" size={20} />
                        <span className="font-medium">Volumetric DDoS</span>
                    </div>
                    <span className="text-xs font-mono text-gray-500 bg-black/50 px-2 py-1 rounded">TCP/25MB</span>
                </button>
                
                <button 
                    onClick={() => triggerAttack('sql')}
                    disabled={loading}
                    className="w-full flex items-center justify-between p-4 rounded-lg bg-surface hover:bg-surface/80 border border-white/5 hover:border-purple-500/30 transition group">
                    <div className="flex items-center gap-3 text-white">
                        <Database className="text-danger group-hover:scale-110 transition" size={20} />
                        <span className="font-medium">SQL Injection</span>
                    </div>
                    <span className="text-xs font-mono text-gray-500 bg-black/50 px-2 py-1 rounded">HTTPS/DB</span>
                </button>

                <button 
                    onClick={() => triggerAttack('brute')}
                    disabled={loading}
                    className="w-full flex items-center justify-between p-4 rounded-lg bg-surface hover:bg-surface/80 border border-white/5 hover:border-purple-500/30 transition group">
                    <div className="flex items-center gap-3 text-white">
                        <ShieldOff className="text-warning group-hover:scale-110 transition" size={20} />
                        <span className="font-medium">RDP Brute Force</span>
                    </div>
                    <span className="text-xs font-mono text-gray-500 bg-black/50 px-2 py-1 rounded">RDP/3389</span>
                </button>
            </div>
        </div>
    )
}
