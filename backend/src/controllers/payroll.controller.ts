import { Request, Response } from 'express';
import { generatePayroll } from '../services/payroll.service';
import { processAllLogs } from '../services/time.service';
import prisma from '../prisma/client';

export const triggerPayrollGeneration = async (req: Request, res: Response) => {
    try {
        const { employeeId, startDate, endDate } = req.body;

        if (employeeId) {
            const result = await generatePayroll(
                employeeId,
                new Date(startDate),
                new Date(endDate)
            );
            return res.json(result);
        } else {
            // Batch Generate
            const employees = await prisma.employee.findMany();
            const results = [];
            for (const emp of employees) {
                try {
                    const run = await generatePayroll(emp.id, new Date(startDate), new Date(endDate));
                    results.push(run);
                } catch (e) {
                    console.error(`Failed for ${emp.id}`, e);
                }
            }
            return res.json({ count: results.length, results });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const runTimeProcessing = async (req: Request, res: Response) => {
    try {
        await processAllLogs();
        res.json({ message: 'Time processing complete' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getPayrolls = async (req: Request, res: Response) => {
    const payrolls = await prisma.payroll.findMany({
        include: { employee: true }
    });
    res.json(payrolls);
};
