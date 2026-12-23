import type { ParameterEditBlock, ParameterEditValue } from '../../lib/preset'

export const panelCoordinates: ParameterEditValue[] = [
  { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
  { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
]

export const panelBounds: ParameterEditValue[] = [
  ...panelCoordinates,
  { key: 'area_l', expression: 'area_l + 15 + (expand_horizontal / 2)' },
  { key: 'area_r', expression: 'area_r + 15 + (expand_horizontal / 2)' },
]

export const filterCoordinates: ParameterEditValue[] = [
  { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
  { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
  { key: 'coords_t', expression: 'coords_t + 10' },
  { key: 'coords_b', expression: 'coords_b + 10' },
]

export const filterBounds: ParameterEditValue[] = [
  ...filterCoordinates,
  { key: 'area_l', expression: 'area_l - 7 - (expand_horizontal / 2)' },
  { key: 'area_r', expression: 'area_r - 7 - (expand_horizontal / 2)' },
  { key: 'area_t', expression: 'area_t + 10' },
  { key: 'area_b', expression: 'area_b + 10' },
]

export const jobLayout: ParameterEditBlock[] = [
  {
    block: '_nameless.008100db1',
    params: [
      { key: 'clip_children', value: 'true' },
      { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
      { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
      { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
      { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
    ],
  },
  {
    block: '_nameless._.window',
    params: [
      { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
      { key: 'coords_r', expression: 'coords_r + 7 + (expand_horizontal / 2)' },
      { key: 'coords_t', expression: 'coords_t + 10' },
      { key: 'coords_b', expression: 'coords_b - 10' },
      { key: 'area_l', expression: 'area_l - 7 - (expand_horizontal / 2)' },
      { key: 'area_r', expression: 'area_r + 7 + (expand_horizontal / 2)' },
      { key: 'area_t', expression: 'area_t + 10' },
      { key: 'area_b', expression: 'area_b - 10' },
    ],
  },
  {
    block: '_nameless.008100db39',
    params: [
      { key: 'coords_l', expression: 'coords_l - 12 - (expand_horizontal / 2)' },
      { key: 'coords_r', expression: 'coords_r + 19 + (expand_horizontal / 2)' },
      { key: 'coords_t', expression: 'coords_t + 15' },
      { key: 'coords_b', expression: 'coords_b - 15' },
      { key: 'area_l', expression: 'area_l - 12 - (expand_horizontal / 2)' },
      { key: 'area_r', expression: 'area_r + 19 + (expand_horizontal / 2)' },
      { key: 'area_t', expression: 'area_t + 15' },
      { key: 'area_b', expression: 'area_b - 15' },
    ],
  },
  {
    block: [
      '_nameless.008100db5', '_nameless.008100db9', '_nameless._.job.empty.screen',
      '_nameless.008100db26', '_nameless._.ui.comp.list',
    ],
    params: panelBounds,
  },
  {
    block: [
      '_nameless.008100db6', '_nameless._.nextpage', '_nameless._.prepage',
      '_nameless._.p0', '_nameless._.p1', '_nameless._.p2',
      '_nameless._.p3', '_nameless._.p4', '_nameless._.p5',
      '_nameless._.p6', '_nameless._.p7', '_nameless._.p8',
      '_nameless._.p9', '_nameless._.p10', '_nameless._.p11',
      '_nameless._.p12', '_nameless._.p13', '_nameless._.p14',
      '_nameless._.p15', '_nameless._.p16', '_nameless._.p17',
      '_nameless._.p18', '_nameless._.p19', '_nameless._.p20',
      '_nameless._.p21', '_nameless._.p22', '_nameless._.p23',
      '_nameless._.p24', '_nameless._.p25', '_nameless._.p26',
      '_nameless._.search', '_nameless._.input.clear.button', '_nameless.412.4d20',
      '_nameless.3a7.d370', '_nameless.008100db3a', '_nameless.43e.86b0.0000',
    ],
    params: panelCoordinates,
  },
  {
    block: '_nameless.008100db36',
    params: [
      { key: 'layer', value: '7' },
    ],
  },
  {
    block: [
      '_nameless.008100db37', '_nameless.008100db38',
    ],
    params: [
      { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
      { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
      { key: 'coords_t', expression: 'coords_t + 10' },
      { key: 'coords_b', expression: 'coords_b + 10' },
    ],
  },
  {
    block: '_nameless.2d3.ed90',
    params: [
      { key: 'coords_l', expression: 'coords_l - 17 - (expand_horizontal / 2)' },
      { key: 'coords_r', expression: 'coords_r - 17 - (expand_horizontal / 2)' },
      { key: 'coords_t', expression: 'coords_t - 20' },
      { key: 'coords_b', expression: 'coords_b - 20' },
    ],
  },
]
