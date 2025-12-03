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
