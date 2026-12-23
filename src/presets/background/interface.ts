import type { ArchiveInclusionRule } from '../../lib/preset'

export const commonInterface: ArchiveInclusionRule[] = [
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
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.008103682',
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
          block: '_nameless.008103685',
          params: [
            { key: 'coords_l', expression: 'coords_l + 14 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 14 + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l + 14 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 14 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: [
            '_nameless.008103686', '_nameless._.nextpage', '_nameless._.prepage',
            '_nameless._.p0', '_nameless._.p1', '_nameless._.p2',
            '_nameless._.p3', '_nameless._.p4', '_nameless._.p5',
            '_nameless._.p6', '_nameless._.p7', '_nameless._.p8',
            '_nameless._.p9', '_nameless._.p10', '_nameless._.p11',
            '_nameless._.p12', '_nameless._.p13', '_nameless._.p14',
            '_nameless._.p15', '_nameless._.p16', '_nameless._.p17',
            '_nameless._.p18', '_nameless._.p19', '_nameless._.p20',
            '_nameless._.p21', '_nameless._.p22', '_nameless._.p23',
            '_nameless._.p24', '_nameless._.p25', '_nameless._.p26',
            '_nameless._.search', '_nameless.43e.86b0', '_nameless._.input.clear.button',
            '_nameless._.view.global.cargo.market.button',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: [
            '_nameless.008103689', '_nameless._.job.empty.screen',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l + 15 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 15 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.0081036825',
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 58 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: [
            '_nameless.0081036826', '_nameless._.ui.comp.list',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l - 68 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 68 + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - 68 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r - 68 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.0081036828',
          params: [
            { key: 'coords_l', expression: 'coords_l - 68 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 68 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.0081036837',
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
          block: '_nameless.008103683c',
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 21' },
            { key: 'coords_b', expression: 'coords_b + 21' },
            { key: 'area_l', expression: 'area_l + 11' },
            { key: 'area_r', expression: 'area_r + 12' },
            { key: 'area_t', expression: 'area_t + 3' },
            { key: 'area_b', expression: 'area_b + 2' },
          ],
        },
        {
          block: '_nameless.008103683d',
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 32' },
            { key: 'area_l', expression: 'area_l + 11' },
            { key: 'area_r', expression: 'area_r + 12' },
            { key: 'area_t', expression: 'area_t + 3' },
            { key: 'area_b', expression: 'area_b + 2' },
          ],
        },
        {
          block: '_nameless._.cargo.top.button',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 5 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 10' },
          ],
        },
        {
          block: '_nameless._.cargo.group',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 10' },
            { key: 'area_l', expression: 'area_l - 7 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r - 7 - (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 10' },
            { key: 'area_b', expression: 'area_b + 10' },
          ],
        },
        {
          block: '_nameless.396.4b70',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 6' },
            { key: 'coords_b', expression: 'coords_b + 4' },
          ],
        },
        {
          block: '_nameless._.cargo.top.button.arrow',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 10' },
            { key: 'area_l', value: '1' },
            { key: 'area_r', value: '0' },
            { key: 'area_t', value: '0' },
            { key: 'area_b', value: '1' },
          ],
        },
        {
          block: '_nameless.3a7.d2d0',
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 42' },
            { key: 'coords_b', expression: 'coords_b + 8' },
          ],
        },
        {
          block: '_nameless.2c7.19e0',
          params: [
            { key: 'coords_l', expression: 'coords_l - 17 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 17 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 20' },
            { key: 'coords_b', expression: 'coords_b - 20' },
          ],
        },
        {
          block: '_nameless._.icontt',
          params: [
            { key: 'area_l', value: '1' },
            { key: 'area_r', value: '0' },
            { key: 'area_t', value: '0' },
            { key: 'area_b', value: '1' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/company_job.sii'],
    parameterEdits: [{
      path: 'ui/company_job.sii',
      params: [
        {
          block: '_nameless.008103681',
          params: [
            { key: 'clip_children', value: 'true' },
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.008103682',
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
          block: [
            '_nameless.008103685', '_nameless.008103689', '_nameless._.job.empty.screen',
            '_nameless.26d.bc40', '_nameless.33c.f690', '_nameless.277.acd0', '_nameless.008103686',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l + 15 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 15 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: [
            '_nameless._.nextpage', '_nameless._.prepage', '_nameless._.p0',
            '_nameless._.p1', '_nameless._.p2', '_nameless._.p3',
            '_nameless._.p4', '_nameless._.p5', '_nameless._.p6',
            '_nameless._.p7', '_nameless._.p8', '_nameless._.p9',
            '_nameless._.p10', '_nameless._.p11', '_nameless._.p12',
            '_nameless._.p13', '_nameless._.p14', '_nameless._.p15',
            '_nameless._.p16', '_nameless._.p17', '_nameless._.p18',
            '_nameless._.p19', '_nameless._.p20', '_nameless._.p21',
            '_nameless._.p22', '_nameless._.p23', '_nameless._.p24',
            '_nameless._.p25', '_nameless._.p26', '_nameless._.search',
            '_nameless.3a7.d2d0', '_nameless.43e.86b0', '_nameless._.input.clear.button',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.0081036825',
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 58 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: [
            '_nameless.0081036826', '_nameless._.ui.comp.list',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l - 68 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 68 + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - 68 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r - 68 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.0081036828',
          params: [
            { key: 'coords_l', expression: 'coords_l - 68 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 68 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.0081036836',
          params: [
            { key: 'layer', value: '7' },
          ],
        },
        {
          block: '_nameless.0081036837',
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
          block: '_nameless.008103683c',
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 21' },
            { key: 'coords_b', expression: 'coords_b + 21' },
            { key: 'area_l', expression: 'area_l + 11' },
            { key: 'area_r', expression: 'area_r + 12' },
            { key: 'area_t', expression: 'area_t + 3' },
            { key: 'area_b', expression: 'area_b + 2' },
          ],
        },
        {
          block: '_nameless.008103683d',
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 32' },
            { key: 'area_l', expression: 'area_l + 11' },
            { key: 'area_r', expression: 'area_r + 12' },
            { key: 'area_t', expression: 'area_t + 3' },
            { key: 'area_b', expression: 'area_b + 2' },
          ],
        },
        {
          block: '_nameless._.route_notify',
          params: [
            { key: 'coords_l', value: '301' },
            { key: 'coords_r', value: '461' },
            { key: 'coords_t', expression: 'coords_t - 58' },
            { key: 'coords_b', expression: 'coords_b - 58' },
            { key: 'area_l', expression: 'area_l - 30' },
            { key: 'area_t', expression: 'area_t - 58' },
            { key: 'area_b', expression: 'area_b - 58' },
          ],
        },
        {
          block: '_nameless._.cargo.top.button',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 5 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 10' },
          ],
        },
        {
          block: '_nameless._.cargo.group',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b - 15' },
            { key: 'area_l', expression: 'area_l - 7 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r - 7 - (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 10' },
            { key: 'area_b', expression: 'area_b - 15' },
          ],
        },
        {
          block: '_nameless.396.4b70',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 5' },
          ],
        },
        {
          block: '_nameless._.cargo.top.button.arrow',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 10' },
            { key: 'area_t', expression: 'area_t + 64' },
            { key: 'area_b', expression: 'area_b + 64' },
          ],
        },
        {
          block: '_nameless.43e.86b0.0000',
          params: [
            { key: 'text', value: '"<img src=/video/busy.mat right=p32 bottom=p32 ka=center>"' },
            { key: 'coords_l', expression: 'coords_l + 24 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 17 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 6' },
            { key: 'coords_b', expression: 'coords_b + 14' },
          ],
        },
        {
          block: '_nameless.2c7.0400',
          params: [
            { key: 'coords_l', expression: 'coords_l - 17 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 17 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 20' },
            { key: 'coords_b', expression: 'coords_b - 20' },
          ],
        },
        {
          block: '_nameless._.icontt',
          params: [
            { key: 'area_l', value: '1' },
            { key: 'area_r', value: '0' },
            { key: 'area_t', value: '0' },
            { key: 'area_b', value: '1' },
          ],
        },
      ],
    }],
  },
  {
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/company_manager/driver_map.sii'],
    includeUnchanged: false,
    parameterEdits: [{
      path: 'ui/company_manager/driver_map.sii',
      params: [
        {
          block: '_nameless.008a607d2',
          params: [
            { key: 'layer', value: '1', when: { fieldId: 'fullscreen-map', equals: true }, },
            { key: 'show_country_names', value: 'false', when: { parameterName: 'hide_country_names', equals: true }, },
            { key: 'zoom_allowed', value: 'true', when: { fieldId: 'order-map-zoom', equals: true }, },
          ],
        },
      ],
    }],
  },
  {
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/company_manager/garage_map.sii'],
    includeUnchanged: false,
    parameterEdits: [{
      path: 'ui/company_manager/garage_map.sii',
      params: [
        {
          block: '_nameless.008a607d2',
          params: [
            { key: 'show_country_names', value: 'false', when: { parameterName: 'hide_country_names', equals: true },  },
            { key: 'layer', value: '1', when: { fieldId: 'fullscreen-map', equals: true },  },
          ],
        },
      ],
    }],
  },
  {
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/company_manager/trailer_map.sii'],
    includeUnchanged: false,
    parameterEdits: [{
      path: 'ui/company_manager/trailer_map.sii',
      params: [
        {
          block: '_nameless.008a607d2',
          params: [
            { key: 'layer', value: '1', when: { fieldId: 'fullscreen-map', equals: true }, },
            { key: 'show_country_names', value: 'false', when: { parameterName: 'hide_country_names', equals: true }, },
            { key: 'zoom_allowed', value: 'true', when: { fieldId: 'order-map-zoom', equals: true }, },
          ],
        },
      ],
    }],
  },
  {
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/company_manager/truck_map.sii'],
    includeUnchanged: false,
    parameterEdits: [{
      path: 'ui/company_manager/truck_map.sii',
      params: [
        {
          block: '_nameless.008a607d2',
          params: [
            { key: 'layer', value: '1', when: { fieldId: 'fullscreen-map', equals: true }, },
            { key: 'show_country_names', value: 'false', when: { parameterName: 'hide_country_names', equals: true }, },
            { key: 'zoom_allowed', value: 'true', when: { fieldId: 'order-map-zoom', equals: true }, },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/desktop.sii'],
    parameterEdits: [{
      path: 'ui/desktop.sii',
      params: [
        {
          block: '_nameless.16b.8300',
          params: [
            { key: 'menu_horizontal_margin', value: '0' },
            { key: 'menu_top_margin', value: '0' },
            { key: 'menu_bottom_margin', value: '0' },
            { key: 'menu_y_offset', value: '0' },
            { key: 'menu_to_bounds_offset', value: '0' },
            { key: 'link_tooltip_y_offset', value: '0' },
            { key: 'coords_t', expression: 'coords_t - 12' },
            { key: 'coords_b', expression: 'coords_b - 12' },
            { key: 'area_t', expression: 'area_t - 12' },
            { key: 'area_b', expression: 'area_b - 12' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/desktop_burger_menu.sii'],
    parameterEdits: [{
      path: 'ui/desktop_burger_menu.sii',
      params: [
        {
          block: '_nameless._.burger_menu_.background',
          params: [
            { key: 'coords_l', expression: 'coords_l + 42 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 42 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 10' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/desktop_top_bar.sii'],
    parameterEdits: [{
      path: 'ui/desktop_top_bar.sii',
      params: [
        {
          block: '_nameless.2680.c838',
          params: [
            { key: 'coords_l', expression: '-120 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: '1520 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless._.bcg.text',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 7 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 7' },
            { key: 'coords_b', expression: 'coords_b + 7' },
          ],
        },
        {
          block: '_nameless._.sections.group',
          params: [
            { key: 'coords_t', expression: 'coords_t + 7' },
            { key: 'coords_b', expression: 'coords_b + 7' },
            { key: 'area_t', expression: 'area_t + 7' },
            { key: 'area_b', expression: 'area_b + 7' },
          ],
        },
        {
          block: [
            '_nameless._.personal.profile.info', '_nameless._.company.info', '_nameless._.home.button',
            '_nameless._.burger.menu.button',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l - 17 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 17 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 7' },
            { key: 'coords_b', expression: 'coords_b + 7' },
          ],
        },
        {
          block: '_nameless._.screen.history.group',
          params: [
            { key: 'coords_l', expression: 'coords_l - 17 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 17 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 7' },
            { key: 'coords_b', expression: 'coords_b + 7' },
            { key: 'area_t', expression: 'area_t + 7' },
            { key: 'area_b', expression: 'area_b + 7' },
          ],
        },
        {
          block: '_nameless._.notification.group',
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 7' },
            { key: 'coords_b', expression: 'coords_b + 7' },
            { key: 'area_t', expression: 'area_t + 7' },
            { key: 'area_b', expression: 'area_b + 7' },
          ],
        },
        {
          block: [
            '_nameless._.country.info', '_nameless._.bank.info.button', '_nameless._.date.time.info.text',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 7' },
            { key: 'coords_b', expression: 'coords_b + 7' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/external_market.sii'],
    parameterEdits: [{
      path: 'ui/external_market.sii',
      params: [
        {
          block: '_nameless.008103681',
          params: [
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.008103682',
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
          block: [
            '_nameless.008103685', '_nameless.008103689', '_nameless._.job.empty.screen',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l + 15 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 15 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: [
            '_nameless._.begin.delivery', '_nameless._.nextpage', '_nameless._.prepage',
            '_nameless._.p0', '_nameless._.p1', '_nameless._.p2',
            '_nameless._.p3', '_nameless._.p4', '_nameless._.p5',
            '_nameless._.p6', '_nameless._.p7', '_nameless._.p8',
            '_nameless._.p9', '_nameless._.p10', '_nameless._.p11',
            '_nameless._.p12', '_nameless._.p13', '_nameless._.p14',
            '_nameless._.p15', '_nameless._.p16', '_nameless._.p17',
            '_nameless._.p18', '_nameless._.p19', '_nameless._.p20',
            '_nameless._.p21', '_nameless._.p22', '_nameless._.p23',
            '_nameless._.p24', '_nameless._.p25', '_nameless._.p26',
            '_nameless._.edit.profile', '_nameless._.refresh', '_nameless._.refresh.big',
            '_nameless._.show.neareset', '_nameless.43e.93d0', '_nameless.3a7.f800',
            '_nameless._.input.clear.button',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.0081036825',
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 58 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: [
            '_nameless.0081036826', '_nameless._.ui.comp.list',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l - 68 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 68 + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - 68 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r - 68 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.0081036828',
          params: [
            { key: 'coords_l', expression: 'coords_l - 68 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 68 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.0081036837',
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
          block: '_nameless.008103683c',
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 21' },
            { key: 'coords_b', expression: 'coords_b + 21' },
            { key: 'area_l', expression: 'area_l + 11' },
            { key: 'area_r', expression: 'area_r + 12' },
            { key: 'area_t', expression: 'area_t + 3' },
            { key: 'area_b', expression: 'area_b + 2' },
          ],
        },
        {
          block: '_nameless.008103683d',
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 32' },
            { key: 'area_l', expression: 'area_l + 11' },
            { key: 'area_r', expression: 'area_r + 12' },
            { key: 'area_t', expression: 'area_t + 3' },
            { key: 'area_b', expression: 'area_b + 2' },
          ],
        },
        {
          block: '_nameless._.route_notify',
          params: [
            { key: 'coords_l', value: '301' },
            { key: 'coords_r', value: '461' },
          ],
        },
        {
          block: '_nameless._.search',
          params: [
            { key: 'coords_l', expression: 'coords_l + 13 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.2c7.0720',
          params: [
            { key: 'coords_l', expression: 'coords_l - 17 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 17 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 20' },
            { key: 'coords_b', expression: 'coords_b - 20' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/garage_selection.sii'],
    parameterEdits: [{
      path: 'ui/garage_selection.sii',
      params: [
        {
          block: '_nameless._.truck.icon',
          params: [
            { key: 'background_color', value: '0xFF303030' },
          ],
        },
        {
          block: '_nameless._.city.name.tooltip',
          params: [
            { key: 'layer', value: '6' },
          ],
        },
        {
          block: '_nameless.212.f050',
          params: [
            { key: 'overlay_anchor_type', value: 'bottomright' },
            { key: 'value', value: '"right|bottom"' },
            { key: 'coords_l', expression: '986 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: '1128 + (expand_horizontal / 2)' },
            { key: 'layer', value: '25575' },
          ],
        },
      ],
    }],
  },
  {
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/garage_selection_map.sii'],
    includeUnchanged: false,
    parameterEdits: [{
      path: 'ui/garage_selection_map.sii',
      params: [
        {
          block: '_nameless.008416201',
          params: [
            { key: 'show_country_names', value: 'false', when: { parameterName: 'hide_country_names', equals: true },  },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/hq_selection.sii'],
    parameterEdits: [{
      path: 'ui/hq_selection.sii',
      params: [
        {
          block: '_nameless.008b96a81',
          params: [
            { key: 'clip_children', value: 'true' },
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless._.title',
          params: [
            { key: 'coords_t', expression: 'coords_t + 2' },
            { key: 'coords_b', expression: 'coords_b + 2' },
            { key: 'layer', value: '3' },
          ],
        },
        {
          block: '_nameless._.confirm.btn',
          params: [
            { key: 'coords_t', expression: 'coords_t - 22' },
            { key: 'coords_b', expression: 'coords_b - 22' },
          ],
        },
        {
          block: '_nameless._.window.bg',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 7 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 7' },
            { key: 'coords_b', value: '0' },
            { key: 'area_l', expression: 'area_l - 7 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 7 + (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 4' },
            { key: 'area_b', value: '0' },
          ],
        },
        {
          block: '_nameless._.portal',
          params: [
            { key: 'coords_l', expression: 'coords_l - 12 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 48' },
            { key: 'coords_b', expression: 'coords_b - 72' },
            { key: 'area_l', expression: 'area_l - 12 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 12 + (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 48' },
            { key: 'area_b', expression: 'area_b - 72' },
          ],
        },
        {
          block: '_nameless._.tooltip',
          params: [
            { key: 'layer', value: '6' },
          ],
        },
        {
          block: '_nameless.226.0050',
          params: [
            { key: 'coords_l', expression: 'coords_l - 25 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 25 - (expand_horizontal / 2)' },
            { key: 'coords_t', value: '56' },
            { key: 'coords_b', value: '5' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/hq_selection_map.sii'],
    parameterEdits: [{
      path: 'ui/hq_selection_map.sii',
      params: [
        {
          block: '_nameless.2281.ccf0',
          params: [
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.2282.1fe0',
          params: [
            { key: 'show_country_names', value: 'false' },
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 24 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 5' },
            { key: 'coords_b', value: '10' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/job_widget.sii'],
    parameterEdits: [{
      path: 'ui/job_widget.sii',
      params: [
        {
          block: '_nameless.012f17451',
          params: [
            { key: 'coords_l', expression: 'coords_l - 2 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 2 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 37' },
            { key: 'coords_b', expression: 'coords_b + 37' },
            { key: 'area_l', expression: 'area_l - 2 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r - 2 - (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 37' },
            { key: 'area_b', expression: 'area_b + 37' },
          ],
        },
        {
          block: '_nameless.06ea82430',
          params: [
            { key: 'coords_l', expression: 'coords_l - 2 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 2 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 37' },
            { key: 'coords_b', expression: 'coords_b + 37' },
          ],
        },
      ],
    }],
  },
  {
    // Маски атласа без UIF_NO_DISCOVERED (бит 20).
    when: { fieldId: 'order-map-zoom', equals: true },
    templateId: 'job-map',
    mode: 'files',
    paths: ['def/job_map_config.sii'],
  },
  {
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/map_view.sii'],
    includeUnchanged: false,
    parameterEdits: [{
      path: 'ui/map_view.sii',
      params: [
        {
          block: '_nameless.21e9.bce8',
          params: [
            { key: 'show_country_names', value: 'false', when: { parameterName: 'hide_country_names', equals: true }, },
            { key: 'zoom_allowed', value: 'true', when: { fieldId: 'order-map-zoom', equals: true }, },
            { key: 'map_config_path', value: '"/def/job_map_config.sii"', when: { fieldId: 'order-map-zoom', equals: true } },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/map_view.sii'],
    parameterEdits: [{
      path: 'ui/map_view.sii',
      params: [
        {
          block: '_nameless.21d9.d1a0',
          params: [
            { key: 'coords_l', expression: 'coords_l + 5 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l + 5 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.21e9.bce8',
          params: [
            { key: 'coords_l', expression: 'coords_l + 5 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 34 + (expand_horizontal / 2)' },
            { key: 'coords_b', expression: 'coords_b - 30' },
          ],
        },
      ],
    }],
  },
  {
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/map_view_detail.sii'],
	  includeUnchanged: false,
    parameterEdits: [{
      path: 'ui/map_view_detail.sii',
      params: [
        {
          block: '_nameless.21e9.bce8',
          params: [
            { key: 'show_country_names', value: 'false', when: { parameterName: 'hide_country_names', equals: true }, },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/navigation_bar.sii'],
    parameterEdits: [{
      path: 'ui/navigation_bar.sii',
      params: [
        {
          block: '_nameless.2680.c838',
          params: [
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless._.links',
          params: [
            { key: 'coords_t', expression: 'coords_t - 7' },
            { key: 'coords_b', value: '0' },
            { key: 'area_t', expression: 'area_t - 7' },
            { key: 'area_b', value: '0' },
          ],
        },
        {
          block: [
            '_nameless._.previous.overlay', '_nameless._.next.overlay',
          ],
          params: [
            { key: 'coords_t', expression: 'coords_t - 7' },
            { key: 'coords_b', expression: 'coords_b - 7' },
          ],
        },
        {
          block: '_nameless.223.60d0',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 7 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 7' },
            { key: 'coords_b', value: '0' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/online_job.sii'],
    parameterEdits: [{
      path: 'ui/online_job.sii',
      params: [
        {
          block: '_nameless.008103681',
          params: [
            { key: 'clip_children', value: 'true' },
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.008103682',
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
          block: [
            '_nameless.008103685', '_nameless.008103689', '_nameless._.job.empty.screen',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l + 15 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 15 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: [
            '_nameless._.begin.delivery', '_nameless._.nextpage', '_nameless._.prepage',
            '_nameless._.p0', '_nameless._.p1', '_nameless._.p2',
            '_nameless._.p3', '_nameless._.p4', '_nameless._.p5',
            '_nameless._.p6', '_nameless._.p7', '_nameless._.p8',
            '_nameless._.p9', '_nameless._.p10', '_nameless._.p11',
            '_nameless._.p12', '_nameless._.p13', '_nameless._.p14',
            '_nameless._.p15', '_nameless._.p16', '_nameless._.p17',
            '_nameless._.p18', '_nameless._.p19', '_nameless._.p20',
            '_nameless._.p21', '_nameless._.p22', '_nameless._.p23',
            '_nameless._.p24', '_nameless._.p25', '_nameless._.p26',
            '_nameless._.connect', '_nameless._.edit.profile', '_nameless._.refresh',
            '_nameless._.refresh.big', '_nameless._.show.neareset', '_nameless.43e.93d0',
            '_nameless.3a7.f800', '_nameless._.input.clear.button',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.0081036825',
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 58 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: [
            '_nameless.0081036826', '_nameless._.ui.comp.list',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l - 68 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 68 + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - 68 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r - 68 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.0081036828',
          params: [
            { key: 'coords_l', expression: 'coords_l - 68 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 68 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.0081036836',
          params: [
            { key: 'layer', value: '7' },
          ],
        },
        {
          block: '_nameless.0081036837',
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
          block: '_nameless.008103683c',
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 21' },
            { key: 'coords_b', expression: 'coords_b + 21' },
            { key: 'area_l', expression: 'area_l + 11' },
            { key: 'area_r', expression: 'area_r + 12' },
            { key: 'area_t', expression: 'area_t + 3' },
            { key: 'area_b', expression: 'area_b + 2' },
          ],
        },
        {
          block: '_nameless.008103683d',
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 32' },
            { key: 'area_l', expression: 'area_l + 11' },
            { key: 'area_r', expression: 'area_r + 12' },
            { key: 'area_t', expression: 'area_t + 3' },
            { key: 'area_b', expression: 'area_b + 2' },
          ],
        },
        {
          block: '_nameless._.route_notify',
          params: [
            { key: 'coords_l', value: '301' },
            { key: 'coords_r', value: '461' },
            { key: 'coords_t', expression: 'coords_t - 58' },
            { key: 'coords_b', expression: 'coords_b - 58' },
            { key: 'area_t', expression: 'area_t - 53' },
            { key: 'area_b', expression: 'area_b - 53' },
          ],
        },
        {
          block: '_nameless._.cargo.group',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b - 11' },
            { key: 'area_l', expression: 'area_l - 7 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r - 7 - (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 10' },
            { key: 'area_b', expression: 'area_b - 11' },
          ],
        },
        {
          block: '_nameless.396.4b70',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 9' },
          ],
        },
        {
          block: '_nameless._.cargo.top.button',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 5 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 10' },
          ],
        },
        {
          block: '_nameless._.search',
          params: [
            { key: 'coords_l', expression: 'coords_l + 13 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless._.cargo.top.button.arrow',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 10' },
            { key: 'area_t', expression: 'area_t + 64' },
            { key: 'area_b', expression: 'area_b + 64' },
          ],
        },
        {
          block: '_nameless._.event.description',
          params: [
            { key: 'coords_l', expression: 'coords_l + 37' },
            { key: 'coords_r', expression: 'coords_r + 37' },
            { key: 'coords_t', expression: 'coords_t - 57' },
            { key: 'coords_b', expression: 'coords_b - 57' },
          ],
        },
        {
          block: '_nameless._.event.tooltip',
          params: [
            { key: 'layer', value: '1001' },
          ],
        },
        {
          block: '_nameless.2c6.de80',
          params: [
            { key: 'coords_l', expression: 'coords_l - 17 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 17 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 20' },
            { key: 'coords_b', expression: 'coords_b - 20' },
          ],
        },
        {
          block: '_nameless._.icontt',
          params: [
            { key: 'area_l', value: '1' },
            { key: 'area_r', value: '0' },
            { key: 'area_t', value: '0' },
            { key: 'area_b', value: '1' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/quick_job.sii'],
    parameterEdits: [{
      path: 'ui/quick_job.sii',
      params: [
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
          block: [
            '_nameless.008100db5', '_nameless.008100db9', '_nameless._.job.empty.screen',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l + 15 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 15 + (expand_horizontal / 2)' },
          ],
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
            '_nameless.3a7.d370',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 15 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: [
            '_nameless.008100db26', '_nameless._.ui.comp.list',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l - 68 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 68 + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - 68 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r - 68 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.008100db28',
          params: [
            { key: 'coords_l', expression: 'coords_l - 68 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 68 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.008100db36',
          params: [
            { key: 'layer', value: '7' },
          ],
        },
        {
          block: '_nameless.008100db37',
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 21' },
            { key: 'coords_b', expression: 'coords_b + 21' },
            { key: 'area_l', expression: 'area_l + 11' },
            { key: 'area_r', expression: 'area_r + 12' },
            { key: 'area_t', expression: 'area_t + 3' },
            { key: 'area_b', expression: 'area_b + 2' },
          ],
        },
        {
          block: '_nameless.008100db38',
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 32' },
            { key: 'area_l', expression: 'area_l + 11' },
            { key: 'area_r', expression: 'area_r + 12' },
            { key: 'area_t', expression: 'area_t + 3' },
            { key: 'area_b', expression: 'area_b + 2' },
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
          block: '_nameless.008100db3a',
          params: [
            { key: 'coords_l', expression: 'coords_l + 15 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 58 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: [
            '_nameless._.trucktt', '_nameless.2de.b990',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 20 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 20 + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.008100db3c',
          params: [
            { key: 'coords_l', expression: 'coords_l + 24 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 11 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 7' },
            { key: 'coords_b', expression: 'coords_b + 7' },
          ],
        },
        {
          block: '_nameless._.route_notify',
          params: [
            { key: 'coords_l', value: '301' },
            { key: 'coords_r', value: '461' },
            { key: 'coords_t', expression: 'coords_t - 58' },
            { key: 'coords_b', expression: 'coords_b - 58' },
            { key: 'area_t', expression: 'area_t - 58' },
            { key: 'area_b', expression: 'area_b - 58' },
          ],
        },
        {
          block: [
            '_nameless._.brand.group', '_nameless._.cargo.group',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 10' },
            { key: 'area_l', expression: 'area_l - 7 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r - 7 - (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 10' },
            { key: 'area_b', expression: 'area_b + 10' },
          ],
        },
        {
          block: [
            '_nameless.2b8.e8e0', '_nameless.396.4b70',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 10' },
          ],
        },
        {
          block: '_nameless._.cargo.top.button',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 54' },
            { key: 'coords_b', expression: 'coords_b + 10' },
          ],
        },
        {
          block: '_nameless._.brand.top.button',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 5 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 54' },
            { key: 'coords_b', expression: 'coords_b + 10' },
          ],
        },
        {
          block: [
            '_nameless._.brand.top.button.arrow', '_nameless._.cargo.top.button.arrow',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b + 10' },
            { key: 'area_t', expression: 'area_t + 64' },
            { key: 'area_b', expression: 'area_b + 64' },
          ],
        },
        {
          block: '_nameless.43e.86b0.0000',
          params: [
            { key: 'coords_l', expression: 'coords_l + 24 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 17 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 6' },
            { key: 'coords_b', expression: 'coords_b + 14' },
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
        {
          block: '_nameless._.icontt',
          params: [
            { key: 'area_l', value: '1' },
            { key: 'area_r', value: '0' },
            { key: 'area_t', value: '0' },
            { key: 'area_b', value: '1' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/quick_travel.sii'],
    parameterEdits: [{
      path: 'ui/quick_travel.sii',
      params: [
        {
          block: '_nameless.008103681',
          params: [
            { key: 'clip_children', value: 'true' },
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless._.window.bg',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 7 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 50' },
            { key: 'coords_b', value: '0' },
            { key: 'area_l', expression: 'area_l - 7 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 7 + (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 50' },
            { key: 'area_b', value: '0' },
          ],
        },
        {
          block: '_nameless._.tooltip',
          params: [
            { key: 'layer', value: '55' },
          ],
        },
        {
          block: '_nameless._.portal',
          params: [
            { key: 'coords_l', expression: 'coords_l - 12 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 35' },
            { key: 'coords_b', expression: 'coords_b - 72' },
            { key: 'area_l', expression: 'area_l - 12 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 12 + (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 35' },
            { key: 'area_b', expression: 'area_b - 72' },
          ],
        },
        {
          block: '_nameless._.confirm.btn',
          params: [
            { key: 'coords_t', expression: 'coords_t - 22' },
            { key: 'coords_b', expression: 'coords_b - 22' },
            { key: 'layer', value: '6' },
          ],
        },
        {
          block: '_nameless._.screen.description',
          params: [
            { key: 'value', value: '"<img src=/material/ui/icon/arrow_select.mat><offset vshift=6>@@select_quick_travel_destination@@"' },
            { key: 'coords_l', expression: 'coords_l - 17 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 17 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 5' },
            { key: 'coords_b', expression: 'coords_b + 5' },
            { key: 'layer', value: '7' },
          ],
        },
        {
          block: '_nameless._.controls.box',
          params: [
            { key: 'coords_l', expression: 'coords_l - 22 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 22 - (expand_horizontal / 2)' },
            { key: 'coords_t', value: '54' },
            { key: 'coords_b', value: '5' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/quick_travel_map.sii'],
    parameterEdits: [{
      path: 'ui/quick_travel_map.sii',
      params: [
        {
          block: '_nameless.008416200',
          params: [
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.008416201',
          params: [
            { key: 'show_country_names', value: 'false' },
            { key: 'zoom_allowed', value: 'true' },
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 24 + (expand_horizontal / 2)' },
            { key: 'coords_b', value: '50' },
          ],
        },
      ],
    }],
  },
  {
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/quick_travel_map.sii'],
	  includeUnchanged: false,
    parameterEdits: [{
      path: 'ui/quick_travel_map.sii',
      params: [
        {
          block: '_nameless.008416201',
          params: [
            { key: 'show_country_names', value: 'false', when: { parameterName: 'hide_country_names', equals: true }, },
            { key: 'zoom_allowed', value: 'true', when: { fieldId: 'order-map-zoom', equals: true }, },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/quick_travel_repark.sii'],
    parameterEdits: [{
      path: 'ui/quick_travel_repark.sii',
      params: [
        {
          block: '_nameless.008103681',
          params: [
            { key: 'clip_children', value: 'true' },
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless._.window.bg',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 7 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 7' },
            { key: 'coords_b', value: '0' },
            { key: 'area_l', expression: 'area_l - 7 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 7 + (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 7' },
            { key: 'area_b', value: '0' },
          ],
        },
        {
          block: '_nameless._.tooltip',
          params: [
            { key: 'layer', value: '55' },
          ],
        },
        {
          block: '_nameless._.portal',
          params: [
            { key: 'coords_l', expression: 'coords_l - 12 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 35' },
            { key: 'coords_b', expression: 'coords_b - 72' },
            { key: 'area_l', expression: 'area_l - 12 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 12 + (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 35' },
            { key: 'area_b', expression: 'area_b - 72' },
          ],
        },
        {
          block: '_nameless._.confirm.btn',
          params: [
            { key: 'coords_t', expression: 'coords_t - 22' },
            { key: 'coords_b', expression: 'coords_b - 22' },
            { key: 'layer', value: '6' },
          ],
        },
        {
          block: '_nameless._.screen.description',
          params: [
            { key: 'value', value: '"<align hstyle=center vstyle=center><img src=/material/ui/icon/arrow_select.mat><offset vshift=6>@@select_quick_travel_destination@@</align>"' },
            { key: 'coords_l', expression: 'coords_l - 17 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 17 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 5' },
            { key: 'coords_b', expression: 'coords_b + 5' },
            { key: 'layer', value: '7' },
          ],
        },
        {
          block: '_nameless._.controls.box',
          params: [
            { key: 'coords_l', expression: 'coords_l - 22 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 22 - (expand_horizontal / 2)' },
            { key: 'coords_t', value: '54' },
            { key: 'coords_b', value: '5' },
          ],
        },
        {
          block: '_nameless.23a.da40',
          params: [
            { key: 'look_template', value: 'btn.help' },
            { key: 'coords_r', expression: 'coords_r + 2' },
            { key: 'coords_t', expression: 'coords_t + 1' },
            { key: 'coords_b', expression: 'coords_b - 1' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/real_estate.sii'],
    parameterEdits: [{
      path: 'ui/real_estate.sii',
      params: [
        {
          block: '_nameless.008a5be61',
          params: [
            { key: 'clip_children', value: 'true' },
            { key: 'my_children', expression: 'my_children + 1' },
            { key: 'my_children[6]', action: 'add', after: 'my_children[5]', value: '_nameless._.instruction.bg' },
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.199.0370',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 7 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b - 10' },
          ],
        },
        {
          block: '_nameless._.map',
          params: [
            { key: 'coords_l', expression: 'coords_l - 12 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 37' },
            { key: 'coords_b', expression: 'coords_b - 15' },
            { key: 'area_l', expression: 'area_l - 12 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 12 + (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 37' },
            { key: 'area_b', expression: 'area_b - 15' },
          ],
        },
        {
          block: '_nameless._.tooltip',
          params: [
            { key: 'layer', value: '2' },
          ],
        },
        {
          block: ['_nameless._.garage_info', '_nameless._.garage.options'],
          params: [
            { key: 'coords_l', expression: 'coords_l + 22 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 22 + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l + 22 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 22 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 46' },
            { key: 'coords_b', expression: 'coords_b + 46' },
            { key: 'area_t', expression: 'area_t + 46' },
            { key: 'area_b', expression: 'area_b + 46' },
          ],
        },
        {
          block: [
            '_nameless.198.e390', '_nameless.198.e4a0.0000', '_nameless.198.e4a0',
            '_nameless.22e.3570', '_nameless.295.6e10',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 22 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 22 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 46' },
            { key: 'coords_b', expression: 'coords_b + 46' },
          ],
        },
        {
          block: '_nameless._.instruction',
          params: [
            { key: 'coords_t', expression: 'coords_t + 6' },
            { key: 'coords_b', expression: 'coords_b + 6' },
            { key: 'layer', value: '3' },
          ],
        },
        {
          block: '_nameless._.instruction.bg',
          action: 'add', type: 'ui::text', after: '_nameless._.instruction',
          params: [
            { key: 'text', value: '"<color value=@@clr_bg_dark@@>\\r\\n<offset vshift=1><img src=/material/ui/white.mat width=1 height=-1>\\r\\n<offset vshift=-1><img src=/material/ui/white.mat yscale=stretch width=-1>\\r\\n<offset vshift=1><img src=/material/ui/white.mat width=1 height=-1>"' },
            { key: 'coords_l', expression: '0 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: '1440 + (expand_horizontal / 2)' },
            { key: 'coords_t', value: '855' },
            { key: 'coords_b', value: '825' },
            { key: 'area_l', value: '1' },
            { key: 'area_r', value: '0' },
            { key: 'area_t', value: '0' },
            { key: 'area_b', value: '1' },
            { key: 'id', value: '301' },
            { key: 'layer', value: '2' },
            { key: 'tab', value: '-1' },
            { key: 'pointer', value: '-1' },
            { key: 'my_parent', value: '_nameless.008a5be61' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/real_estate_map.sii'],
    parameterEdits: [{
      path: 'ui/real_estate_map.sii',
      params: [
        {
          block: '_nameless.wnd',
          params: [
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 34 + (expand_horizontal / 2)' },
            { key: 'coords_b', value: '0' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 34 + (expand_horizontal / 2)' },
            { key: 'area_b', value: '0' },
          ],
        },
        {
          block: '_nameless.1d1.2e30',
          params: [
            { key: 'show_country_names', value: 'false' },
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 24 + (expand_horizontal / 2)' },
            { key: 'coords_b', expression: 'coords_b - 52' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/recruitment_map.sii'],
    parameterEdits: [{
      path: 'ui/recruitment_map.sii',
      params: [
        {
          block: '_nameless.00d46e650',
          params: [
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 34 + (expand_horizontal / 2)' },
            { key: 'coords_b', value: '0' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 34 + (expand_horizontal / 2)' },
            { key: 'area_b', value: '0' },
          ],
        },
        {
          block: '_nameless.00d46e651',
          params: [
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 24 + (expand_horizontal / 2)' },
            { key: 'coords_b', value: '120' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/recruitment_overview.sii'],
    parameterEdits: [{
      path: 'ui/recruitment_overview.sii',
      params: [
        {
          block: '_nameless.0066d2231',
          params: [
            { key: 'clip_children', value: 'true' },
            { key: 'my_children', expression: 'my_children + 1' },
            { key: 'my_children[6]', action: 'add', after: 'my_children[5]', value: '_nameless._.title.2.bg' },
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless._.window.background',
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
          block: '_nameless._.map',
          params: [
            { key: 'coords_l', expression: 'coords_l - 12 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 57' },
            { key: 'coords_b', expression: 'coords_b - 75' },
            { key: 'area_l', expression: 'area_l - 12 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 12 + (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 57' },
            { key: 'area_b', expression: 'area_b - 75' },
          ],
        },
        {
          block: '_nameless.0094f9b90',
          params: [
            { key: 'layer', value: '5' },
          ],
        },
        {
          block: '_nameless._.title.2',
          params: [
            { key: 'coords_t', expression: 'coords_t + 8' },
            { key: 'coords_b', expression: 'coords_b + 8' },
            { key: 'layer', value: '3' },
          ],
        },
        {
          block: '_nameless._.hire.online.button',
          params: [
            { key: 'coords_l', expression: 'coords_l - 35' },
            { key: 'coords_r', expression: 'coords_r + 35' },
            { key: 'coords_t', expression: 'coords_t - 25' },
            { key: 'coords_b', expression: 'coords_b - 25' },
          ],
        },
        {
          block: '_nameless.233.4690',
          params: [
            { key: 'coords_l', expression: 'coords_l - 22 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 22 - (expand_horizontal / 2)' },
            { key: 'coords_t', value: '118' },
            { key: 'coords_b', value: '75' },
          ],
        },
        {
          block: '_nameless._.title.2.bg',
          action: 'add', type: 'ui::text', after: '_nameless.233.4690',
          params: [
            { key: 'text', value: '"<color value=@@clr_bg_dark@@>\\r\\n<offset vshift=1><img src=/material/ui/white.mat width=1 height=-1>\\r\\n<offset vshift=-1><img src=/material/ui/white.mat yscale=stretch width=-1>\\r\\n<offset vshift=1><img src=/material/ui/white.mat width=1 height=-1>"' },
            { key: 'coords_l', expression: '0 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: '1440 + (expand_horizontal / 2)' },
            { key: 'coords_t', value: '855' },
            { key: 'coords_b', value: '809' },
            { key: 'area_l', value: '1' },
            { key: 'area_r', value: '0' },
            { key: 'area_t', value: '0' },
            { key: 'area_b', value: '1' },
            { key: 'id', value: '301' },
            { key: 'layer', value: '2' },
            { key: 'tab', value: '-1' },
            { key: 'pointer', value: '-1' },
            { key: 'my_parent', value: '_nameless.0066d2231' },
          ],
        },
      ],
    }],
  },
  {
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/tourist_atlas_map.sii'],
	  includeUnchanged: false,
    parameterEdits: [{
      path: 'ui/tourist_atlas_map.sii',
      params: [
        {
          block: '_nameless.1b4.ed50',
          params: [
            { key: 'show_country_names', value: 'false', when: { parameterName: 'hide_country_names', equals: true }, },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/truck_dealer_map.sii'],
    parameterEdits: [{
      path: 'ui/truck_dealer_map.sii',
      params: [
        {
          block: '_nameless.00d46e650',
          params: [
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.00d46e651',
          params: [
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: '1430 + (expand_horizontal / 2)' },
            { key: 'coords_b', value: '120' },
          ],
        },
      ],
    }],
  },
  {
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/truck_dealer_map.sii'],
	  includeUnchanged: false,
    parameterEdits: [{
      path: 'ui/truck_dealer_map.sii',
      params: [
        {
          block: '_nameless.00d46e651',
          params: [
            { key: 'show_country_names', value: 'false', when: { parameterName: 'hide_country_names', equals: true }, },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/truck_dealer_overview.sii'],
    parameterEdits: [{
      path: 'ui/truck_dealer_overview.sii',
      params: [
        {
          block: '_nameless.0066d2231',
          params: [
            { key: 'clip_children', value: 'true' },
            { key: 'my_children', expression: 'my_children + 1' },
            { key: 'my_children[8]', action: 'add', after: 'my_children[7]', value: '_nameless._.title.2.bg' },
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 4' },
            { key: 'coords_b', value: '0' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 4' },
            { key: 'area_b', value: '0' },
          ],
        },
        {
          block: '_nameless._.window.background',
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
          block: '_nameless._.map',
          params: [
            { key: 'coords_l', expression: '5 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 22 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 45' },
            { key: 'coords_b', expression: 'coords_b - 55' },
            { key: 'area_l', expression: '5 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 22 + (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 45' },
            { key: 'area_b', expression: 'area_b - 55' },
          ],
        },
        {
          block: '_nameless.0094f9b90',
          params: [
            { key: 'layer', value: '5' },
          ],
        },
        {
          block: '_nameless._.title.2',
          params: [
            { key: 'coords_t', expression: 'coords_t + 5' },
            { key: 'coords_b', expression: 'coords_b + 5' },
            { key: 'layer', value: '3' },
          ],
        },
        {
          block: '_nameless._.brands',
          params: [
            { key: 'coords_l', expression: 'coords_l - 22 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 22 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 45' },
            { key: 'coords_b', expression: 'coords_b + 45' },
            { key: 'area_l', expression: 'area_l - 22 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r - 22 - (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 45' },
            { key: 'area_b', expression: 'area_b + 45' },
            { key: 'layer', value: '3' },
          ],
        },
        {
          block: '_nameless.1f0.9b80',
          params: [
            { key: 'coords_l', expression: '5 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: '126 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 65' },
            { key: 'coords_b', expression: 'coords_b - 65' },
          ],
        },
        {
          block: '_nameless.2e8.6290',
          params: [
            { key: 'coords_l', expression: 'coords_l - 71' },
            { key: 'coords_r', expression: 'coords_r - 71' },
            { key: 'coords_t', expression: 'coords_t - 15' },
            { key: 'coords_b', expression: 'coords_b - 15' },
            { key: 'area_l', expression: 'area_l - 71' },
            { key: 'area_r', expression: 'area_r - 71' },
            { key: 'area_t', expression: 'area_t - 15' },
            { key: 'area_b', expression: 'area_b - 15' },
          ],
        },
        {
          block: '_nameless._.title.2.bg',
          action: 'add', type: 'ui::text', after: '_nameless.2e8.6290',
          params: [
            { key: 'text', value: '"<color value=@@clr_bg_dark@@>\\r\\n<offset vshift=1><img src=/material/ui/white.mat width=1 height=-1>\\r\\n<offset vshift=-1><img src=/material/ui/white.mat yscale=stretch width=-1>\\r\\n<offset vshift=1><img src=/material/ui/white.mat width=1 height=-1>"' },
            { key: 'coords_l', expression: '60 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: '1440 + (expand_horizontal / 2)' },
            { key: 'coords_t', value: '855' },
            { key: 'coords_b', value: '815' },
            { key: 'area_l', value: '1' },
            { key: 'area_r', value: '0' },
            { key: 'area_t', value: '0' },
            { key: 'area_b', value: '1' },
            { key: 'id', value: '301' },
            { key: 'layer', value: '2' },
            { key: 'tab', value: '-1' },
            { key: 'pointer', value: '-1' },
            { key: 'my_parent', value: '_nameless.0066d2231' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/world_map.sii'],
    parameterEdits: [{
      path: 'ui/world_map.sii',
      params: [
        {
          block: '_nameless.008a5be61',
          params: [
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.008a5be63',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 7 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 10' },
            { key: 'coords_b', expression: 'coords_b - 10' },
          ],
        },
        {
          block: '_nameless.008a5be64',
          params: [
            { key: 'coords_l', expression: 'coords_l - 12 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 15' },
            { key: 'coords_b', expression: 'coords_b - 15' },
            { key: 'area_l', expression: 'area_l - 12 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 12 + (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 15' },
            { key: 'area_b', expression: 'area_b - 15' },
          ],
        },
        {
          block: '_nameless.189.9170',
          params: [
            { key: 'coords_l', expression: 'coords_l - 12 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 12 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 66' },
            { key: 'coords_b', expression: 'coords_b - 66' },
          ],
        },
        {
          block: '_nameless.196.96a0',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 71' },
            { key: 'coords_b', expression: 'coords_b - 71' },
            { key: 'area_l', expression: 'area_l - 12 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r - 12 - (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t - 71' },
            { key: 'area_b', expression: 'area_b - 71' },
          ],
        },
        {
          block: [
            '_nameless.26b.5510', '_nameless.1b0.7fa0', '_nameless.1a6.2f30',
            '_nameless.1a6.5fc0',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 71' },
            { key: 'coords_b', expression: 'coords_b - 71' },
          ],
        },
        {
          block: '_nameless.26a.5610',
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 1 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 68' },
            { key: 'coords_b', expression: 'coords_b - 74' },
          ],
        },
        {
          block: [
            '_nameless.1b7.b180', '_nameless.1af.32d0',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l - 7 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 7 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 71' },
            { key: 'coords_b', expression: 'coords_b - 71' },
            { key: 'area_l', expression: 'area_l - 7 - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r - 7 - (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t - 71' },
            { key: 'area_b', expression: 'area_b - 71' },
          ],
        },
        {
          block: '_nameless.009510e70',
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 35' },
            { key: 'coords_b', expression: 'coords_b + 35' },
          ],
        },
        {
          block: '_nameless.009511aa0',
          params: [
            { key: 'coords_l', expression: 'coords_l + 7 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 7 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 35' },
            { key: 'coords_b', expression: 'coords_b + 35' },
          ],
        },
        {
          block: '_nameless.2fb.c6c0',
          params: [
            { key: 'coords_l', expression: '980 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: '1435 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t - 15' },
            { key: 'coords_b', expression: 'coords_b - 15' },
          ],
        },
        {
          block: '_nameless.1a1.a300',
          params: [
            { key: 'coords_l', expression: 'coords_l - 12 - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r - 12 - (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 15' },
            { key: 'coords_b', expression: 'coords_b + 15' },
          ],
        },
        {
          block: '_nameless.294.1770',
          params: [
            { key: 'coords_l', expression: 'coords_l + 14 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 14' },
            { key: 'coords_b', expression: 'coords_b + 14' },
            { key: 'area_l', expression: 'area_l + 14 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 12 + (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 14' },
            { key: 'area_b', expression: 'area_b + 14' },
          ],
        },
        {
          block: '_nameless.064759892',
          params: [
            { key: 'coords_l', expression: 'coords_l + 14 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 14' },
            { key: 'coords_b', expression: 'coords_b + 14' },
          ],
        },
        {
          block: [
            '_nameless.2b5.5570', '_nameless.2b5.5020', '_nameless.2b5.69a0',
            '_nameless.2b5.6340', '_nameless.064759893',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 13 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 13 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 14' },
            { key: 'coords_b', expression: 'coords_b + 14' },
          ],
        },
        {
          block: '_nameless.0677cdf10.0000',
          params: [
            { key: 'coords_l', expression: 'coords_l + 46 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 14' },
            { key: 'coords_b', expression: 'coords_b + 14' },
            { key: 'area_l', expression: 'area_l + 46 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 12 + (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 14' },
            { key: 'area_b', expression: 'area_b + 14' },
          ],
        },
        {
          block: [
            '_nameless.0677cdad0.0000', '_nameless.0677cd2c1.0000', '_nameless.0677cdad0',
            '_nameless.0677cd2c1',
          ],
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 14' },
            { key: 'coords_b', expression: 'coords_b + 14' },
          ],
        },
        {
          block: '_nameless.0677cd110.0000',
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 14 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 15' },
            { key: 'coords_b', expression: 'coords_b + 10' },
          ],
        },
        {
          block: '_nameless.0677cdf10',
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 12 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 15' },
            { key: 'coords_b', expression: 'coords_b + 13' },
            { key: 'area_l', expression: 'area_l + 12 + (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + 12 + (expand_horizontal / 2)' },
            { key: 'area_t', expression: 'area_t + 15' },
            { key: 'area_b', expression: 'area_b + 13' },
          ],
        },
        {
          block: '_nameless.0677cd110',
          params: [
            { key: 'coords_l', expression: 'coords_l + 12 + (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 14 + (expand_horizontal / 2)' },
            { key: 'coords_t', expression: 'coords_t + 15' },
            { key: 'coords_b', expression: 'coords_b + 13' },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/world_map_map.sii'],
    parameterEdits: [{
      path: 'ui/world_map_map.sii',
      params: [
        {
          block: '_nameless.2115.bea0',
          params: [
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'area_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'area_r + (expand_horizontal / 2)' },
          ],
        },
        {
          block: '_nameless.212a.e2e0',
          params: [
            { key: 'show_country_names', value: 'false' },
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + 24 + (expand_horizontal / 2)' },
            { key: 'coords_b', expression: 'coords_b - 30' },
          ],
        },
      ],
    }],
  },
  {
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/world_map_map.sii'],
	  includeUnchanged: false,
    parameterEdits: [{
      path: 'ui/world_map_map.sii',
      params: [
        {
          block: '_nameless.212a.e2e0',
          params: [
            { key: 'show_country_names', value: 'false', when: { parameterName: 'hide_country_names', equals: true }, },
          ],
        },
      ],
    }],
  },
  {
    when: { fieldId: 'fullscreen-map', equals: true },
    templateId: 'fs-addon',
    mode: 'files',
    paths: ['ui/world_map_states.sii'],
    parameterEdits: [{
      path: 'ui/world_map_states.sii',
      params: [
        {
          block: '_nameless._.title',
          params: [
            { key: 'coords_t', expression: 'coords_t + 2' },
            { key: 'coords_b', expression: 'coords_b + 2' },
            { key: 'layer', value: '3' },
          ],
        },
        {
          block: '_nameless._.cancel.btn',
          params: [
            { key: 'layer', value: '3' },
          ],
        },
        {
          block: '_nameless._.background',
          params: [
            { key: 'layer', value: '2' },
          ],
        },
        {
          block: '_nameless.1f8.6fc0',
          params: [
            { key: 'item_gap', value: '3' },
            { key: 'coords_t', expression: 'coords_t + 20' },
            { key: 'coords_b', expression: 'coords_b - 35' },
            { key: 'area_t', expression: 'area_t + 20' },
            { key: 'area_b', expression: 'area_b - 35' },
          ],
        },
      ],
    }],
  },
]
