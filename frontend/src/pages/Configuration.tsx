import { useState, useEffect } from 'react';
import { Building2, Calendar, CreditCard, Plus, Trash2, Clock, FileText, Smartphone } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';

const API_URL = 'http://localhost:3000/api';

export default function Configuration() {
    const [activeTab, setActiveTab] = useState<'company' | 'department' | 'schedule' | 'payroll' | 'overtime' | 'logs'>('company');
    const [companies, setCompanies] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [schedules, setSchedules] = useState([]);
    const [profiles, setProfiles] = useState([]);
    const [overtimeProfiles, setOvertimeProfiles] = useState([]);
    const [auditLogs, setAuditLogs] = useState([]);
    const [loading, setLoading] = useState(false);

    // Form States
    const [newCompany, setNewCompany] = useState({ name: '', address: '' });
    const [newDepartment, setNewDepartment] = useState({ name: '', companyId: '' });
    const [newSchedule, setNewSchedule] = useState({ name: '', startTime: '08:00', endTime: '17:00', days: 'Mon,Tue,Wed,Thu,Fri' });
    const [newProfile, setNewProfile] = useState({ name: '', rateType: 'MONTHLY', basicRate: 0 });
    const [newOvertime, setNewOvertime] = useState({ name: '', regularMultiplier: 1.25, restDayMultiplier: 1.30, holidayMultiplier: 2.00 });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [c, d, s, p, o, l] = await Promise.all([
                axios.get(`${API_URL}/config/companies`),
                axios.get(`${API_URL}/departments`),
                axios.get(`${API_URL}/config/schedules`),
                axios.get(`${API_URL}/config/profiles`),
                axios.get(`${API_URL}/config/overtime-profiles`),
                axios.get(`${API_URL}/audit-logs`)
            ]);
            setCompanies(c.data);
            setDepartments(d.data);
            setSchedules(s.data);
            setProfiles(p.data);
            setOvertimeProfiles(o.data);
            setAuditLogs(l.data);
        } catch (err) { console.error(err); }
        setLoading(false);
    };

    const handleCreate = async (type: string) => {
        try {
            if (type === 'company') {
                await axios.post(`${API_URL}/config/companies`, newCompany);
                setNewCompany({ name: '', address: '' });
            } else if (type === 'department') {
                if (!newDepartment.companyId) return alert('Select a company');
                await axios.post(`${API_URL}/departments`, newDepartment);
                setNewDepartment({ name: '', companyId: '' });
            } else if (type === 'schedule') {
                await axios.post(`${API_URL}/config/schedules`, newSchedule);
                setNewSchedule({ name: '', startTime: '08:00', endTime: '17:00', days: 'Mon,Tue,Wed,Thu,Fri' });
            } else if (type === 'payroll') {
                await axios.post(`${API_URL}/config/profiles`, newProfile);
                setNewProfile({ name: '', rateType: 'MONTHLY', basicRate: 0 });
            } else {
                await axios.post(`${API_URL}/config/overtime-profiles`, newOvertime);
                setNewOvertime({ name: '', regularMultiplier: 1.25, restDayMultiplier: 1.30, holidayMultiplier: 2.00 });
            }
            fetchData();
        } catch (err) { alert('Failed to create'); }
    };

    const handleDelete = async (type: string, id: string) => {
        if (!confirm('Are you sure?')) return;
        try {
            let endpoint = '';
            if (type === 'company') endpoint = 'config/companies';
            else if (type === 'department') endpoint = 'departments';
            else if (type === 'schedule') endpoint = 'config/schedules';
            else if (type === 'payroll') endpoint = 'config/profiles';
            else endpoint = 'config/overtime-profiles';

            await axios.delete(`${API_URL}/${endpoint}/${id}`);
            fetchData();
        } catch (err) { alert('Failed to delete'); }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">System Configuration</h2>

            {/* Tabs */}
            <div className="flex space-x-1 border-b border-slate-200 overflow-x-auto">
                <button onClick={() => setActiveTab('company')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'company' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><Building2 size={16} /> Companies</div>
                </button>
                <button onClick={() => setActiveTab('department')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'department' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><Building2 size={16} /> Departments</div>
                </button>
                <button onClick={() => setActiveTab('schedule')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'schedule' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><Calendar size={16} /> Work Schedules</div>
                </button>
                <button onClick={() => setActiveTab('payroll')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'payroll' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><CreditCard size={16} /> Payroll Profiles</div>
                </button>
                <button onClick={() => setActiveTab('overtime')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'overtime' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><Clock size={16} /> Overtime Profiles</div>
                </button>
                <button onClick={() => setActiveTab('logs')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'logs' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <div className="flex items-center gap-2"><FileText size={16} /> System Logs</div>
                </button>
            </div>

            {/* Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* List Section - Full width for logs */}
                <div className={`${activeTab === 'logs' ? 'lg:col-span-3' : 'lg:col-span-2'} space-y-4`}>

                    {activeTab === 'logs' && (
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                                    <tr>
                                        <th className="px-4 py-3">Date & Time</th>
                                        <th className="px-4 py-3">Action</th>
                                        <th className="px-4 py-3">User</th>
                                        <th className="px-4 py-3">Details</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {auditLogs.length === 0 ? (
                                        <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-400">No logs found.</td></tr>
                                    ) : (
                                        auditLogs.map((log: any) => {
                                            let details = {};
                                            try { details = JSON.parse(log.details); } catch (e) { }
                                            return (
                                                <tr key={log.id} className="hover:bg-slate-50">
                                                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                                                        {format(new Date(log.createdAt), 'yyyy-MM-dd HH:mm:ss')}
                                                    </td>
                                                    <td className="px-4 py-3 font-medium text-slate-900">
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800">
                                                            {log.action}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-slate-600">{log.userId || 'System'}</td>
                                                    <td className="px-4 py-3 text-slate-600 font-mono text-xs">
                                                        <pre className="whitespace-pre-wrap">{JSON.stringify(details, null, 2)}</pre>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'company' && companies.map((item: any) => (
                        <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
                            <div>
                                <h3 className="font-semibold text-slate-900">{item.name}</h3>
                                <p className="text-sm text-slate-500">{item.address || 'No address'}</p>
                            </div>
                            <button onClick={() => handleDelete('company', item.id)} className="text-red-400 hover:text-red-600"><Trash2 size={18} /></button>
                        </div>
                    ))}
                    {activeTab === 'department' && departments.map((item: any) => (
                        <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
                            <div>
                                <h3 className="font-semibold text-slate-900">{item.name}</h3>
                                <p className="text-sm text-slate-500">{item.company?.name || 'No Company'}</p>
                            </div>
                            <button onClick={() => handleDelete('department', item.id)} className="text-red-400 hover:text-red-600"><Trash2 size={18} /></button>
                        </div>
                    ))}
                    {activeTab === 'schedule' && schedules.map((item: any) => (
                        <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
                            <div>
                                <h3 className="font-semibold text-slate-900">{item.name}</h3>
                                <p className="text-sm text-slate-500">{item.days} ({item.startTime} - {item.endTime})</p>
                            </div>
                            <button onClick={() => handleDelete('schedule', item.id)} className="text-red-400 hover:text-red-600"><Trash2 size={18} /></button>
                        </div>
                    ))}
                    {activeTab === 'payroll' && profiles.map((item: any) => (
                        <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
                            <div>
                                <h3 className="font-semibold text-slate-900">{item.name}</h3>
                                <p className="text-sm text-slate-500">{item.rateType} - {item.basicRate}</p>
                            </div>
                            <button onClick={() => handleDelete('payroll', item.id)} className="text-red-400 hover:text-red-600"><Trash2 size={18} /></button>
                        </div>
                    ))}
                    {activeTab === 'overtime' && overtimeProfiles.map((item: any) => (
                        <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
                            <div>
                                <h3 className="font-semibold text-slate-900">{item.name}</h3>
                                <div className="flex gap-4 text-xs text-slate-500 mt-1">
                                    <span>Regular: <b>x{item.regularMultiplier}</b></span>
                                    <span>Rest Day: <b>x{item.restDayMultiplier}</b></span>
                                    <span>Holiday: <b>x{item.holidayMultiplier}</b></span>
                                </div>
                            </div>
                            <button onClick={() => handleDelete('overtime', item.id)} className="text-red-400 hover:text-red-600"><Trash2 size={18} /></button>
                        </div>
                    ))}

                    {((activeTab === 'company' && companies.length === 0) ||
                        (activeTab === 'department' && departments.length === 0) ||
                        (activeTab === 'schedule' && schedules.length === 0) ||
                        (activeTab === 'payroll' && profiles.length === 0) ||
                        (activeTab === 'overtime' && overtimeProfiles.length === 0)) && (
                            <p className="text-center text-slate-400 py-8 italic">No items found.</p>
                        )}
                </div>

                {/* Form Section */}
                {activeTab !== 'logs' && (
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 h-fit">
                        <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                            <Plus size={18} /> Add New
                        </h3>

                        {activeTab === 'company' && (
                            <div className="space-y-3">
                                <input className="w-full text-sm border-slate-200 rounded-lg" placeholder="Company Name" value={newCompany.name} onChange={e => setNewCompany({ ...newCompany, name: e.target.value })} />
                                <input className="w-full text-sm border-slate-200 rounded-lg" placeholder="Address" value={newCompany.address} onChange={e => setNewCompany({ ...newCompany, address: e.target.value })} />
                                <button onClick={() => handleCreate('company')} className="w-full bg-brand-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-brand-700">Save Company</button>
                            </div>
                        )}

                        {activeTab === 'department' && (
                            <div className="space-y-3">
                                <input className="w-full text-sm border-slate-200 rounded-lg" placeholder="Department Name" value={newDepartment.name} onChange={e => setNewDepartment({ ...newDepartment, name: e.target.value })} />
                                <select className="w-full text-sm border-slate-200 rounded-lg" value={newDepartment.companyId} onChange={e => setNewDepartment({ ...newDepartment, companyId: e.target.value })}>
                                    <option value="">Select Company</option>
                                    {companies.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                <button onClick={() => handleCreate('department')} className="w-full bg-brand-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-brand-700">Save Department</button>
                            </div>
                        )}

                        {activeTab === 'schedule' && (
                            <div className="space-y-3">
                                <input className="w-full text-sm border-slate-200 rounded-lg" placeholder="Schedule Name (e.g. Regular)" value={newSchedule.name} onChange={e => setNewSchedule({ ...newSchedule, name: e.target.value })} />
                                <div className="flex gap-2">
                                    <input type="time" className="w-full text-sm border-slate-200 rounded-lg" value={newSchedule.startTime} onChange={e => setNewSchedule({ ...newSchedule, startTime: e.target.value })} />
                                    <input type="time" className="w-full text-sm border-slate-200 rounded-lg" value={newSchedule.endTime} onChange={e => setNewSchedule({ ...newSchedule, endTime: e.target.value })} />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Work Days</label>
                                    <div className="flex flex-wrap gap-2">
                                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => {
                                            const isSelected = newSchedule.days.includes(day);
                                            return (
                                                <button
                                                    key={day}
                                                    onClick={() => {
                                                        const currentDays = newSchedule.days ? newSchedule.days.split(',') : [];
                                                        let updatedDays;
                                                        if (isSelected) {
                                                            updatedDays = currentDays.filter(d => d !== day);
                                                        } else {
                                                            updatedDays = [...currentDays, day];
                                                        }
                                                        // Sort days according to week order
                                                        const sorter = { 'Mon': 1, 'Tue': 2, 'Wed': 3, 'Thu': 4, 'Fri': 5, 'Sat': 6, 'Sun': 7 };
                                                        updatedDays.sort((a, b) => sorter[a] - sorter[b]);
                                                        setNewSchedule({ ...newSchedule, days: updatedDays.join(',') });
                                                    }}
                                                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${isSelected
                                                        ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                                                        : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                                        }`}
                                                >
                                                    {day}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                                <button onClick={() => handleCreate('schedule')} className="w-full bg-brand-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-brand-700">Save Schedule</button>
                            </div>
                        )}

                        {activeTab === 'payroll' && (
                            <div className="space-y-3">
                                <input className="w-full text-sm border-slate-200 rounded-lg" placeholder="Profile Name" value={newProfile.name} onChange={e => setNewProfile({ ...newProfile, name: e.target.value })} />
                                <select className="w-full text-sm border-slate-200 rounded-lg" value={newProfile.rateType} onChange={e => setNewProfile({ ...newProfile, rateType: e.target.value })}>
                                    <option value="MONTHLY">Monthly</option>
                                    <option value="DAILY">Daily</option>
                                </select>
                                <input type="number" className="w-full text-sm border-slate-200 rounded-lg" placeholder="Basic Rate" value={newProfile.basicRate} onChange={e => setNewProfile({ ...newProfile, basicRate: parseFloat(e.target.value) })} />
                                <button onClick={() => handleCreate('payroll')} className="w-full bg-brand-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-brand-700">Save Profile</button>
                            </div>
                        )}

                        {activeTab === 'overtime' && (
                            <div className="space-y-3">
                                <input className="w-full text-sm border-slate-200 rounded-lg" placeholder="Profile Name (e.g. Standard OT)" value={newOvertime.name} onChange={e => setNewOvertime({ ...newOvertime, name: e.target.value })} />

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500">Regular OT</label>
                                        <input type="number" step="0.01" className="w-full text-sm border-slate-200 rounded-lg" value={newOvertime.regularMultiplier} onChange={e => setNewOvertime({ ...newOvertime, regularMultiplier: parseFloat(e.target.value) })} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500">Rest Day OT</label>
                                        <input type="number" step="0.01" className="w-full text-sm border-slate-200 rounded-lg" value={newOvertime.restDayMultiplier} onChange={e => setNewOvertime({ ...newOvertime, restDayMultiplier: parseFloat(e.target.value) })} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500">Holiday OT</label>
                                        <input type="number" step="0.01" className="w-full text-sm border-slate-200 rounded-lg" value={newOvertime.holidayMultiplier} onChange={e => setNewOvertime({ ...newOvertime, holidayMultiplier: parseFloat(e.target.value) })} />
                                    </div>
                                </div>

                                <button onClick={() => handleCreate('overtime')} className="w-full bg-brand-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-brand-700">Save OT Profile</button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
