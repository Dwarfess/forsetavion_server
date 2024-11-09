import mongoose from 'mongoose';
import { body, validationResult, param } from 'express-validator';
import { BadRequestError, NotFoundError, UnauthorizedError } from '../errors/customErrors.js';
import { JOB_STATUS, JOB_TYPE } from '../utils/constants.js';
import Job from '../models/JobModel.js';
import { User } from '../models/UserModel.js';
import {signIn, signUp} from "../controllers/authController.js";
import Character from "../models/CharacterModel.js";

// const withValidationErrors = (validateValues) => {
//     return [
//         validateValues,
//         (req, res, next) => {
//             const errors = validationResult(req);
//             if (!errors.isEmpty()) {
//                 const errorMessages = errors.array().map((error) => error.msg);
//                 throw new BadRequestError(errorMessages);
//             }
//             next();
//         },
//     ];
// };

const withValidationErrors = (validateValues) => {
    return [
        validateValues,
        (req, res, next) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                const errorMessages = errors.array().map((error) => error.msg);
                if (errorMessages[0].startsWith('no job')) {
                    throw new NotFoundError(errorMessages);
                }
                if (errorMessages[0].startsWith('not authorized')) {
                    throw new UnauthorizedError('not authorized to access this route');
                }
                throw new BadRequestError(errorMessages);
            }
            next();
        },
    ];
};

// export const validateTest = withValidationErrors([
//     body('name')
//         .notEmpty()
//         .withMessage('name is required')
//         .isLength({ min: 3, max: 50 })
//         .withMessage('name must be between 3 and 50 characters long')
//         .trim(),
// ]);

export const validateJobInput = withValidationErrors([
    body('company').notEmpty().withMessage('company is required'),
    body('position').notEmpty().withMessage('position is required'),
    body('jobLocation').notEmpty().withMessage('job location is required'),
    body('jobStatus')
        .isIn(Object.values(JOB_STATUS))
        .withMessage('invalid status value'),
    body('jobType').isIn(Object.values(JOB_TYPE)).withMessage('invalid job type'),
]);


// export const validateIdParam = withValidationErrors([
//     param('id')
//         .custom((value) => {
//             console.log('value *******************************', value)
//             return mongoose.Types.ObjectId.isValid(value)
//         })
//         .withMessage('invalid MongoDB id'),
// ]);

export const validateIdParam = withValidationErrors([
    param('id').custom(async (value, {req}) => {
        const isValidId = mongoose.Types.ObjectId.isValid(value);
        if (!isValidId) throw new BadRequestError('invalid MongoDB id');
        const job = await Job.findById(value);
        if (!job) throw new NotFoundError(`no job with id : ${value}`);

        const isAdmin = req.user.role === 'admin';
        const isOwner = req.user.userId === job.createdBy.toString();
        console.log(req.user.userId, "********req.user.userId")
        console.log(job.createdBy.toString(), "********job.createdBy.toString()")
        console.log(!isAdmin && !isOwner, "********!isAdmin && !isOwner")
        if (!isAdmin && !isOwner)
            throw new UnauthorizedError('not authorized to access this route');
    }),
]);

export const validateUserIdParam = withValidationErrors([
    param('id').custom(async (value, {req}) => {
        const isValidId = mongoose.Types.ObjectId.isValid(value);
        if (!isValidId) throw new BadRequestError('invalid MongoDB id');
        const user = await User.findById(value);
        if (!user) throw new NotFoundError(`no user with id : ${value}`);

        // const isAdmin = req.user.role === 'admin';
        // const isOwner = req.user.userId === job.createdBy.toString();
        // console.log(req.user.userId, "********req.user.userId")
        // console.log(job.createdBy.toString(), "********job.createdBy.toString()")
        // console.log(!isAdmin && !isOwner, "********!isAdmin && !isOwner")
        // if (!isAdmin && !isOwner)
        //     throw new UnauthorizedError('not authorized to access this route');
    }),
]);

export const validateSignUpInput = withValidationErrors([
    // body('name').notEmpty().withMessage('name is required'),
    body('email')
        .notEmpty()
        .withMessage('email is required')
        .isEmail()
        .withMessage('invalid email format')
        .custom(async (email) => {
            const user = await User.findOne({ email });
            if (user) {
                throw new BadRequestError('email already exists');
            }
        }),
    body('password')
        .notEmpty()
        .withMessage('password is required')
        .isLength({ min: 3 })
        .withMessage('password must be at least 8 characters long'),
]);

export const validateSignInInput = withValidationErrors([
    body('email')
        .notEmpty()
        .withMessage('email is required')
        .isEmail()
        .withMessage('invalid email format'),
    body('password').notEmpty().withMessage('password is required'),
]);

export const validateUpdateUserInput = withValidationErrors([
    body('name').notEmpty().withMessage('name is required'),
    body('email')
        .notEmpty()
        .withMessage('email is required')
        .isEmail()
        .withMessage('invalid email format')
        .custom(async (email, { req }) => {
            const user = await User.findOne({ email });
            if (user && user._id.toString() !== req.user.userId) {
                throw new Error('email already exists');
            }
        }),
    body('lastName').notEmpty().withMessage('last name is required'),
    body('location').notEmpty().withMessage('location is required'),
]);

export const validateCharacter = withValidationErrors([
    body('nickname')
        .notEmpty()
        .withMessage('nickname is required')
        .custom(async (nickname) => {
            if (!nickname) return true;
            const user = await Character.findOne({ nickname });
            if (user) {
                throw new BadRequestError('nickname already exists');
            }
        }),
]);
