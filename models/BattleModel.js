import mongoose from 'mongoose';

const battleSchema = new mongoose.Schema({
    password: String,
    battleFieldLength: Number,
    battleCards: [],
    players: [],
    // state: { type: Object, default: {} },
    isActive: { type: Boolean, default: false },
}, { timestamps: true });

const Battle = mongoose.model('Battle', battleSchema);
export default Battle;
