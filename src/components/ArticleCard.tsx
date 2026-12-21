import { Link } from '@tanstack/react-router';
import type { Article } from '../api';

interface ArticleCardProps {
  article: Article;
}

export const ArticleCard = ({ article }: ArticleCardProps) => (
  <Link
    className="card"
    to="/articles/$articleId"
    params={{ articleId: article.id }}
    search={(prev) => ({ ...prev, page: prev.page ?? 1 })}
    preload={false}
  >
    <img
      className="card-image"
      src={article.image_url}
      alt={article.title}
      width={150}
      height={90}
      loading="lazy"
    />
    <span className="card-body">
      <span className="card-title">{article.title}</span>
      <span className="card-sub">
        {article.news_site} · {new Date(article.published_at).toLocaleString()}
      </span>
    </span>
  </Link>
);
