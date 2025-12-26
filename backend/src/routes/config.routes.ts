import { Router } from 'express';
import {
    getCompanies, createCompany, deleteCompany,
    getSchedules, createSchedule, deleteSchedule,
    getProfiles, createProfile, deleteProfile
} from '../controllers/config.controller';

const router = Router();

router.get('/companies', getCompanies);
router.post('/companies', createCompany);
router.delete('/companies/:id', deleteCompany);

router.get('/schedules', getSchedules);
router.post('/schedules', createSchedule);
router.delete('/schedules/:id', deleteSchedule);

router.get('/profiles', getProfiles);
router.post('/profiles', createProfile);
router.delete('/profiles/:id', deleteProfile);

import { getOvertimeProfiles, createOvertimeProfile, deleteOvertimeProfile } from '../controllers/config.controller';

router.get('/overtime-profiles', getOvertimeProfiles);
router.post('/overtime-profiles', createOvertimeProfile);
router.delete('/overtime-profiles/:id', deleteOvertimeProfile);

export default router;
