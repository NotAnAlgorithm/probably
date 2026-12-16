import { z } from "zod";
import { SegmentedControl } from "./SegmentedControl";

const text = z.string().trim().min(1);
export const reasoningSchema = z
  .object({
    prompt: text,
    answers: z
      .array(z.object({ label: text, feedback: text, correct: z.boolean() }))
      .min(2),
  })
  .refine(({ answers }) => answers.filter((a) => a.correct).length === 1);
export function ReasoningQuestion({
  question,
  selected,
  onSelect,
}: {
  question: z.infer<typeof reasoningSchema>;
  selected: number | undefined;
  onSelect: (n: number) => void;
}) {
  return (
    <div>
      <SegmentedControl
        stacked
        label={question.prompt}
        options={question.answers.map(({ label }, value) => ({ value, label }))}
        value={selected}
        onChange={onSelect}
      />
      <p role="status">
        {selected !== undefined && question.answers[selected]?.feedback}
      </p>
    </div>
  );
}
