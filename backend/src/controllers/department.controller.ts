import { Request, Response } from 'express';
import prisma from '../prisma/client';
import { logAction } from '../services/audit.service';

export const getDepartments = async (req: Request, res: Response) => {
    try {
        const { companyId } = req.query;
        const where = companyId ? { companyId: companyId as string } : {};

        const departments = await prisma.department.findMany({
            where,
            include: { company: true },
            orderBy: { name: 'asc' }
        });
        res.json(departments);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching departments', error });
    }
};

export const createDepartment = async (req: Request, res: Response) => {
    try {
        const { name, companyId } = req.body;
        const department = await prisma.department.create({
            data: { name, companyId }
        });
        await logAction('CREATE_DEPARTMENT', 'ADMIN', { name: department.name, companyId, id: department.id });
        res.status(201).json(department);
    } catch (error) {
        res.status(500).json({ message: 'Error creating department', error });
    }
};

export const deleteDepartment = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const dept = await prisma.department.findUnique({ where: { id } });
        await prisma.department.delete({ where: { id } });
        await logAction('DELETE_DEPARTMENT', 'ADMIN', { name: dept?.name, id });
        res.json({ message: 'Department deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting department', error });
    }
};
