import { Router } from 'express';
import {
    connectBattle,
    createBattle,
    updateBattle,
    deleteBattle,
    getRandomBattle,
    joinBattle,
    getBattle
} from '../controllers/battleController.js';

const router = Router();

router.route('/randomBattle').get(getRandomBattle);
router.route('/connect/:id').get(connectBattle);
router.route('/get/:id').get(getBattle);
router.route('/update').post(updateBattle);
router.route('/create').post(createBattle);
router.route('/join').post(joinBattle);
router.route('/:id').delete(deleteBattle);

export default router;
