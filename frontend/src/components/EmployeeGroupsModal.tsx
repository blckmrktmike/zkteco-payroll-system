import { useState, useEffect } from 'react';
import axios from 'axios';
import { X, Plus, Trash2, Users } from 'lucide-react';

const API_URL = 'http://localhost:3000/api';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export default function EmployeeGroupsModal({ isOpen, onClose }: Props) {
    const [groups, setGroups] = useState([]);
    const [newGroupName, setNewGroupName] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) fetchGroups();
    }, [isOpen]);

    const fetchGroups = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${API_URL}/groups`);
            setGroups(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newGroupName.trim()) return;

        try {
            await axios.post(`${API_URL}/groups`, { name: newGroupName });
            setNewGroupName('');
            fetchGroups();
        } catch (err) {
            console.error(err);
            alert('Failed to create group');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure? This will not delete employees, just unassign them.')) return;
        try {
            await axios.delete(`${API_URL}/groups/${id}`);
            fetchGroups();
        } catch (err) {
            console.error(err);
            alert('Failed to delete group');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <Users size={18} className="text-brand-600" />
                        Manage Groups
                    </h3>
                    <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-4 space-y-4">
                    {/* Create Form */}
                    <form onSubmit={handleCreate} className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Enter new group name..."
                            className="flex-1 p-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                            value={newGroupName}
                            onChange={(e) => setNewGroupName(e.target.value)}
                        />
                        <button type="submit" className="bg-brand-600 text-white p-2 rounded-xl hover:bg-brand-700 transition-colors">
                            <Plus size={20} />
                        </button>
                    </form>

                    {/* List */}
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                        {loading ? (
                            <p className="text-center text-xs text-slate-400 py-4">Loading groups...</p>
                        ) : groups.length === 0 ? (
                            <p className="text-center text-xs text-slate-400 py-4">No groups found.</p>
                        ) : (
                            groups.map((group: any) => (
                                <div key={group.id} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-xl group hover:border-slate-200 transition-colors">
                                    <div className="flex-1">
                                        <p className="font-medium text-slate-900 text-sm">{group.name}</p>
                                        <p className="text-xs text-slate-500">{group._count?.employees || 0} employees</p>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(group.id)}
                                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
