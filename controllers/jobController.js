// import { nanoid } from 'nanoid';
import { StatusCodes } from 'http-status-codes';
// import { NotFoundError } from '../errors/customErrors.js';

import Job from '../models/JobModel.js';

export const getAllJobs = async (req, res) => {
    // console.log(req.user, '****************************')
    // const jobs = await Job.find({});
    // // res.status(200).json({ jobs });
    // res.status(StatusCodes.OK).json({ jobs });

    console.log(req.user);
    const jobs = await Job.find({ createdBy: req.user.userId });
    res.status(StatusCodes.OK).json({ jobs });
};

export const createJob = async (req, res) => {
    // const { company, position } = req.body;
    // const job = await Job.create({ company, position });
    // // res.status(201).json({ job });
    // res.status(StatusCodes.CREATED).json({ job });

    req.body.createdBy = req.user.userId;
    const job = await Job.create(req.body);
    res.status(StatusCodes.CREATED).json({ job });
};

export const getJob = async (req, res) => {
    const { id } = req.params;
    const job = await Job.findById(id);
    // // if (!job) {
    // //     throw new Error('no job with that id');
    // //     return res.status(404).json({ msg: `no job with id ${id}` });
    // // }
    // if (!job) throw new NotFoundError(`no job with id : ${id}`);
    // res.status(200).json({ job });
    res.status(StatusCodes.OK).json({ job });
};

export const updateJob = async (req, res) => {
    const { id } = req.params;

    const updatedJob = await Job.findByIdAndUpdate(id, req.body, {
        new: true,
    });

    // if (!updatedJob) {
    //     return res.status(404).json({ msg: `no job with id ${id}` });
    // }

    // res.status(200).json({ job: updatedJob });
    res.status(StatusCodes.OK).json({ job: updatedJob });
};

export const deleteJob = async (req, res) => {
    const { id } = req.params;
    const removedJob = await Job.findByIdAndDelete(id);

    // if (!removedJob) {
    //     return res.status(404).json({ msg: `no job with id ${id}` });
    // }
    res.status(200).json({ job: removedJob });
};
