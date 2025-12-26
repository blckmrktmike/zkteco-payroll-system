import { Request, Response } from 'express';
import prisma from '../prisma/client';

export const getRequests = async (req: Request, res: Response) => {
    try {
        const requests = await prisma.request.findMany({
            include: { employee: true },
            orderBy: { createdAt: 'desc' }
        });
        res.json(requests);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createRequest = async (req: Request, res: Response) => {
    try {
        const { employeeId, type, startDate, endDate, reason } = req.body;

        const request = await prisma.request.create({
            data: {
                employeeId,
                type,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                reason,
                status: 'PENDING'
            }
        });

        res.status(201).json(request);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const updateRequestStatus = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // APPROVED, REJECTED

        const request = await prisma.request.update({
            where: { id },
            data: { status }
        });

        res.json(request);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
