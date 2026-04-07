export const GAMES = [
  {
    id: 'it-takes-two',
    label: 'It Takes Two',
    category: 'PC',
    type: 'COOP',
    max_players: 2,
    fields: [
      { name: 'mic', label: 'Voice Chat', type: 'select', options: ['Mic', 'No Mic'] },
      { name: 'purpose', label: 'Gaming Purpose', type: 'select', options: ['Casual', 'Hardcore Grinding'] }
    ]
  },
  {
    id: 'overwatch',
    label: 'Overwatch 2',
    category: 'PC',
    type: 'COMPETITIVE',
    max_players: 5,
    fields: [
      { name: 'rank', label: 'Skill Tier', type: 'select', options: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Grandmaster', 'Champion'] },
      { name: 'role', label: 'In-Game Role', type: 'multiselect', options: ['Tank', 'Damage', 'Support'] }
    ]
  },
  {
    id: 'valorant',
    label: 'Valorant',
    category: 'PC',
    type: 'COMPETITIVE',
    max_players: 5,
    fields: [
      { name: 'rank', label: 'Rank Tier', type: 'select', options: ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ascendant', 'Immortal', 'Radiant'] },
      { name: 'role', label: 'Agent Class', type: 'multiselect', options: ['Duelist', 'Initiator', 'Sentinel', 'Controller'] }
    ]
  },
  {
    id: 'pubg-mobile',
    label: 'PUBG Mobile',
    category: 'Mobile',
    type: 'COMPETITIVE',
    max_players: 4,
    fields: [
      { name: 'rank', label: 'Tier', type: 'select', options: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Crown', 'Ace', 'Conqueror'] },
      { name: 'playstyle', label: 'Playstyle', type: 'select', options: ['Hot Drop', 'Safe'] },
      { name: 'mode', label: 'Mode', type: 'select', options: ['TPP', 'FPP'] },
      { name: 'mic', label: 'Mic', type: 'select', options: ['On', 'Off'] }
    ]
  },
  {
    id: 'mobile-legends',
    label: 'Mobile Legends',
    category: 'Mobile',
    type: 'COMPETITIVE',
    max_players: 5,
    fields: [
      { name: 'rank', label: 'Rank Tier', type: 'select', options: ['Warrior', 'Elite', 'Master', 'Grandmaster', 'Epic', 'Legend', 'Mythic', 'Mythical Honor', 'Mythical Glory', 'Mythical Immortal'] },
      { name: 'role', label: 'In-Game Role', type: 'multiselect', options: ['Roamer', 'Jungler', 'Exp Lane', 'Gold Lane', 'Mid Lane'] },
      { name: 'win_rate', label: 'Win Rate (%)', type: 'number', min: 0, max: 100 },
      { name: 'credit_score', label: 'Credit Score', type: 'number', min: 0, max: 110 }
    ]
  },
  {
    id: 'honor-of-kings',
    label: 'Honor of Kings',
    category: 'Mobile',
    type: 'COMPETITIVE',
    max_players: 5,
    fields: [
      { name: 'rank', label: 'Tier', type: 'select', options: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Grandmaster', 'Legend'] },
      { name: 'role', label: 'Lane Role', type: 'multiselect', options: ['Clash Lane', 'Farm Lane', 'Mid Lane', 'Jungle', 'Roam'] }
    ]
  },
  {
    id: 'pokemon-unite',
    label: 'Pokemon Unite',
    category: 'Mobile',
    type: 'COMPETITIVE',
    max_players: 5,
    fields: [
      { name: 'rank', label: 'Rank', type: 'select', options: ['Beginner', 'Great', 'Expert', 'Veteran', 'Ultra', 'Master (1200-1600)', 'Master 1600+'] },
      { name: 'role', label: 'Role', type: 'multiselect', options: ['Attacker', 'Speedster', 'Defender', 'All-Rounder', 'Supporter'] },
      { name: 'fair_play', label: 'Fair Play Points', type: 'number', min: 0, max: 100 }
    ]
  }
] as const
