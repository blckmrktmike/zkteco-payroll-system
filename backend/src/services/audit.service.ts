import prisma from '../prisma/client';

export const logAction = async (action: string, userId: string | null, details: any) => {
    try {
        await prisma.auditLog.create({
            data: {
                action,
                userId,
                details: JSON.stringify(details)
            }
        });
    } catch (error) {
        console.error('Failed to create audit log:', error);
    }
};

export const getAuditLogs = async () => {
    return await prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 100 // Limit to last 100 logs for now
    });
};
