import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Play, Download, Loader2, DollarSign, Wallet, ArrowUpRight, Printer, X } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { useReactToPrint } from 'react-to-print';
import { exportToCSV } from '../utils/csvExport';

const API_URL = 'http://localhost:3000/api';

const PayslipModal = ({ payroll, onClose }: { payroll: any; onClose: () => void }) => {
    const componentRef = useRef(null);
    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
    } as any);

    if (!payroll) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
                    <h3 className="text-xl font-bold text-slate-900">Payslip Details</h3>
                    <div className="flex gap-2">
                        <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors font-medium text-sm">
                            <Printer size={18} /> Print
                        </button>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-500">
                            <X size={20} />
                        </button>
                    </div>
                </div>

                <div ref={componentRef} className="p-8 bg-white" id="printable-payslip">
                    {/* Header */}
                    <div className="text-center mb-8 pb-8 border-b border-slate-100">
                        <h1 className="text-2xl font-bold text-slate-900 uppercase tracking-widest">Antigravity Inc.</h1>
                        <p className="text-slate-500 text-sm">123 Business District, Tech City</p>
                        <div className="mt-4 inline-block bg-slate-50 px-4 py-1 rounded-full border border-slate-100">
                            <p className="text-sm font-medium text-slate-700">
                                Period: {format(new Date(payroll.periodStart), 'MMM dd, yyyy')} - {format(new Date(payroll.periodEnd), 'MMM dd, yyyy')}
                            </p>
                        </div>
                    </div>

                    {/* Employee Info */}
                    <div className="grid grid-cols-2 gap-8 mb-8">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Employee Name</p>
                            <p className="text-lg font-bold text-slate-900">{payroll.employee?.firstName} {payroll.employee?.lastName}</p>
                            <p className="text-sm text-slate-500">{payroll.employee?.department?.name || 'Engineering'}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Payroll ID</p>
                            <p className="text-lg font-mono text-slate-700">#{payroll.id.substring(0, 8).toUpperCase()}</p>
                            <p className="text-sm text-emerald-600 font-bold uppercase">{payroll.status}</p>
                        </div>
                    </div>

                    {/* Earnings & Deductions Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                        {/* Earnings */}
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                            <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Earnings
                            </h4>
                            <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Basic Pay</span>
                                    <span className="font-mono font-medium">₱{Number(payroll.basicPay).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Overtime</span>
                                    <span className="font-mono font-medium">₱{Number(payroll.overtimePay).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Night Diff</span>
                                    <span className="font-mono font-medium">₱{Number(payroll.nightDiffPay).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Holiday Pay</span>
                                    <span className="font-mono font-medium">₱{Number(payroll.holidayPay).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="pt-3 mt-3 border-t border-slate-200 flex justify-between font-bold text-slate-900">
                                    <span>Gross Pay</span>
                                    <span>₱{(Number(payroll.basicPay) + Number(payroll.overtimePay) + Number(payroll.nightDiffPay) + Number(payroll.holidayPay)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                            </div>
                        </div>

                        {/* Deductions */}
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                            <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-rose-500"></span> Deductions
                            </h4>
                            <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">SSS</span>
                                    <span className="font-mono font-medium text-rose-600">-₱{Number(payroll.sss).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">PhilHealth</span>
                                    <span className="font-mono font-medium text-rose-600">-₱{Number(payroll.philhealth).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Pag-IBIG</span>
                                    <span className="font-mono font-medium text-rose-600">-₱{Number(payroll.pagibig).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Withholding Tax</span>
                                    <span className="font-mono font-medium text-rose-600">-₱{Number(payroll.tax).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Late / Undertime</span>
                                    <span className="font-mono font-medium text-rose-600">-₱{(Number(payroll.lateDeduction) + Number(payroll.otherDeductions)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="pt-3 mt-3 border-t border-slate-200 flex justify-between font-bold text-slate-900">
                                    <span>Total Deductions</span>
                                    <span className="text-rose-600">-₱{(Number(payroll.sss) + Number(payroll.philhealth) + Number(payroll.pagibig) + Number(payroll.tax) + Number(payroll.lateDeduction) + Number(payroll.otherDeductions)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Net Pay */}
                    <div className="bg-indigo-600 p-6 rounded-2xl text-white flex items-center justify-between shadow-xl shadow-indigo-200">
                        <div>
                            <p className="text-indigo-200 font-medium mb-1">Total Net Pay</p>
                            <p className="text-xs opacity-70">Payment Release Date: {format(new Date(), 'MMM dd, yyyy')}</p>
                        </div>
                        <h2 className="text-4xl font-bold">₱{Number(payroll.netPay).toLocaleString(undefined, { minimumFractionDigits: 2 })}</h2>
                    </div>

                    <div className="mt-8 text-center">
                        <p className="text-xs text-slate-400 italic">This is a system generated payslip. Signature not required.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function Payroll() {
    const { role, currentUserId } = useAuth();
    const [generating, setGenerating] = useState(false);
    const [payrolls, setPayrolls] = useState([]);
    const [stats, setStats] = useState({ totalNet: 0, processed: 0 });
    const [selectedPayroll, setSelectedPayroll] = useState<any>(null);

    useEffect(() => {
        fetchPayrolls();
    }, [role, currentUserId]);

    const fetchPayrolls = async () => {
        try {
            const res = await axios.get(`${API_URL}/payroll`);
            let data = res.data;

            // Filter for Staff
            if (role === 'STAFF' && currentUserId) {
                data = data.filter((p: any) => p.employeeId === currentUserId);
            }

            setPayrolls(data);

            // Calc stats
            const total = data.reduce((acc: any, curr: any) => acc + Number(curr.netPay), 0);
            setStats({ totalNet: total, processed: data.length });
        } catch (err) {
            console.error(err);
        }
    };

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            // 1. Process Time
            await axios.post(`${API_URL}/payroll/process-time`);

            // 2. Generate Payroll (Current Period: Dec 1-15 for demo)
            await axios.post(`${API_URL}/payroll/generate`, {
                startDate: '2025-12-01',
                endDate: '2025-12-15'
            });

            // 3. Refresh
            await fetchPayrolls();
            alert('Payroll Generated Successfully!');
        } catch (err) {
            console.error(err);
            alert('Failed to generate payroll');
        } finally {
            setGenerating(false);
        }
    };
    const handleExport = () => {
        if (!payrolls || payrolls.length === 0) return;

        // Transform for export
        const data = payrolls.map((p: any) => ({
            'Payroll ID': p.id,
            'Employee': `${p.employee?.firstName} ${p.employee?.lastName}`,
            'Period Start': format(new Date(p.periodStart), 'yyyy-MM-dd'),
            'Period End': format(new Date(p.periodEnd), 'yyyy-MM-dd'),
            'Basic Pay': p.basicPay,
            'Overtime': p.overtimePay,
            'Deductions': Number(p.sss) + Number(p.philhealth) + Number(p.pagibig) + Number(p.tax) + Number(p.lateDeduction),
            'Net Pay': p.netPay,
            'Status': p.status
        }));

        exportToCSV(data, 'payroll_register_export');
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Payroll</h2>
                    <p className="text-slate-500 text-sm">{role === 'ADMIN' ? 'Automated salary computation and payslips.' : 'View your payslips and salary history.'}</p>
                </div>
                <div className="flex gap-3">
                    {role === 'ADMIN' && (
                        <>
                            <button
                                onClick={handleExport}
                                className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl hover:bg-slate-50 transition-colors font-medium text-sm"
                            >
                                <Download size={18} />
                                <span>Export CSV</span>
                            </button>
                            <button
                                onClick={handleGenerate}
                                disabled={generating}
                                className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20 font-medium text-sm disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {generating ? <Loader2 className="animate-spin" size={18} /> : <Play size={18} />}
                                <span>{generating ? 'Processing...' : 'Run Payroll'}</span>
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Summary Card */}
                <div className="md:col-span-3 lg:col-span-1 bg-gradient-to-br from-indigo-600 to-violet-700 p-6 rounded-2xl shadow-xl text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <DollarSign size={120} />
                    </div>

                    <h3 className="text-indigo-100 font-medium mb-1 relative z-10">Total Net Pay</h3>
                    <p className="text-4xl font-bold mb-6 relative z-10">₱{stats.totalNet.toLocaleString()}<span className="text-xl opacity-60">.00</span></p>

                    <div className="space-y-3 relative z-10">
                        <div className="flex justify-between items-center text-sm p-3 bg-white/10 rounded-xl backdrop-blur-sm">
                            <span className="text-indigo-100">Period</span>
                            <span className="font-semibold">Dec 01 - Dec 15</span>
                        </div>
                        <div className="flex justify-between items-center text-sm p-3 bg-white/10 rounded-xl backdrop-blur-sm">
                            <span className="text-indigo-100">Employees</span>
                            <span className="font-semibold">{stats.processed} Processed</span>
                        </div>
                    </div>
                </div>

                {/* History */}
                <div className="md:col-span-3 lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-slate-900">Recent Payroll Runs</h3>
                        <button className="text-brand-600 text-sm font-medium hover:underline">View All</button>
                    </div>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                        {payrolls.length === 0 ? (
                            <div className="text-center py-12 text-slate-400">No payrolls generated yet.</div>
                        ) : (
                            payrolls.map((run: any) => (
                                <div key={run.id} onClick={() => setSelectedPayroll(run)} className="flex items-center justify-between p-4 bg-slate-50 hover:bg-white hover:shadow-md hover:border-slate-200 border border-transparent rounded-xl transition-all group cursor-pointer">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                                            <Wallet size={20} />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-slate-900 text-sm group-hover:text-indigo-600 transition-colors">
                                                {run.employee?.firstName} {run.employee?.lastName}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {format(new Date(run.periodStart), 'MMM dd')} - {format(new Date(run.periodEnd), 'MMM dd')}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <span className="font-mono font-medium text-slate-700 hidden sm:block">₱{Number(run.netPay).toLocaleString()}</span>
                                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 uppercase tracking-wide">
                                            {run.status}
                                        </span>
                                        <button className="p-2 text-slate-400 hover:text-indigo-600">
                                            <ArrowUpRight size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Payslip Modal */}
            {selectedPayroll && (
                <PayslipModal payroll={selectedPayroll} onClose={() => setSelectedPayroll(null)} />
            )}
        </div>
    );
}
