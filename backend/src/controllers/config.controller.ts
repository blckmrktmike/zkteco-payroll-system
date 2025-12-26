import { Request, Response } from 'express';
import prisma from '../prisma/client';
import { logAction } from '../services/audit.service';

// Company CRUD
export const getCompanies = async (req: Request, res: Response) => {
    const companies = await prisma.company.findMany();
    res.json(companies);
};

export const createCompany = async (req: Request, res: Response) => {
    try {
        const company = await prisma.company.create({ data: req.body });
        await logAction('CREATE_COMPANY', 'ADMIN', { name: company.name, id: company.id });
        res.json(company);
    } catch (e) { res.status(500).json(e); }
};

export const deleteCompany = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const company = await prisma.company.findUnique({ where: { id } });
        await prisma.company.delete({ where: { id } });
        await logAction('DELETE_COMPANY', 'ADMIN', { name: company?.name, id });
        res.json({ message: 'Deleted' });
    } catch (e) { res.status(500).json(e); }
};

// Work Schedule CRUD
export const getSchedules = async (req: Request, res: Response) => {
    const schedules = await prisma.workSchedule.findMany();
    res.json(schedules);
};

export const createSchedule = async (req: Request, res: Response) => {
    try {
        const schedule = await prisma.workSchedule.create({ data: req.body });
        await logAction('CREATE_SCHEDULE', 'ADMIN', { name: schedule.name, id: schedule.id });
        res.json(schedule);
    } catch (e) { res.status(500).json(e); }
};

export const deleteSchedule = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const schedule = await prisma.workSchedule.findUnique({ where: { id } });
        await prisma.workSchedule.delete({ where: { id } });
        await logAction('DELETE_SCHEDULE', 'ADMIN', { name: schedule?.name, id });
        res.json({ message: 'Deleted' });
    } catch (e) { res.status(500).json(e); }
};

// Payroll Profile CRUD
export const getProfiles = async (req: Request, res: Response) => {
    const profiles = await prisma.payrollProfile.findMany();
    res.json(profiles);
};

export const createProfile = async (req: Request, res: Response) => {
    try {
        const profile = await prisma.payrollProfile.create({ data: req.body });
        await logAction('CREATE_PAYROLL_PROFILE', 'ADMIN', { name: profile.name, id: profile.id });
        res.json(profile);
    } catch (e) { res.status(500).json(e); }
};

export const deleteProfile = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const profile = await prisma.payrollProfile.findUnique({ where: { id } });
        await prisma.payrollProfile.delete({ where: { id } });
        await logAction('DELETE_PAYROLL_PROFILE', 'ADMIN', { name: profile?.name, id });
        res.json({ message: 'Deleted' });
    } catch (e) { res.status(500).json(e); }
};

// Overtime Profile CRUD
export const getOvertimeProfiles = async (req: Request, res: Response) => {
    const profiles = await prisma.overtimeProfile.findMany();
    res.json(profiles);
};

export const createOvertimeProfile = async (req: Request, res: Response) => {
    try {
        const profile = await prisma.overtimeProfile.create({ data: req.body });
        await logAction('CREATE_OT_PROFILE', 'ADMIN', { name: profile.name, id: profile.id });
        res.json(profile);
    } catch (e) { res.status(500).json(e); }
};

export const deleteOvertimeProfile = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const profile = await prisma.overtimeProfile.findUnique({ where: { id } });
        await prisma.overtimeProfile.delete({ where: { id } });
        await logAction('DELETE_OT_PROFILE', 'ADMIN', { name: profile?.name, id });
        res.json({ message: 'Deleted' });
    } catch (e) { res.status(500).json(e); }
};
