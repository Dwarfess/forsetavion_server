import { Router } from 'express';
import {createBattle, getRandomBattle, joinBattle} from "../controllers/battleController.js";

const router = Router();

router.route('/randomBattle').get(getRandomBattle);
router.route('/create').post(createBattle);
router.route('/join').post((req, res) => {
    console.log('req.body************', req.body)
    joinBattle(req, res)
});

export default router;
