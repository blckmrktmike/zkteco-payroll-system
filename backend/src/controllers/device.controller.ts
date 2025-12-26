import { Request, Response } from 'express';
import prisma from '../prisma/client';
import { processAttendanceLog } from '../services/attendance-processor.service';

export const receiveDeviceData = async (req: Request, res: Response) => {
    try {
        const query = req.query as any;
        const body = req.body as any;
        // Merge potential sources
        console.log('Headers:', req.headers);
        console.log('Query:', req.query);
        console.log('Body:', req.body);

        const data = { ...query, ...body };
        const sn = data.SN;

        console.log(`Received payload from ${sn}:`, data.table);

        // 1. Identify or Create Device
        let device = null;
        if (sn) {
            device = await prisma.device.upsert({
                where: { sn },
                update: { status: 'ONLINE', lastSeen: new Date(), ipAddress: req.ip },
                create: { sn, name: `Device ${sn}`, status: 'ONLINE', lastSeen: new Date(), ipAddress: req.ip }
            });
        }

        // 2. Handle Attendance Logs
        if (data.table === 'attlog') {
            const { PIN, Stamp, Status } = data;

            // Try to find employee first to avoid connect error
            const employee = PIN ? await prisma.employee.findUnique({ where: { deviceUserId: PIN } }) : null;

            const log = await prisma.attendanceLog.create({
                data: {
                    deviceUserId: PIN,
                    timestamp: new Date(Stamp),
                    type: Status?.toString(),
                    state: parseInt(Status || '1'),
                    raw: JSON.stringify(data),
                    device: device ? { connect: { id: device.id } } : undefined,
                    employee: employee ? { connect: { id: employee.id } } : undefined
                }
            }).catch(e => console.error('Log save error (likely duplicate or no user):', e.message));

            if (log) {
                // Trigger async processing (don't await to keep response fast)
                processAttendanceLog(log.id).catch((err: any) => console.error('Processing error:', err));
            }

            res.send('OK'); // Ack logs
            return;
        }

        // 3. Handle Heartbeat (or any request): Check for pending commands
        // The device typically sends "table=options" or "table=operlog" or just "cdata?SN=..."
        // If we have commands, we return them in the specific format: "C:ID:COMMAND"

        if (device) {
            const pendingCommand = await prisma.deviceCommand.findFirst({
                where: { deviceId: device.id, status: 'PENDING' },
                orderBy: { createdAt: 'asc' }
            });

            if (pendingCommand) {
                console.log(`Dispatching command ${pendingCommand.id} to ${sn}`);

                // Mark as SENT
                await prisma.deviceCommand.update({
                    where: { id: pendingCommand.id },
                    data: { status: 'SENT', executedAt: new Date() } // Optimistic update
                });

                // Format: "C:ID:COMMAND"
                // Example: "C:123:DATA UPDATE USERINFO PIN=1\tName=John..."
                res.send(`C:${pendingCommand.id}:${pendingCommand.command}`);
                return;
            }
        }

        res.send('OK');

    } catch (error) {
        console.error('Device Error:', error);
        res.send('OK');
    }
};

export const getDeviceLogs = async (req: Request, res: Response) => {
    try {
        const logs = await prisma.attendanceLog.findMany({
            take: 50,
            orderBy: { timestamp: 'desc' },
            include: { employee: true, device: true }
        });
        res.json(logs);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch logs' });
    }
};

// Device Management Endpoints

export const getDevices = async (req: Request, res: Response) => {
    const devices = await prisma.device.findMany({ orderBy: { lastSeen: 'desc' } });
    res.json(devices);
};

export const createDevice = async (req: Request, res: Response) => {
    try {
        const device = await prisma.device.create({ data: req.body });
        res.json(device);
    } catch (e) { res.status(500).json(e); }
};

export const syncEmployees = async (req: Request, res: Response) => {
    try {
        const { deviceId } = req.body; // Can be specific device or 'ALL'
        const employees = await prisma.employee.findMany({
            where: { deviceUserId: { not: null } }
        });

        const devices = deviceId === 'ALL'
            ? await prisma.device.findMany()
            : await prisma.device.findMany({ where: { id: deviceId } });

        let count = 0;

        for (const dev of devices) {
            for (const emp of employees) {
                if (!emp.deviceUserId) continue;

                // Construct ADMS User Command
                // DATA UPDATE USERINFO PIN=1	Name=John	Pri=0	Passwd=	Card=	Grp=1	TZ=
                const cmd = `DATA UPDATE USERINFO PIN=${emp.deviceUserId}\tName=${emp.firstName}\tPri=0\tPasswd=${emp.pin || ''}\tCard=${emp.cardNo || ''}`;

                await prisma.deviceCommand.create({
                    data: {
                        deviceId: dev.id,
                        command: cmd,
                        status: 'PENDING',
                        payload: JSON.stringify(emp)
                    }
                });
                count++;
            }
        }

        res.json({ message: `Queued ${count} sync commands` });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Sync failed' });
    }
};
