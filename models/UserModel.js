import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
    email: String,
    password: String,
    // nickname: String,
    role: {
        type: String,
        enum: ['guest', 'user', 'admin'],
        default: 'user',
    },
});

UserSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.password;
    return obj;
};

const User = mongoose.model('User', UserSchema);
const Guest = mongoose.model('Guest', UserSchema);

export { User, Guest };

// export default mongoose.model('User', UserSchema);
