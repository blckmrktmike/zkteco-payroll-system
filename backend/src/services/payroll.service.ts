import prisma from '../prisma/client';
import { differenceInBusinessDays } from 'date-fns';

// Simplified PH Deduction Formulas (Mock)
const computeSSS = (gross: number) => gross * 0.045;
const computePhilHealth = (gross: number) => gross * 0.04; // 4% shared
const computePagIBIG = (gross: number) => 100; // Fixed mostly
const computeTax = (taxable: number) => taxable > 20833 ? (taxable - 20833) * 0.2 : 0; // Simplified TRAIN law tier 1

export const generatePayroll = async (employeeId: string, start: Date, end: Date) => {
    const employee = await prisma.employee.findUnique({
        where: { id: employeeId }
    });
    if (!employee) throw new Error('Employee not found');

    // Fetch TimeEntries
    const entries = await prisma.timeEntry.findMany({
        where: {
            employeeId,
            date: { gte: start, lte: end }
        }
    });

    // Real computation based on processed TimeEntries
    let gross = 0;
    let totalLateDed = 0;
    let totalUndertimeDed = 0;
    let totalOvertimePay = 0;

    // Assume 22 days for daily rate derivation if not fixed
    const monthlyRate = Number(employee.basicSalary);
    const dailyRate = monthlyRate / 22;
    const hourlyRate = dailyRate / 8;
    const minuteRate = hourlyRate / 60;

    for (const entry of entries) {
        if (entry.status === 'PRESENT' || entry.status === 'LATE') {
            // Paid for the day (Daily Rate)
            gross += dailyRate;

            // Deduct Late/Undertime
            if (entry.lateMinutes > 0) totalLateDed += (entry.lateMinutes * minuteRate);
            if (entry.undertimeMinutes > 0) totalUndertimeDed += (entry.undertimeMinutes * minuteRate);

            // Add Overtime (Regular Day 125%)
            if (entry.overtimeMinutes > 0) totalOvertimePay += (entry.overtimeMinutes * minuteRate * 1.25);
        }
    }

    // Deduct penalties from Gross
    gross = gross - totalLateDed - totalUndertimeDed + totalOvertimePay;

    // Govt Deductions
    const sss = computeSSS(gross);
    const philhealth = computePhilHealth(gross);
    const pagibig = computePagIBIG(gross);
    const taxableIncome = Math.max(0, gross - (sss + philhealth + pagibig));
    const tax = computeTax(taxableIncome);

    const totalDeductions = sss + philhealth + pagibig + tax + totalLateDed + totalUndertimeDed; // Lates are deductions strictly speaking

    const netPay = gross - (sss + philhealth + pagibig + tax); // Gross already had late/OT factored in? 
    // Wait, usually Gross = Basic + OT. Deductions = Govt + Late + Tax.
    // Let's restructure for clarity:

    // RE-CALCULATION STANDARD MODEL:
    // Basic Pay = Monthly Rate (fixed) or Daily * Days Worked?
    // Let's go with: Earning = (Daily * Days Present) + OT. Open to deductions.
    const earnedBasic = dailyRate * entries.filter(e => ['PRESENT', 'LATE'].includes(e.status)).length;

    // Final check
    gross = earnedBasic + totalOvertimePay;
    const finalNet = gross - (sss + philhealth + pagibig + tax + totalLateDed + totalUndertimeDed);

    // Save Payroll Record
    const payroll = await prisma.payroll.create({
        data: {
            employeeId,
            periodStart: start,
            periodEnd: end,
            basicPay: earnedBasic,
            overtimePay: totalOvertimePay,
            nightDiffPay: 0,
            holidayPay: 0,
            allowances: 0,
            sss,
            philhealth,
            pagibig,
            tax,
            lateDeduction: totalLateDed,
            otherDeductions: totalUndertimeDed, // Bucket undertime here for now
            netPay: finalNet,
            status: 'DRAFT'
        }
    });

    return payroll;
};
