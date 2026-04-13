import { useStore } from '../state/store';
import { AlertTriangle, Info, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

export default function ThreatTable() {
    const threats = useStore(state => state.threats);
    const [selectedThreat, setSelectedThreat] = useState(null);

    return (
        <div className="glass-panel overflow-hidden flex flex-col h-full">
            <div className="p-5 border-b border-white/5 flex justify-between items-center bg-surface/50">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <AlertTriangle className="text-warning" size={20} />
                    Active Threats
                </h2>
                <span className="bg-primary/20 text-primary text-xs font-bold px-3 py-1 rounded-full border border-primary/30">
                    {threats.length} detected
                </span>
            </div>

            <div className="overflow-y-auto flex-grow p-0">
                {threats.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                        <ShieldCheck size={48} className="text-secondary/50 mb-3" />
                        <p>No active threats detected. System is secure.</p>
                    </div>
                ) : (
                    <table className="w-full text-left text-sm text-gray-300">
                        <thead className="text-xs uppercase bg-surface/80 text-gray-400 sticky top-0">
                            <tr>
                                <th scope="col" className="px-6 py-4 font-semibold tracking-wider text-white">Threat Type</th>
                                <th scope="col" className="px-6 py-4 font-semibold tracking-wider text-white">Severity</th>
                                <th scope="col" className="px-6 py-4 font-semibold tracking-wider text-white">Score</th>
                                <th scope="col" className="px-6 py-4 font-semibold tracking-wider text-white">Source</th>
                                <th scope="col" className="px-6 py-4 font-semibold tracking-wider text-white text-right">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {threats.map((threat, idx) => (
                                <tr key={idx} className="hover:bg-white/5 transition-colors group">
                                    <td className="px-6 py-4 font-medium text-white flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                                            threat.severity === 'critical' ? 'bg-danger shadow-[0_0_8px_rgba(239,68,68,0.8)]' :
                                            threat.severity === 'high' ? 'bg-warning shadow-[0_0_8px_rgba(245,158,11,0.8)]' :
                                            'bg-blue-400'}`}>
                                        </div>
                                        {threat.threat_type}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider
                                            ${threat.severity === 'critical' ? 'bg-danger/20 text-danger border border-danger/30' :
                                              threat.severity === 'high' ? 'bg-warning/20 text-warning border border-warning/30' :
                                              'bg-blue-500/20 text-blue-400 border border-blue-500/30'}`}>
                                            {threat.severity}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-mono">
                                        {(threat.anomaly_score * 100).toFixed(1)}%
                                    </td>
                                    <td className="px-6 py-4 font-mono text-xs text-gray-400">
                                        {threat.source_ip}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => setSelectedThreat(selectedThreat === idx ? null : idx)}
                                            className="text-gray-400 hover:text-white transition group-hover:bg-white/10 p-2 rounded-lg">
                                            <Info size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Explanation modal */}
            {selectedThreat !== null && threats[selectedThreat]?.llm_explanation && (
                <div className="p-4 border-t border-white/10 bg-surface/80 max-h-40 overflow-y-auto">
                    <div className="flex justify-between items-start mb-2">
                        <h4 className="text-sm font-bold text-primary">AI Threat Analysis</h4>
                        <button onClick={() => setSelectedThreat(null)} className="text-gray-500 hover:text-white text-xs">✕</button>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-wrap">
                        {threats[selectedThreat].llm_explanation}
                    </p>
                </div>
            )}
        </div>
    );
}
