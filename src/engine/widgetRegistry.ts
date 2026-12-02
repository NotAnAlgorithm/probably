import { createElement, type ComponentType } from "react";
import type { z } from "zod";
import {
  ChoiceQuestion,
  choiceSchema,
  choiceValueSchema,
} from "../widgets/ChoiceQuestion";
import {
  PredictSlider,
  predictSliderSchema,
  predictValueSchema,
} from "../widgets/PredictSlider";
import type { JsonValue, WidgetProps } from "./widgetTypes";

export interface WidgetReference {
  stepId: string;
  type?: string;
}

type RendererProps = Omit<WidgetProps<unknown, JsonValue>, "config">;

export function defineWidget<Config, Value extends JsonValue>(
  schema: z.ZodType<Config>,
  valueSchema: z.ZodType<Value>,
  component: ComponentType<WidgetProps<Config, Value>>,
  references?: (config: Config) => readonly WidgetReference[],
) {
  return {
    schema,
    references(config: unknown) {
      return references?.(schema.parse(config)) ?? [];
    },
    render(config: unknown, props: RendererProps) {
      const value = valueSchema.safeParse(props.value);
      return createElement(component, {
        ...props,
        config: schema.parse(config),
        value: value.success ? value.data : undefined,
      });
    },
  };
}

export const widgetRegistry = {
  choice: defineWidget(choiceSchema, choiceValueSchema, ChoiceQuestion),
  "predict-slider": defineWidget(
    predictSliderSchema,
    predictValueSchema,
    PredictSlider,
  ),
};

type Registry = typeof widgetRegistry;
export type WidgetConfig = {
  [Type in keyof Registry]: {
    type: Type;
    config: z.output<Registry[Type]["schema"]>;
  };
}[keyof Registry];
