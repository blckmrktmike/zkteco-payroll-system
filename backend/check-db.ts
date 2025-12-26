import prisma from './src/prisma/client';

async function main() {
    console.log('Checking database connection...');
    try {
        const count = await prisma.attendanceLog.count();
        console.log(`Total Attendance Logs: ${count}`);

        const logs = await prisma.attendanceLog.findMany({
            take: 5,
            orderBy: { timestamp: 'desc' }
        });
        console.log('Recent Logs:', JSON.stringify(logs, null, 2));
    } catch (e) {
        console.error('DB Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
