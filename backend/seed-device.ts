import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding demo device...');

    const device = await prisma.device.upsert({
        where: { sn: 'TEST_DEVICE_001' },
        update: {},
        create: {
            name: 'Demo Terminal (Office)',
            sn: 'TEST_DEVICE_001',
            ipAddress: '192.168.1.100',
            status: 'ONLINE',
            port: 4370
        },
    });

    console.log('Created device:', device);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
