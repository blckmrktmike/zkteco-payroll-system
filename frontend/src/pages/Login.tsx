export default function Login() {
    return (
        <div className="flex h-screen items-center justify-center bg-slate-100">
            <div className="bg-white p-8 rounded-xl shadow-lg w-96 text-center">
                <h1 className="text-2xl font-bold mb-4">Login</h1>
                <p className="text-slate-500 mb-6">Access your dashboard</p>
                <div className="space-y-4">
                    <input className="w-full p-2 border rounded-lg" placeholder="Email" />
                    <input className="w-full p-2 border rounded-lg" type="password" placeholder="Password" />
                    <button className="w-full bg-brand-600 text-white py-2 rounded-lg font-bold">Sign In</button>
                </div>
            </div>
        </div>
    );
}
