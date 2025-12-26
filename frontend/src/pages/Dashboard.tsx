import { Users, Clock, AlertCircle, CheckCircle, Calendar, Briefcase } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ title, value, subtext, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start justify-between">
        <div>
            <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
            <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
            <p className="text-xs text-gray-500 mt-2">{subtext}</p>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
            <Icon size={24} className="text-white" />
        </div>
    </div>
);

export default function Dashboard() {
    const { role } = useAuth();

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                {role === 'ADMIN' ? 'Company Overview' : 'My Dashboard'}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {role === 'ADMIN' ? (
                    /* ADMIN STATS */
                    <>
                        <StatCard
                            title="Total Employees"
                            value="124"
                            subtext="+4 this month"
                            icon={Users}
                            color="bg-blue-500"
                        />
                        <StatCard
                            title="Present Today"
                            value="98"
                            subtext="85% Attendance Rate"
                            icon={CheckCircle}
                            color="bg-green-500"
                        />
                        <StatCard
                            title="Late / Absent"
                            value="12"
                            subtext="Requires attention"
                            icon={AlertCircle}
                            color="bg-orange-500"
                        />
                        <StatCard
                            title="Pending Requests"
                            value="5"
                            subtext="Leaves & OT"
                            icon={Clock}
                            color="bg-purple-500"
                        />
                    </>
                ) : (
                    /* STAFF STATS */
                    <>
                        <StatCard
                            title="My Attendance"
                            value="100%"
                            subtext="December 2025"
                            icon={CheckCircle}
                            color="bg-emerald-500"
                        />
                        <StatCard
                            title="Total Late"
                            value="15m"
                            subtext="Deduction applied"
                            icon={AlertCircle}
                            color="bg-rose-500"
                        />
                        <StatCard
                            title="Available Leave"
                            value="12 Days"
                            subtext="Vacation & Sick"
                            icon={Briefcase}
                            color="bg-blue-500"
                        />
                        <StatCard
                            title="Next Holiday"
                            value="Dec 25"
                            subtext="Christmas Day"
                            icon={Calendar}
                            color="bg-indigo-500"
                        />
                    </>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">
                        {role === 'ADMIN' ? 'Recent Activity' : 'My Recent Logs'}
                    </h3>
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold">
                                        {role === 'ADMIN' ? 'JD' : 'You'}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">{role === 'ADMIN' ? 'John Doe' : 'Alice Perfect'}</p>
                                        <p className="text-xs text-gray-500">Timed out via Device 01</p>
                                    </div>
                                </div>
                                <span className="text-sm font-medium text-gray-600">05:30 PM</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="space-y-2">
                        {role === 'ADMIN' ? (
                            <>
                                <button className="w-full text-left px-4 py-3 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm font-medium transition-colors">
                                    Generate Payroll Report
                                </button>
                                <button className="w-full text-left px-4 py-3 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm font-medium transition-colors">
                                    Register New Device
                                </button>
                                <button className="w-full text-left px-4 py-3 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm font-medium transition-colors">
                                    Approve Pending Overtime
                                </button>
                            </>
                        ) : (
                            <>
                                <button className="w-full text-left px-4 py-3 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm font-medium transition-colors">
                                    File Leave Request
                                </button>
                                <button className="w-full text-left px-4 py-3 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm font-medium transition-colors">
                                    View Payslip History
                                </button>
                                <button className="w-full text-left px-4 py-3 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm font-medium transition-colors">
                                    Report Data Correction
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
