import { Link, Outlet, createRootRoute } from '@tanstack/react-router';

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  return (
    <main className="app">
      <nav>
        <Link to="/articles" search={{ page: 1 }}>
          Articles
        </Link>
        <Link to="/about">About</Link>
      </nav>
      <Outlet />
    </main>
  );
}
