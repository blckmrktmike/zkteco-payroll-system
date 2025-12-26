import { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle2, XCircle, Plus, Calendar, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:3000/api';

export default function Transactions() {
    const { role, currentUserId } = useAuth();
    const [requests, setRequests] = useState([]);
    const [showForm, setShowForm] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        employeeId: '',
        type: 'LEAVE',
        startDate: '',
        endDate: '',
        reason: ''
    });

    useEffect(() => {
        // Auto-select logged in user for Staff
        if (role === 'STAFF' && currentUserId) {
            setFormData(prev => ({ ...prev, employeeId: currentUserId }));
        }
    }, [role, currentUserId]);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const res = await axios.get(`${API_URL}/requests`);
            setRequests(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreate = async (e: any) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/requests`, formData);
            setShowForm(false);
            fetchRequests();
            alert('Request created!');
        } catch (err) {
            console.error(err);
            alert('Error creating request');
        }
    };

    const handleStatusUpdate = async (id: string, status: string) => {
        try {
            await axios.patch(`${API_URL}/requests/${id}/status`, { status });
            fetchRequests();
        } catch (err) {
            console.error(err);
        }
    };

    const filteredRequests = requests.filter((req: any) => {
        if (role === 'ADMIN') return true;
        if (role === 'STAFF') return req.employee?.id === currentUserId;
        return false;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Transactions & Requests</h2>
                    <p className="text-slate-500 text-sm">
                        {role === 'ADMIN' ? 'Manage incoming specific requests.' : 'View history and file new requests.'}
                    </p>
                </div>

                {/* Staff Only: File New Request */}
                {role === 'STAFF' && (
                    <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-brand-600 text-white px-5 py-2.5 rounded-xl hover:bg-brand-700 transition-colors shadow-lg shadow-brand-500/20 font-medium text-sm">
                        {showForm ? 'Cancel' : (
                            <>
                                <Plus size={18} />
                                <span>New Request</span>
                            </>
                        )}
                    </button>
                )}
            </div>

            {/* Create Form (Staff Only) */}
            {showForm && role === 'STAFF' && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-top-4">
                    <h3 className="font-bold text-slate-900 mb-4">File New Request</h3>
                    <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Auto-selected Employee for Staff */}
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-500 uppercase">Employee</label>
                            <input
                                type="text"
                                disabled
                                value="You"
                                className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-slate-100 text-slate-500"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-500 uppercase">Type</label>
                            <select
                                className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-slate-50"
                                value={formData.type}
                                onChange={e => setFormData({ ...formData, type: e.target.value })}
                            >
                                <option value="LEAVE">Leave</option>
                                <option value="OVERTIME">Overtime</option>
                                <option value="OFFICIAL_BUSINESS">Official Business</option>
                                <option value="CHANGE_SCHEDULE">Change Schedule</option>
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-500 uppercase">Start Date</label>
                            <input type="datetime-local" required className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-slate-50"
                                value={formData.startDate} onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-500 uppercase">End Date</label>
                            <input type="datetime-local" required className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-slate-50"
                                value={formData.endDate} onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                            />
                        </div>
                        <div className="md:col-span-2 space-y-1">
                            <label className="text-xs font-semibold text-slate-500 uppercase">Reason</label>
                            <textarea className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-slate-50" rows={2}
                                value={formData.reason} onChange={e => setFormData({ ...formData, reason: e.target.value })}
                            />
                        </div>
                        <div className="md:col-span-2 text-right">
                            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">Submit Request</button>
                        </div>
                    </form>
                </div>
            )}

            {/* List */}
            <div className="grid grid-cols-1 gap-4">
                {filteredRequests.map((req: any) => (
                    <div key={req.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${req.type === 'LEAVE' ? 'bg-rose-100 text-rose-600' :
                                req.type === 'OVERTIME' ? 'bg-amber-100 text-amber-600' :
                                    'bg-blue-100 text-blue-600'
                                }`}>
                                <FileText size={20} />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h4 className="font-bold text-slate-900">{req.type.replace('_', ' ')}</h4>
                                    {/* Show who filed it if Admin */}
                                    {role === 'ADMIN' && (
                                        <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                                            by {req.employee?.firstName}
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                                    <Calendar size={12} />
                                    <span>{format(new Date(req.startDate), 'MMM dd, HH:mm')} - {format(new Date(req.endDate), 'MMM dd, HH:mm')}</span>
                                </div>
                                <p className="text-sm text-slate-600 mt-2 italic bg-slate-50 p-2 rounded border border-slate-100">{req.reason}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 w-full md:w-auto mt-2 md:mt-0">
                            {/* Admin Actions */}
                            {role === 'ADMIN' && req.status === 'PENDING' ? (
                                <>
                                    <button onClick={() => handleStatusUpdate(req.id, 'APPROVED')} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-sm font-medium transition-colors border border-emerald-100">
                                        <CheckCircle2 size={16} /> Approve
                                    </button>
                                    <button onClick={() => handleStatusUpdate(req.id, 'REJECTED')} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg text-sm font-medium transition-colors border border-rose-100">
                                        <XCircle size={16} /> Reject
                                    </button>
                                </>
                            ) : (
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${req.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                    req.status === 'REJECTED' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                        'bg-slate-100 text-slate-500 border-slate-200'
                                    }`}>
                                    {req.status}
                                </span>
                            )}
                        </div>
                    </div>
                ))}

                {filteredRequests.length === 0 && (
                    <div className="text-center py-12 text-slate-400">No requests found.</div>
                )}
            </div>
        </div>
    );
}
