import type { Preset } from '../../src/lib/preset'

const firstTemplatePreset: Preset = {
  id: 'first-template-test',
  version: '1',
  name: 'Тестовый мод',
  description: 'Проверка настроек и генерации метаданных.',
  archiveName: 'test-mod',
  templates: [
    {
      id: 'icon-template',
      url: '/templates/first-template.zip',
      sha256: 'd34e1a593943a1f50dc1d9cf74cc6a5fb8aae45086212414989db7ddc5f4333e',
    },
    {
      id: 'map-background',
      url: '/templates/map_background_config.zip',
      sha256: '64bed9b4896befbccdf8b91b2d846f4d1e18fc62330f3ed89477aab3c7e086fd',
    },
    {
      id: 'fs-addon',
      url: '/templates/FS_addon.zip',
      sha256: '5b5f88e0dfe61d2521e80582f17dd0fa39477dc7a0876076da60137bc66b8982',
    },
  ],
  iconSource: {
    templateId: 'icon-template',
    path: 'mod_icon.jpg',
  },
  fields: [
    {
      kind: 'checkbox',
      id: 'fullscreen-map',
      label: 'полноэкранная карта',
      defaultValue: false,
    },
    {
      kind: 'resolution',
      id: 'monitor-resolution',
      label: 'Разрешение или соотношение сторон',
      lockLevel: 2,
      when: { fieldId: 'fullscreen-map', equals: true },
    },
    {
      kind: 'checkbox',
      id: 'order-map-zoom',
      label: 'зумм карты в меню заказов',
      defaultValue: false,
      exclusiveGroup: 'order-menu',
    },
    {
      kind: 'checkbox',
      id: 'order-explored-roads',
      label: 'исследованные дороги в меню заказов',
      defaultValue: false,
      exclusiveGroup: 'order-menu',
    },
  ],
  settingsCodeOrder: [
    'fullscreen-map',
    'monitor-resolution',
    'order-map-zoom',
    'order-explored-roads',
  ],
  computedParameters: [
    {
      name: 'expand_horizontal',
      expression: '(900 * monitor-resolution[0] / monitor-resolution[1]) - 1440',
      when: { fieldId: 'fullscreen-map', equals: true },
    },
  ],
  inclusions: [
    {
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
          ],
        }],
      }],
    },
    {
      when: { fieldId: 'fullscreen-map', equals: true },
      templateId: 'fs-addon',
      mode: 'files',
      paths: ['ui/cargo_market.sii'],
      parameterEdits: [{
        path: 'ui/cargo_market.sii',
        params: [
          {
            block: '_nameless.008103681',
            params: [
              { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
              { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
              { key: 'area_l', expression: 'coords_l - (expand_horizontal / 2)' },
              { key: 'area_r', expression: 'coords_r + (expand_horizontal / 2)' },
            ],
          },
          {
            block: '_nameless.008103682',
            params: [
              { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
              { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
              { key: 'area_l', expression: 'coords_l - (expand_horizontal / 2)' },
              { key: 'area_r', expression: 'coords_r + (expand_horizontal / 2)' },
            ],
          },
        ],
      }],
    },
  ],
  files: [],
  metadata: {
    displayName: 'тестовый мод',
    packageVersion: '0.1 alpha',
    author: 'ivsema',
    icon: 'mod_icon.jpg',
    descriptionFile: 'mod_description.txt',
    category: ['ui', 'other', 'graphics'],
    dlcDependencies: [],
    compatibleVersions: { from: '1.58', to: '1.63' },
    mpModOptional: true,
    descriptionFragments: [
      { text: 'изменяет интерефейс игры\r\n' },
      {
        when: { fieldId: 'fullscreen-map', equals: true },
        text: '- полноэкранная карта под пропорции экрана ',
        appendField: 'monitor-resolution',
      },
      {
        when: { fieldId: 'order-map-zoom', equals: true },
        text: ' - в меню ввыбора заказа можно приближать карту  ',
      },
      {
        when: { fieldId: 'order-explored-roads', equals: true },
        text: '- в меню заказов исследованные дороги выделены другим цветом',
      },
      { text: '\r\nкод конфигурации мода: {config_code}' },
    ],
  },
}

export default firstTemplatePreset
