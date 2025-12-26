import { Request, Response } from 'express';
import prisma from '../prisma/client';
import { startOfDay, endOfDay } from 'date-fns';
import { logAction } from '../services/audit.service';

export const getDailyAttendance = async (req: Request, res: Response) => {
    try {
        const dateStr = req.query.date as string;

        let start, end;
        if (dateStr) {
            const [y, m, d] = dateStr.split('-').map(Number);
            start = new Date(y, m - 1, d, 0, 0, 0, 0);
            end = new Date(y, m - 1, d, 23, 59, 59, 999);
        } else {
            const now = new Date();
            start = startOfDay(now);
            end = endOfDay(now);
        }

        // Fetch all employees to ensure we show ABSENT ones too (if no record)
        // Ideally, we left join TimeEntry.
        const employees = await prisma.employee.findMany({
            include: {
                timeEntries: {
                    where: {
                        date: { gte: start, lte: end }
                    }
                },
                department: true
            },
            orderBy: { lastName: 'asc' }
        });

        // Transform for frontend
        const data = employees.map(emp => {
            const entry = emp.timeEntries[0]; // Should be only one per day
            return {
                id: emp.id,
                name: `${emp.firstName} ${emp.lastName}`,
                department: emp.department?.name || 'N/A',
                timeIn: entry?.timeIn,
                timeOut: entry?.timeOut,
                status: entry?.status || 'ABSENT',
                hoursWorked: entry?.timeIn && entry?.timeOut
                    ? (new Date(entry.timeOut).getTime() - new Date(entry.timeIn).getTime()) / (1000 * 60 * 60)
                    : 0
            };
        });

        res.json(data);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching attendance', error });
    }
};

export const getEmployeeAttendance = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { month } = req.query; // format: yyyy-MM

        let start, end;
        if (month) {
            const date = new Date(`${month}-01`);
            start = startOfDay(date);
            end = endOfDay(new Date(date.getFullYear(), date.getMonth() + 1, 0));
        } else {
            // Default to current month
            const now = new Date();
            start = startOfDay(new Date(now.getFullYear(), now.getMonth(), 1));
            end = endOfDay(new Date(now.getFullYear(), now.getMonth() + 1, 0));
        }

        const entries = await prisma.timeEntry.findMany({
            where: {
                employeeId: id,
                date: { gte: start, lte: end }
            },
            orderBy: { date: 'desc' }
        });

        res.json(entries);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching employee attendance', error });
    }
};

export const updateAttendance = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { timeIn, timeOut, status } = req.body;

        // Fetch current entry with schedule to calculate status
        const currentEntry = await prisma.timeEntry.findUnique({
            where: { id },
            include: {
                employee: {
                    include: { workSchedule: true }
                }
            }
        });

        if (!currentEntry) {
            return res.status(404).json({ message: 'Record not found' });
        }

        let newStatus = status || currentEntry.status;
        let lateMinutes = currentEntry.lateMinutes;

        // Auto-calculate status if timeIn changes or was already present
        const effectiveTimeIn = timeIn ? new Date(timeIn) : currentEntry.timeIn;

        if (effectiveTimeIn && currentEntry.employee.workSchedule?.startTime) {
            const schedStart = currentEntry.employee.workSchedule.startTime; // "HH:mm"
            const [schedH, schedM] = schedStart.split(':').map(Number);

            const entryH = effectiveTimeIn.getUTCHours() + 8; // Simple UTC+8 fix for now, ideally use date-fns-tz
            const entryM = effectiveTimeIn.getUTCMinutes();
            const entryTotal = entryH * 60 + entryM;

            const schedTotal = schedH * 60 + schedM;

            // 15 min grace period? Let's stay strict for now or use 0
            if (entryTotal > schedTotal) {
                newStatus = 'LATE';
                lateMinutes = entryTotal - schedTotal;
            } else {
                newStatus = 'PRESENT';
                lateMinutes = 0;
            }
        }

        const updated = await prisma.timeEntry.update({
            where: { id },
            data: {
                timeIn: timeIn ? new Date(timeIn) : undefined,
                timeOut: timeOut ? new Date(timeOut) : undefined,
                status: newStatus,
                lateMinutes
            }
        });

        // Log the action
        await logAction('UPDATE_ATTENDANCE', 'ADMIN', { // Assuming ADMIN for now
            recordId: id,
            employeeName: `${currentEntry.employee.firstName} ${currentEntry.employee.lastName}`,
            changes: {
                timeIn: timeIn !== undefined ? timeIn : 'No Change',
                timeOut: timeOut !== undefined ? timeOut : 'No Change',
                status: newStatus
            },
            previous: {
                timeIn: currentEntry.timeIn,
                timeOut: currentEntry.timeOut,
                status: currentEntry.status
            }
        });

        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: 'Error updating attendance', error });
    }
};
