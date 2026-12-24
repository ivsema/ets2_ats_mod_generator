import type { ParameterEditBlock, Preset } from '../lib/preset'
import { backgroundIcon, backgroundMetadata, backgroundSettings, commonTemplates, mapData } from './background/common'
import { commonInterface } from './background/interface'
import { filterBounds, filterCoordinates, jobLayout, panelCoordinates } from './background/job-layout'

const roadTripLayout: ParameterEditBlock[] = [
  ...jobLayout,
  {
    block: '_nameless._.legend',
    params: [
      { key: 'coords_l', expression: 'coords_l - 227 + (expand_horizontal / 2)' },
      { key: 'coords_r', expression: 'coords_r - 227 + (expand_horizontal / 2)' },
      { key: 'coords_t', expression: 'coords_t + 10' },
      { key: 'coords_b', expression: 'coords_b + 10' },
    ],
  },
  {
    block: '_nameless._.car.job.group',
    params: filterBounds,
  },
  {
    block: [
      '_nameless.396.4b70', '_nameless._.car.job.top.button', '_nameless._.car.job.top.button.arrow',
    ],
    params: filterCoordinates,
  },
]

const atsBackgroundPreset: Preset = {
  ...backgroundSettings,
  iconSource: backgroundIcon('ats'),
  id: 'ats-background',
  name: 'Настройка карты ATS',
  archiveName: 'ats-background',
  templates: [
    ...commonTemplates,
    {
      id: 'map-background',
      url: '/templates/ats-map-data.zip',
      sha256: '10ad6bda13fa6ac611dd0ead23c0841934c81c7d6e0bf4d1f1597ddae1b63f47',
    },
    {
      id: 'road-trip',
      url: '/templates/ats-fullscreen.zip',
      sha256: '3a9e3ee7cdb434bcae221433e66fa7c7b221366e06c968e585b03cf18bd602d0',
    },
  ],
  inclusions: [
    mapData,
	{
		when: { fieldId: 'modded-map-size', equals: true },
  templateId: 'map-background',
  mode: 'files',
  paths: ['def/map_data.sii'],
  parameterEdits: [{
    path: 'def/map_data.sii',
    params: [{
      block: '.map.data',
      params: [
        { key: 'ui_map_camera_min', value: '(-910000.00, -750000.00)' },
        { key: 'ui_map_camera_max', value: '(750000.00, 750000.00)' },
        { key: 'ui_map_center', value: '(-17900, -21310)' },
        { key: 'ui_map_size', value: '(8955.1, 8955.1)' },
		
		{ key: 'camera_limits_min[0]', value: '(-120000000.0, -120000000.0)' },
        { key: 'camera_limits_min[1]', value: '(-120000000.0, -120000000.0)' },
        { key: 'camera_limits_min[2]', value: '(-120000000.0, -120000000.0)' },
        { key: 'camera_limits_min[3]', value: '(-120000000.0, -120000000.0)' },
        { key: 'camera_limits_min[4]', value: '(-7500000.0, -75000000.0)' },
        { key: 'camera_limits_min[5]', value: '(-7500000.0, -75000000.0)' },
        { key: 'camera_limits_min[6]', value: '(-7500000.0, -75000000.0)' },
        { key: 'camera_limits_min[7]', value: '(-7500000.0, -75000000.0)' },	
		
		{ key: 'camera_limits_max[0]', value: '(120000000.0, 1200000000.0)' },
        { key: 'camera_limits_max[1]', value: '(120000000.0, 1200000000.0)' },
        { key: 'camera_limits_max[2]', value: '(120000000.0, 1200000000.0)' },
        { key: 'camera_limits_max[3]', value: '(120000000.0, 1200000000.0)' },
        { key: 'camera_limits_max[4]', value: '(7500000.0, 7500000.0)' },
        { key: 'camera_limits_max[5]', value: '(7500000.0, 7500000.0)' },
        { key: 'camera_limits_max[6]', value: '(7500000.0, 7500000.0)' },
        { key: 'camera_limits_max[7]', value: '(7500000.0, 7500000.0)' },
		
		{ key: 'zoom_uplift[6]', value: '20500.0' },
        { key: 'zoom_uplift[7]', value: '72000.0' },

      ],
    }],
  }],
},
    {
      when: { fieldId: 'fullscreen-map', equals: true },
      templateId: 'road-trip',
      mode: 'files',
      paths: ['ui/car_quick_job.sii', 'ui/car_dispatch_job.sii'],
      parameterEdits: [
        {
          path: 'ui/car_quick_job.sii',
          params: [
            ...roadTripLayout,
            {
              block: '_nameless._.brand.group',
              params: filterBounds,
            },
            {
              block: [
                '_nameless.2b8.e8e0', '_nameless._.brand.top.button', '_nameless._.brand.top.button.arrow',
              ],
              params: filterCoordinates,
            },
          ],
        },
        {
          path: 'ui/car_dispatch_job.sii',
          params: [
            ...roadTripLayout,
            {
              block: '_nameless._.view.global.cargo.market.button',
              params: panelCoordinates,
            },
          ],
        },
      ],
    },
    ...commonInterface,
  ],
  metadata: {
    ...backgroundMetadata,
    displayName: 'ATS Background Map',
  },
}

export default atsBackgroundPreset
