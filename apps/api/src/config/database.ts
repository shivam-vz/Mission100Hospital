// ═══════════════════════════════════════════════════
// Mission100 — MongoDB Connection Manager
// ═══════════════════════════════════════════════════

import mongoose from 'mongoose';
import { env } from './index';
import logger from './logger';

// ─── Connection Options ───
const connectionOptions: mongoose.ConnectOptions = {
    maxPoolSize: 50,
    minPoolSize: 5,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    retryWrites: true,
    retryReads: true,
};

// ─── Singleton Pattern (cached in global for dev hot-reload) ───
interface MongooseCache {
    conn: mongoose.Mongoose | null;
    promise: Promise<mongoose.Mongoose> | null;
}

const globalForMongoose = global as unknown as { mongoose: MongooseCache };

if (!globalForMongoose.mongoose) {
    globalForMongoose.mongoose = { conn: null, promise: null };
}

const cached = globalForMongoose.mongoose;

// ─── Connect to MongoDB ───
export async function connectDB(): Promise<mongoose.Mongoose> {
    if (cached.conn) {
        logger.info('📦 Using existing MongoDB connection.');
        return cached.conn;
    }

    if (!cached.promise) {
        cached.promise = connectWithRetry();
    }

    try {
        cached.conn = await cached.promise;
        return cached.conn;
    } catch (error) {
        cached.promise = null; // Reset so next attempt can retry
        throw error;
    }
}

// ─── Connect with Retry Logic ───
async function connectWithRetry(retries = 3, delay = 2000): Promise<mongoose.Mongoose> {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            const mongooseInstance = await mongoose.connect(env.mongodbUri, connectionOptions);

            logger.info(`🏥 MongoDB connected successfully (attempt ${attempt})`);
            logger.info(`🔗 Database: ${mongooseInstance.connection.name}`);
            logger.info(`📡 Host: ${mongooseInstance.connection.host}`);

            // ─── Connection Event Handlers ───
            mongooseInstance.connection.on('connected', () => {
                logger.info('MongoDB: Connected');
            });

            mongooseInstance.connection.on('disconnected', () => {
                logger.warn('MongoDB: Disconnected');
            });

            mongooseInstance.connection.on('error', (err: Error) => {
                logger.error('MongoDB: Connection error:', err);
            });

            mongooseInstance.connection.on('reconnected', () => {
                logger.info('MongoDB: Reconnected');
            });

            return mongooseInstance;
        } catch (error) {
            logger.error(`MongoDB connection attempt ${attempt} failed:`, error);

            if (attempt === retries) {
                logger.error('❌ All MongoDB connection attempts failed.');
                throw error;
            }

            logger.info(`⏳ Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }

    throw new Error('MongoDB connection failed after all retries.');
}

// ─── Close Connection (for graceful shutdown) ───
export async function closeConnection(): Promise<void> {
    if (cached.conn) {
        await cached.conn.connection.close();
        cached.conn = null;
        cached.promise = null;
        logger.info('MongoDB connection closed.');
    }
}

// ─── Check Connection Status ───
export function isConnected(): boolean {
    return mongoose.connection.readyState === 1; // 1 = connected
}

export default connectDB;