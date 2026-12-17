import express from 'express';
import { createAudit, getAuditHistory, deleteAudit } from '../controllers/auditcontroller.js';

const router = express.Router();

router.post('/audit', createAudit);
router.get('/audits', getAuditHistory);
router.delete('/audits/:id', deleteAudit);

export default router;