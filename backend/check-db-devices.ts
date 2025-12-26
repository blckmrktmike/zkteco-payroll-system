import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const devices = await prisma.device.findMany();
    console.log('Devices in DB:', devices);

    const logs = await prisma.attendanceLog.findMany({ take: 5 });
    console.log('Recent Logs:', logs);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
