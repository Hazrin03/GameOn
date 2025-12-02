GameOn: Master Feature & Experience Plan
Version: 2.0 (Consolidated)
Status: Approved for Development
Date: December 2, 2025

1. High-Level User Journey (The "Happy Path")
This narrative describes the ideal experience a user has from their first second in the app to their first victory.
Arrival & Identity: User arrives at the landing page. They register (sign up) to create their "Gamer Identity." They are greeted with a "Welcome Mission" (e.g., "Set up your profile to earn 100 XP").
Verification: The user wants to play Valorant. They go to their profile, select Valorant, enter their rank (Diamond), and upload a screenshot proof. The system marks them as "Pending Verification" but allows them to start looking for matches immediately with a "Unverified" tag.
Discovery (Find Match): The user goes to "Find Match." They toggle "Mic Required" and "Duelist" role filters. They see a list of open lobbies. They spot a lobby titled "Ranked Grind - Need Smokes" hosted by a Verified Diamond player.
The Lobby: They click "Join." They enter the Lobby screen. They say "Hi" in the real-time chat. The Host sees their stats and decides to keep them. All 5 slots fill up.
Commitment: The Host clicks "Start Match." The status changes to "In Progress." The team exchanges in-game IDs in the chat and switches to the actual game (Valorant).
Resolution: After the game, the Host returns to GameOn and clicks "Complete Match."
Reward: A modal pops up for everyone. The user rates their teammates 5 stars. They immediately see an animation: "Level Up! You are now Level 2."
Retention: They check the Leaderboard and see they just passed their friend in rank. They decide to play one more.

2. Detailed Feature Specifications & Priority

Module 1: Authentication & Onboarding
Priority: P0 (Critical)
Feature: Registration, Login, Welcome Mission.

Module 2: User Profile & Verification
Priority: P0 (Critical)
Feature: Edit Profile, Add Game Profile, Verification Logic, Reputation Display.

Module 3: Matchmaking (Find & Host)
Priority: P0 (Critical)
Feature: Host Match Form, Lobby List, Real-time Filters.

Module 4: The Lobby Room
Priority: P0 (Critical)
Feature: Real-time Chat, Slot Management, Match State Controls.

Module 5: Post-Game & Ratings
Priority: P0 (Critical)
Feature: Rating Modal, Toxicity Reporting, History Log.

Module 6: Social & Gamification
Priority: P1 (High)
Feature: Friend System, Missions, Leveling, Leaderboard.

3. Comprehensive UX Considerations
Mobile First: Bottom navigation bar mandatory.
Information Density: Use icons for roles.
Feedback Loops: Spinners, Toasts, Empty States.
Toxicity Prevention: The "Mirror" Effect on low ratings.

4. Edge Case Encyclopedia
The "Lying" Host: Check host rank against verification.
The "Ghost" Lobby: Auto-close after 2 hours.
The "Rage Quit" Host: Disband lobby if host leaves.
Screenshot Manipulation: Community reporting (MVP).

5. Technical Dependencies
Frontend: React/Next.js, Tailwind CSS.
Backend: Node.js/Express.
DB: PostgreSQL.
Real-Time: Socket.io.
