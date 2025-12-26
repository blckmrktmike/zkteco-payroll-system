import { processLogsForEmployee } from './src/services/time.service';
import { generatePayroll } from './src/services/payroll.service';
import prisma from './src/prisma/client';
import { addDays } from 'date-fns';

async function main() {
    console.log('🧪 Testing Payroll Calculation...');

    const emp = await prisma.employee.findUnique({ where: { employeeNo: 'T001' } });
    if (!emp) throw new Error('Test employee not found');

    // 1. Process Time for Dec 1 - 15
    const startDate = new Date('2025-12-01');
    for (let i = 0; i < 15; i++) {
        await processLogsForEmployee(emp.id, addDays(startDate, i));
    }
    console.log('✅ Time entries processed.');

    // 2. Generate Payroll
    const payroll = await generatePayroll(emp.id, new Date('2025-12-01'), new Date('2025-12-15'));

    console.log('💰 Payroll Result:');
    console.log(JSON.stringify(payroll, null, 2));
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
