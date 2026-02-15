export type { DbUser, InstagramAccount, Rule, Message, MatchType } from './database';

export interface AuthUser {
  id: string;
  email?: string;
}

export interface RuleFormData {
  keyword: string;
  match_type: 'contains' | 'exact' | 'default';
  reply_text: string;
  priority: number;
}

export interface InstagramAccountPublic {
  id: string;
  user_id: string;
  page_id: string;
  ig_account_id: string;
  username?: string;
  bot_enabled: boolean;
  created_at: string;
}
