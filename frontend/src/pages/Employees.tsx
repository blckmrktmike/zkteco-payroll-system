import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Search, Filter, MoreHorizontal, Download, Upload, FileSpreadsheet } from 'lucide-react';
import { format } from 'date-fns';



const API_URL = 'http://localhost:3000/api';

export default function Employees() {
    const navigate = useNavigate();
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [importing, setImporting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [searchQuery, setSearchQuery] = useState('');

    const filteredEmployees = employees.filter((emp: any) =>
        emp.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.employeeNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.position?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.department?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const res = await axios.get(`${API_URL}/employees`);
            setEmployees(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadTemplate = () => {
        const headers = ['Employee ID', 'First Name', 'Last Name', 'Department', 'Position', 'Date Hired', 'Basic Rate', 'Rate Type'];
        const sampleRow = ['EMP001', 'John', 'Doe', 'IT', 'Developer', '2025-01-01', '50000', 'MONTHLY'];

        const csvContent = [
            headers.join(','),
            sampleRow.join(',')
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `employee_import_template.csv`;
        a.click();
    };

    const handleExport = () => {
        const headers = ['Employee No', 'First Name', 'Last Name', 'Department', 'Position', 'Date Hired', 'Status'];
        const csvContent = [
            headers.join(','),
            ...employees.map((emp: any) => [
                emp.employeeNo,
                emp.firstName,
                emp.lastName,
                emp.department?.name || '',
                emp.position || '',
                emp.dateHired ? format(new Date(emp.dateHired), 'yyyy-MM-dd') : '',
                'Active'
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `employees_${format(new Date(), 'yyyy-MM-dd')}.csv`;
        a.click();
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: any) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!confirm(`Import ${file.name}? This will add new employees.`)) return;

        const formData = new FormData();
        formData.append('file', file);

        setImporting(true);
        try {
            await axios.post(`${API_URL}/employees/import`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert('Import successful! Refreshing list...');
            fetchEmployees();
        } catch (err) {
            console.error(err);
            alert('Import failed. Please check the CSV format.');
        } finally {
            setImporting(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    return (
        <div className="space-y-6">


            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Employees</h2>
                    <p className="text-slate-500 text-sm">Manage your team members and their roles.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={handleDownloadTemplate} className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl hover:bg-slate-50 transition-colors font-medium text-sm">
                        <FileSpreadsheet size={18} />
                        <span className="hidden sm:inline">Template</span>
                    </button>
                    <button onClick={handleExport} className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl hover:bg-slate-50 transition-colors font-medium text-sm">
                        <Download size={18} />
                        <span className="hidden sm:inline">Export</span>
                    </button>
                    <button onClick={handleImportClick} disabled={importing} className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl hover:bg-slate-50 transition-colors font-medium text-sm disabled:opacity-50">
                        <Upload size={18} />
                        <span className="hidden sm:inline">{importing ? 'Importing...' : 'Import'}</span>
                    </button>
                    <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleFileChange} />

                    <button
                        onClick={() => navigate('/employees/new')}
                        className="flex items-center gap-2 bg-brand-600 text-white px-5 py-2.5 rounded-xl hover:bg-brand-700 transition-colors shadow-lg shadow-brand-500/20 font-medium text-sm"
                    >
                        <Plus size={18} />
                        <span>Add Employee</span>
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-50/50">
                    <div className="relative w-full sm:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name, ID, or position..."
                            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-sm"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-slate-900 text-sm font-medium transition-colors">
                        <Filter size={18} />
                        <span>Filters</span>
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4">Employee</th>
                                <th className="px-6 py-4">Status & Details</th>
                                <th className="px-6 py-4">Device Info</th>
                                <th className="px-6 py-4">Govt IDs</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400 text-sm">Loading employees...</td></tr>
                            ) : filteredEmployees.length === 0 ? (
                                <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400 text-sm">No employees found.</td></tr>
                            ) : (
                                filteredEmployees.map((emp: any) => (
                                    <tr
                                        key={emp.id}
                                        onClick={() => navigate(`/employees/${emp.id}`)}
                                        className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-slate-500 font-bold border-2 border-white shadow-sm">
                                                    {emp.firstName?.[0]}{emp.lastName?.[0]}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-slate-900 text-sm">{emp.firstName} {emp.lastName}</p>
                                                    <p className="text-xs text-slate-500">{emp.employeeNo || 'No ID'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-medium text-slate-800">{emp.position || 'N/A'}</p>
                                            <p className="text-xs text-slate-500 mt-0.5">{emp.department?.name || 'Unassigned'} • {emp.employmentType || 'Regular'}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 w-fit">ID: {emp.deviceUserId || '-'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-0.5 text-xs text-slate-500">
                                                <span className={emp.sssNo ? 'text-emerald-600' : 'text-slate-300'}>SSS</span>
                                                <span className={emp.philHealthNo ? 'text-emerald-600' : 'text-slate-300'}>PHIC</span>
                                                <span className={emp.pagIbigNo ? 'text-emerald-600' : 'text-slate-300'}>HDMF</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                                                <MoreHorizontal size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
