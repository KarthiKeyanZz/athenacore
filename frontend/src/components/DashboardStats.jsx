import { useStore } from '../state/store';
import { ShieldAlert, Fingerprint, Activity, ServerCrash } from 'lucide-react';

export default function DashboardStats() {
    const stats = useStore(state => state.stats);

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <StatCard
                title="Critical Threats"
                value={stats.critical}
                icon={<ShieldAlert size={28} className="text-danger" />}
                color="border-danger/30 bg-danger/5"
            />
            <StatCard
                title="High Risk"
                value={stats.high}
                icon={<ServerCrash size={28} className="text-warning" />}
                color="border-warning/30 bg-warning/5"
            />
            <StatCard
                title="Medium Risk"
                value={stats.medium}
                icon={<Activity size={28} className="text-blue-400" />}
                color="border-blue-400/30 bg-blue-400/5"
            />
            <StatCard
                title="Low Anomalies"
                value={stats.low}
                icon={<Fingerprint size={28} className="text-secondary" />}
                color="border-secondary/30 bg-secondary/5"
            />
        </div>
    );
}

function StatCard({ title, value, icon, color }) {
    return (
        <div className={`glass-panel p-6 border-l-4 ${color} relative overflow-hidden group hover:-translate-y-1 transition duration-300`}>
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-gray-400 text-sm font-medium mb-1 uppercase tracking-wider">{title}</h3>
                    <div className="text-4xl font-extrabold text-white group-hover:scale-105 transition-transform duration-300">{value}</div>
                </div>
                <div className="p-3 bg-surface/80 rounded-lg shadow-sm border border-white/5">
                    {icon}
                </div>
            </div>
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-current opacity-[0.03] rounded-full blur-2xl group-hover:opacity-10 transition duration-500"></div>
        </div>
    )
}
