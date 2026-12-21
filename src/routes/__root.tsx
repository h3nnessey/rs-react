import { Link, Outlet, createRootRoute } from '@tanstack/react-router';
import { NotFound } from '../components/NotFound';

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
});

function RootLayout() {
  return (
    <main className="app">
      <nav className="nav">
        <Link to="/articles" search={{ page: 1 }}>
          Articles
        </Link>
        <Link to="/about">About</Link>
      </nav>
      <Outlet />
    </main>
  );
}
