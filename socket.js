import { Server } from 'socket.io';

// Об'єкт для тимчасового зберігання боїв
const battles = {};

// Функція для ініціалізації WebSocket
export const initializeSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: ['http://localhost:3000'], // Дозволяємо запити з цього домену
            methods: ['GET', 'POST'],           // Дозволені методи
            allowedHeaders: ['X-App-Token', 'Content-Type'], // Дозволені заголовки
            credentials: true                   // Дозволяємо використання credentials (cookies, headers)
        }
    });

    io.on('connection', (socket) => {
        console.log(`New client connected: ${socket.id}`);

        // Створення бою
        socket.on('createBattle', (battleData) => {
            const battleId = generateBattleId(); // Генерація унікального ID для бою
            battles[battleId] = {
                players: [socket.id],  // Перший гравець
                status: 'waiting',     // Стан бою
                data: battleData       // Додаткова інформація про бій
            };
            console.log(`Battle created with ID: ${battleId}`, battles[battleId]);

            // Відправляємо клієнту ID створеного бою
            socket.emit('battleCreated', { battleId });
        });

        // Підключення другого гравця до бою
        socket.on('joinBattle', (battleId) => {
            const battle = battles[battleId];
            if (battle) {
                if (battle.players.length < 2) {
                    battle.players.push(socket.id);  // Другий гравець приєднується до бою
                    battle.status = 'ready';         // Бій готовий
                    io.to(battle.players[0]).emit('playerJoined', { playerId: socket.id });
                    io.to(socket.id).emit('joinedBattle', { battleId, playerId: socket.id });
                } else {
                    socket.emit('battleFull', { msg: 'This battle is already full' });
                }
            } else {
                socket.emit('battleNotFound', { msg: 'Battle not found' });
            }
        });

        socket.on('disconnect', () => {
            console.log(`Client disconnected: ${socket.id}`);
            // Можна додати логіку видалення гравця з бою
        });
    });

    return io;
};

// Функція для генерації унікального ID бою
const generateBattleId = () => {
    return `battle_${Math.random().toString(36).substr(2, 9)}`;
};
