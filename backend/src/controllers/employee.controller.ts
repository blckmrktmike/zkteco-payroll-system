import { Request, Response } from 'express';
import prisma from '../prisma/client';
import { logAction } from '../services/audit.service';

export const getEmployees = async (req: Request, res: Response) => {
    try {
        const employees = await prisma.employee.findMany({
            include: { department: true }
        });
        res.json(employees);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching employees', error });
    }
};

export const createEmployee = async (req: Request, res: Response) => {
    try {
        const {
            employeeNo, firstName, lastName, dateHired, basicSalary,
            departmentId, position, deviceUserId,
            birthDate, sex, civilStatus, address, contactNumber,
            employmentType, rateType, allowance,
            sssNo, philHealthNo, pagIbigNo, tinNo, pin, cardNo
        } = req.body;

        const employee = await prisma.employee.create({
            data: {
                employeeNo,
                firstName,
                lastName,
                dateHired: new Date(dateHired),
                basicSalary,
                departmentId,
                position,
                deviceUserId,
                birthDate: birthDate ? new Date(birthDate) : null,
                sex,
                civilStatus,
                address,
                contactNumber,
                employmentType,

                rateType,
                allowance,
                sssNo,
                philHealthNo,
                pagIbigNo,
                tinNo,
                pin,
                cardNo
            }
        });

        await logAction('CREATE_EMPLOYEE', 'ADMIN', {
            name: `${firstName} ${lastName}`,
            id: employee.id,
            employeeNo: employeeNo,
            departmentId: departmentId
        });

        res.status(201).json(employee);
    } catch (error) {
        res.status(500).json({ message: 'Error creating employee', error });
    }
};

export const getEmployeeById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const employee = await prisma.employee.findUnique({
            where: { id },
            include: {
                department: true,
                attendanceLogs: { orderBy: { timestamp: 'desc' }, take: 100 }, // Limit raw logs
                timeEntries: { orderBy: { date: 'desc' }, take: 30 } // Last 30 days
            }
        });
        if (!employee) return res.status(404).json({ message: 'Employee not found' });
        res.json(employee);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching employee', error });
    }
};
