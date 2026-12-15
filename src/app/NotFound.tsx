import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router";

export function NotFound() {
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => heading.current?.focus(), []);

  return (
    <>
      <h1 ref={heading} tabIndex={-1}>
        Page not found
      </h1>
      <p>Check the address or choose a lesson from the course page.</p>
      <Link to="/">Back to the course</Link>
    </>
  );
}
