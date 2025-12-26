import { Router } from 'express';
import { getLogs } from '../controllers/audit.controller';

const router = Router();

router.get('/', getLogs);

export default router;
