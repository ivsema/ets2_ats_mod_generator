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
