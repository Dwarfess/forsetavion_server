// import { nanoid } from 'nanoid';
import { StatusCodes } from 'http-status-codes';
// import { NotFoundError } from '../errors/customErrors.js';

import User from '../models/UserModel.js';

export const getAllUsers = async (req, res) => {
    const users = await User.find({});
    // res.status(200).json({ jobs });
    res.status(StatusCodes.OK).json({ users });
};

export const createUser = async (req, res) => {
    console.log('body ****************************', req.body);
    const { name, email, password } = req.body;
    const user = await User.create({ name, email, password });
    // res.status(201).json({ job });
    res.status(StatusCodes.CREATED).json({ user });
};

export const getUser = async (req, res) => {
    const { id } = req.params;
    const user = await User.findById(id);
    // // if (!job) {
    // //     throw new Error('no job with that id');
    // //     return res.status(404).json({ msg: `no job with id ${id}` });
    // // }
    // if (!job) throw new NotFoundError(`no job with id : ${id}`);
    // res.status(200).json({ job });
    res.status(StatusCodes.OK).json({ user });
};

export const updateUser = async (req, res) => {
    const { id } = req.params;

    const updatedUser = await User.findByIdAndUpdate(id, req.body, {
        new: true,
    });

    // if (!updatedJob) {
    //     return res.status(404).json({ msg: `no job with id ${id}` });
    // }

    // res.status(200).json({ job: updatedJob });
    res.status(StatusCodes.OK).json({ job: updatedUser });
};

export const deleteUser = async (req, res) => {
    const { id } = req.params;
    const deletedUser = await User.findByIdAndDelete(id);

    // if (!removedJob) {
    //     return res.status(404).json({ msg: `no job with id ${id}` });
    // }
    res.status(StatusCodes.OK).json({ job: deletedUser });
};
