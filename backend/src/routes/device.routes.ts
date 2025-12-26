import { Router } from 'express';
import { receiveDeviceData, getDeviceLogs, getDevices, createDevice, syncEmployees } from '../controllers/device.controller';

const router = Router();

// ZKTeco devices usually POST to /iclock/cdata
router.post('/cdata', receiveDeviceData);
router.get('/cdata', receiveDeviceData); // Some firmwares use GET

// UI endpoints
router.get('/logs', getDeviceLogs);
router.get('/', getDevices);
router.post('/', createDevice);
router.post('/sync', syncEmployees);

export default router;
