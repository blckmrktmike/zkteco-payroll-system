"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const time_service_1 = require("./src/services/time.service");
const payroll_service_1 = require("./src/services/payroll.service");
const client_1 = __importDefault(require("./src/prisma/client"));
const date_fns_1 = require("date-fns");
async function main() {
    console.log('🧪 Testing Payroll Calculation...');
    const emp = await client_1.default.employee.findUnique({ where: { employeeNo: 'T001' } });
    if (!emp)
        throw new Error('Test employee not found');
    // 1. Process Time for Dec 1 - 15
    const startDate = new Date('2025-12-01');
    for (let i = 0; i < 15; i++) {
        await (0, time_service_1.processLogsForEmployee)(emp.id, (0, date_fns_1.addDays)(startDate, i));
    }
    console.log('✅ Time entries processed.');
    // 2. Generate Payroll
    const payroll = await (0, payroll_service_1.generatePayroll)(emp.id, new Date('2025-12-01'), new Date('2025-12-15'));
    console.log('💰 Payroll Result:');
    console.log(JSON.stringify(payroll, null, 2));
}
main()
    .catch(console.error)
    .finally(() => client_1.default.$disconnect());
