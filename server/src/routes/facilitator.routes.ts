import express from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import {
    getAllFacilitators
} from '../controllers/facilitator.controller';

const router = express.Router();

/**
 * @route   GET /api/facilitators/all
 * @desc    Get all facilitators
 * @access  Public
 */
router.get('/all', getAllFacilitators);

export default router;
