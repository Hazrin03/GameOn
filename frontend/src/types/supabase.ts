export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          username: string
          full_name: string | null
          avatar_url: string | null
          bio: string | null
          location: string | null
          genres: string[] | null
          onboarding_status: Json
          created_at: string
          updated_at: string
          reputation_score: number
          games_played: number
          xp: number
          level: number
        }
        Insert: {
          id: string
          username: string
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          location?: string | null
          genres?: string[] | null
          onboarding_status?: Json
          created_at?: string
          updated_at?: string
          reputation_score?: number
          games_played?: number
          xp?: number
          level?: number
        }
        Update: {
          id?: string
          username?: string
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          location?: string | null
          genres?: string[] | null
          onboarding_status?: Json
          created_at?: string
          updated_at?: string
          reputation_score?: number
          games_played?: number
          xp?: number
          level?: number
        }
        Relationships: [
          {
            foreignKeyName: "users_id_fkey"
            columns: ["id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      achievements: {
        Row: {
          id: string
          name: string
          description: string | null
          icon_url: string | null
          xp_reward: number
          created_at: string
        }
        Insert: {
          id: string
          name: string
          description?: string | null
          icon_url?: string | null
          xp_reward?: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          icon_url?: string | null
          xp_reward?: number
          created_at?: string
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          user_id: string
          achievement_id: string
          unlocked_at: string
        }
        Insert: {
          user_id: string
          achievement_id: string
          unlocked_at?: string
        }
        Update: {
          user_id?: string
          achievement_id?: string
          unlocked_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          }
        ]
      }
      friendships: {
        Row: {
          id: string
          user_id_1: string
          user_id_2: string
          status: 'pending' | 'accepted' | 'blocked'
          action_user_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id_1: string
          user_id_2: string
          status: 'pending' | 'accepted' | 'blocked'
          action_user_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id_1?: string
          user_id_2?: string
          status?: 'pending' | 'accepted' | 'blocked'
          action_user_id?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
           {
            foreignKeyName: "friendships_user_id_1_fkey"
            columns: ["user_id_1"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "friendships_user_id_2_fkey"
            columns: ["user_id_2"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "friendships_action_user_id_fkey"
            columns: ["action_user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      game_identities: {
        Row: {
          id: string
          user_id: string
          platform: string
          handle: string
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          platform: string
          handle: string
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          platform?: string
          handle?: string
          metadata?: Json
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_identities_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      lobbies: {
        Row: {
          id: string
          host_id: string
          game_id: string
          title: string
          description: string | null
          requirements: Json
          status: 'open' | 'full' | 'in_game' | 'closed'
          max_players: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          host_id: string
          game_id: string
          title: string
          description?: string | null
          requirements?: Json
          status?: 'open' | 'full' | 'in_game' | 'closed'
          max_players?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          host_id?: string
          game_id?: string
          title?: string
          description?: string | null
          requirements?: Json
          status?: 'open' | 'full' | 'in_game' | 'closed'
          max_players?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lobbies_host_id_fkey"
            columns: ["host_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      lobby_members: {
        Row: {
          id: string
          lobby_id: string
          user_id: string
          role: 'host' | 'member'
          joined_at: string
        }
        Insert: {
          id?: string
          lobby_id: string
          user_id: string
          role?: 'host' | 'member'
          joined_at?: string
        }
        Update: {
          id?: string
          lobby_id?: string
          user_id?: string
          role?: 'host' | 'member'
          joined_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lobby_members_lobby_id_fkey"
            columns: ["lobby_id"]
            referencedRelation: "lobbies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lobby_members_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      match_ratings: {
        Row: {
          id: string
          lobby_id: string
          rater_id: string
          rated_id: string
          stars: number
          tags: string[] | null
          created_at: string
        }
        Insert: {
          id?: string
          lobby_id: string
          rater_id: string
          rated_id: string
          stars: number
          tags?: string[] | null
          created_at?: string
        }
        Update: {
          id?: string
          lobby_id?: string
          rater_id?: string
          rated_id?: string
          stars?: number
          tags?: string[] | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_ratings_lobby_id_fkey"
            columns: ["lobby_id"]
            referencedRelation: "lobbies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_ratings_rater_id_fkey"
            columns: ["rater_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_ratings_rated_id_fkey"
            columns: ["rated_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      user_reports: {
        Row: {
          id: string
          lobby_id: string | null
          reporter_id: string
          reported_id: string
          reason: string
          status: 'pending' | 'reviewed' | 'dismissed'
          created_at: string
        }
        Insert: {
          id?: string
          lobby_id?: string | null
          reporter_id: string
          reported_id: string
          reason: string
          status?: 'pending' | 'reviewed' | 'dismissed'
          created_at?: string
        }
        Update: {
          id?: string
          lobby_id?: string | null
          reporter_id?: string
          reported_id?: string
          reason?: string
          status?: 'pending' | 'reviewed' | 'dismissed'
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_reports_lobby_id_fkey"
            columns: ["lobby_id"]
            referencedRelation: "lobbies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_reports_reported_id_fkey"
            columns: ["reported_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      lobby_messages: {
        Row: {
          id: string
          lobby_id: string
          user_id: string | null
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          lobby_id: string
          user_id?: string | null
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          lobby_id?: string
          user_id?: string | null
          content?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lobby_messages_lobby_id_fkey"
            columns: ["lobby_id"]
            referencedRelation: "lobbies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lobby_messages_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
