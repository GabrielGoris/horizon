import { BookOpen, Film, Gamepad2, Tv } from 'lucide-react';
import type { CategoryDef } from '../../../components/Sidebar/types';
import { t } from '../../../i18n/index.ts';


export const CATEGORIES: CategoryDef[] = [
  {
    id: 'animes',
    plural: t('categories.animes.plural'),
    singular: t('categories.animes.singular'),
    icon: <Tv size={15} strokeWidth={2.2} />,
  },
  {
    id: 'movies',
    plural: t('categories.movies.plural'),
    singular: t('categories.movies.singular'),
    icon: <Film size={15} strokeWidth={2.2} />,
  },
  {
    id: 'games',
    plural: t('categories.games.plural'),
    singular: t('categories.games.singular'),
    icon: <Gamepad2 size={15} strokeWidth={2.2} />,
    unit: 'h',
  },
  {
    id: 'books',
    plural: t('categories.books.plural'),
    singular: t('categories.books.singular'),
    icon: <BookOpen size={15} strokeWidth={2.2} />,
  },
];
