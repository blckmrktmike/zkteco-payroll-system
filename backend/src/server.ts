import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Important for ADMS POST
app.use(express.text({ type: '*/*' })); // CRITICAL: ZKTeco devices send plain text (tab-separated)

// Temporary debug logging for device connection
app.use((req, res, next) => {
    const clientIp = req.ip || req.socket.remoteAddress;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} from ${clientIp}`);
    next();
});

// Health Check
app.get('/', (req, res) => {
    res.send('Payroll & Attendance API is running');
});

import authRoutes from './routes/auth.routes';
import employeeRoutes from './routes/employee.routes';
import payrollRoutes from './routes/payroll.routes';
import requestRoutes from './routes/request.routes';
import configRoutes from './routes/config.routes';

app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/requests', requestRoutes);

import departmentRoutes from './routes/department.routes';
app.use('/api/departments', departmentRoutes);

import attendanceRoutes from './routes/attendance.routes';
app.use('/api/attendance', attendanceRoutes);
app.use('/api/config', configRoutes);

import uploadRoutes from './routes/upload.routes';
app.use('/api/upload', uploadRoutes);

import path from 'path';
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

import deviceRoutes from './routes/device.routes';

// Alias for common ZK paths
app.use('/iclock', deviceRoutes);
app.use('/api/device', deviceRoutes);
app.use('/api/device/adms', deviceRoutes); // Extra alias mentioned in requirements

// Export for Vercel
export default app;

// Always listen to ensure process stays alive
// Force bind to 0.0.0.0 for IPv4 visibility
const server = app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT} (0.0.0.0)`);
});

process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
    });
});

process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION:', err);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('UNHANDLED REJECTION at:', promise, 'reason:', reason);
});
