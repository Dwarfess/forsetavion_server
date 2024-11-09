import { Router } from 'express';
import {signUp, signIn, signOut, deleteUser} from '../controllers/authController.js';
import {
    validateSignInInput,
    validateSignUpInput,
    validateUserIdParam
} from "../middleware/validationMiddleware.js";

const router = Router();
router.route('/sign-up').post(validateSignUpInput, signUp);
router.route('/sign-in').post(validateSignInInput, signIn);
router.route('/:id').delete(validateUserIdParam, deleteUser);

router.get('/sigh-out', signOut);

export default router;
