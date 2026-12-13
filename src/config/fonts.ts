export interface FontOption {
  id: string;
  name: string;
  enName: string;
  family: string;
  category: 'sans' | 'serif' | 'display' | 'handwriting' | 'mono' | 'inherit';
  license: string;
}

export const CHINESE_FONTS: FontOption[] = [
  {
    id: 'noto-sans-sc',
    name: '思源黑体',
    enName: 'Noto Sans SC',
    family: '"Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
    category: 'sans',
    license: 'SIL OFL',
  },
  {
    id: 'noto-serif-sc',
    name: '思源宋体',
    enName: 'Noto Serif SC',
    family: '"Noto Serif SC", "Songti SC", "STSong", "SimSun", serif',
    category: 'serif',
    license: 'SIL OFL',
  },
  {
    id: 'zcool-xiaowei',
    name: '站酷小薇体',
    enName: 'ZCOOL XiaoWei',
    family: '"ZCOOL XiaoWei", "Noto Serif SC", "Songti SC", serif',
    category: 'serif',
    license: '免费可商用',
  },
  {
    id: 'zcool-huangyou',
    name: '站酷庆科黄油体',
    enName: 'ZCOOL HuangYou',
    family: '"ZCOOL QingKe HuangYou", "Noto Sans SC", "PingFang SC", sans-serif',
    category: 'display',
    license: '免费可商用',
  },
  {
    id: 'ma-shan-zheng',
    name: '马善政毛笔楷书',
    enName: 'Ma Shan Zheng',
    family: '"Ma Shan Zheng", "Kaiti SC", "STKaiti", "KaiTi", serif',
    category: 'handwriting',
    license: 'SIL OFL',
  },
  {
    id: 'sys-sans',
    name: '系统现代黑体',
    enName: 'PingFang / YaHei',
    family: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif',
    category: 'sans',
    license: '系统内置',
  },
  {
    id: 'sys-serif',
    name: '系统经典宋体',
    enName: 'Songti / SimSun',
    family: '"Songti SC", "STSong", "SimSun", "Noto Serif SC", serif',
    category: 'serif',
    license: '系统内置',
  },
  {
    id: 'sys-kaiti',
    name: '系统楷体',
    enName: 'Kaiti SC / KaiTi',
    family: '"Kaiti SC", "STKaiti", "KaiTi", "Ma Shan Zheng", serif',
    category: 'handwriting',
    license: '系统内置',
  },
];

export const LATIN_FONTS: FontOption[] = [
  {
    id: 'inherit',
    name: '跟随中文字体',
    enName: 'Same as Chinese',
    family: 'inherit',
    category: 'inherit',
    license: '-',
  },
  {
    id: 'space-grotesk',
    name: 'Space Grotesk',
    enName: '几何现代无衬线',
    family: '"Space Grotesk"',
    category: 'sans',
    license: 'SIL OFL',
  },
  {
    id: 'playfair-display',
    name: 'Playfair Display',
    enName: '高对比杂志衬线',
    family: '"Playfair Display"',
    category: 'serif',
    license: 'SIL OFL',
  },
  {
    id: 'cormorant-garamond',
    name: 'Cormorant Garamond',
    enName: '典雅人文衬线',
    family: '"Cormorant Garamond"',
    category: 'serif',
    license: 'SIL OFL',
  },
  {
    id: 'syne',
    name: 'Syne',
    enName: '先锋宽体展示字',
    family: '"Syne"',
    category: 'display',
    license: 'SIL OFL',
  },
  {
    id: 'jetbrains-mono',
    name: 'JetBrains Mono',
    enName: '精准等宽数字',
    family: '"JetBrains Mono"',
    category: 'mono',
    license: 'SIL OFL',
  },
  {
    id: 'inter',
    name: 'Inter',
    enName: '国际主义中性黑体',
    family: '"Inter"',
    category: 'sans',
    license: 'SIL OFL',
  },
];

export function resolveFontStack(zhFontId: string, latinFontId: string): string {
  const zh = CHINESE_FONTS.find((f) => f.id === zhFontId) ?? CHINESE_FONTS[0];
  if (!latinFontId || latinFontId === 'inherit') {
    return zh.family;
  }
  const latin = LATIN_FONTS.find((f) => f.id === latinFontId);
  if (!latin || latin.family === 'inherit') {
    return zh.family;
  }
  return `${latin.family}, ${zh.family}`;
}
