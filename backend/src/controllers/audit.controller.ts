import { Request, Response } from 'express';
import { getAuditLogs } from '../services/audit.service';

export const getLogs = async (req: Request, res: Response) => {
    try {
        const logs = await getAuditLogs();
        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching logs', error });
    }
};
