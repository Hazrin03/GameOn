"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const connection_1 = require("../db/connection");
async function run() {
    console.log('🚀 Running local database initialization...');
    try {
        await (0, connection_1.initDatabase)();
        console.log('✅ Local database initialized successfully');
    }
    catch (err) {
        console.error('❌ Local initialization failed:', err);
    }
    finally {
        process.exit();
    }
}
run();
