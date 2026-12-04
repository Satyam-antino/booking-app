import { drizzle } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import * as Crypto from 'expo-crypto';
import * as SQLite from 'expo-sqlite';
import * as Keychain from 'react-native-keychain';
import migrations from '../../drizzle/migrations';

const DATABASE_NAME = 'event-booking.db';

const KEYCHAIN_SERVICE = 'event-booking-database-key';

type DrizzleDatabase = ReturnType<typeof drizzle>;

let databaseInstance: DrizzleDatabase | null = null;
let databasePromise: Promise<DrizzleDatabase> | null = null;

async function generateEncryptionKey(): Promise<string> {
   const randomBytes = await Crypto.getRandomBytesAsync(32);

   return Array.from(randomBytes)
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
}

async function getEncryptionKey(): Promise<string> {
   const credentials = await Keychain.getGenericPassword({
      service: KEYCHAIN_SERVICE,
   });

   if (credentials) {
      return credentials.password;
   }

   const key = await generateEncryptionKey();

   await Keychain.setGenericPassword('database-key', key, {
      service: KEYCHAIN_SERVICE,
   });

   return key;
}

export function getDatabase(): Promise<DrizzleDatabase> {
   if (databaseInstance) {
      return Promise.resolve(databaseInstance);
   }

   if (databasePromise) {
      return databasePromise;
   }

   databasePromise = (async () => {
      const sqliteDb = await SQLite.openDatabaseAsync(DATABASE_NAME);

      // Confirm SQLCipher is available in this native build
      const cipher = await sqliteDb.getFirstAsync<{
         cipher_version: string;
      }>('PRAGMA cipher_version');

      if (!cipher?.cipher_version) {
         throw new Error('SQLCipher is unavailable. Check app.json and rebuild the native app.');
      }

      const encryptionKey = await getEncryptionKey();

      await sqliteDb.execAsync(`PRAGMA key = '${encryptionKey}'`);

      await sqliteDb.execAsync(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;
    `);

      const db = drizzle(sqliteDb);

      await migrate(db, migrations);

      console.log('Database migrations completed successfully');

      databaseInstance = db;

      const tables = await sqliteDb.getAllAsync("SELECT name FROM sqlite_master WHERE type = 'table'");

      console.log('Database tables:', tables);

      return db;
   })();

   return databasePromise.catch((error) => {
      databasePromise = null;
      throw error;
   });
}
