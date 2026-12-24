import type { Preset } from '../lib/preset'
import { backgroundIcon, backgroundMetadata, backgroundSettings, commonTemplates, mapData } from './background/common'
import { commonInterface } from './background/interface'
import { filterBounds, filterCoordinates, jobLayout, panelBounds, panelCoordinates } from './background/job-layout'

const ets2BackgroundPreset: Preset = {
  ...backgroundSettings,
  iconSource: backgroundIcon('ets2'),
  id: 'ets2-background',
  name: 'Настройка карты ETS2',
  archiveName: 'ets2-background',
  templates: [
    ...commonTemplates,
    {
      id: 'map-background',
      url: '/templates/map_background_config.zip',
      sha256: '64bed9b4896befbccdf8b91b2d846f4d1e18fc62330f3ed89477aab3c7e086fd',
    },
    {
      id: 'dlc-bus',
      url: '/templates/ets2-fullscreen.zip',
      sha256: '78b10218ec76c4240387a959e0469255610b40403fa6ee0ae20a9d4b7d35cf70',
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
        { key: 'ui_map_camera_min', value: '(-198000000, -31000000)' },
        { key: 'ui_map_camera_max', value: '(198000000, 31000000)' },
        { key: 'ui_map_center', value: '(8450, 211500)' },
        { key: 'ui_map_size', value: '(39526.09, 38738.30)' },
		
		{ key: 'camera_limits_min[0]', value: '(-9000000.0, -9000000.0)' },
        { key: 'camera_limits_min[1]', value: '(-9000000.0, -9000000.0)' },
        { key: 'camera_limits_min[2]', value: '(-9000000.0, -9000000.0)' },
        { key: 'camera_limits_min[3]', value: '(-9000000.0, -9000000.0)' },
        { key: 'camera_limits_min[4]', value: '(-4710000.0, -9910000.0)' },
        { key: 'camera_limits_min[5]', value: '(-4690000.0, -9890000.0)' },
        { key: 'camera_limits_min[6]', value: '(-4510000.0, -9710000.0)' },
        { key: 'camera_limits_min[7]', value: '(-4340000.0, -9540000.0)' },	
		
		{ key: 'camera_limits_max[0]', value: '(19000000.0, 10000000.0)' },
        { key: 'camera_limits_max[1]', value: '(19000000.0, 10000000.0)' },
        { key: 'camera_limits_max[2]', value: '(19000000.0, 10000000.0)' },
        { key: 'camera_limits_max[3]', value: '(19000000.0, 10000000.0)' },
        { key: 'camera_limits_max[4]', value: '(14710000.0, 5710000.0)' },
        { key: 'camera_limits_max[5]', value: '(14690000.0, 5690000.0)' },
        { key: 'camera_limits_max[6]', value: '(14510000.0, 5510000.0)' },
        { key: 'camera_limits_max[7]', value: '(13430000.0, 5340000.0)' },
		
        { key: 'zoom_uplift[6]', value: '20500.0' },
        { key: 'zoom_uplift[7]', value: '90000.0' },

      ],
    }],
  }],
},
    {
      when: { fieldId: 'fullscreen-map', equals: true },
      templateId: 'dlc-bus',
      mode: 'files',
      paths: ['ui/bus_job.sii'],
      parameterEdits: [{
        path: 'ui/bus_job.sii',
        params: [
          ...jobLayout,
          {
            block: [
              '_nameless._.brand.filter.group', '_nameless.4cf.ce90',
              '_nameless._.job.type.filter.group', '_nameless.1b99.fc50',
            ],
            params: filterBounds,
          },
          {
            block: [
              '_nameless.2b8.e8e0', '_nameless._.brand.top.button.arrow', '_nameless._.brand.top.button',
              '_nameless.1b95.cf90', '_nameless.3bea.c7d0', '_nameless.1b8b.5bf0',
            ],
            params: filterCoordinates,
          },
          { block: '_nameless._.trucktt', params: panelBounds },
          {
            block: ['_nameless.008100db28', '_nameless.008100db3c', '_nameless.2de.b990'],
            params: panelCoordinates,
          },
        ],
      }],
    },
    ...commonInterface,
  ],
  metadata: {
    ...backgroundMetadata,
    displayName: 'ETS2 Background Map',
  },
}

export default ets2BackgroundPreset
