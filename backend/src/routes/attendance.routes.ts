import { Router } from 'express';
import { getDailyAttendance, getEmployeeAttendance, updateAttendance } from '../controllers/attendance.controller';

const router = Router();

router.get('/', getDailyAttendance);
router.get('/employee/:id', getEmployeeAttendance);
router.put('/:id', updateAttendance);

export default router;
