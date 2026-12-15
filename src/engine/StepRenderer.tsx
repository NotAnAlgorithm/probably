import type { ReactNode } from "react";
import { Button } from "../ui/Button";
import { StepFrame } from "../ui/StepFrame";
import type { JsonValue, Step, WidgetContext, WidgetResult } from "./types";
import { widgetRegistry } from "./widgetRegistry";

interface StepRendererProps {
  step: Step;
  targetId: string;
  describedBy?: string;
  after?: ReactNode;
  locked: boolean;
  value: JsonValue | undefined;
  result?: WidgetResult;
  context: WidgetContext;
  onChange: (value: JsonValue) => void;
  onComplete: (result: WidgetResult) => void;
}

export function StepRenderer({
  step,
  targetId,
  describedBy,
  after,
  ...props
}: StepRendererProps) {
  if (step.kind === "prose") {
    return (
      <StepFrame prompt={step.prompt} id={targetId} describedBy={describedBy}>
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
    <StepFrame
      prompt={step.prompt}
      id={targetId}
      stage={step.stage ?? true}
      describedBy={describedBy}
      after={after}
    >
      {widgetRegistry[type].render(config, props)}
    </StepFrame>
  );
}
