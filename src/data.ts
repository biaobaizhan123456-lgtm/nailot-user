/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NailStyle } from './types';

const STYLE_IMAGE_BASE = '/nail-styles';

export const NAIL_STYLE_IMAGE_URLS = Array.from(
  { length: 25 },
  (_, index) => `${STYLE_IMAGE_BASE}/style-${String(index + 1).padStart(2, '0')}.png`
);

export const HAND_IMAGE_URLS = Array.from(
  { length: 13 },
  (_, index) => `/hands/hand-${String(index + 1).padStart(2, '0')}.png`
);

export const TREND_STYLES: NailStyle[] = [
  {
    id: 'aurora-cateye',
    name: '奶油裸感光疗 (Cream Nude Gloss)',
    category: '高级通勤',
    image: NAIL_STYLE_IMAGE_URLS[0],
    tags: ['裸色光疗', '干净通勤', '奶油质感', '自然显手净'],
    rating: 4.9,
    description: '柔和奶油裸色叠加清透亮面封层，干净耐看，适合通勤、约会和自然精致感穿搭。',
    colors: ['#E8D2BD', '#F4E6D8', '#FFFFFF']
  },
  {
    id: 'peach-blush',
    name: '橄榄奶白跳色 (Olive Cream Mix)',
    category: '高级通勤',
    image: NAIL_STYLE_IMAGE_URLS[1],
    tags: ['橄榄绿', '奶白跳色', '棕调点缀', '通勤显气质'],
    rating: 4.8,
    description: '橄榄绿、奶白与柔棕跳色组合，亮面质感干净高级，适合想要低调但有设计感的日常美甲。',
    colors: ['#6F711F', '#F4EAD7', '#B38968'],
    texturePatches: [
      { x: 0.34, y: 0.27, w: 0.09, h: 0.14 },
      { x: 0.57, y: 0.23, w: 0.10, h: 0.15 },
      { x: 0.72, y: 0.27, w: 0.10, h: 0.15 },
      { x: 0.88, y: 0.38, w: 0.10, h: 0.15 },
      { x: 0.73, y: 0.68, w: 0.11, h: 0.16 }
    ]
  },
  {
    id: 'gold-french',
    name: '复古流金法式 (Modern Gilded French)',
    category: '高级通勤',
    image: NAIL_STYLE_IMAGE_URLS[2],
    tags: ['法式优雅', '极简高级', '通勤款', '精致'],
    rating: 4.7,
    description: '裸透底色搭配金色边线，克制利落，适合通勤、约会和正式场合。',
    colors: ['#eedcc6', '#cfaf65', '#9a7b3c']
  },
  {
    id: 'milky-shell',
    name: '贝壳碎石微光 (Milky Nude Shell-Stone)',
    category: '温柔韩系',
    image: NAIL_STYLE_IMAGE_URLS[3],
    tags: ['日式温柔', '海滩微光', '名媛质感', '层次款'],
    rating: 4.9,
    description: '奶茶冰透底色中加入贝壳碎光和细闪，整体温柔、清透、有层次。',
    colors: ['#e2dcd5', '#eae1bb', '#ffffff']
  },
  {
    id: 'cyber-silver',
    name: '甜酷极光赛博银 (Y2K Cyber Silver)',
    category: '个性甜酷',
    image: NAIL_STYLE_IMAGE_URLS[4],
    tags: ['Y2K辣妹', '未来感', '镜面金属', '独特'],
    rating: 4.6,
    description: '金属银与深色线条组合，带有未来感和甜酷气质，适合更强风格表达。',
    colors: ['#3a3c42', '#cbd5e1', '#e2e8f0']
  },
  {
    id: 'amber-sunset',
    name: '焦糖微醺琥珀 (Amber Sunset)',
    category: '摩登复古',
    image: NAIL_STYLE_IMAGE_URLS[5],
    tags: ['复古显白', '焦糖琥珀', '微醺暖冬', '富贵'],
    rating: 4.8,
    description: '焦糖、琥珀和暖棕交叠，复古显白，适合秋冬或精致氛围穿搭。',
    colors: ['#b46618', '#633104', '#fadfa8']
  },
  {
    id: 'ruby-glow',
    name: '红宝石微光 (Ruby Glow)',
    category: '热门趋势',
    image: NAIL_STYLE_IMAGE_URLS[6],
    tags: ['红调显白', '节日感', '精致闪耀'],
    rating: 4.8,
    description: '红宝石色泽叠加细腻闪光，显手白，适合聚会和节日造型。',
    colors: ['#9f1239', '#e11d48', '#fecdd3']
  },
  {
    id: 'rose-quartz',
    name: '玫瑰晶石 (Rose Quartz)',
    category: '甜美日常',
    image: NAIL_STYLE_IMAGE_URLS[7],
    tags: ['粉晶', '清透', '甜美'],
    rating: 4.7,
    description: '粉晶般的半透明层次，甜而不腻，适合低调又精致的日常。',
    colors: ['#f9a8d4', '#fce7f3', '#ffffff']
  },
  {
    id: 'ice-blue',
    name: '冰蓝玻璃甲 (Ice Blue Glass)',
    category: '温柔韩系',
    image: NAIL_STYLE_IMAGE_URLS[8],
    tags: ['冰透', '冷调', '清爽'],
    rating: 4.6,
    description: '冷调冰蓝玻璃质感，清爽干净，适合浅肤色和夏日穿搭。',
    colors: ['#7dd3fc', '#dbeafe', '#ffffff']
  },
  {
    id: 'black-diamond',
    name: '黑钻碎光 (Black Diamond)',
    category: '个性甜酷',
    image: NAIL_STYLE_IMAGE_URLS[9],
    tags: ['酷感', '黑钻', '夜店风'],
    rating: 4.7,
    description: '深色基底叠加钻石碎光，质感强烈，适合甜酷或晚宴造型。',
    colors: ['#111827', '#52525b', '#e5e7eb']
  },
  {
    id: 'matcha-jelly',
    name: '抹茶果冻 (Matcha Jelly)',
    category: '甜美日常',
    image: NAIL_STYLE_IMAGE_URLS[10],
    tags: ['低饱和', '清新', '果冻'],
    rating: 4.6,
    description: '低饱和抹茶绿带果冻透感，轻盈自然，适合日常显气质。',
    colors: ['#84cc16', '#d9f99d', '#f7fee7']
  },
  {
    id: 'pearl-french',
    name: '珍珠法式 (Pearl French)',
    category: '高级通勤',
    image: NAIL_STYLE_IMAGE_URLS[11],
    tags: ['珍珠', '法式', '优雅'],
    rating: 4.8,
    description: '经典法式加入珍珠光泽，干净耐看，适合职场和轻婚礼场景。',
    colors: ['#f5f5f4', '#d6d3d1', '#a8a29e']
  },
  {
    id: 'lavender-mist',
    name: '薰衣草雾紫 (Lavender Mist)',
    category: '温柔韩系',
    image: NAIL_STYLE_IMAGE_URLS[12],
    tags: ['雾紫', '温柔', '氛围感'],
    rating: 4.7,
    description: '灰调薰衣草紫温柔有氛围，既显白又不挑日常穿搭。',
    colors: ['#c4b5fd', '#ede9fe', '#ffffff']
  },
  {
    id: 'butter-cream',
    name: '奶油杏仁 (Butter Cream)',
    category: '甜美日常',
    image: NAIL_STYLE_IMAGE_URLS[13],
    tags: ['奶油色', '杏仁甲', '软糯'],
    rating: 4.6,
    description: '奶油杏仁色温柔软糯，适合短甲和自然甲型，显得手部干净。',
    colors: ['#fde68a', '#fff7ed', '#ffffff']
  },
  {
    id: 'opal-spark',
    name: '欧泊星闪 (Opal Spark)',
    category: '热门趋势',
    image: NAIL_STYLE_IMAGE_URLS[14],
    tags: ['欧泊', '星闪', '通透'],
    rating: 4.9,
    description: '欧泊石般的多彩反光，轻薄通透，适合想要精致闪但不厚重的款式。',
    colors: ['#a5f3fc', '#fbcfe8', '#ffffff']
  },
  {
    id: 'wine-velvet',
    name: '酒红丝绒 (Wine Velvet)',
    category: '摩登复古',
    image: NAIL_STYLE_IMAGE_URLS[15],
    tags: ['酒红', '丝绒', '复古'],
    rating: 4.8,
    description: '深酒红丝绒质地高级浓郁，显白且带成熟复古气质。',
    colors: ['#7f1d1d', '#b91c1c', '#fecaca']
  },
  {
    id: 'silver-french',
    name: '银线法式 (Silver Line French)',
    category: '高级通勤',
    image: NAIL_STYLE_IMAGE_URLS[16],
    tags: ['银线', '极简', '冷感'],
    rating: 4.7,
    description: '银色细线描边比传统法式更冷感，适合简洁但有细节的通勤造型。',
    colors: ['#f8fafc', '#94a3b8', '#334155']
  },
  {
    id: 'mauve-cateye',
    name: '豆沙猫眼 (Mauve Cat-Eye)',
    category: '热门趋势',
    image: NAIL_STYLE_IMAGE_URLS[17],
    tags: ['豆沙', '猫眼', '温柔显白'],
    rating: 4.8,
    description: '豆沙色与猫眼光带结合，温柔显白，兼具日常和精致感。',
    colors: ['#be6f82', '#f3c4cf', '#fff1f2']
  },
  {
    id: 'navy-star',
    name: '午夜星海 (Navy Star)',
    category: '个性甜酷',
    image: NAIL_STYLE_IMAGE_URLS[18],
    tags: ['深蓝', '星空', '冷艳'],
    rating: 4.7,
    description: '深蓝星空质感冷艳有记忆点，适合个性穿搭和夜间场景。',
    colors: ['#0f172a', '#1d4ed8', '#bfdbfe']
  },
  {
    id: 'coral-syrup',
    name: '珊瑚糖浆 (Coral Syrup)',
    category: '甜美日常',
    image: NAIL_STYLE_IMAGE_URLS[19],
    tags: ['珊瑚', '糖浆', '元气'],
    rating: 4.6,
    description: '珊瑚粉橘带糖浆光泽，元气明亮，适合春夏和暖调肤色。',
    colors: ['#fb7185', '#fdba74', '#fff7ed']
  },
  {
    id: 'cocoa-nude',
    name: '可可裸感 (Cocoa Nude)',
    category: '摩登复古',
    image: NAIL_STYLE_IMAGE_URLS[20],
    tags: ['可可', '裸色', '高级'],
    rating: 4.7,
    description: '可可裸色低调高级，适合深浅肤色，日常耐看且不易出错。',
    colors: ['#a16207', '#e7c8a0', '#fff7ed']
  },
  {
    id: 'mint-shell',
    name: '薄荷贝壳 (Mint Shell)',
    category: '温柔韩系',
    image: NAIL_STYLE_IMAGE_URLS[21],
    tags: ['薄荷', '贝壳', '清透'],
    rating: 4.7,
    description: '薄荷绿与贝壳碎光结合，清新又有细节，适合夏日清透感。',
    colors: ['#6ee7b7', '#d1fae5', '#ffffff']
  },
  {
    id: 'chrome-pink',
    name: '粉铬镜面 (Chrome Pink)',
    category: '个性甜酷',
    image: NAIL_STYLE_IMAGE_URLS[22],
    tags: ['铬粉', '镜面', '甜酷'],
    rating: 4.8,
    description: '粉色镜面铬粉带甜酷反差，适合拍照出片和强风格造型。',
    colors: ['#f472b6', '#f9a8d4', '#fdf2f8']
  },
  {
    id: 'latte-gradient',
    name: '拿铁渐变 (Latte Gradient)',
    category: '高级通勤',
    image: NAIL_STYLE_IMAGE_URLS[23],
    tags: ['拿铁', '渐变', '通勤'],
    rating: 4.7,
    description: '拿铁色渐变自然柔和，适合所有长度甲型，低调但有精修感。',
    colors: ['#92400e', '#d6a46a', '#fff7ed']
  },
  {
    id: 'crystal-flower',
    name: '水晶花园 (Crystal Flower)',
    category: '热门趋势',
    image: NAIL_STYLE_IMAGE_URLS[24],
    tags: ['水晶', '花园', '仙气'],
    rating: 4.9,
    description: '水晶透明感搭配花朵元素，仙气精致，适合约会和度假造型。',
    colors: ['#f0abfc', '#bae6fd', '#ffffff']
  }
];

export const STYLE_CATEGORIES = ['全部', '热门趋势', '甜美日常', '高级通勤', '温柔韩系', '个性甜酷', '摩登复古'];

export const RANDOM_PREFERENCES = [
  { id: 'whitening', label: '急需显白 ✨', styleIds: ['aurora-cateye', 'amber-sunset', 'ruby-glow', 'mauve-cateye'] },
  { id: 'daily', label: '日常通勤 ☕', styleIds: ['gold-french', 'peach-blush', 'pearl-french', 'latte-gradient'] },
  { id: 'sweet_cool', label: '甜酷辣妹 🎸', styleIds: ['cyber-silver', 'black-diamond', 'chrome-pink', 'navy-star'] },
  { id: 'elegant', label: '富家千金 💅', styleIds: ['milky-shell', 'gold-french', 'opal-spark', 'crystal-flower'] },
  { id: 'summer', label: '夏日清透 🌊', styleIds: ['peach-blush', 'milky-shell', 'ice-blue', 'mint-shell'] }
];
