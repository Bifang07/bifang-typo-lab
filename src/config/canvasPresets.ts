import { CanvasPreset } from '../types/poster';

export const CANVAS_PRESETS: CanvasPreset[] = [
  {
    id: 'xhs-3-4',
    name: '小红书图文',
    ratioLabel: '3:4',
    width: 1080,
    height: 1440,
  },
  {
    id: 'mobile-9-16',
    name: '手机海报',
    ratioLabel: '9:16',
    width: 1080,
    height: 1920,
  },
  {
    id: 'a4-print',
    name: 'A4 印刷展报',
    ratioLabel: '1:1.414',
    width: 1240,
    height: 1754,
  },
  {
    id: 'square-1-1',
    name: '方形卡片',
    ratioLabel: '1:1',
    width: 1080,
    height: 1080,
  },
  {
    id: 'wechat-cover',
    name: '公众号首图',
    ratioLabel: '2.35:1',
    width: 1800,
    height: 766,
  },
  {
    id: 'landscape-16-9',
    name: '横版展板',
    ratioLabel: '16:9',
    width: 1920,
    height: 1080,
  },
];
