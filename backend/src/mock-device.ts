import axios from 'axios';
import moment from 'moment';

// Configuration
const SERVER_URL = 'http://localhost:3000/api/device/adms/cdata';
const DEVICE_SN = 'TEST_DEVICE_001';

console.log('🤖 ZKTeco MB10-VL Simulator Starting...');
console.log(`📡 Target: ${SERVER_URL}`);

// Handshake / Init
const initDevice = async () => {
    try {
        console.log('🔄 Attempting Handshake...');
        // Simulating the initial boot request where options are fetched
        await axios.get(`${SERVER_URL}?SN=${DEVICE_SN}&table=options`);
        console.log('✅ Handshake Successful. Device is Online.');
    } catch (err: any) {
        console.error('❌ Handshake Failed (Is the server running?):', err.message);
    }
};

const sendAttendance = async (userId: number | string, state: number = 1) => {
    const timestamp = moment().format('YYYY-MM-DD HH:mm:ss');

    // Construct strict ADMS payload
    // Stamp: Log time
    // OpStamp: Operation time (usually same)
    // 1=CheckIn, 0=CheckOut (Simplification, actual devices use various codes)
    const payload = `SN=${DEVICE_SN}&table=attlog&Stamp=${timestamp}&PIN=${userId}&Status=${state}&Verify=1`;

    try {
        const res = await axios.post(SERVER_URL, payload, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' } // Critical for ADMS
        });

        console.log(`[${timestamp}] 📤 Log Sent | User: ${userId} | Type: ${state === 1 ? 'IN' : 'OUT'} | Server: ${res.data}`);

        // Handle Server Commands (if any)
        if (res.data && res.data.startsWith('C:')) {
            console.log(`🔔 Received Command: ${res.data}`);
            // In a real simulator, we would parse and execute this (e.g. update user info)
        }

    } catch (err: any) {
        console.error(`[${timestamp}] ❌ Send Failed: ${err.message}`);
    }
};

// Start Simulation
const start = async () => {
    await initDevice();

    console.log('⏱️  Sending logs every 5 seconds...');
    setInterval(() => {
        const user = Math.floor(Math.random() * 5) + 1; // User IDs 1-5
        const state = Math.random() > 0.5 ? 1 : 0;
        sendAttendance(user, state);
    }, 5000);
};

start();
