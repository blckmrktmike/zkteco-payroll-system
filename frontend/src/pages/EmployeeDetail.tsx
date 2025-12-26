import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Save, CreditCard, User, Briefcase, Fingerprint, Plus } from 'lucide-react';
import { format } from 'date-fns';


const API_URL = 'http://localhost:3000/api';

export default function EmployeeDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('personal');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Flattened state for easier form handling across tabs
    const [formData, setFormData] = useState<any>({
        photo: '',
        firstName: '', lastName: '', middleName: '',
        birthDate: '', sex: 'MALE', civilStatus: 'SINGLE', address: '', contactNumber: '',
        employeeNo: '', dateHired: '', employmentType: 'REGULAR', position: '', departmentId: '',
        companyId: '', workScheduleId: '', payrollProfileId: '', overtimeProfileId: '',
        rateType: 'MONTHLY', basicSalary: 0, allowance: 0,
        sssNo: '', philHealthNo: '', pagIbigNo: '', tinNo: '',
        deviceUserId: '', pin: '', cardNo: ''
    });

    const [departments, setDepartments] = useState([]);

    const [companies, setCompanies] = useState([]);
    const [schedules, setSchedules] = useState([]);
    const [profiles, setProfiles] = useState([]);
    const [overtimeProfiles, setOvertimeProfiles] = useState([]);

    useEffect(() => {
        if (id === 'new') {
            setLoading(false);
        } else {
            fetchEmployee();
        }
        fetchDepartments();

        fetchConfigs();
    }, [id]);

    const fetchConfigs = async () => {
        try {
            const [c, s, p, o] = await Promise.all([
                axios.get(`${API_URL}/config/companies`),
                axios.get(`${API_URL}/config/schedules`),
                axios.get(`${API_URL}/config/profiles`),
                axios.get(`${API_URL}/config/overtime-profiles`)
            ]);
            setCompanies(c.data);
            setSchedules(s.data);
            setProfiles(p.data);
            setOvertimeProfiles(o.data);
        } catch (e) { console.error(e); }
    };

    const fetchEmployee = async () => {
        try {
            const res = await axios.get(`${API_URL}/employees/${id}`);
            const data = res.data;

            // Map API response to form state
            setFormData({
                ...data,
                departmentId: data.departmentId || '',

                birthDate: data.birthDate ? format(new Date(data.birthDate), 'yyyy-MM-dd') : '',
                dateHired: data.dateHired ? format(new Date(data.dateHired), 'yyyy-MM-dd') : ''
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const res = await axios.get(`${API_URL}/departments`);
            setDepartments(res.data || []);
        } catch (e) { console.error(e) }
    };



    const handleSave = async () => {
        setSaving(true);
        try {
            if (id === 'new') {
                await axios.post(`${API_URL}/employees`, formData);
                alert('Employee created successfully!');
                navigate('/employees');
            } else {
                await axios.put(`${API_URL}/employees/${id}`, formData);
                alert('Employee saved successfully!');
            }
        } catch (err) {
            console.error(err);
            alert('Failed to save changes');
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (field: string, value: any) => {
        setFormData((prev: any) => ({ ...prev, [field]: value }));
    };

    if (loading) return <div className="p-8">Loading details...</div>;

    return (
        <div className="max-w-5xl mx-auto space-y-6 pb-20">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/employees')} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-500">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            {id === 'new' ? 'Add New Employee' : `${formData.firstName} ${formData.lastName}`}
                        </h1>
                        <p className="text-slate-500 text-sm">
                            {id === 'new' ? 'Complete the form below to create a new profile.' : 'Employee Management'}
                        </p>
                    </div>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20 font-medium text-sm disabled:opacity-70"
                >
                    <Save size={18} />
                    <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200">
                {[
                    { id: 'personal', label: 'Personal Info', icon: User },
                    { id: 'hr', label: 'HR & Account', icon: Briefcase },
                    { id: 'device', label: 'Device & Access', icon: Fingerprint },
                    { id: 'ids', label: 'Identifications', icon: CreditCard },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id
                            ? 'border-indigo-600 text-indigo-600'
                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                            }`}
                    >
                        <tab.icon size={18} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content Content - Form Fields */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">

                {/* Personal Info Tab */}
                {activeTab === 'personal' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-left-4">

                        {/* Photo Upload Section */}
                        <div className="md:col-span-2 flex items-center gap-6 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                            <div className="relative group">
                                <div className="w-24 h-24 rounded-full bg-slate-200 overflow-hidden border-2 border-white shadow-md flex items-center justify-center">
                                    {formData.photo ? (
                                        <img src={`http://localhost:3000${formData.photo}`} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        <User size={40} className="text-slate-400" />
                                    )}
                                </div>
                                <label className="absolute bottom-0 right-0 bg-white p-1.5 rounded-full shadow-sm cursor-pointer hover:bg-slate-50 border border-slate-200">
                                    <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                                        if (e.target.files?.[0]) {
                                            const file = e.target.files[0];
                                            const fd = new FormData();
                                            fd.append('photo', file);
                                            try {
                                                const res = await axios.post(`${API_URL}/upload`, fd, {
                                                    headers: { 'Content-Type': 'multipart/form-data' }
                                                });
                                                handleChange('photo', res.data.url);
                                            } catch (err) { alert('Upload failed'); }
                                        }
                                    }} />
                                    <div className="w-4 h-4 bg-brand-600 rounded-full flex items-center justify-center">
                                        <Plus size={10} className="text-white" />
                                    </div>
                                </label>
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900">Profile Photo</h3>
                                <p className="text-xs text-slate-500">Upload a professional photo.</p>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">First Name</label>
                            <input type="text" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.firstName} onChange={e => handleChange('firstName', e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Last Name</label>
                            <input type="text" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.lastName} onChange={e => handleChange('lastName', e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Middle Name</label>
                            <input type="text" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.middleName || ''} onChange={e => handleChange('middleName', e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Birthdate</label>
                            <input type="date" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.birthDate || ''} onChange={e => handleChange('birthDate', e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Sex</label>
                            <select className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.sex || 'MALE'} onChange={e => handleChange('sex', e.target.value)}>
                                <option value="MALE">Male</option>
                                <option value="FEMALE">Female</option>
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Civil Status</label>
                            <select className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.civilStatus || 'SINGLE'} onChange={e => handleChange('civilStatus', e.target.value)}>
                                <option value="SINGLE">Single</option>
                                <option value="MARRIED">Married</option>
                                <option value="WIDOWED">Widowed</option>
                            </select>
                        </div>
                        <div className="md:col-span-2 space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Address</label>
                            <input type="text" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.address || ''} onChange={e => handleChange('address', e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Contact Number</label>
                            <input type="text" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.contactNumber || ''} onChange={e => handleChange('contactNumber', e.target.value)} />
                        </div>
                    </div>
                )}

                {/* HR & Account Tab */}
                {activeTab === 'hr' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-left-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Employee No.</label>
                            <input type="text" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.employeeNo} onChange={e => handleChange('employeeNo', e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Date Hired</label>
                            <input type="date" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.dateHired} onChange={e => handleChange('dateHired', e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Position</label>
                            <input type="text" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.position} onChange={e => handleChange('position', e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Department</label>
                            <select className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.departmentId || ''} onChange={e => handleChange('departmentId', e.target.value)}>
                                <option value="">Select Department</option>
                                {departments
                                    .filter((d: any) => !formData.companyId || d.companyId === formData.companyId)
                                    .map((dept: any) => (
                                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                                    ))}
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Employment Type</label>
                            <select className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.employmentType || 'REGULAR'} onChange={e => handleChange('employmentType', e.target.value)}>
                                <option value="REGULAR">Regular</option>
                                <option value="PROBATIONARY">Probationary</option>
                                <option value="CONTRACTUAL">Contractual</option>
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Company</label>
                            <select className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.companyId || ''} onChange={e => handleChange('companyId', e.target.value)}>
                                <option value="">Select Company</option>
                                {companies.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Work Schedule</label>
                            <select className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.workScheduleId || ''} onChange={e => handleChange('workScheduleId', e.target.value)}>
                                <option value="">Select Schedule</option>
                                {schedules.map((s: any) => <option key={s.id} value={s.id}>{s.name} ({s.startTime}-{s.endTime})</option>)}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Payroll Profile</label>
                            <select className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.payrollProfileId || ''} onChange={e => handleChange('payrollProfileId', e.target.value)}>
                                <option value="">Select Profile</option>
                                {profiles.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Overtime Profile</label>
                            <select className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.overtimeProfileId || ''} onChange={e => handleChange('overtimeProfileId', e.target.value)}>
                                <option value="">Select OT Profile</option>
                                {overtimeProfiles.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </div>
                        <hr className="md:col-span-2 border-slate-100 my-2" />
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Rate Type</label>
                            <select className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.rateType || 'MONTHLY'} onChange={e => handleChange('rateType', e.target.value)}>
                                <option value="MONTHLY">Monthly</option>
                                <option value="DAILY">Daily</option>
                                <option value="HOURLY">Hourly</option>
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Basic Rate</label>
                            <input type="number" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.basicSalary} onChange={e => handleChange('basicSalary', parseFloat(e.target.value))} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Allowances</label>
                            <input type="number" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50"
                                value={formData.allowance || 0} onChange={e => handleChange('allowance', parseFloat(e.target.value))} />
                        </div>
                    </div>
                )}

                {/* Device Tab */}
                {activeTab === 'device' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-left-4">
                        <div className="md:col-span-2 bg-amber-50 border border-amber-100 p-4 rounded-xl text-amber-800 text-sm mb-4">
                            <strong>Note:</strong> These credentials map directly to the ZKTeco MB10-VL device. Ensure the Device User ID matches the ID enrolled on the machine.
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Device User ID (Required for Bio)</label>
                            <input type="text" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50 font-mono"
                                value={formData.deviceUserId || ''} onChange={e => handleChange('deviceUserId', e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Card No (RFID)</label>
                            <input type="text" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50 font-mono"
                                value={formData.cardNo || ''} onChange={e => handleChange('cardNo', e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">PIN</label>
                            <input type="text" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50 font-mono"
                                value={formData.pin || ''} onChange={e => handleChange('pin', e.target.value)} />
                        </div>
                    </div>
                )}

                {/* IDs Tab */}
                {activeTab === 'ids' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-left-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">SSS No.</label>
                            <input type="text" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50 font-mono"
                                value={formData.sssNo || ''} onChange={e => handleChange('sssNo', e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">PhilHealth No.</label>
                            <input type="text" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50 font-mono"
                                value={formData.philHealthNo || ''} onChange={e => handleChange('philHealthNo', e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Pag-IBIG No.</label>
                            <input type="text" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50 font-mono"
                                value={formData.pagIbigNo || ''} onChange={e => handleChange('pagIbigNo', e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">TIN No.</label>
                            <input type="text" className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50 font-mono"
                                value={formData.tinNo || ''} onChange={e => handleChange('tinNo', e.target.value)} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
