import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import { Home } from "./Home";
import { Layout } from "./Layout";

const LessonPage = lazy(() => import("./LessonPage"));
const WidgetGallery = import.meta.env.DEV
  ? lazy(() => import("../dev/WidgetGallery"))
  : undefined;

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route
          path="learn/:slug"
          element={
            <Suspense fallback={<p>Loading lesson…</p>}>
              <LessonPage />
            </Suspense>
          }
        />
        {WidgetGallery && (
          <Route
            path="dev/widgets"
            element={
              <Suspense fallback={<p>Loading widgets…</p>}>
                <WidgetGallery />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
