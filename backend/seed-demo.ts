import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting seed...');

    // 1. Create Companies
    const techCorp = await prisma.company.create({
        data: { name: 'Tech Solutions Inc.', address: '123 Innovation Dr, Tech City' }
    });
    const retailCo = await prisma.company.create({
        data: { name: 'Retail Giants Ltd.', address: '456 Market St, Commerce Town' }
    });
    console.log('✅ Companies created');

    // 2. Create Departments
    const devDept = await prisma.department.create({
        data: { name: 'Engineering', companyId: techCorp.id }
    });
    const opsDept = await prisma.department.create({
        data: { name: 'Operations', companyId: retailCo.id }
    });
    const mgmtDept = await prisma.department.create({
        data: { name: 'Management', companyId: techCorp.id }
    });
    console.log('✅ Departments created');

    // 3. Create Work Schedules
    const regularSched = await prisma.workSchedule.create({
        data: {
            name: 'Regular 9-5',
            startTime: '09:00',
            endTime: '17:00',
            days: 'Mon,Tue,Wed,Thu,Fri'
        }
    });
    const shiftSched = await prisma.workSchedule.create({
        data: {
            name: 'Shift A (Mon-Sat)',
            startTime: '08:00',
            endTime: '16:00',
            days: 'Mon,Tue,Wed,Thu,Fri,Sat'
        }
    });
    console.log('✅ Work Schedules created');

    // 4. Create Payroll Profiles
    const monthlyProfile = await prisma.payrollProfile.create({
        data: {
            name: 'Standard Regular',
            rateType: 'MONTHLY',
            basicRate: 25000,
            allowances: JSON.stringify([{ name: "Rice", amount: 2000 }, { name: "Clothing", amount: 500 }])
        }
    });
    const dailyProfile = await prisma.payrollProfile.create({
        data: {
            name: 'Daily Contract',
            rateType: 'DAILY',
            basicRate: 850,
            allowances: JSON.stringify([{ name: "Cola", amount: 100 }])
        }
    });
    console.log('✅ Payroll Profiles created');

    // 5. Create Overtime Profiles
    const standardOT = await prisma.overtimeProfile.create({
        data: {
            name: 'Standard OT',
            regularMultiplier: 1.25,
            restDayMultiplier: 1.30,
            holidayMultiplier: 2.00
        }
    });
    const specialOT = await prisma.overtimeProfile.create({
        data: {
            name: 'Premium OT',
            regularMultiplier: 1.50,
            restDayMultiplier: 1.60,
            holidayMultiplier: 2.50
        }
    });
    console.log('✅ Overtime Profiles created');

    // 6. Create Employees
    await prisma.employee.create({
        data: {
            employeeNo: 'EMP-001',
            firstName: 'Alice',
            lastName: 'Engineer',
            position: 'Senior Dev',
            departmentId: devDept.id,
            rateType: 'MONTHLY',
            basicSalary: 45000,
            companyId: techCorp.id,
            workScheduleId: regularSched.id,
            payrollProfileId: monthlyProfile.id,
            overtimeProfileId: standardOT.id,
            employmentType: 'REGULAR',
            dateHired: new Date('2023-01-15'),
            sssNo: '123-456-7890',
            philHealthNo: '12-345678901-2',
            pagIbigNo: '1234-5678-9012',
            tinNo: '123-456-789-000',
            deviceUserId: '1001'
        }
    });

    await prisma.employee.create({
        data: {
            employeeNo: 'EMP-002',
            firstName: 'Bob',
            lastName: 'Builder',
            position: 'Staff',
            departmentId: opsDept.id,
            rateType: 'DAILY',
            basicSalary: 600,
            companyId: retailCo.id,
            workScheduleId: shiftSched.id,
            payrollProfileId: dailyProfile.id,
            overtimeProfileId: standardOT.id,
            employmentType: 'CONTRACTUAL',
            dateHired: new Date('2023-06-01'),
            deviceUserId: '1002'
        }
    });

    await prisma.employee.create({
        data: {
            employeeNo: 'EMP-003',
            firstName: 'Charlie',
            lastName: 'Manager',
            position: 'Project Manager',
            departmentId: mgmtDept.id,
            rateType: 'MONTHLY',
            basicSalary: 65000,
            companyId: techCorp.id,
            workScheduleId: regularSched.id,
            payrollProfileId: monthlyProfile.id,
            overtimeProfileId: specialOT.id,
            employmentType: 'REGULAR',
            dateHired: new Date('2022-11-20'),
            deviceUserId: '1003'
        }
    });

    console.log('✅ Employees created');
    console.log('🚀 Seeding completed!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
