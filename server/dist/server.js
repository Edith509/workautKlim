"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/server.ts
const db_1 = require("./config/db");
const app_1 = __importDefault(require("./app"));
const env_1 = require("./config/env");
const bot_1 = require("./bot/bot"); // 👈
async function start() {
    try {
        await (0, db_1.connectDB)();
        app_1.default.listen(env_1.PORT, () => {
            console.log(`✅ Server running at http://localhost:${env_1.PORT}`);
        });
        (0, bot_1.initBot)(); // 👈 запуск бота вместе с сервером
    }
    catch (err) {
        console.error('Server start error', err);
        process.exit(1);
    }
}
start();
