
export enum LeadStatus {
  PROSPECCAO = 'Prospecção',
  ABORDAGEM = 'Abordagem',
  NEGOCIACAO = 'Negociação',
  OFERTA = 'Oferta',
  FECHAMENTO = 'Fechamento',
  PERDIDO = 'Perdido'
}

export type PurchaseCategory = 'Imóvel' | 'Automóvel' | 'Pesados' | 'Motos' | 'Serviços';

export interface Note {
  id: string;
  content: string;
  createdAt: string;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  origin: string;
  status: LeadStatus;
  category: PurchaseCategory;
  assetValue: number;
  observations: string;
  tags: string[];
  notes: Note[];
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}