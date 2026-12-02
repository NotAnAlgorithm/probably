import { Button } from "../ui/Button";
import { StepFrame } from "../ui/StepFrame";
import type { JsonValue, Step, WidgetContext, WidgetResult } from "./types";
import { widgetRegistry } from "./widgetRegistry";

interface StepRendererProps {
  step: Step;
  targetId: string;
  locked: boolean;
  value: JsonValue | undefined;
  result?: WidgetResult;
  context: WidgetContext;
  onChange: (value: JsonValue) => void;
  onComplete: (result: WidgetResult) => void;
}

export function StepRenderer({ step, targetId, ...props }: StepRendererProps) {
  if (step.kind === "prose") {
    return (
      <StepFrame prompt={step.prompt} id={targetId}>
        <p>{step.body}</p>
        {!props.result?.complete && (
          <Button
            onClick={() => props.onComplete({ complete: true, value: null })}
          >
            Continue
          </Button>
        )}
      </StepFrame>
    );
  }

  const { type, config } = step.widget;
  return (
    <StepFrame prompt={step.prompt} id={targetId} stage>
      {widgetRegistry[type].render(config, props)}
    </StepFrame>
  );
}
