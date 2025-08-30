import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import 'express-async-errors';
import morgan from 'morgan';
import * as dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import authRouter from './routers/authRouter.js';
import characterRouter from './routers/characterRouter.js';
import battleRouter from "./routers/battleRouter.js";
import errorHandlerMiddleware from './middleware/errorHandlerMiddleware.js';

import http from 'http'; // Додайте http модуль для створення серверу
import { initializeSocket } from './controllers/battleController.js';

dotenv.config();

const app = express();
app.use(express.json());
// app.use(cors({ origin: 'http://localhost:3000' }));
app.use(cookieParser());

app.use((req, res, next) => {
    const appToken = req.headers['x-app-token'] || req.query.token;
    const method = req.method;
    if (appToken !== 'sertavion_unique_token' && (!method || method !== 'OPTIONS')) {
        console.log({ msg: '**************** Access forbidden *****************' });
        return res.status(403).json({ msg: 'Access forbidden' });
    }
    next();
});

const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost',
    'https://localhost',
    'capacitor://localhost',
    // 'file://'
];

app.use(cors({
    origin: (origin, callback) => {
        console.log(origin, '**************** origin *****************');
        if (allowedOrigins.includes(origin) || !origin) {
            console.log({ msg: '**************** allowed by CORS *****************' });
            callback(null, true);
        } else {
            console.log({ msg: '**************** Not allowed by CORS *****************' });
            callback(new Error('Not allowed by CORS'));
        }
    },
    allowedHeaders: ['X-App-Token', 'Content-Type'],
    credentials: true,
}));

if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

app.use('/users', authRouter);
app.use('/characters', characterRouter);
app.use('/battles', battleRouter);

// Not Found Middleware
app.use('*', (req, res) => {
  res.status(404).json({ msg: 'not found' });
});

app.use(errorHandlerMiddleware);

// Error Middleware
app.use((err, req, res, next) => {
    console.log(err);
    console.log('value *******************************', err)
    res.status(500).json({ msg: 'something went wrong' });
});

const port = process.env.PORT || 8080;

// try {
//     await mongoose.connect(process.env.MONGO_URL);
//     app.listen(port, () => {
//         console.log(`server running on PORT ${port}....`);
//     });
// } catch (error) {
//     console.log(error);
//     process.exit(1);
// }

// Створіть HTTP сервер
const server = http.createServer(app);

try {

    await mongoose.connect( process.env.MONGO_URL);
    // const mongoUri = process.env.MONGO_URL;
    // if (!mongoUri) {
    //     console.error("❌ MONGO_URL is not defined!");
    //     process.exit(1);
    // }
    // await mongoose.connect(mongoUri, {
    //     useNewUrlParser: true,
    //     useUnifiedTopology: true,
    // })
    //     .then(() => console.log("✅ Connected to MongoDB"))
    //     .catch(err => console.error("❌ MongoDB connection error:", err));

    // Ініціалізуйте WebSocket
    const io = initializeSocket(server);
    console.log('initializeSocket(server) **************************')

    // Запуск HTTP сервера
    server.listen(port, () => {
        console.log(`Server running on PORT ${port}...`);
    });
} catch (error) {
    console.log(error);
    process.exit(1);
}
