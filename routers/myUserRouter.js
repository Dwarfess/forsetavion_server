import { Router } from 'express';
import {validateIdParam, validateJobInput} from '../middleware/validationMiddleware.js';

const router = Router();

import {
    getAllUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser
} from '../controllers/myUserController.js';

// router.get('/', getAllJobs);
// router.post('/', createJob);

// router.route('/').get(getAllJobs).post(createJob);
// router.route('/:id').get(getJob).patch(updateJob).delete(deleteJob);

router.route('/').get(getAllUsers).post(createUser);
router
    .route('/:id')
    .get(getUser)
    .patch(updateUser)
    .delete(deleteUser);

export default router;
