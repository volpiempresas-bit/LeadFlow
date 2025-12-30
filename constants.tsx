
import React from 'react';
import { LeadStatus, PurchaseCategory } from './types';

export const STATUS_COLORS: Record<LeadStatus, string> = {
  [LeadStatus.PROSPECCAO]: 'bg-slate-50 text-slate-500 border-slate-200',
  [LeadStatus.ABORDAGEM]: 'bg-red-50 text-red-800 border-red-100',
  [LeadStatus.NEGOCIACAO]: 'bg-red-100 text-red-900 border-red-200',
  [LeadStatus.OFERTA]: 'bg-amber-400 text-amber-950 border-amber-500 shadow-sm',
  [LeadStatus.FECHAMENTO]: 'bg-emerald-700 text-white border-emerald-800 shadow-md',
  [LeadStatus.PERDIDO]: 'bg-gray-900 text-white border-black shadow-md',
};

export const STATUS_COLORS_STRONG: Record<LeadStatus, string> = {
  [LeadStatus.PROSPECCAO]: 'bg-slate-400',
  [LeadStatus.ABORDAGEM]: 'bg-red-700',
  [LeadStatus.NEGOCIACAO]: 'bg-red-900',
  [LeadStatus.OFERTA]: 'bg-amber-500',
  [LeadStatus.FECHAMENTO]: 'bg-emerald-700',
  [LeadStatus.PERDIDO]: 'bg-gray-900',
};

export const PURCHASE_CATEGORIES: PurchaseCategory[] = [
  'Imóvel',
  'Automóvel',
  'Pesados',
  'Motos',
  'Serviços'
];

export const ASSET_VALUE_LIMITS = {
  MIN: 15000,
  MAX: 2000000
};

export const LEAD_ORIGINS = [
  'Whatsapp',
  'OLX anúncios',
  'Facebook grupo',
  'Mail Marketing',
  'Facebook anúncios',
  'OLX chat',
  'Instagram Anúncios',
  'Instagram Chat',
  'Ligação',
  'PAP',
  'Indicação',
  'Recomendação'
];

export const DEFAULT_WHATSAPP_MESSAGE = "Olá {Nome}, tudo bem? Aqui é o Consultor LeadFlow.";

export const SALE_SCRIPTS = [
  {
    stage: '1. Prospecção',
    messages: [
      { id: 'p1', label: 'Mensagem Inicial', text: 'Olá {Nome}! Estou aqui para falar sobre soluções exclusivas. Você já pensou em planejar seu próximo passo estratégico hoje?' }
    ]
  },
  {
    stage: '2. Abordagem',
    messages: [
      { id: 'a1', label: 'Abordagem Executiva', text: 'Olá {Nome}, identificamos uma oportunidade que se alinha ao seu perfil. Podemos discutir como nossas soluções podem otimizar seus resultados?' }
    ]
  },
  {
    stage: '3. Negociação',
    messages: [
      { id: 'n1', label: 'Convite Reunião', text: 'Olá {Nome}, para detalharmos os termos e garantir a melhor condição, podemos agendar uma breve conferência?' }
    ]
  },
  {
    stage: '4. Oferta',
    messages: [
      { id: 'o1', label: 'Proposta Formal', text: 'Olá {Nome}, conforme nosso alinhamento, segue a proposta estruturada para sua análise. Aguardo seu feedback.' }
    ]
  },
  {
    stage: '5. Fechamento',
    messages: [
      { id: 'f1', label: 'Finalização', text: 'Excelente escolha, {Nome}! Vamos formalizar os últimos detalhes para iniciarmos esta parceria de sucesso.' }
    ]
  }
];