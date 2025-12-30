
import { Contact, LeadStatus, Note, PurchaseCategory } from '../types';
import { supabase } from './supabase';

/**
 * 🛡️ LEADFLOW - PROTOCOLO DE SEGURANÇA MÁXIMA (SQL)
 * Execute este bloco no SQL Editor do Supabase.
 * --------------------------------------------------------------------------
 * 
 * -- 1. FUNÇÃO AUXILIAR PARA TIMESTAMPS
 * CREATE OR REPLACE FUNCTION handle_updated_at()
 * RETURNS TRIGGER AS $$
 * BEGIN
 *   NEW.updated_at = NOW();
 *   RETURN NEW;
 * END;
 * $$ LANGUAGE plpgsql;
 * 
 * -- 2. ESTRUTURA DE TABELAS REFORÇADA
 * CREATE TABLE IF NOT EXISTS public.users (
 *   id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL PRIMARY KEY,
 *   name TEXT,
 *   email TEXT,
 *   created_at TIMESTAMPTZ DEFAULT NOW()
 * );
 * 
 * CREATE TABLE IF NOT EXISTS public.contacts (
 *   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
 *   user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL DEFAULT auth.uid(),
 *   name TEXT NOT NULL,
 *   phone TEXT NOT NULL,
 *   email TEXT,
 *   origin TEXT DEFAULT 'Planilha',
 *   status TEXT DEFAULT 'Prospecção',
 *   category TEXT DEFAULT 'Automóvel',
 *   asset_value NUMERIC DEFAULT 15000,
 *   observations TEXT,
 *   tags TEXT[] DEFAULT '{}',
 *   notes JSONB DEFAULT '[]',
 *   is_favorite BOOLEAN DEFAULT FALSE,
 *   created_at TIMESTAMPTZ DEFAULT NOW(),
 *   updated_at TIMESTAMPTZ DEFAULT NOW()
 * );
 * 
 * -- 3. TRIGGER DE AUDITORIA AUTOMÁTICA
 * DROP TRIGGER IF EXISTS set_contacts_updated_at ON public.contacts;
 * CREATE TRIGGER set_contacts_updated_at
 *   BEFORE UPDATE ON public.contacts
 *   FOR EACH ROW EXECUTE PROCEDURE handle_updated_at();
 * 
 * -- 4. POLÍTICAS DE SEGURANÇA GRANULARES (RLS)
 * ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
 * ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
 * 
 * -- Usuários: Apenas leitura e update do próprio perfil
 * DROP POLICY IF EXISTS "Users: Select own" ON public.users;
 * CREATE POLICY "Users: Select own" ON public.users FOR SELECT USING (auth.uid() = id);
 * DROP POLICY IF EXISTS "Users: Update own" ON public.users;
 * CREATE POLICY "Users: Update own" ON public.users FOR UPDATE USING (auth.uid() = id);
 * 
 * -- Contatos: Isolamento total por operação
 * DROP POLICY IF EXISTS "Contacts: Select" ON public.contacts;
 * CREATE POLICY "Contacts: Select" ON public.contacts FOR SELECT USING (auth.uid() = user_id);
 * 
 * DROP POLICY IF EXISTS "Contacts: Insert" ON public.contacts;
 * CREATE POLICY "Contacts: Insert" ON public.contacts FOR INSERT WITH CHECK (auth.uid() = user_id);
 * 
 * DROP POLICY IF EXISTS "Contacts: Update" ON public.contacts;
 * CREATE POLICY "Contacts: Update" ON public.contacts FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
 * 
 * DROP POLICY IF EXISTS "Contacts: Delete" ON public.contacts;
 * CREATE POLICY "Contacts: Delete" ON public.contacts FOR DELETE USING (auth.uid() = user_id);
 * 
 * -- 5. ÍNDICES E AUTOMAÇÃO
 * CREATE UNIQUE INDEX IF NOT EXISTS contacts_phone_user_idx ON public.contacts (phone, user_id);
 * 
 * CREATE OR REPLACE FUNCTION public.handle_new_user()
 * RETURNS trigger AS $$
 * BEGIN
 *   INSERT INTO public.users (id, name, email)
 *   VALUES (new.id, new.raw_user_meta_data->>'name', new.email);
 *   RETURN new;
 * END;
 * $$ LANGUAGE plpgsql SECURITY DEFINER;
 * --------------------------------------------------------------------------
 */

export const dbService = {
  _getAuthUser: async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) throw new Error("Sessão expirada ou usuário não autenticado");
    return user;
  },

  getContacts: async (): Promise<Contact[]> => {
    try {
      const user = await dbService._getAuthUser();
      
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .eq('user_id', user.id)
        .order('is_favorite', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;

      return (data || []).map(item => ({
        id: item.id,
        userId: item.user_id,
        name: item.name,
        phone: item.phone,
        email: item.email,
        origin: item.origin,
        status: item.status as LeadStatus,
        category: (item.category || 'Automóvel') as PurchaseCategory,
        assetValue: Number(item.asset_value || 15000),
        observations: item.observations || '',
        tags: item.tags || [],
        notes: item.notes || [],
        isFavorite: !!item.is_favorite,
        createdAt: item.created_at,
        updatedAt: item.updated_at
      }));
    } catch (error) {
      console.error('Erro ao buscar contatos:', error);
      return [];
    }
  },

  createContact: async (contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'notes' | 'userId' | 'isFavorite'>) => {
    const user = await dbService._getAuthUser();
    
    const { data, error } = await supabase
      .from('contacts')
      .insert([{
        user_id: user.id, // Explicitamente associando ao usuário da sessão
        name: contact.name,
        phone: contact.phone,
        email: contact.email,
        origin: contact.origin,
        status: contact.status,
        category: contact.category,
        asset_value: contact.assetValue,
        observations: contact.observations,
        tags: contact.tags,
        is_favorite: false,
        notes: []
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  saveContacts: async (contacts: Contact[]) => {
    if (contacts.length === 0) return;
    const user = await dbService._getAuthUser();

    const payload = contacts.map(c => ({
      user_id: user.id,
      name: c.name,
      phone: c.phone,
      email: c.email,
      origin: c.origin,
      status: c.status,
      category: c.category || 'Automóvel',
      asset_value: c.assetValue || 15000,
      observations: c.observations || '',
      tags: c.tags || [],
      is_favorite: c.isFavorite || false,
      notes: c.notes || []
    }));

    const { error } = await supabase
      .from('contacts')
      .upsert(payload, { 
        onConflict: 'phone,user_id',
        ignoreDuplicates: false 
      });

    if (error) throw error;
  },

  updateContact: async (id: string, updates: Partial<Contact>) => {
    const user = await dbService._getAuthUser();
    
    // Construção de objeto limpo para evitar injeção de campos não autorizados
    const safeUpdates: any = {};
    if (updates.name !== undefined) safeUpdates.name = updates.name;
    if (updates.phone !== undefined) safeUpdates.phone = updates.phone;
    if (updates.email !== undefined) safeUpdates.email = updates.email;
    if (updates.status !== undefined) safeUpdates.status = updates.status;
    if (updates.category !== undefined) safeUpdates.category = updates.category;
    if (updates.assetValue !== undefined) safeUpdates.asset_value = updates.assetValue;
    if (updates.observations !== undefined) safeUpdates.observations = updates.observations;
    if (updates.tags !== undefined) safeUpdates.tags = updates.tags;
    if (updates.isFavorite !== undefined) safeUpdates.is_favorite = updates.isFavorite;
    
    // O updated_at será gerido pelo trigger no Postgres
    const { error } = await supabase
      .from('contacts')
      .update(safeUpdates)
      .eq('id', id)
      .eq('user_id', user.id); // Segurança extra no WHERE

    if (error) throw error;
  },

  deleteContact: async (id: string) => {
    const user = await dbService._getAuthUser();
    const { error } = await supabase
      .from('contacts')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) throw error;
  },

  addNote: async (contactId: string, content: string) => {
    const user = await dbService._getAuthUser();
    
    // Usando RPC ou lógica atômica seria ideal, mas mantendo a compatibilidade:
    const { data: contact, error: fetchError } = await supabase
      .from('contacts')
      .select('notes')
      .eq('id', contactId)
      .eq('user_id', user.id)
      .single();

    if (fetchError || !contact) throw new Error("Lead não encontrado.");

    const newNote: Note = {
      id: crypto.randomUUID(),
      content: content.trim(),
      createdAt: new Date().toISOString()
    };

    const { error: updateError } = await supabase
      .from('contacts')
      .update({ 
        notes: [newNote, ...(contact.notes || [])]
      })
      .eq('id', contactId)
      .eq('user_id', user.id);

    if (updateError) throw updateError;
  }
};
