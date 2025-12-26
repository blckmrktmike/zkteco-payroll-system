import { PrismaClient } from '@prisma/client';
import { subDays, startOfDay, addHours, addMinutes } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding Attendance Logs...');

    const employees = await prisma.employee.findMany();

    if (employees.length === 0) {
        console.log('❌ No employees found. Run seed-demo.ts first.');
        return;
    }

    const today = startOfDay(new Date());

    // Generate logs for the last 5 days
    for (let i = 0; i < 5; i++) {
        const date = subDays(today, i);

        for (const emp of employees) {
            // Randomize attendance
            const rand = Math.random();

            // 10% Absent
            if (rand < 0.1) {
                await prisma.timeEntry.create({
                    data: {
                        employeeId: emp.id,
                        date: date,
                        status: 'ABSENT'
                    }
                });
                continue;
            }

            // 80% Present, 10% Late
            const isLate = rand > 0.9;
            const timeIn = addMinutes(addHours(date, 8), isLate ? Math.floor(Math.random() * 60) : 0); // 8:00 or 8:xx
            const timeOut = addHours(timeIn, 9); // 9 hours later (1 hr break)

            const lateMinutes = isLate ? (timeIn.getHours() * 60 + timeIn.getMinutes()) - (8 * 60) : 0;

            await prisma.timeEntry.create({
                data: {
                    employeeId: emp.id,
                    date: date,
                    timeIn: timeIn,
                    timeOut: timeOut,
                    status: isLate ? 'LATE' : 'PRESENT',
                    lateMinutes: Math.max(0, lateMinutes),
                    undertimeMinutes: 0,
                    overtimeMinutes: 0
                }
            });

            console.log(`Created log for ${emp.firstName} on ${date.toDateString()}`);
        }
    }

    console.log('✅ Attendance seeded!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
