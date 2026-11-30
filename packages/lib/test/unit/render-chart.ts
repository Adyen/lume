import {
  render,
  type RenderOptions,
  type RenderResult,
} from '@testing-library/vue';

export type RenderChartOptions = RenderOptions & {
  scopedSlots?: Record<string, unknown>;
  provide?: Record<string, unknown>;
  stubs?: Record<string, unknown>;
};

export type RenderChartResult = RenderResult & {
  updateProps: (props: Record<string, unknown>) => Promise<void>;
};

export function renderChart(
  component: Parameters<typeof render>[0],
  options?: RenderChartOptions
): RenderChartResult {
  const result = render(
    component,
    options as RenderOptions
  ) as RenderChartResult;

  // Vue 2 @testing-library/vue@5 exposes updateProps; Vue 3 bridge aliases it to rerender.
  if (
    typeof result.updateProps !== 'function' &&
    typeof result.rerender === 'function'
  ) {
    result.updateProps = result.rerender;
  }

  return result;
}
