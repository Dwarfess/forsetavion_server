import mongoose from 'mongoose';

const CharacterSchema = new mongoose.Schema({
    userId: String,
    // userRole: 'users',
    nickname: String,
    avatar: String,
    hero: Object,
    coins: Number,
    spheres: Number,
    score: Number,
    artifacts: Array,
    inventory: Object
});

export default mongoose.model('Character', CharacterSchema);
