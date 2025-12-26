import { Router } from 'express';
import { getRequests, createRequest, updateRequestStatus } from '../controllers/request.controller';

const router = Router();

router.get('/', getRequests);
router.post('/', createRequest);
router.patch('/:id/status', updateRequestStatus);

export default router;
