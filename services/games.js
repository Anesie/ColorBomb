import mongoose from "mongoose";
import { Game, TEAMS } from "../models/Game.js";
import { User } from "../models/Users.js";


export async function saveGameResult({ matchId, roomId, map, startedAt, winnerTeam, players }) {
    if (!matchId) {
        throw new Error("matchId est obligatoire");
    }

    const existing = await Game.findOne({ matchId });
    if (existing) {
        return { game: existing, alreadySaved: true };
    }

    const teams = TEAMS
        .map((name) => {
            const members = players.filter((p) => p.team === name);
            return {
                name,
                players: members.length,
                kills: members.reduce((sum, p) => sum + (p.kills || 0), 0),
                score: members.reduce((sum, p) => sum + (p.score || 0), 0),
            };
        })
        .filter((t) => t.players > 0);

    const session = await mongoose.startSession();
    try {
        let game;

        await session.withTransaction(async () => {
            [game] = await Game.create(
                [{
                    matchId,
                    roomId,
                    map,
                    startedAt,
                    endedAt: new Date(),
                    winnerTeam: winnerTeam ?? null,
                    teams,
                    players,
                }],
                { session }
            );

            const isDraw = !winnerTeam;

            const result = await User.bulkWrite(
                players.map((p) => {
                    const isWin = p.team === winnerTeam;
                    return {
                        updateOne: {
                            filter: { _id: p.user },
                            update: {
                                $inc: {
                                    "stats.gamesPlayed": 1,
                                    "stats.wins": isWin ? 1 : 0,
                                    "stats.loses": !isDraw && !isWin ? 1 : 0,
                                    "stats.draws": isDraw ? 1 : 0,
                                    "stats.kills": p.kills || 0,
                                    "stats.deaths": p.deaths || 0,
                                    "stats.totalScore": p.score || 0,
                                },
                            },
                        },
                    };
                }),
                { session }
            );

            if (result.matchedCount !== players.length) {
                throw new Error("Un ou plusieurs joueurs n'existent pas en base");
            }
        });

        return { game, alreadySaved: false };
    } catch (err) {
        // Deux appels simultanés : l'index unique sur matchId a bloqué le second
        if (err.code === 11000) {
            const game = await Game.findOne({ matchId });
            return { game, alreadySaved: true };
        }
        throw err;
    } finally {
        await session.endSession();
    }
}
