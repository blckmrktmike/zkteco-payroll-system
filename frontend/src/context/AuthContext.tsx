import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import axios from 'axios';

type Role = 'ADMIN' | 'STAFF';

interface AuthContextType {
    role: Role;
    setRole: (role: Role) => void;
    currentUserId: string;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [role, setRole] = useState<Role>('ADMIN');
    const [currentUserId, setCurrentUserId] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Mock Login: Fetch Alice T001 as the default "Staff" user
        const fetchAlice = async () => {
            try {
                const res = await axios.get('http://localhost:3000/api/employees');
                const alice = res.data.find((e: any) => e.firstName === 'Alice'); // T001
                if (alice) setCurrentUserId(alice.id);
            } catch (err) {
                console.error('Failed to fetch mock user', err);
            } finally {
                setLoading(false);
            }
        };
        fetchAlice();
    }, []);

    return (
        <AuthContext.Provider value={{ role, setRole, currentUserId, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
