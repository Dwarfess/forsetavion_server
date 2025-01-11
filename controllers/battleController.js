import {StatusCodes} from "http-status-codes";
import { Server } from 'socket.io';
import Battle from '../models/BattleModel.js';
import { Guest, User } from '../models/UserModel.js';
import { NotFoundError } from '../errors/customErrors.js';

let connections = {}; // Мапа для збереження підключених клієнтів за battleId

// Функція для ініціалізації WebSocket
let io = {}; // TODO: refactor this part of code and "let io"
export const initializeSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: ['http://localhost:3000'], // Дозволяємо запити з цього домену
            methods: ['GET', 'POST'],           // Дозволені методи
            allowedHeaders: ['X-App-Token', 'Content-Type'], // Дозволені заголовки
            credentials: true                   // Дозволяємо використання credentials (cookies, headers)
        }
    });

    // При підключенні нового клієнта
    io.on('connection', (socket) => {
        console.log('A user connected:', socket.id);

        // Відслідковуємо підключення до конкретного battleId
        socket.on('joinBattle', (battleId) => {
            console.log(`User joined battle ${battleId}`);
            // Створюємо мапу підключених клієнтів
            if (!connections[battleId]) {
                connections[battleId] = [];
            }

            socket.battleId = battleId;
            connections[battleId].push(socket);
            socket.join(battleId);

            console.log('joinBattle connections *****************************', connections);
        });

        // Обробник події battleAction
        socket.on('battleAction', (data) => {
            console.log('Received battle action:', data);

            const { battleId, action, nickname, selectedCardIndex, battleCardFromAnotherPlayer } = data;

            // Оновлюємо стан батлу та передаємо оновлені дані всім підключеним клієнтам
            io.to(battleId).emit('battleUpdate', {
                action,
                nickname,
                selectedCardIndex,
                battleCardFromAnotherPlayer,
            });
        });

        // Обробник відключення клієнта
        socket.on('disconnect', () => {
            console.log('A user disconnected:', socket.id);
            // Видаляємо клієнта з мапи підключень при його відключенні
            // for (const battleId in connections) {
            const battleId = socket.battleId;
            connections[battleId] = connections[battleId].filter(connectionSocket => connectionSocket.id !== socket.id);

            if (connections[battleId].length === 0) {
                delete connections[battleId];
                deleteBattleAfterDisconnection(battleId);
            }
            // }

            console.log('disconnect connections *****************************', connections);
        });

        console.log('connections *****************************', connections);
    });

    return io;
};

// При підключенні нового клієнта
// io.on('connection', (socket) => {
//     console.log('A user connected:', socket.id);
//
//     // Відслідковуємо підключення до конкретного battleId
//     socket.on('joinBattle', (battleId) => {
//         console.log(`User joined battle ${battleId}`);
//         // Створюємо мапу підключених клієнтів
//         if (!connections[battleId]) {
//             connections[battleId] = [];
//         }
//         connections[battleId].push(socket);
//         socket.join(battleId);
//     });
//
//     // Обробник події battleAction
//     socket.on('battleAction', (data) => {
//         console.log('Received battle action:', data);
//
//         const { battleId, action, nickname, selectedCardIndex, battleCardFromAnotherPlayer } = data;
//
//         // Оновлюємо стан батлу та передаємо оновлені дані всім підключеним клієнтам
//         io.to(battleId).emit('battleUpdate', {
//             action,
//             nickname,
//             selectedCardIndex,
//             battleCardFromAnotherPlayer,
//         });
//     });
//
//     // Обробник відключення клієнта
//     socket.on('disconnect', () => {
//         console.log('A user disconnected:', socket.id);
//         // Видаляємо клієнта з мапи підключень при його відключенні
//         for (const battleId in connections) {
//             connections[battleId] = connections[battleId].filter(s => s.id !== socket.id);
//         }
//     });
// });

export const createBattle = async (req, res) => {
    // console.log('req.body******************', req.body)
    const battle = await Battle.create(req.body);

    // battleUpdates(req, res);
    res.status(StatusCodes.CREATED).json(battle);
}

export const getRandomBattle = async (req, res) => {
    console.log('test ***********************')
    const battles = await Battle.find({isActive: false});

    const battle = battles[Math.floor(Math.random() * battles.length)];

    if (!battle) {
        return res.status(StatusCodes.NOT_FOUND).json({msg: 'No available battles found'});
    }

    res.status(StatusCodes.OK).json(battle);
}

export const getBattle = async (req, res) => {
    const { id } = req.params;
    const currentBattle = await Battle.findOne({ _id: id });

    if (!currentBattle) throw new NotFoundError(`no battle with id : ${id}`);

    res.status(StatusCodes.OK).json(currentBattle);
}

// const connections = {};
export const connectBattle = (req, res) => {
    // const { id } = req.params;
    //
    // res.setHeader('Content-Type', 'text/event-stream');
    // res.setHeader('Cache-Control', 'no-cache');
    // res.setHeader('Connection', 'keep-alive');
    //
    // if (!connections[id]) {
    //     connections[id] = [];
    // }
    // connections[id].push(res);
    //
    // console.log('SSE **************************')
    // req.on('close', () => {
    //     connections[id] = connections[id].filter(conn => conn !== res);
    // });
};

// Повідомити всіх підключених гравців про оновлення батлу
// const notifyPlayers = (battleId, data) => {
//     console.log(battleId, '****************battleId********************')
//     console.log(connections, '****************connections[battleId]********************')
//     if (connections[battleId]) {
//         connections[battleId].forEach((res) => {
//             console.log(battleId, '****************Battle ID********************')
//             // res.status(StatusCodes.OK).json(battle);
//             res.write(`data: ${JSON.stringify(data)}\n\n`);
//         });
//     }
// };

export const updateBattle = (req, res) => {
    // const data = req.body;
    //
    // notifyPlayers(data.battleId, data);
    // res.status(StatusCodes.OK);
}

export const joinBattle = async (req, res) => {
    const battle = req.body;
    const updatedBattle = await Battle.findByIdAndUpdate(battle._id, battle, {
        new: true,
    });

    if (!updatedBattle) {
        console.log('req.body 1******************', req.body)
        res.status(StatusCodes.NOT_FOUND).json({ msg: `no battle with id ${battle.id}` });
    } else {
        console.log('req.body 2******************', req.body)
        // notifyPlayers(battle._id, updatedBattle);
        io.to(battle._id).emit('battleUpdate', updatedBattle);
        res.status(StatusCodes.OK).json(updatedBattle);
    }
}

export const deleteBattle = async (req, res) => {
    const { id } = req.params;
    const battle = await Battle.findByIdAndDelete(id);

    // if (!removedJob) {
    //     return res.status(404).json({ msg: `no job with id ${id}` });
    // }
    res.status(200).json({ battle });
};

export const deleteBattleAfterDisconnection = async (id) => {
    // const { id } = req.params;
    const battle = await Battle.findByIdAndDelete(id);
    if (battle) {
        console.log(`battle with id ${id} was deleted`);
    } else {
        console.log(`battle with id ${id} was not found`);
    }
    // if (!removedJob) {
    //     return res.status(404).json({ msg: `no job with id ${id}` });
    // }
    // res.status(200).json({ battle });
};
