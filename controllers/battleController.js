import {StatusCodes} from "http-status-codes";
import Battle from '../models/BattleModel.js';

export const createBattle = async (req, res) => {
    const battle = await Battle.create(req.body);
    res.status(StatusCodes.CREATED).json(battle);
}

export const getRandomBattle = async (req, res) => {
    const battles = await Battle.find({isActive: false});

    const battle = battles[Math.floor(Math.random() * battles.length)];

    if (!battle) {
        return res.status(StatusCodes.NOT_FOUND).json({msg: 'No available battles found'});
    }

    res.status(StatusCodes.OK).json(battle);
}

export const joinBattle = async (req, res) => {
    const battle = req.body;
    const updatedBattle = await Battle.findByIdAndUpdate(battle._id, battle, {
        new: true,
    });

    if (!updatedBattle) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: `no battle with id ${battle.id}` });
    }

    res.status(StatusCodes.OK).json(updatedBattle);
}
