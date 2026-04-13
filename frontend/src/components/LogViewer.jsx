import { useStore } from '../state/store';
import { Terminal, Copy } from 'lucide-react';

export default function LogViewer() {
    const logs = useStore(state => state.logs);

    return (
        <div className="glass-panel overflow-hidden flex flex-col h-full border-t-[3px] border-t-primary">
            <div className="p-4 border-b border-white/5 bg-surface/50 flex justify-between items-center">
                <h2 className="text-lg font-bold text-white mb-0 flex items-center gap-2">
                    <Terminal className="text-primary" size={20} />
                    Live Packet Stream
                </h2>
                <div className="flex items-center space-x-3">
                    <span className="text-xs text-gray-500 font-mono">{logs.length} packets</span>
                    <div className="flex space-x-2">
                        <div className="h-3 w-3 rounded-full bg-danger"></div>
                        <div className="h-3 w-3 rounded-full bg-warning"></div>
                        <div className="h-3 w-3 rounded-full bg-secondary"></div>
                    </div>
                </div>
            </div>

            <div className="bg-[#0D1117] flex-grow p-4 overflow-y-auto font-mono text-xs text-gray-300">
                {logs.length === 0 ? (
                    <div className="text-gray-500 h-full flex items-center justify-center italic">
                        Waiting for log stream...
                    </div>
                ) : (
                    <div className="space-y-1">
                        {logs.map((log, idx) => (
                            <div key={idx} className="flex hover:bg-white/5 p-1 rounded transition group">
                                <span className="text-gray-500 w-20 flex-shrink-0">
                                    {new Date(log.received_at).toLocaleTimeString()}
                                </span>
                                <span className="text-blue-400 w-14 flex-shrink-0">
                                    [{log.protocol || 'TCP'}]
                                </span>
                                <span className="text-green-400 flex-shrink-0 w-36">
                                    {log.source_ip || '?.?.?.?'}
                                </span>
                                <span className="text-gray-500 flex-shrink-0 w-6">→</span>
                                <span className="flex-grow truncate">
                                    {log.destination_ip || '?.?.?.?'}:{log.port || '?'}
                                </span>
                                <span className="text-yellow-500/70 w-16 text-right flex-shrink-0">
                                    {log.payload_size ? `${log.payload_size}B` : ''}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
