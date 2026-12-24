import type { ArchiveInclusionRule, Preset } from '../../lib/preset'

export const commonTemplates: Preset['templates'] = [
  {
    id: 'icon-template',
    url: '/templates/background-icons.zip',
    sha256: '2cbb402c1b01d734f7209ecacbeb395a1b5f7918473bb3e445d80b005a567e6c',
  },
  {
    id: 'fs-addon',
    url: '/templates/common-fullscreen.zip',
    sha256: '91c4c5ff1056dd1ed2bc73f721e5bba7c795d2248641686adf3be0ed027687a3',
  },
  {
    id: 'job-map',
    url: '/templates/job-map.zip',
    sha256: 'f9b8dbd502700bd8b01cbb8c53534dd6f49867ff33140199ffc4297e90270d16',
  },
]

export function backgroundIcon(game: 'ets2' | 'ats'): Preset['iconSource'] {
  const fullscreen = { fieldId: 'fullscreen-map', equals: true }
  const zoom = { fieldId: 'order-map-zoom', equals: true }
  return {
    templateId: 'icon-template',
    path: game + '.png',
    quality: 0.98,
    layers: [
      { kind: 'image', path: game + '-roads.png', when: { fieldId: 'order-explored-roads', equals: true } },
      { kind: 'image', path: 'frame.png', when: { fieldId: 'fullscreen-map', equals: false } },
      { kind: 'image', path: game + '-logo.png' },
      // Either control needs the same opaque strip below it.
      { kind: 'image', path: 'footer.png', when: fullscreen },
      { kind: 'image', path: 'footer.png', when: zoom },
      { kind: 'image', path: 'zoom.png', when: zoom },
      { kind: 'image', path: 'fullscreen.png', when: fullscreen },
      {
        kind: 'text', text: '{aspect:monitor-resolution}', when: fullscreen,
        x: 227, y: 141, align: 'center', baseline: 'middle',
        fontWeight: 'bold', fontSize: 19, maxWidth: 74, color: '#f4f6f7',
      },
    ],
  }
}

export const backgroundSettings: Pick<Preset,
  'version' | 'description' | 'fields' | 'settingsCodeOrder' | 'computedParameters' | 'files'
> = {
  version: '1.1 - 1.62',
  description: 'Подложка для карты и дополнительные настройки',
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
      label: 'зум карты в меню заказов',
      defaultValue: false,
    },
    {
      kind: 'checkbox',
      id: 'order-explored-roads',
      label: 'исследованные дороги в меню заказов',
      defaultValue: false,
    },
    {
      kind: 'checkbox',
      id: 'modded-map-size',
      label: 'совместимость с модовыми картами и подложками',
      defaultValue: true,
    },
  ],
  settingsCodeOrder: [
    'fullscreen-map',
    'monitor-resolution',
    'order-map-zoom',
    'order-explored-roads',
    'modded-map-size',
  ],
  computedParameters: [
    {
      name: 'expand_horizontal',
      expression: '(900 * monitor-resolution[0] / monitor-resolution[1]) - 1440',
      when: { fieldId: 'fullscreen-map', equals: true },
    },
    { name: 'hide_country_names', value: true },
  ],
  files: [],
}

export const mapData: ArchiveInclusionRule = {
  templateId: 'map-background',
  mode: 'files',
  paths: ['def/map_data.sii'],
  parameterEdits: [{
    path: 'def/map_data.sii',
    params: [{
      block: '.map.data',
      params: [
        { key: 'job_road_color', value: '0xFF696969' },
        {
          key: 'job_road_discovered_color',
          switch: {
            fieldId: 'order-explored-roads',
            cases: [
              { equals: true, value: '0xFF4CC6FF' },
            ],
            default: { value: '0xFF696969' },
          },
        },
      ],
    }],
  }],
}

export const backgroundMetadata: Omit<Preset['metadata'], 'displayName'> = {
  packageVersion: '1.1 - 1.62',
  author: 'ivsema',
  icon: 'mod_icon.jpg',
  descriptionFile: 'mod_description.txt',
  category: ['ui'],
  dlcDependencies: [],
  mpModOptional: true,
  descriptionFragments: [
    { text: 'изменяет интерфейс игры\r\n' },
    {
      when: { fieldId: 'fullscreen-map', equals: true },
      text: '- полноэкранная карта под пропорции экрана ',
      appendField: 'monitor-resolution',
    },
    {
      when: { fieldId: 'order-map-zoom', equals: true },
      text: ' - в меню выбора заказа можно приближать карту  ',
    },
    {
      when: { fieldId: 'order-explored-roads', equals: true },
      text: '- в меню заказов исследованные дороги выделены другим цветом',
    },
    {
      when: { fieldId: 'modded-map-size', equals: true },
      text: '- размер размер и расположение карты адаптированно для модовых подложек\r\n(разметите подложку ниже данного мода в мод менеджере)',
    },
    { text: '\r\nкод конфигурации мода: {config_code}' },
  ],
}
