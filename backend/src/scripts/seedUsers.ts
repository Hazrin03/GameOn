import { createClient } from '@supabase/supabase-js';
import { faker } from '@faker-js/faker';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = 'https://ubvaqzzeaukorakzexuo.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseServiceKey) {
  console.error('❌ Missing SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const GAME_IDS = ['valorant', 'overwatch', 'mobile-legends', 'pubg-mobile', 'it-takes-two', 'honor-of-kings', 'pokemon-unite'];

async function seed() {
  try {
    console.log('🌱 Starting refined API seeding (50 users + Lobbies)...');

    const userIds: string[] = [];

    for (let i = 0; i < 50; i++) {
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();
      // Clean username: alphanumeric, 3-15 chars
      const username = (firstName.slice(0, 6) + faker.number.int({ min: 10, max: 9999 })).toLowerCase().slice(0, 15);
      const email = faker.internet.email({ firstName, lastName, provider: 'example.com' });
      const fullName = `${firstName} ${lastName}`;

      console.log(`[${i+1}/50] Creating user: ${username} (${fullName})...`);

      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email,
        password: 'Password123!',
        email_confirm: true,
        user_metadata: { username, full_name: fullName }
      });

      if (authError) {
        console.error(`  Skipping: ${authError.message}`);
        continue;
      }

      const userId = authData.user.id;
      userIds.push(userId);

      // Update Profile
      await supabase.from('users').update({
        full_name: fullName,
        avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        bio: faker.person.bio(),
        level: faker.number.int({ min: 1, max: 50 }),
        xp: faker.number.int({ min: 0, max: 1000 }),
        reputation_score: faker.number.float({ min: 3.5, max: 5, multipleOf: 0.1 }),
        onboarding_status: { completed: true }
      }).eq('id', userId);

      // Seed Game Identity
      await supabase.from('game_identities').insert({
        user_id: userId,
        platform: faker.helpers.arrayElement(GAME_IDS),
        handle: username + '#' + faker.number.int({ min: 1000, max: 9999 }),
        metadata: { rank: 'Gold', hours: faker.number.int({ min: 100, max: 2000 }) }
      });
    }

    // 2. Seed Lobbies
    console.log('🏠 Seeding Lobbies...');
    const lobbyIds: string[] = [];
    for (let i = 0; i < 15; i++) {
      const hostId = faker.helpers.arrayElement(userIds);
      const gameId = faker.helpers.arrayElement(GAME_IDS);
      
      const { data: lobby, error: lobbyError } = await supabase.from('lobbies').insert({
        host_id: hostId,
        game_id: gameId,
        title: `${faker.word.adjective()} ${gameId.replace('-', ' ')} Room`,
        description: faker.lorem.sentence(),
        status: 'open',
        max_players: faker.number.int({ min: 2, max: 10 }),
        requirements: { min_level: faker.number.int({ min: 1, max: 10 }) }
      }).select().single();

      if (lobby) {
        lobbyIds.push(lobby.id);
        // Add host as member
        await supabase.from('lobby_members').insert({
          lobby_id: lobby.id,
          user_id: hostId,
          role: 'host'
        });
      }
    }

    // 3. Join users to random lobbies
    console.log('👥 Filling Lobbies...');
    for (const lobbyId of lobbyIds) {
      const numMembers = faker.number.int({ min: 1, max: 4 });
      const randomUsers = faker.helpers.arrayElements(userIds, numMembers);
      
      for (const userId of randomUsers) {
        await supabase.from('lobby_members').insert({
          lobby_id: lobbyId,
          user_id: userId,
          role: 'member'
        }).select(); // use select to ignore conflicts if they happen to be the host
      }
    }

    console.log('✅ Refined Seeding completed!');
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  } finally {
    process.exit();
  }
}

seed();