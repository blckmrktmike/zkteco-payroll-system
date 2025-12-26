import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Clock, Banknote, FileBarChart, Settings, Smartphone, Bell, Menu } from 'lucide-react';
import clsx from 'clsx';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const SidebarItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => {
    const location = useLocation();
    const isActive = location.pathname.startsWith(to) && to !== '/' || location.pathname === to;

    return (
        <Link
            to={to}
            className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group mb-1",
                isActive
                    ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20 font-medium"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
            )}
        >
            <Icon size={20} className={clsx("transition-transform group-hover:scale-110", isActive ? "text-white" : "text-slate-500 group-hover:text-white")} />
            <span className="text-sm">{label}</span>
        </Link>
    );
};

export default function Layout() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const { role, setRole } = useAuth();

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">
            {/* Sidebar */}
            <aside className={clsx(
                "bg-slate-900 border-r border-slate-800 flex flex-col transition-all duration-300 ease-in-out z-20",
                sidebarOpen ? "w-64" : "w-20"
            )}>
                <div className="p-6 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-blue-600 flex items-center justify-center shadow-lg shadow-brand-500/20">
                        <span className="text-white font-bold text-lg">A</span>
                    </div>
                    {sidebarOpen && (
                        <div>
                            <h1 className="text-lg font-bold text-white tracking-tight">Antigravity</h1>
                            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Workspace</p>
                        </div>
                    )}
                </div>

                <div className="px-3 mb-6">
                    {sidebarOpen && <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Main Menu</p>}
                    <nav className="flex-1 space-y-1">
                        <SidebarItem to="/" icon={LayoutDashboard} label={sidebarOpen ? "Dashboard" : ""} />

                        {/* Admin Only Items */}
                        {role === 'ADMIN' && (
                            <>
                                <SidebarItem to="/employees" icon={Users} label={sidebarOpen ? "Employees" : ""} />
                                <SidebarItem to="/devices" icon={Smartphone} label={sidebarOpen ? "Devices" : ""} />
                            </>
                        )}

                        <SidebarItem to="/attendance" icon={Clock} label={sidebarOpen ? "Attendance" : ""} />
                        <SidebarItem to="/payroll" icon={Banknote} label={sidebarOpen ? "Payroll" : ""} />
                        <SidebarItem to="/transactions" icon={FileBarChart} label={sidebarOpen ? "Requests" : ""} />
                    </nav>
                </div>

                <div className="mt-auto p-4 border-t border-slate-800">
                    {role === 'ADMIN' && <SidebarItem to="/config" icon={Settings} label={sidebarOpen ? "Configuration" : ""} />}
                    {/* <SidebarItem to="/settings" icon={Settings} label={sidebarOpen ? "Settings" : ""} /> */}
                    {sidebarOpen && (
                        <div className="mt-4 flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs ring-2 ring-slate-900 ${role === 'ADMIN' ? 'bg-gradient-to-r from-purple-500 to-pink-500' : 'bg-gradient-to-r from-emerald-500 to-teal-500'}`}>
                                {role === 'ADMIN' ? 'AD' : 'ST'}
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-sm font-medium text-white truncate">{role === 'ADMIN' ? 'Admin User' : 'Alice Perfect'}</p>
                                <p className="text-xs text-slate-500 truncate">{role}</p>
                            </div>
                        </div>
                    )}
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full relative overflow-hidden">
                <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between px-6 sticky top-0 z-10 shrink-0">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
                            <Menu size={20} />
                        </button>

                        {/* Role Simulator Switcher */}
                        <div className="hidden md:flex bg-slate-100 rounded-lg p-1 border border-slate-200">
                            <button
                                onClick={() => setRole('ADMIN')}
                                className={clsx("px-3 py-1.5 rounded-md text-xs font-bold transition-all", role === 'ADMIN' ? "bg-white text-brand-600 shadow-sm" : "text-slate-500 hover:text-brand-600")}
                            >
                                ADMIN View
                            </button>
                            <button
                                onClick={() => setRole('STAFF')}
                                className={clsx("px-3 py-1.5 rounded-md text-xs font-bold transition-all", role === 'STAFF' ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-emerald-600")}
                            >
                                STAFF View
                            </button>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-400 mr-2">
                            Simulating: <span className={role === 'ADMIN' ? "text-brand-600" : "text-emerald-600"}>{role}</span>
                        </span>
                        <button className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-full transition-all relative">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>
                    </div>
                </header>

                <div className="flex-1 overflow-auto p-6 md:p-8 scroll-smooth">
                    <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <Outlet />
                    </div>
                </div>
            </main>
        </div>
    );
}
