import { Link } from '@tanstack/react-router';

export const NotFound = () => (
  <main className="app">
    <section className="notfound">
      <h1 className="title">Not found</h1>
      <p className="state-copy">
        The page you requested does not exist, or the article may have been removed.
      </p>
      <Link to="/articles" search={{ page: 1 }}>
        Back to the app
      </Link>
    </section>
  </main>
);
