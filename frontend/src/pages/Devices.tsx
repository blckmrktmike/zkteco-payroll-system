import { useState, useEffect } from 'react';
import { Server, Activity, Wifi, RefreshCw, Smartphone, Plus, Send } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';

const API_URL = 'http://localhost:3000/api';

export default function Devices() {
    const [logs, setLogs] = useState([]);
    const [devices, setDevices] = useState([]);
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
    const [loading, setLoading] = useState(false);
    const [showAdd, setShowAdd] = useState(false);
    const [newDevice, setNewDevice] = useState({ sn: '', name: '', ipAddress: '' });

    const fetchLogs = async () => {
        try {
            const res = await axios.get(`${API_URL}/device/logs`);
            setLogs(res.data);
            setLastUpdated(new Date());
        } catch (err) { console.error(err); }
    };

    const fetchDevices = async () => {
        try {
            console.log('Fetching devices from', `${API_URL}/device`);
            const res = await axios.get(`${API_URL}/device`);
            console.log('Devices fetched:', res.data);
            setDevices(res.data);
        } catch (err) {
            console.error('Fetch devices failed:', err);
        }
    };

    useEffect(() => {
        fetchLogs();
        fetchDevices();
        const interval = setInterval(() => { fetchLogs(); fetchDevices(); }, 3000);
        return () => clearInterval(interval);
    }, []);

    const handleSync = async (deviceId: string) => {
        if (!confirm('This will overwrite users on the device. Proceed?')) return;
        try {
            const res = await axios.post(`${API_URL}/device/sync`, { deviceId });
            alert(res.data.message);
        } catch (err) {
            alert('Sync failed');
            console.error(err);
        }
    };

    const handleAddDevice = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/device`, newDevice);
            setShowAdd(false);
            setNewDevice({ sn: '', name: '', ipAddress: '' });
            fetchDevices();
        } catch (err) {
            alert('Failed to add device');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Device Manager</h2>
                    <p className="text-slate-500 text-sm">Network status and raw biometrics logs.</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 bg-brand-600 text-white px-4 py-2 rounded-xl hover:bg-brand-700 transition-colors text-sm font-medium">
                        <Plus size={18} />
                        Add Device
                    </button>
                    <button className="p-2 text-slate-400 hover:text-brand-600 transition-colors bg-white border border-slate-200 rounded-lg">
                        <RefreshCw size={18} />
                    </button>
                </div>
            </div>

            {/* Add Device Form */}
            {showAdd && (
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm animate-in slide-in-from-top-2">
                    <form onSubmit={handleAddDevice} className="flex gap-4 items-end">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Device Name</label>
                            <input type="text" placeholder="Front Door" required className="block w-full text-sm border-slate-200 rounded-lg" value={newDevice.name} onChange={e => setNewDevice({ ...newDevice, name: e.target.value })} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Serial Number (SN)</label>
                            <input type="text" placeholder="CJ55..." required className="block w-full text-sm border-slate-200 rounded-lg font-mono" value={newDevice.sn} onChange={e => setNewDevice({ ...newDevice, sn: e.target.value })} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">IP Address (Optional)</label>
                            <input type="text" placeholder="192.168..." className="block w-full text-sm border-slate-200 rounded-lg font-mono" value={newDevice.ipAddress} onChange={e => setNewDevice({ ...newDevice, ipAddress: e.target.value })} />
                        </div>
                        <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm">Save</button>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <div className="p-2 bg-brand-50 rounded-lg text-brand-600">
                                <Wifi size={20} />
                            </div>
                            Connected Terminals
                        </h3>
                        <div className="space-y-4">
                            {devices.length === 0 ? (
                                <p className="text-center text-slate-400 py-8">No devices configured.</p>
                            ) : devices.map((device: any) => (
                                <div key={device.id} className="flex items-center justify-between p-5 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-brand-300 hover:shadow-md transition-all group">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${device.status === 'ONLINE' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                            <Server size={24} />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-slate-900">{device.name}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-xs font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">{device.ipAddress || 'Unknown IP'}</span>
                                                <span className="text-xs text-slate-400">SN: {device.sn}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <div className="text-right hidden sm:block">
                                            <p className={`text-xs font-semibold ${device.status === 'ONLINE' ? 'text-emerald-600' : 'text-slate-500'}`}>{device.status}</p>
                                            <p className="text-[10px] text-slate-400">
                                                {device.lastSeen ? `Seen ${format(new Date(device.lastSeen), 'HH:mm:ss')}` : 'Never'}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleSync(device.id)}
                                            className="px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-lg hover:bg-indigo-100 transition-colors flex items-center gap-1"
                                            title="Upload Employees to Device"
                                        >
                                            <Send size={12} /> Sync Users
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div>
                    <div className="bg-slate-950 text-slate-300 p-5 rounded-2xl shadow-xl h-[600px] flex flex-col font-mono text-xs border border-slate-800">
                        <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
                            <div className="flex items-center gap-2 text-emerald-400">
                                <Activity size={14} />
                                <span className="font-bold tracking-wider">LIVE_LOGS</span>
                            </div>
                            <div className="text-[10px] text-slate-600">PORT: 3000</div>
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-2 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent pr-2 font-mono">
                            {logs.length === 0 ? (
                                <p className="text-slate-600 italic">Waiting for incoming packets...</p>
                            ) : (
                                logs.map((log: any) => (
                                    <div key={log.id} className="text-xs border-l-2 border-slate-800 pl-2 py-0.5 hover:bg-slate-900/50 transition-colors">
                                        <span className="text-blue-400">[{format(new Date(log.timestamp), 'HH:mm:ss')}]</span>{' '}
                                        <span className="text-slate-400">{log.device?.name || 'UNK_DEV'}</span> :{' '}
                                        <span className={log.state === 1 ? "text-emerald-400" : "text-amber-400"}>
                                            User <span className="text-white font-bold">{log.deviceUserId}</span>{' '}
                                            {log.state === 1 ? 'CHECK IN' : 'CHECK OUT'}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-600 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                                Live Stream Active
                            </div>
                            <span>Last update: {format(lastUpdated, 'HH:mm:ss')}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
