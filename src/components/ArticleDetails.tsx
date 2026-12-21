import type { ArticleDetails as ArticleDetailsData } from '../api';

interface ArticleDetailsProps {
  article: ArticleDetailsData;
  onClose: () => void;
}

export const ArticleDetails = ({ article, onClose }: ArticleDetailsProps) => {
  return (
    <aside className="sidebar">
      <button className="btn" type="button" onClick={onClose}>
        Close
      </button>
      <img className="detail-image" src={article.image_url} alt={article.title} loading="lazy" />
      <h3 className="detail-title">{article.title}</h3>
      <p className="detail-sub">
        {article.news_site} · {new Date(article.published_at).toLocaleString()}
      </p>
      <p className="detail-summary">{article.summary}</p>
      <a className="detail-link" href={article.url} target="_blank" rel="noreferrer">
        Open source ↗
      </a>
    </aside>
  );
};
