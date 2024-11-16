import { Router } from 'express';
import { validateCharacter } from "../middleware/validationMiddleware.js";
import {createCharacter, getCharacter, getCharacters, updateCharacter} from "../controllers/characterController.js";

const router = Router();
router.route('/create').post(validateCharacter, createCharacter);
router.route('/').get(getCharacters);
router.route('/:userId').get(getCharacter);
router.route('/:id').patch(updateCharacter);
// router.route('/login').post(validateLoginInput, login);
//
// router.get('/logout', logout);

export default router;
