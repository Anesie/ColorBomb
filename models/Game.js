import mongoose from "mongoose";

export const TEAMS = ["red", "blue", "green", "yellow"];

const playerResultSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        username: { type: String, required: true },
        team: { type: String, enum: TEAMS, required: true },
        kills: { type: Number, default: 0, min: 0},
        deaths: { type: Number, default: 0, min: 0 },
        score: { type: Number, default: 0 },
    },
    { _id: false }
); //team est dans Game.js puisque les joeurs peutent changer de teams quand elles veutent

const teamResultSchema = new mongoose.Schema(
    {
        name: { type: String, enum: TEAMS, required: true },
        players: { type: Number, required: true, min: 1},
        kills: { type: Number, default: 0, min: 0 },
        score:   { type: Number, default: 0 },
    },
    { _id: false }
)

const gameSchema = new mongoose.Schema(
    {
        roomId: { type: String },
        map: { type: String, default: "classic" },
        startedAt: { type: Date, required: true },
        endedAt: { type: Date, required: true },
        planDurationSec: { type: Number, default: 90, min: 1},
        winnerTeam: { type: String, enum: [...TEAMS, null], default: null },
        teams: {
            type: [teamResultSchema],
            validate: [
                {
                    validator: (arr) => arr.length >= 2,
                    message: "Une partie doit contenir au moins 2 équipes",
                },
                {
                    validator: (arr) => new Set(arr.map((p) => p.team)).size === 2,
                    message: "Chaque joueur doit appartenir à une équipe différente",
                },
            ],
        },
        players: {
            type: [playerResultSchema],
            validate: [
                {
                    validator: (arr) => arr.length >= 2 && arr.length <= 4,
                    message: "Une partie doit contenir au moins 2 joueurs",
                },
                {
                    validator: (arr) => new Set(arr.map((p) => p.team)).size === arr.length,
                    message: "Chaque joueur doit appartenir à une équipe différente"
                },
            ],
        },
    },
    { timestamp: true }
);

// Validations qui comparent plusieurs champs entre eux
gameSchema.pre("validate", function () {
    if (this.endedAt < this.startedAt) {
        this.invalidate("endedAt", "endedAt doit être après startedAt");
    }

    const teamNames = new Set(this.teams.map((t) => t.name));

    if (this.winnerTeam && !teamNames.has(this.winnerTeam)) {
        this.invalidate("winnerTeam", "winnerTeam doit être l'une des équipes de la partie");
    }

    for (const p of this.players) {
        if (!teamNames.has(p.team)) {
            this.invalidate("players", `Le joueur ${p.username} est dans l'équipe ${p.team}, absente de teams`);
        }
    }
});

gameSchema.index({ endedAt: -1}); //pour consulter les historiques de parties récents; -1 = décroissant
gameSchema.index({"players.user": 1 }); // pour faciliter la consultation des historiques d'une joueuse

export const Game = mongoose.model("Game", gameSchema);