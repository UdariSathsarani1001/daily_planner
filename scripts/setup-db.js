/**
 * Appwrite Database Setup Script
 * 
 * Run:  node scripts/setup-db.js
 * 
 * Requires APPWRITE_API_KEY in your .env file.
 * Generate one at: Appwrite Console → Settings → API Keys
 * Scopes needed: databases.read, databases.write, collections.read,
 *                collections.write, attributes.read, attributes.write,
 *                indexes.read, indexes.write
 */

const { Client, Databases, ID, IndexType } = require('node-appwrite');
const fs = require('fs');
const path = require('path');

// ─── Load .env manually (no dotenv dependency needed) ────────────────────────
function loadEnv() {
    const envPath = path.resolve(__dirname, '../.env');
    if (!fs.existsSync(envPath)) {
        console.error('❌  .env file not found');
        process.exit(1);
    }
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    const env = {};
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const [key, ...rest] = trimmed.split('=');
        if (key) env[key.trim()] = rest.join('=').trim().replace(/^["']|["']$/g, '');
    }
    return env;
}

const env = loadEnv();

const ENDPOINT = env.EXPO_PUBLIC_APPWRITE_ENDPOINT;
const PROJECT_ID = env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;
const DATABASE_ID = env.EXPO_PUBLIC_APPWRITE_DATABASE_ID;
const LIST_COL_ID = env.EXPO_PUBLIC_APPWRITE_COLLECTION_ID_LIST;
const TASK_COL_ID = env.EXPO_PUBLIC_APPWRITE_COLLECTION_ID_TASK;
const API_KEY = env.APPWRITE_API_KEY;

if (!API_KEY) {
    console.error(
        '❌  APPWRITE_API_KEY is missing from .env\n' +
        '   Add it: Appwrite Console → Settings → API Keys → Create Key\n' +
        '   Required scopes: databases, collections, attributes, indexes'
    );
    process.exit(1);
}

// ─── Appwrite client (server SDK) ─────────────────────────────────────────────
const client = new Client()
    .setEndpoint(ENDPOINT)
    .setProject(PROJECT_ID)
    .setKey(API_KEY);

const db = new Databases(client);

// ─── Helper: create attribute, skip if already exists ─────────────────────────
async function safeCreate(label, fn) {
    try {
        await fn();
        console.log(`  ✅  ${label}`);
    } catch (err) {
        if (err?.code === 409 || err?.message?.includes('already exists') || err?.message?.includes('Attribute with the same key')) {
            console.log(`  ⏭   ${label} (already exists)`);
        } else {
            console.error(`  ❌  ${label}: ${err.message}`);
        }
    }
}

// ─── Helper: wait a bit between attribute creates (Appwrite processes async) ──
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
    console.log('\n🚀  Daily Planner – Appwrite Setup\n');
    console.log(`   Endpoint:    ${ENDPOINT}`);
    console.log(`   Project:     ${PROJECT_ID}`);
    console.log(`   Database:    ${DATABASE_ID}`);
    console.log(`   Lists col:   ${LIST_COL_ID}`);
    console.log(`   Tasks col:   ${TASK_COL_ID}\n`);

    // ── 1. Ensure database exists ──────────────────────────────────────────────
    console.log('📦  Verifying database…');
    try {
        await db.get(DATABASE_ID);
        console.log('  ✅  Database found\n');
    } catch {
        try {
            await db.create(DATABASE_ID, 'Daily Planner');
            console.log('  ✅  Database created\n');
        } catch (err) {
            console.error('  ❌  Could not get/create database:', err.message);
            process.exit(1);
        }
    }

    // ── 2. Ensure collections exist + enable Document Security ────────────────
    console.log('📋  Verifying collections…');
    for (const [label, colId] of [['todo_lists', LIST_COL_ID], ['tasks', TASK_COL_ID]]) {
        try {
            await db.getCollection(DATABASE_ID, colId);
            console.log(`  ✅  Collection '${label}' (${colId}) found`);
        } catch {
            try {
                await db.createCollection(DATABASE_ID, colId, label, [], true); // documentSecurity=true
                console.log(`  ✅  Collection '${label}' created`);
                continue; // already set documentSecurity on create
            } catch (err) {
                console.error(`  ❌  Could not create collection '${label}': ${err.message}`);
                continue;
            }
        }
        // Enable Document Security on existing collections
        try {
            await db.updateCollection(DATABASE_ID, colId, label, [], true); // documentSecurity=true
            console.log(`  ✅  Document Security enabled on '${label}'`);
        } catch (err) {
            console.error(`  ❌  Could not update '${label}': ${err.message}`);
        }
    }
    console.log();

    // ── 3. todo_lists attributes ───────────────────────────────────────────────
    console.log('🏷   Creating todo_lists attributes…');

    await safeCreate('userId (String)', () =>
        db.createStringAttribute(DATABASE_ID, LIST_COL_ID, 'userId', 255, true)
    );
    await delay(500);

    await safeCreate('title (String)', () =>
        db.createStringAttribute(DATABASE_ID, LIST_COL_ID, 'title', 255, true)
    );
    await delay(500);

    await safeCreate('date (String, YYYY-MM-DD)', () =>
        db.createStringAttribute(DATABASE_ID, LIST_COL_ID, 'date', 10, true)
    );
    await delay(500);

    await safeCreate('repeatDays (String[])', () =>
        db.createStringAttribute(DATABASE_ID, LIST_COL_ID, 'repeatDays', 5, false, null, true)
    );
    await delay(500);

    await safeCreate('createdAt (String)', () =>
        db.createStringAttribute(DATABASE_ID, LIST_COL_ID, 'createdAt', 50, true)
    );
    await delay(1000);

    // ── 4. todo_lists index ────────────────────────────────────────────────────
    console.log('\n🔑  Creating todo_lists indexes…');
    await safeCreate('userId index (Key)', () =>
        db.createIndex(DATABASE_ID, LIST_COL_ID, 'userId_index', IndexType.Key, ['userId'])
    );
    await delay(1000);
    console.log();

    // ── 5. tasks attributes ────────────────────────────────────────────────────
    console.log('🏷   Creating tasks attributes…');

    await safeCreate('listId (String)', () =>
        db.createStringAttribute(DATABASE_ID, TASK_COL_ID, 'listId', 36, true)
    );
    await delay(500);

    await safeCreate('title (String)', () =>
        db.createStringAttribute(DATABASE_ID, TASK_COL_ID, 'title', 255, true)
    );
    await delay(500);

    await safeCreate('isCompleted (Boolean)', () =>
        db.createBooleanAttribute(DATABASE_ID, TASK_COL_ID, 'isCompleted', true)
    );
    await delay(500);

    await safeCreate('time (String, optional)', () =>
        db.createStringAttribute(DATABASE_ID, TASK_COL_ID, 'time', 10, false)
    );
    await delay(500);

    await safeCreate('startTime (String, optional)', () =>
        db.createStringAttribute(DATABASE_ID, TASK_COL_ID, 'startTime', 10, false)
    );
    await delay(500);

    await safeCreate('endTime (String, optional)', () =>
        db.createStringAttribute(DATABASE_ID, TASK_COL_ID, 'endTime', 10, false)
    );
    await delay(500);

    await safeCreate('createdAt (String)', () =>
        db.createStringAttribute(DATABASE_ID, TASK_COL_ID, 'createdAt', 50, true)
    );
    await delay(1000);

    // ── 6. tasks index ─────────────────────────────────────────────────────────
    console.log('\n🔑  Creating tasks indexes…');
    await safeCreate('listId index (Key)', () =>
        db.createIndex(DATABASE_ID, TASK_COL_ID, 'listId_index', IndexType.Key, ['listId'])
    );
    await delay(500);

    console.log('\n✅  Setup complete! Your Appwrite database is ready.\n');
}

main().catch((err) => {
    console.error('\n❌  Unexpected error:', err.message);
    process.exit(1);
});
