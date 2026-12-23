import type { OptionalModPreset } from '../lib/load-presets'

export default {
  id: 'optional-mod',
  version: '1',
  name: 'Сделать мод опциональным',
  description: 'Выберите мод в формате ZIP или SCS. В скачанной копии мод станет необязательным для участников конвоя.',
  supportedCategories: ['weather_setup', 'physics', 'ui', 'graphics', 'sound'],
} satisfies OptionalModPreset
