"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = __importDefault(require("./src/prisma/client"));
const date_fns_1 = require("date-fns");
async function main() {
    console.log('🌱 Seeding Verification Data (5 Employees)...');
    // 1. Clean Slate (Order matters for FKs)
    console.log('🧹 Clearing old data...');
    await client_1.default.payroll.deleteMany({});
    await client_1.default.timeEntry.deleteMany({});
    await client_1.default.attendanceLog.deleteMany({});
    await client_1.default.request.deleteMany({});
    await client_1.default.employee.deleteMany({});
    // 2. Define Employees
    const employeesData = [
        { id: 'T001', name: 'Alice Perfect', role: 'Manager', salary: 50000, shift: ['08:00', '17:00'] },
        { id: 'T002', name: 'Bob Late', role: 'Developer', salary: 30000, shift: ['09:00', '18:00'] },
        { id: 'T003', name: 'Charlie Overtime', role: 'Designer', salary: 35000, shift: ['08:00', '17:00'] },
        { id: 'T004', name: 'Diana Mixed', role: 'Support', salary: 20000, shift: ['08:00', '17:00'] },
        { id: 'T005', name: 'Eve Absent', role: 'Intern', salary: 15000, shift: ['08:00', '17:00'] },
    ];
    const employees = [];
    for (const d of employeesData) {
        const [firstName, lastName] = d.name.split(' ');
        const emp = await client_1.default.employee.create({
            data: {
                employeeNo: d.id,
                firstName,
                lastName,
                position: d.role,
                basicSalary: d.salary,
                dateHired: new Date(),
                deviceUserId: d.id.replace('T00', ''), // 1, 2, 3...
                shiftStart: d.shift[0],
                shiftEnd: d.shift[1]
            }
        });
        employees.push(emp);
        console.log(`Created: ${d.name} (${d.role})`);
    }
    // 3. Generate Logs (Dec 1 - Dec 15)
    const startDate = new Date('2025-12-01');
    const logs = [];
    for (let i = 0; i < 15; i++) {
        const currentDate = (0, date_fns_1.addDays)(startDate, i);
        const dayOfWeek = currentDate.getDay(); // 0=Sun, 6=Sat
        // Skip weekends for simplicity, or make T003 work weekends
        if (dayOfWeek === 0 || dayOfWeek === 6)
            continue;
        for (const emp of employees) {
            let inTime = emp.shiftStart;
            let outTime = emp.shiftEnd;
            let skip = false;
            // Scenarios
            if (emp.employeeNo === 'T001') {
                // Perfect: Exact times
            }
            else if (emp.employeeNo === 'T002') {
                // Late: Always 30 mins late relative to their shift
                // Bob's shift is 9-6. 
                // Let's make him come at 09:30
                inTime = '09:30';
                outTime = '18:00';
            }
            else if (emp.employeeNo === 'T003') {
                // Overtime: Always stays 2 hours late
                outTime = '19:00';
            }
            else if (emp.employeeNo === 'T004') {
                // Mixed: Random
                const rand = Math.random();
                if (rand > 0.6)
                    inTime = '08:45'; // Late
                if (rand < 0.3)
                    outTime = '16:00'; // Early out
            }
            else if (emp.employeeNo === 'T005') {
                // Absent: 50% chance
                if (Math.random() > 0.5)
                    skip = true;
            }
            if (!skip) {
                const [inH, inM] = inTime.split(':').map(Number);
                const [outH, outM] = outTime.split(':').map(Number);
                // Add CheckIn
                logs.push({
                    employeeId: emp.id,
                    deviceUserId: emp.deviceUserId,
                    timestamp: (0, date_fns_1.set)(currentDate, { hours: inH, minutes: inM }),
                    state: 1,
                    type: 'CheckIn'
                });
                // Add CheckOut
                logs.push({
                    employeeId: emp.id,
                    deviceUserId: emp.deviceUserId,
                    timestamp: (0, date_fns_1.set)(currentDate, { hours: outH, minutes: outM }),
                    state: 0,
                    type: 'CheckOut'
                });
            }
        }
    }
    // Bulk insert logs
    await client_1.default.attendanceLog.createMany({ data: logs });
    console.log(`✅ Generated ${logs.length} attendance logs.`);
    console.log('Ready to test Payroll!');
}
main()
    .catch(e => console.error(e))
    .finally(async () => await client_1.default.$disconnect());
