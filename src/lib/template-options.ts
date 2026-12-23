export const MONITOR_ASPECT_RATIOS = ['4:3', '16:9', '16:10', '21:9', '32:9'] as const

export type MonitorAspectRatio = (typeof MONITOR_ASPECT_RATIOS)[number]
export type OrderMenuOption = 'zoom' | 'explored-roads' | null

export function toggleOrderMenuOption(
  current: OrderMenuOption,
  selected: Exclude<OrderMenuOption, null>,
): OrderMenuOption {
  return current === selected ? null : selected
}
