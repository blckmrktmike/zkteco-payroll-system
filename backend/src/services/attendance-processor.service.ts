import prisma from '../prisma/client';
import { format, startOfDay, endOfDay, differenceInMinutes, parse } from 'date-fns';

export const processAttendanceLog = async (logId: string) => {
    // 1. Fetch the log with employee and schedule
    const log = await prisma.attendanceLog.findUnique({
        where: { id: logId },
        include: {
            employee: {
                include: {
                    workSchedule: true,
                    // department: { include: { workSchedule: true } }, // Removed: Scheme doesn't support this
                }
            }
        }
    });

    if (!log || !log.employee) return; // Can't process without employee

    const employee = log.employee;
    const schedule = employee.workSchedule; // || employee.department?.workSchedule;

    // Default schedule if none found (e.g. 9-6)
    const startTime = schedule?.startTime || '09:00';
    const endTime = schedule?.endTime || '18:00';

    const logDate = startOfDay(log.timestamp);
    const dateStr = format(logDate, 'yyyy-MM-dd');

    // 2. Find or Create TimeEntry for this day
    let entry = await prisma.timeEntry.findFirst({
        where: {
            employeeId: employee.id,
            date: logDate
        }
    });

    if (!entry) {
        entry = await prisma.timeEntry.create({
            data: {
                employeeId: employee.id,
                date: logDate,
                status: 'ABSENT' // Default until valid time in
            }
        });
    }

    // 3. Update Time In / Out
    // Default: Earliest is In, Latest is Out.

    // Fetch ALL logs for this day to re-compute boundaries (idempotent)
    const dailyLogs = await prisma.attendanceLog.findMany({
        where: {
            employeeId: employee.id,
            timestamp: {
                gte: startOfDay(log.timestamp),
                lte: endOfDay(log.timestamp)
            }
        },
        orderBy: { timestamp: 'asc' }
    });

    let newTimeIn: Date | null = entry.timeIn;
    let newTimeOut: Date | null = entry.timeOut;

    if (dailyLogs.length > 0) {
        newTimeIn = dailyLogs[0].timestamp; // Earliest
        newTimeOut = dailyLogs.length > 1 ? dailyLogs[dailyLogs.length - 1].timestamp : null; // Latest
    }

    // 4. Calculate Status & Late
    let status = 'PRESENT';
    let lateMinutes = 0;
    let undertimeMinutes = 0;

    const todayDateStr = format(logDate, 'yyyy-MM-dd');

    if (newTimeIn) {
        // Late Calculation
        const scheduleStart = parse(`${todayDateStr} ${startTime}`, 'yyyy-MM-dd HH:mm', new Date());

        // If arrived AFTER schedule start
        const diff = differenceInMinutes(newTimeIn, scheduleStart);
        if (diff > 0) {
            lateMinutes = diff;
            status = 'LATE';
        }
    } else {
        status = 'ABSENT';
    }

    if (newTimeOut) {
        // Undertime Calculation
        const scheduleEnd = parse(`${todayDateStr} ${endTime}`, 'yyyy-MM-dd HH:mm', new Date());

        // If left BEFORE schedule end
        const diff = differenceInMinutes(scheduleEnd, newTimeOut);
        if (diff > 0) {
            undertimeMinutes = diff;
            // Status remains PRESENT or LATE
        }
    }

    // 5. Save
    await prisma.timeEntry.update({
        where: { id: entry.id },
        data: {
            timeIn: newTimeIn,
            timeOut: newTimeOut,
            status,
            lateMinutes,
            undertimeMinutes
        }
    });

    console.log(`Processed Log ${logId} -> Entry ${entry.id}: ${status} (Late: ${lateMinutes}m)`);
};
