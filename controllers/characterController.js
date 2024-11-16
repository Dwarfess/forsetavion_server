import {StatusCodes} from "http-status-codes";
import Character from "../models/CharacterModel.js";
import {NotFoundError} from "../errors/customErrors.js";

export const createCharacter = async (req, res) => {
    const character = await Character.create(req.body);
    res.status(StatusCodes.CREATED).json(character);
};

export const getCharacters = async (req, res) => {
    const characters = await Character.find({});

    res.status(StatusCodes.OK).json(characters);
};

export const getCharacter = async (req, res) => {
    const { userId } = req.params;
    const character = await Character.findOne({ userId });

    if (!character) throw new NotFoundError(`no character with user_id : ${userId}`);

    res.status(StatusCodes.OK).json(character);
};

export const updateCharacter = async (req, res) => {
    const { id } = req.params;

    const updatedCharacter = await Character.findByIdAndUpdate(id, req.body, {
        new: true,
    });

    if (!updatedCharacter) {
        return res.status(StatusCodes.NOT_FOUND).json({ msg: `no character with id ${id}` });
    }

    res.status(StatusCodes.OK).json(updatedCharacter);
};

