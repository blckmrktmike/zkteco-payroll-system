import { Router } from 'express';
import multer from 'multer';
import { getEmployees, createEmployee, getEmployeeById } from '../controllers/employee.controller';
import { importEmployees } from '../controllers/import.controller';

const upload = multer({ dest: 'uploads/' });
const router = Router();

router.get('/', getEmployees);
router.post('/', createEmployee);
router.post('/import', upload.single('file'), importEmployees);
router.get('/:id', getEmployeeById);

export default router;
