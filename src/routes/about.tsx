import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/about')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <section>
      <h1 className="title">About</h1>
      <ul>
        <li>
          <a href="https://github.com/h3nnessey" target="_blank" rel="noreferrer">
            GitHub: h3nnessey
          </a>
        </li>
        <li>
          <a href="https://rs.school/courses/reactjs" target="_blank" rel="noreferrer">
            RS School React course
          </a>
        </li>
      </ul>
    </section>
  );
}
