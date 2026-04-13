import { useEffect } from 'react';
import Navbar from '../components/Navbar';
import DashboardStats from '../components/DashboardStats';
import ThreatTable from '../components/ThreatTable';
import LogViewer from '../components/LogViewer';
import SimulationPanel from '../components/SimulationPanel';
import { connectWebSocket, disconnectWebSocket } from '../services/websocket';
import { useStore } from '../state/store';

export default function Home() {
    const latestExplanation = useStore(state => state.latestExplanation);

    useEffect(() => {
        connectWebSocket();
        return () => disconnectWebSocket();
    }, []);

    return (
        <div className="max-w-7xl mx-auto min-h-screen flex flex-col pb-6">
            <Navbar />

            <div className="flex-none">
                <DashboardStats />
            </div>

            <div className="flex-grow grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
                {/* Left Column - Threats & Logs */}
                <div className="lg:col-span-3 flex flex-col gap-6">
                    <div className="min-h-[300px]">
                        <ThreatTable />
                    </div>
                    <div className="h-64">
                        <LogViewer />
                    </div>
                </div>

                {/* Right Column - Simulator & Explanation */}
                <div className="lg:col-span-1 flex flex-col gap-6">
                    <SimulationPanel />
                    <div className="glass-panel p-5 bg-gradient-to-br from-surface to-surface/80 flex flex-col flex-grow">
                        <h3 className="font-bold text-white mb-2 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
                            Groq AI Analyst
                        </h3>
                        <p className="text-xs text-gray-400 font-mono mb-4 border-b border-white/5 pb-2">Model: LLaMA 3.3 70B</p>
                        <div className="flex-grow overflow-y-auto text-sm text-gray-300 leading-relaxed">
                            {latestExplanation ? (
                                <p className="whitespace-pre-wrap">{latestExplanation}</p>
                            ) : (
                                <p className="text-gray-500 italic text-center mt-8">
                                    Awaiting threat detection...<br />
                                    <span className="text-xs">Trigger a simulated attack to see AI analysis.</span>
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
