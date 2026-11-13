import mongoose from "mongoose";
import bcrypt from "bcrypt";

const statsSchema = new mongoose.Schema(
    {
        gamesPlayed: { type: Number, default: 0, min: 0 },
        wins: { type: Number, default: 0, min: 0 },
        loses: { type: Number, default: 0, min: 0 },
        draws: {type: Number, default: 0, min: 0 },
        kills: { type: Number, default: 0, min: 0 },
        deaths:      { type: Number, default: 0, min: 0 },
        totalScore:  { type: Number, default: 0 },
    },
    { _id: false }
);

const settingsSchema = new mongoose.Schema(
    {
        keys: {
            up:    { type: String, default: "z" },
            down:  { type: String, default: "s" },
            left:  { type: String, default: "q" },
            right: { type: String, default: "d" },
            bomb:  { type: String, default: " " },
        },
    },
    { _id: false }
);

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            minlength: 3,
            maxlength: 20,
            match: /^[a-zA-Z0-9_]+$/,        
        },
        passwordHash: { type: String, required: true, select: false },
        stats: { type: statsSchema, default: () => ({}) },
        settings: { type: settingsSchema, default: () => ({}) },
    },
    { timestamps: true }
);

userSchema.index({ "stats.wins": -1 });
userSchema.index({ "stats.totalScore": -1 });

userSchema.methods.checkPassword = function (password) {
    if (!this.passwordHash) {
        throw new Error("passwordHash non chargé : utiliser .select('+passwordHash')");
    }
    return bcrypt.compare(password, this.passwordHash);
};

userSchema.statics.register = async function (username, password) {
    if (typeof password !== "string" || password.length < 6 || password.length > 72) {
        throw new Error("Le mot de passe doit contenir entre 6 et 72 caractères");
    }
    const passwordHash = await bcrypt.hash(password, 10); //10 est le cout de bcrypt
    try {
        return await this.create({ username, passwordHash });
    } catch (err) {
        if (err.code === 11000) {
            throw new Error("Ce nom d'utilisateur existe déjà");
        }
        throw err;
    }
};

// Retourne l'utilisateur si les identifiants sont corrects, sinon null
userSchema.statics.login = async function (username, password) {
    const user = await this.findOne({ username }).select("+passwordHash");
    if (!user) return null;
    const ok = await user.checkPassword(password);
    return ok ? user : null;
};

userSchema.set("toJSON", {
    transform: (doc, ret) => {
      delete ret.passwordHash;
      delete ret.__v;
      return ret;
    },
  });


export const User = mongoose.model("User", userSchema);