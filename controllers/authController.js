import { StatusCodes } from 'http-status-codes';
import { UnauthenticatedError } from '../errors/customErrors.js';
import {Guest, User} from '../models/UserModel.js';
import {comparePassword, hashPassword} from '../utils/passwordUtils.js';

import { createJWT } from '../utils/tokenUtils.js';
import Job from "../models/JobModel.js";

export const signUp = async (req, res) => {
    const hashedPassword = await hashPassword(req.body.password);
    req.body.password = hashedPassword;
    // delete req.body.nickname;

    let user;

    if (req.body.role === 'user') {
        user = await User.create(req.body);
    } else {
        user = await Guest.create(req.body);
    }

    // const user = await User.create(req.body);
    res.status(StatusCodes.CREATED).json(user);
};

export const signIn = async (req, res) => {
    // check if user exists
    // check if password is correct

    // check if user exists
    // check if password is correct

    let user = await User.findOne({ email: req.body.email }) || await Guest.findOne({ email: req.body.email });
    user = user || await Guest.findOne({ email: req.body.email });

    const isValidUser = user && (await comparePassword(req.body.password, user.password));
    if (!isValidUser) throw new UnauthenticatedError('invalid credentials');

    console.log(user)
    const token = createJWT({ userId: user._id, role: user.role });
    // console.log(token);

    // res.json({ token })
    // res.send('login route');

    console.log('new token *****************', token)
    const oneDay = 1000 * 60 * 60 * 24;
    res.cookie('token', token, {
        httpOnly: true,
        expires: new Date(Date.now() + oneDay),
        secure: process.env.NODE_ENV === 'production'
    });
    // res.send('login route');
    res.status(StatusCodes.CREATED).json(user);
};

export const signOut = (req, res) => {
    res.cookie('token', 'logout', {
        httpOnly: true,
        expires: new Date(Date.now()),
    });
    res.status(StatusCodes.OK).json({ msg: 'user logged out!' });
};

export const deleteUser = async (req, res) => {
    const { id } = req.params;
    let user = await User.findByIdAndDelete(id);
    user = user || await Guest.findByIdAndDelete(id);

    // if (!removedJob) {
    //     return res.status(404).json({ msg: `no job with id ${id}` });
    // }
    res.status(200).json({ user });
};
