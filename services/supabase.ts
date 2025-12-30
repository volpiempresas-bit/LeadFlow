
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://zrlcvrmrvkstdawbihdo.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_XNZseYwyNyEFB2Apo6eDDQ_Lm8a1v5a';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
