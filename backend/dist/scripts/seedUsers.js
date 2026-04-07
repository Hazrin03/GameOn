"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supabase_js_1 = require("@supabase/supabase-js");
const faker_1 = require("@faker-js/faker");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const supabaseUrl = 'https://ubvaqzzeaukorakzexuo.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseServiceKey) {
    console.error('❌ Missing SUPABASE_SERVICE_ROLE_KEY in .env');
    process.exit(1);
}
// Create Supabase client with Service Role Key (bypasses RLS)
const supabase = (0, supabase_js_1.createClient)(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});
async function seed() {
    try {
        console.log('🌱 Starting Auth-aware API seeding (50 users)...');
        for (let i = 0; i < 50; i++) {
            const email = faker_1.faker.internet.email({ provider: 'example.com' });
            const password = 'Password123!';
            const username = (faker_1.faker.string.alpha(5) + faker_1.faker.number.int(999)).toLowerCase();
            console.log(`[${i + 1}/50] Creating user: ${username}...`);
            // 1. Create User in Supabase Auth
            const { data: authData, error: authError } = await supabase.auth.admin.createUser({
                email,
                password,
                email_confirm: true,
                user_metadata: { username }
            });
            if (authError) {
                console.error(`  Skipping ${username}: Auth error - ${authError.message}`);
                continue;
            }
            const userId = authData.user.id;
            // 2. Update the public.users record (which should be created by a trigger, 
            // but we will upsert/update to ensure all mock data is present)
            const { error: profileError } = await supabase
                .from('users')
                .update({
                full_name: faker_1.faker.person.fullName(),
                avatar_url: faker_1.faker.image.avatar(),
                bio: faker_1.faker.lorem.sentence(),
                level: faker_1.faker.number.int({ min: 1, max: 50 }),
                xp: faker_1.faker.number.int({ min: 0, max: 1000 }),
                reputation_score: faker_1.faker.number.float({ min: 1, max: 5, multipleOf: 0.1 }),
            })
                .eq('id', userId);
            if (profileError) {
                console.error(`  Warning: Profile update failed for ${userId}: ${profileError.message}`);
            }
            // 3. Seed Game Identity
            const { error: idError } = await supabase.from('game_identities').insert({
                user_id: userId,
                platform: faker_1.faker.helpers.arrayElement(['Steam', 'Riot', 'Discord']),
                handle: username,
                metadata: { rank: 'Gold', hours: faker_1.faker.number.int(500) }
            });
            if (idError)
                console.error(`  Warning: Identity failed: ${idError.message}`);
        }
        console.log('✅ Seeding completed! (Check your Supabase Dashboard -> Auth)');
    }
    catch (err) {
        console.error('❌ Seeding failed:', err);
    }
    finally {
        process.exit();
    }
}
seed();
