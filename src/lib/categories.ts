import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

export const CATEGORIES = ['IT', 'Бізнес', 'Наука', 'Розваги'] as const;
export type Category = (typeof CATEGORIES)[number];
export type IconName = ComponentProps<typeof Ionicons>['name'];

export type CategoryMeta = {
  key: Category;
  title: string;
  subtitle: string;
  icon: IconName;
  color: string;
  gradient: readonly [string, string];
};

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  IT: {
    key: 'IT',
    title: 'IT',
    subtitle: 'Розробка, інструменти, карʼєра',
    icon: 'code-slash',
    color: '#6366F1',
    gradient: ['#4338CA', '#6366F1'],
  },
  Бізнес: {
    key: 'Бізнес',
    title: 'Бізнес',
    subtitle: 'Стартапи, гроші, команди',
    icon: 'briefcase',
    color: '#F59E0B',
    gradient: ['#B45309', '#F59E0B'],
  },
  Наука: {
    key: 'Наука',
    title: 'Наука',
    subtitle: 'Космос, природа, відкриття',
    icon: 'flask',
    color: '#10B981',
    gradient: ['#047857', '#34D399'],
  },
  Розваги: {
    key: 'Розваги',
    title: 'Розваги',
    subtitle: 'Музика, кіно, мікси',
    icon: 'musical-notes',
    color: '#EC4899',
    gradient: ['#BE185D', '#F472B6'],
  },
};

export function categoryMeta(category: string): CategoryMeta {
  return CATEGORY_META[category as Category] ?? CATEGORY_META.IT;
}

export const CATEGORY_FALLBACK_ACCENT: Record<Category, string> = {
  IT: '#5B5BEB',
  Бізнес: '#D97706',
  Наука: '#059669',
  Розваги: '#DB2777',
};
