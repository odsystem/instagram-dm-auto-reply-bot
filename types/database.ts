/**
 * Database types for Supabase tables.
 * Mirrors the schema in supabase/migrations or README.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface DbUser {
  id: string;
  email: string;
  created_at: string;
}

export interface InstagramAccount {
  id: string;
  user_id: string;
  access_token: string;
  page_id: string;
  ig_account_id: string;
  username?: string;
  bot_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export type MatchType = 'contains' | 'exact' | 'default';

export interface Rule {
  id: string;
  user_id: string;
  keyword: string;
  match_type: MatchType;
  reply_text: string;
  priority: number;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  user_id: string;
  sender_id: string;
  message_text: string;
  replied: boolean;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      users: { Row: DbUser; Insert: Omit<DbUser, 'id'>; Update: Partial<DbUser> };
      instagram_accounts: {
        Row: InstagramAccount;
        Insert: Omit<InstagramAccount, 'id' | 'created_at' | 'updated_at'> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<InstagramAccount, 'id'>>;
      };
      rules: {
        Row: Rule;
        Insert: Omit<Rule, 'id' | 'created_at' | 'updated_at'> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<Rule, 'id'>>;
      };
      messages: {
        Row: Message;
        Insert: Omit<Message, 'id' | 'created_at'> & { created_at?: string };
        Update: Partial<Omit<Message, 'id'>>;
      };
    };
  };
}
