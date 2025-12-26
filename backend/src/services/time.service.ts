import prisma from '../prisma/client';
import { startOfDay, endOfDay, set, parse, differenceInMinutes, format } from 'date-fns';

export const processLogsForEmployee = async (employeeId: string, date: Date) => {
    const dayStart = startOfDay(date);
    const dayEnd = endOfDay(date);

    // 1. Get Employee Schedule
    const employee = await prisma.employee.findUnique({
        where: { id: employeeId }
    });

    if (!employee) return null;

    // Parse Schedule (Default 08:00 - 17:00)
    // We construct a specific Date object for the shift times on *this* specific day
    const shiftStart = parse(employee.shiftStart || '08:00', 'HH:mm', date);
    const shiftEnd = parse(employee.shiftEnd || '17:00', 'HH:mm', date);

    // 2. Fetch Logs
    const logs = await prisma.attendanceLog.findMany({
        where: {
            employeeId,
            timestamp: {
                gte: dayStart,
                lte: dayEnd
            }
        },
        orderBy: { timestamp: 'asc' }
    });

    if (logs.length === 0) {
        // Mark as ABSENT if no logs found (and it's a weekday?)
        // For now, just return or create an ABSENT record
        return await prisma.timeEntry.upsert({
            where: { employeeId_date: { employeeId, date: dayStart } },
            update: { status: 'ABSENT', timeIn: null, timeOut: null },
            create: { employeeId, date: dayStart, status: 'ABSENT' }
        });
    }

    // 3. Determine In/Out
    // Simple logic: First log is IN, Last log is OUT (if diff > 1 min)
    const timeIn = logs[0].timestamp;
    let timeOut = null;
    if (logs.length > 1) {
        // Ensure last log is actually significantly later to count as out
        const lastLog = logs[logs.length - 1];
        if (differenceInMinutes(lastLog.timestamp, timeIn) > 5) {
            timeOut = lastLog.timestamp;
        }
    }

    // 4. Calculate Penalties
    let lateMinutes = 0;
    let undertimeMinutes = 0;
    let overtimeMinutes = 0;

    // Late: If TimeIn > ShiftStart + Grace Period (e.g. 5 mins)
    if (timeIn > shiftStart) {
        lateMinutes = differenceInMinutes(timeIn, shiftStart);
    }

    // Undertime: If TimeOut < ShiftEnd (and TimeOut exists)
    if (timeOut && timeOut < shiftEnd) {
        undertimeMinutes = differenceInMinutes(shiftEnd, timeOut);
    }

    // Overtime: Valid only if TimeOut > ShiftEnd
    // Real world needs OT Request/Approval. For now, we calculate "Potental OT"
    if (timeOut && timeOut > shiftEnd) {
        overtimeMinutes = differenceInMinutes(timeOut, shiftEnd);
    }

    // 5. Save TimeEntry
    const entry = await prisma.timeEntry.upsert({
        where: {
            employeeId_date: {
                employeeId,
                date: dayStart
            }
        },
        update: {
            timeIn,
            timeOut,
            lateMinutes,
            undertimeMinutes,
            overtimeMinutes,
            status: lateMinutes > 0 ? 'LATE' : 'PRESENT'
        },
        create: {
            employeeId,
            date: dayStart,
            timeIn,
            timeOut,
            lateMinutes,
            undertimeMinutes,
            overtimeMinutes,
            status: lateMinutes > 0 ? 'LATE' : 'PRESENT'
        }
    });

    return entry;
};

export const processAllLogs = async () => {
    // This would be called by a CRON job typically
    // For now, we just find all employees and process today
    const employees = await prisma.employee.findMany();
    const today = new Date();

    for (const emp of employees) {
        await processLogsForEmployee(emp.id, today);
    }
};
