import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  openingPrediction,
  previewTitle,
  previewSetup,
} from "../content/landing";
import { readProgress, writeProgress } from "../engine/storage";
import { PredictSlider } from "../widgets/PredictSlider/PredictSlider";
import type { PredictValue } from "../widgets/PredictSlider/schema";
import styles from "./Home.module.css";

export function PositiveTestPreview() {
  const [draft, setDraft] = useState<PredictValue>();
  const navigate = useNavigate();
  const slug = "positive-test";
  const path = "/learn/" + slug;
  const started = () => Object.keys(readProgress(slug)).length > 0;
  return (
    <section aria-labelledby="preview-question" className={styles.preview}>
      <h2 id="preview-question">{previewTitle}</h2>
      {started() ? (
        <Link className={styles.lessonLink} to={path}>
          Return to the positive test
        </Link>
      ) : (
        <>
          <p>{previewSetup}</p>
          <PredictSlider
            config={openingPrediction}
            value={draft}
            locked={false}
            onChange={setDraft}
            onComplete={(result) => {
              if (!started()) writeProgress(slug, { estimate: { result } });
              void navigate(path);
            }}
          />
        </>
      )}
    </section>
  );
}
