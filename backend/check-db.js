"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = __importDefault(require("./src/prisma/client"));
async function main() {
    console.log('Checking database connection...');
    try {
        const count = await client_1.default.attendanceLog.count();
        console.log(`Total Attendance Logs: ${count}`);
        const logs = await client_1.default.attendanceLog.findMany({
            take: 5,
            orderBy: { timestamp: 'desc' }
        });
        console.log('Recent Logs:', JSON.stringify(logs, null, 2));
    }
    catch (e) {
        console.error('DB Error:', e);
    }
    finally {
        await client_1.default.$disconnect();
    }
}
main();
