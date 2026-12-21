import type { Article } from '../api';
import { ArticleCard } from './ArticleCard';

interface ArticleListProps {
  articles: Article[];
}

export const ArticleList = ({ articles }: ArticleListProps) => {
  if (articles.length === 0) {
    return <p className="empty empty-list">Nothing found</p>;
  }

  return (
    <section className="list-wrap">
      <ul className="list">
        {articles.map((article) => (
          <li key={article.id}>
            <ArticleCard article={article} />
          </li>
        ))}
      </ul>
    </section>
  );
};
