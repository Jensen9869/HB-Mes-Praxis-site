import React from 'react';
import { Link } from 'react-router-dom';
import { Category } from '../../types/category';
import { Card } from '../ui/Card';
import { Users, UserCheck, Award, Sparkles, ArrowRight } from 'lucide-react';

export interface CategoryCardProps {
  category: Category;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
  const getCategoryIcon = (key: string) => {
    switch (key) {
      case 'associates':
        return <Users className="w-6 h-6" />;
      case 'alumni':
        return <UserCheck className="w-6 h-6" />;
      case 'partners':
        return <Award className="w-6 h-6" />;
      case 'founders':
        return <Sparkles className="w-6 h-6" />;
      default:
        return <Users className="w-6 h-6" />;
    }
  };

  const categoryUrl = `/teamhub/${category.slug}`;

  return (
    <Card
      hoverEffect
      className="group p-6 bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-[#ea580c] group-hover:bg-[#ea580c] group-hover:text-white transition-colors flex items-center justify-center">
            {getCategoryIcon(category.key)}
          </div>
          {category.member_count !== undefined && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
              {category.member_count} {category.member_count === 1 ? 'Person' : 'People'}
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold text-neutral-900 dark:text-white tracking-tight group-hover:text-[#ea580c] transition-colors">
          {category.name}
        </h3>

        <p className="text-xs font-semibold text-[#ea580c] dark:text-orange-400 mt-1 mb-2">
          {category.tagline}
        </p>

        <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-3 leading-relaxed">
          {category.description}
        </p>
      </div>

      <div className="pt-4 mt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
        <Link
          to={categoryUrl}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ea580c] hover:text-[#c2410c] dark:hover:text-orange-400 transition-colors"
        >
          <span>View Members</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </Card>
  );
};
