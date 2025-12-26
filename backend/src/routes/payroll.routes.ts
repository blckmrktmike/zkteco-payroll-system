import { Router } from 'express';
import { triggerPayrollGeneration, runTimeProcessing, getPayrolls } from '../controllers/payroll.controller';

const router = Router();

router.post('/generate', triggerPayrollGeneration);
router.post('/process-time', runTimeProcessing); // Manual trigger for time processing
router.get('/', getPayrolls);

export default router;
