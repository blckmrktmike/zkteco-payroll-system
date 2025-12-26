import { Request, Response } from 'express';
import prisma from '../prisma/client';
import { logAction } from '../services/audit.service';
import fs from 'fs';

export const importEmployees = async (req: Request, res: Response) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

        const fileContent = fs.readFileSync(req.file.path, 'utf-8');
        const rows = fileContent.split('\n').map(row => row.trim()).filter(row => row.length > 0);

        // Remove header
        const header = rows.shift(); // Expected: Employee ID, First Name, Last Name, Department, Position, Date Hired, Basic Rate, Rate Type

        if (!header) return res.status(400).json({ message: 'Invalid CSV format' });

        const departments = await prisma.department.findMany();
        const deptMap = new Map(departments.map(d => [d.name.toLowerCase(), d.id]));
        const defaultDept = departments.find(d => d.name === 'Unassigned') || departments[0];

        let successCount = 0;
        let failCount = 0;
        const failedRows: any[] = [];

        for (const row of rows) {
            try {
                // Handle potential CSV quoting issues simply for now (assuming clean data from template)
                const cols = row.split(',').map(c => c.trim());
                if (cols.length < 3) continue;

                // Map columns based on template: 
                // ['Employee ID', 'First Name', 'Last Name', 'Department', 'Position', 'Date Hired', 'Basic Rate', 'Rate Type']
                const [empId, fName, lName, deptName, position, dateHired, rate, rateType] = cols;

                let deptId = deptMap.get(deptName?.toLowerCase() || '') || defaultDept?.id;

                // Basic validation
                if (!fName || !lName) {
                    failCount++;
                    failedRows.push({ row, reason: 'Missing Name' });
                    continue;
                }

                await prisma.employee.create({
                    data: {
                        employeeNo: empId || `EMP-${Date.now()}`,
                        firstName: fName,
                        lastName: lName,
                        departmentId: deptId,
                        position: position || 'Staff',
                        dateHired: dateHired ? new Date(dateHired) : new Date(),
                        basicSalary: rate ? parseFloat(rate) : 0,
                        rateType: (rateType === 'DAILY' || rateType === 'MONTHLY') ? rateType : 'MONTHLY',
                        deviceUserId: null
                    }
                });

                successCount++;
            } catch (err) {
                failCount++;
                failedRows.push({ row, reason: 'Database Error (Duplicate ID?)' });
            }
        }

        // Clean up file
        fs.unlinkSync(req.file.path);

        await logAction('IMPORT_EMPLOYEES', 'ADMIN', {
            success: successCount,
            failed: failCount,
            file: req.file.originalname
        });

        res.json({
            message: `Import processed. Success: ${successCount}, Failed: ${failCount}`,
            stats: { successCount, failCount, failedRows }
        });

    } catch (error) {
        res.status(500).json({ message: 'Error processing import', error });
    }
};
