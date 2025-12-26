import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Filter, Search, Clock, User, ChevronRight, X, Edit2, Check } from 'lucide-react';
import { format, subDays, addDays, isSameDay, startOfDay } from 'date-fns';

const API_URL = 'http://localhost:3000/api';

export default function Attendance() {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [attendanceData, setAttendanceData] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchAttendance();
    }, [selectedDate]);

    const fetchAttendance = async () => {
        setLoading(true);
        try {
            const dateStr = format(selectedDate, 'yyyy-MM-dd');
            const res = await axios.get(`${API_URL}/attendance?date=${dateStr}`);
            setAttendanceData(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDateChange = (days: number) => {
        setSelectedDate(prev => addDays(prev, days));
    };

    // History Tab State
    const [activeTab, setActiveTab] = useState<'daily' | 'history'>('daily');
    const [employees, setEmployees] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
    const [historyMonth, setHistoryMonth] = useState(format(new Date(), 'yyyy-MM'));
    const [historyData, setHistoryData] = useState([]);

    useEffect(() => {
        if (activeTab === 'history') {
            fetchEmployees();
        }
    }, [activeTab]);

    useEffect(() => {
        if (selectedEmployee && historyMonth) {
            fetchEmployeeHistory();
        }
    }, [selectedEmployee, historyMonth]);

    const fetchEmployees = async () => {
        try {
            const res = await axios.get(`${API_URL}/employees`);
            setEmployees(res.data);
        } catch (e) { console.error(e); }
    };

    const fetchEmployeeHistory = async () => {
        try {
            const res = await axios.get(`${API_URL}/attendance/employee/${selectedEmployee.id}?month=${historyMonth}`);
            setHistoryData(res.data);
        } catch (e) { console.error(e); }
    };

    const [editingCell, setEditingCell] = useState<{ id: string, field: 'timeIn' | 'timeOut' } | null>(null);
    const [editValue, setEditValue] = useState('');
    const [isEditMode, setIsEditMode] = useState(false);

    const handleCellClick = (record: any, field: 'timeIn' | 'timeOut') => {
        if (!isEditMode) return;
        setEditingCell({ id: record.id, field });
        const val = record[field] ? new Date(record[field]).toISOString().slice(0, 16) : '';
        setEditValue(val);
    };

    const handleCellSave = async () => {
        if (!editingCell) return;

        try {
            // Optimistic update or just refresh
            await axios.put(`${API_URL}/attendance/${editingCell.id}`, {
                [editingCell.field]: editValue,
            });
            setEditingCell(null);
            fetchEmployeeHistory();
        } catch (e) { console.error(e); }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleCellSave();
        if (e.key === 'Escape') setEditingCell(null);
    };

    // Search State
    const [dailySearch, setDailySearch] = useState('');
    const [employeeSearch, setEmployeeSearch] = useState('');

    const filteredDailyData = attendanceData.filter((record: any) =>
        record.name.toLowerCase().includes(dailySearch.toLowerCase()) ||
        record.department.toLowerCase().includes(dailySearch.toLowerCase())
    );

    const filteredEmployees = employees.filter((emp: any) =>
        `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(employeeSearch.toLowerCase()) ||
        emp.position?.toLowerCase().includes(employeeSearch.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header / Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div className="flex gap-4">
                    <button
                        onClick={() => setActiveTab('daily')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'daily' ? 'bg-brand-50 text-brand-600' : 'text-slate-500 hover:bg-slate-50'
                            }`}
                    >
                        <Clock size={18} /> Daily Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'history' ? 'bg-brand-50 text-brand-600' : 'text-slate-500 hover:bg-slate-50'
                            }`}
                    >
                        <User size={18} /> Employee History
                    </button>
                </div>

                {activeTab === 'daily' && (
                    <div className="flex items-center gap-3 bg-white p-1 rounded-xl border border-slate-200 shadow-sm self-start sm:self-auto">
                        <button
                            onClick={() => handleDateChange(-1)}
                            className="px-3 py-1.5 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-medium"
                        >
                            Prev
                        </button>
                        <div className="flex items-center gap-2 px-2">
                            <Calendar size={16} className="text-brand-600" />
                            <span className="text-sm font-semibold text-slate-700">{format(selectedDate, 'MMM dd, yyyy')}</span>
                        </div>
                        <button
                            onClick={() => handleDateChange(1)}
                            disabled={isSameDay(selectedDate, new Date())}
                            className="px-3 py-1.5 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>

            {/* Daily View */}
            {activeTab === 'daily' && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                <input
                                    type="text"
                                    placeholder="Search employee or department..."
                                    className="pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-brand-500/20 outline-none w-64"
                                    value={dailySearch}
                                    onChange={(e) => setDailySearch(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-3">Employee</th>
                                    <th className="px-6 py-3">Department</th>
                                    <th className="px-6 py-3">Time In</th>
                                    <th className="px-6 py-3">Time Out</th>
                                    <th className="px-6 py-3">Hours</th>
                                    <th className="px-6 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading ? (
                                    <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400 text-sm">Loading attendance...</td></tr>
                                ) : filteredDailyData.length === 0 ? (
                                    <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400 text-sm">No records found.</td></tr>
                                ) : (
                                    filteredDailyData.map((record: any) => (
                                        <tr key={record.id} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="px-6 py-4 font-medium text-slate-900">{record.name}</td>
                                            <td className="px-6 py-4 text-sm text-slate-500">{record.department}</td>
                                            <td className="px-6 py-4">
                                                {record.timeIn ? (
                                                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100 text-slate-700">
                                                        <Clock size={12} />
                                                        <span className="font-mono text-xs">{format(new Date(record.timeIn), 'hh:mm a')}</span>
                                                    </div>
                                                ) : <span className="text-slate-300 text-sm">-</span>}
                                            </td>
                                            <td className="px-6 py-4">
                                                {record.timeOut ? (
                                                    <span className="font-mono text-xs text-slate-600">{format(new Date(record.timeOut), 'hh:mm a')}</span>
                                                ) : <span className="text-slate-300 text-sm">-</span>}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium text-slate-700">
                                                {record.hoursWorked ? `${record.hoursWorked.toFixed(1)}h` : '-'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${record.status === 'PRESENT' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                                    record.status === 'LATE' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                                        'bg-rose-50 text-rose-700 border-rose-100'
                                                    }`}>
                                                    {record.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* History View */}
            {activeTab === 'history' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Employee List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden h-[600px] flex flex-col">
                        <div className="p-4 border-b border-slate-100 flex flex-col gap-3">
                            <h3 className="font-semibold text-slate-900">Employees</h3>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                <input
                                    type="text"
                                    placeholder="Search name..."
                                    className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-brand-500/20 outline-none"
                                    value={employeeSearch}
                                    onChange={(e) => setEmployeeSearch(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="overflow-y-auto flex-1 p-2 space-y-1">
                            {filteredEmployees.map((emp: any) => (
                                <button
                                    key={emp.id}
                                    onClick={() => setSelectedEmployee(emp)}
                                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-colors text-left ${selectedEmployee?.id === emp.id
                                        ? 'bg-brand-50 border border-brand-100'
                                        : 'hover:bg-slate-50 border border-transparent'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                                            {emp.firstName[0]}{emp.lastName[0]}
                                        </div>
                                        <div>
                                            <p className={`text-sm font-medium ${selectedEmployee?.id === emp.id ? 'text-brand-700' : 'text-slate-900'}`}>
                                                {emp.firstName} {emp.lastName}
                                            </p>
                                            <p className="text-xs text-slate-500">{emp.position}</p>
                                        </div>
                                    </div>
                                    <ChevronRight size={16} className={`text-slate-400 ${selectedEmployee?.id === emp.id ? 'text-brand-500' : ''}`} />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Detail View */}
                    <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden h-[600px] flex flex-col">
                        {selectedEmployee ? (
                            <>
                                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600">
                                            {selectedEmployee.firstName[0]}{selectedEmployee.lastName[0]}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900">{selectedEmployee.firstName} {selectedEmployee.lastName}</h3>
                                            <p className="text-xs text-slate-500">{selectedEmployee.department?.name || 'No Department'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => setIsEditMode(!isEditMode)}
                                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${isEditMode
                                                ? 'bg-brand-600 text-white shadow-sm ring-2 ring-brand-600 ring-offset-1'
                                                : 'text-slate-600 hover:bg-slate-100 border border-slate-200'
                                                }`}
                                        >
                                            {isEditMode ? (
                                                <> <Check size={14} /> Done Editing </>
                                            ) : (
                                                <> <Edit2 size={14} /> Enable Editing </>
                                            )}
                                        </button>
                                        <input
                                            type="month"
                                            value={historyMonth}
                                            onChange={(e) => setHistoryMonth(e.target.value)}
                                            className="text-sm border-slate-200 rounded-lg"
                                        />
                                    </div>
                                </div>

                                <div className="overflow-y-auto flex-1">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold sticky top-0">
                                            <tr>
                                                <th className="px-6 py-3">Date</th>
                                                <th className="px-6 py-3">Time In</th>
                                                <th className="px-6 py-3">Time Out</th>
                                                <th className="px-6 py-3">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {historyData.length === 0 ? (
                                                <tr><td colSpan={4} className="p-8 text-center text-slate-400">No records for this month.</td></tr>
                                            ) : (
                                                historyData.map((record: any) => (
                                                    <tr key={record.id} className="hover:bg-slate-50">
                                                        <td className="px-6 py-3 font-medium text-slate-700">
                                                            {format(new Date(record.date), 'MMM dd, yyyy (EEE)')}
                                                        </td>
                                                        <td
                                                            className={`px-6 py-3 font-mono text-xs text-slate-600 transition-colors border border-transparent 
                                                                ${isEditMode ? 'cursor-pointer hover:bg-white hover:border-brand-200 hover:shadow-sm' : ''}
                                                                ${editingCell?.id === record.id && editingCell?.field === 'timeIn' ? 'bg-white ring-2 ring-brand-500/20' : ''}
                                                            `}
                                                            onClick={() => handleCellClick(record, 'timeIn')}
                                                        >
                                                            {editingCell?.id === record.id && editingCell?.field === 'timeIn' ? (
                                                                <input
                                                                    autoFocus
                                                                    type="datetime-local"
                                                                    className="w-full text-xs p-1 border-brand-300 rounded focus:ring-2 focus:ring-brand-500/20"
                                                                    value={editValue}
                                                                    onChange={e => setEditValue(e.target.value)}
                                                                    onBlur={handleCellSave}
                                                                    onKeyDown={handleKeyDown}
                                                                    onClick={e => e.stopPropagation()}
                                                                />
                                                            ) : (
                                                                record.timeIn ? format(new Date(record.timeIn), 'hh:mm a') : '-'
                                                            )}
                                                        </td>
                                                        <td
                                                            className={`px-6 py-3 font-mono text-xs text-slate-600 transition-colors border border-transparent 
                                                                ${isEditMode ? 'cursor-pointer hover:bg-white hover:border-brand-200 hover:shadow-sm' : ''}
                                                                ${editingCell?.id === record.id && editingCell?.field === 'timeOut' ? 'bg-white ring-2 ring-brand-500/20' : ''}
                                                            `}
                                                            onClick={() => handleCellClick(record, 'timeOut')}
                                                        >
                                                            {editingCell?.id === record.id && editingCell?.field === 'timeOut' ? (
                                                                <input
                                                                    autoFocus
                                                                    type="datetime-local"
                                                                    className="w-full text-xs p-1 border-brand-300 rounded focus:ring-2 focus:ring-brand-500/20"
                                                                    value={editValue}
                                                                    onChange={e => setEditValue(e.target.value)}
                                                                    onBlur={handleCellSave}
                                                                    onKeyDown={handleKeyDown}
                                                                    onClick={e => e.stopPropagation()}
                                                                />
                                                            ) : (
                                                                record.timeOut ? format(new Date(record.timeOut), 'hh:mm a') : '-'
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-3">
                                                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase ${record.status === 'LATE' || record.status === 'ABSENT' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
                                                                }`}>
                                                                {record.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                                <User size={48} className="mb-4 opacity-20" />
                                <p>Select an employee to view history</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

