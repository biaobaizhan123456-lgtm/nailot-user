/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Camera, Image as ImageIcon, ArrowLeft, RefreshCw, Hand, Sliders, CheckCircle, 
  Trash2, ChevronRight, ChevronDown, Eye, Play, Smile, Heart, Star, Compass, User, Compass as DiscoverIcon,
  Layers, Sun, CloudSun, Sunset, Pocket, History, Download, Share2, Info, Check, UploadCloud,
  MapPin, Search, MessageSquare, Bell, Calendar, Send, AlertTriangle
} from 'lucide-react';

// Mock Shops Database for Custom Redesigned Booking Flow
const MOCK_SHOPS = [
  {
    id: 'shop-1',
    name: 'Molly Nail 极客美甲工作室',
    distance: '150m',
    rating: '4.9',
    sales: '月售 1240+',
    avgPrice: '¥128/人',
    image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=300',
    publicity: '五道口极受年轻客群欢迎的AI美甲概念店！引进数字化微米级贴合排版技术，资深日系主理人常驻，为您的每颗美甲细节定制质感。',
    packages: [
      { name: '【AI试戴专属】全套极光晕染 + 指骨骼定位基础护理', price: '¥128', originPrice: '¥258', desc: '包含双手AI试戴对版款式实操、进口环保轻薄凝胶、甲面加固。' },
      { name: '【热卖推荐】星河极光猫眼·显白闪动款（含手部滋养SPA）', price: '¥168', originPrice: '¥318', desc: '热度榜爆款，双层猫眼吸光，持久亮泽，送极润手膜一次。' },
      { name: '【高端设计】纯欲水蜜桃腮红甲 + 珍珠手绘制对版拉线', price: '¥198', originPrice: '¥388', desc: '名媛首选，多层次晕染清透感，不伤甲配方。' }
    ],
    reviews: [
      { user: '小红薯_9521', rating: '5.0', comment: '跟着AI试戴效果图来做的，还原度几乎是100%！美甲师小姐姐比对坐标很专业，爱了爱了！' },
      { user: '喵星人爱吃鱼', rating: '4.8', comment: '团购真的很便宜，店里非常干净高级，茶水很好喝，美甲老师手法温柔。' },
      { user: '北京五道口野生代言', rating: '5.0', comment: '强烈安利星河极光猫眼，超嫩超日常，在不同折光下闪得高级。' }
    ]
  },
  {
    id: 'shop-2',
    name: '悅颜日系美学·美睫美甲 (五道口总店)',
    distance: '380m',
    rating: '4.8',
    sales: '月售 850+',
    avgPrice: '¥148/人',
    image: 'https://images.unsplash.com/photo-1632345031435-8797b2d58045?auto=format&fit=crop&q=80&w=300',
    publicity: '日式无感轻奢美学空间。全线采用日本/韩国原装进口极安全树脂胶，手艺细节控，主打纯手工打磨与渐变微雕晕染，舒适无异味。',
    packages: [
      { name: '【到店特惠】晶莹冰透纯色/跳色（2色任选·含精细建构）', price: '¥98', originPrice: '¥188', desc: '超平价入门。包含进口环保罐装胶、修死皮去倒刺、持久封层。' },
      { name: '【法式经典】极细黄金法式/璀璨亮片轻奢美甲', price: '¥148', originPrice: '¥298', desc: '通勤显白万能款，修手显长，精修甲型极其利落。' },
      { name: '【独家限定】流沙猫眼 + 立体贝壳晕染（双重质感）', price: '¥228', originPrice: '¥420', desc: '结合了贝壳片與微雕立体胶，极其重工有波光感。' }
    ],
    reviews: [
      { user: '草莓酱啵啵', rating: '5.0', comment: '精细建构做得特别平整，流平极好，折光像镜面一样！推荐直接做148的法式。' },
      { user: 'Tracy_T', rating: '4.7', comment: '去死皮的时候太细致了，感觉多活了10年哈哈。推荐大家提前在试戴页比对好甲型！' }
    ]
  },
  {
    id: 'shop-3',
    name: 'Lily\'s Nail 日制奢享沙龙 (中关村店)',
    distance: '1.2km',
    rating: '4.9',
    sales: '月售 920+',
    avgPrice: '¥178/人',
    image: 'https://images.unsplash.com/photo-1522337360788-8b13df79311e?auto=format&fit=crop&q=80&w=300',
    publicity: '高端写字楼轻奢私密工作室。主打贵妇级手部深层奢护与高难度创意彩绘，所有款式引入高科技光线拟真测试，让美色触手可及。',
    packages: [
      { name: '【深层奢护】OPI贵妇级美白去角质护理 + 润色美甲', price: '¥188', originPrice: '¥350', desc: '美白抗衰系列。包含全套死皮清理、美白磨砂、双手按摩及精润纯色。' },
      { name: '【璀璨重工】法式水钻拉线 + 全贴亮片定制流光甲', price: '¥258', originPrice: '¥498', desc: '华丽重工，满手精透，用胶极好，钻饰手工包边不挂头发。' }
    ],
    reviews: [
      { user: '王大漂亮', rating: '5.0', comment: '贵是有理由的，环境太舒服了，可以看电影打游戏，做出来的质感是一流的贵气！' },
      { user: '芝士厚乳不加糖', rating: '4.9', comment: '猫眼吸出来的光圈特别圆润饱满，真心专业。直接看图定制对版无压力！' }
    ]
  },
  {
    id: 'shop-4',
    name: 'Miss CoCo 24h智能自助美甲沙龙',
    distance: '650m',
    rating: '4.6',
    sales: '月售 2100+',
    avgPrice: '¥88/人',
    image: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=300',
    publicity: '新概念社交自助美甲倡导者。全天24小时自动迎宾，特设智能AI试戴自助屏与标准高速工位，性价比之王，年轻人的快时尚美甲。',
    packages: [
      { name: '【极速超值】24h自助试戴对版简快美甲套餐', price: '¥78', originPrice: '¥138', desc: '适合快跑族。精剪甲型、快速纯色、15分钟极速烤干。' },
      { name: '【性价比首选】全手马卡龙跳色/果冻晶透（含底胶）', price: '¥98', originPrice: '¥198', desc: '多色自选，高倍防缩水，快速照灯，性价比首选。' }
    ],
    reviews: [
      { user: '考研退役选手', rating: '4.5', comment: '性价比绝了！只要78块钱，速度非常快，很适合临时有重要聚会去做个闪粉。' },
      { user: 'w_wwwww', rating: '4.7', comment: '店里自助机器很先进，搭配手机上的骨骼定位试戴极其流畅！' }
    ]
  }
];

// Mock Technicians (美甲师数据库) for booking custom specialists
const MOCK_TECHNICIANS = [
  {
    id: 'tech-1',
    name: 'Kiki 主理人',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120',
    specialty: '手绘彩绘 / 纳米加固建构 / 极致渐变',
    rating: '5.0',
    experience: '8年从业沙龙主理',
    status: '今日还剩 2 档可预约'
  },
  {
    id: 'tech-2',
    name: 'Nancy 资深美甲师',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120',
    specialty: '极光闪亮猫眼 / 碎贝壳立体微雕 / 纯欲风',
    rating: '4.9',
    experience: '5年日式美学认证',
    status: '今日可随时抢单'
  },
  {
    id: 'tech-3',
    name: 'Aya 精英美甲师',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=120',
    specialty: '简快美甲 / 性价比极光纯色 / 果冻晶透',
    rating: '4.8',
    experience: '4年沙龙骨干',
    status: '今日下午有时段可定'
  }
];

import MobileFrame from './components/MobileFrame';
import CameraUploader from './components/CameraUploader';
import NailCalibrator from './components/NailCalibrator';
import { TREND_STYLES, STYLE_CATEGORIES, RANDOM_PREFERENCES, HAND_IMAGE_URLS } from './data';
import { NailStyle, HandNailsCoordinates, HandAnalysisResult, TryonHistoryItem, SurchargeCraftType, SurchargeItem } from './types';
import { drawNail, applyHandSceneFilters, RenderOptions } from './utils/nailRenderer';

const OPEN_HAND_COORDINATES: HandNailsCoordinates = {
  thumb: { x: 90.0, y: 60.5, width: 4.5, height: 6.2, angle: 32, visible: true },
  index: { x: 33.0, y: 19.5, width: 4.5, height: 6.4, angle: -6, visible: true },
  middle: { x: 52.0, y: 10.5, width: 4.8, height: 6.8, angle: 0, visible: true },
  ring: { x: 69.5, y: 20.5, width: 4.4, height: 6.2, angle: 8, visible: true },
  pinky: { x: 16.0, y: 38.0, width: 4.1, height: 5.8, angle: -20, visible: true }
};

const getCoordinatesForHandImage = (image?: string, fallback?: HandNailsCoordinates): HandNailsCoordinates => {
  if (image === HAND_IMAGE_URLS[0]) return OPEN_HAND_COORDINATES;
  return fallback || OPEN_HAND_COORDINATES;
};

const SURCHARGE_CONFIG: Record<SurchargeCraftType, {
  name: string;
  suggestion: string;
  alternatives: Array<{ label: string; instruction: string }>;
}> = {
  gradient: {
    name: '晕染效果',
    suggestion: '可改为「纯色无晕染」或「猫眼效果」',
    alternatives: [
      { label: '纯色无晕染', instruction: 'Remove ombre, smoke, blush, or diffused gradient effects. Keep the main color and nail shape, convert nails to a clean solid-color manicure.' },
      { label: '猫眼效果', instruction: 'Replace the gradient or smoke effect with a simple cat-eye magnetic light band while preserving the main color palette.' }
    ]
  },
  metal_beads: {
    name: '小钢珠',
    suggestion: '可改为「链条装饰」或「贴小钻」',
    alternatives: [
      { label: '链条装饰', instruction: 'Remove metal beads, studs, rivets, or metal particles and replace them with subtle chain decoration on the nails.' },
      { label: '贴小钻', instruction: 'Remove metal beads, studs, rivets, or metal particles and replace them with small rhinestone decorations.' }
    ]
  },
  acetate: {
    name: '醋酸效果',
    suggestion: '可改为「纯色无醋酸纹理」或「猫眼效果」',
    alternatives: [
      { label: '纯色无醋酸纹理', instruction: 'Remove amber, acetate, tortoiseshell, or resin texture while preserving the dominant color as a clean solid manicure.' },
      { label: '猫眼效果', instruction: 'Replace acetate, amber, tortoiseshell, or resin texture with a simple cat-eye magnetic effect using the original main tones.' }
    ]
  },
  hand_painted: {
    name: '手绘效果',
    suggestion: '可改为「简单小点点手绘」或「贴纸方案」',
    alternatives: [
      { label: '简单小点点手绘', instruction: 'Simplify complex hand-painted illustrations or line art into minimal small dot patterns only.' },
      { label: '贴纸方案', instruction: 'Replace complex hand-painted illustration or line art with simple nail sticker-like motifs, keeping placement neat and low-cost.' }
    ]
  }
};

// Default Prebuilt mock model hand back registries
const DEFAULT_HISTORY_HANDS = [
  {
    id: 'hand-pre-1',
    image: HAND_IMAGE_URLS[0],
    uploadTime: '2026-05-28 14:32',
    handType: '白皙纤长型 (Slender White)',
    handDescription: '手指匀称、色调偏冷、甲面饱满、天然柔皙。系统智能计算指掌骨骼，推荐偏冷调闪光款美甲。',
    recommendations: ['极光星河猫眼', '水嫩蜜桃腮红'],
    coordinates: OPEN_HAND_COORDINATES
  },
  {
    id: 'hand-pre-2',
    image: HAND_IMAGE_URLS[1],
    uploadTime: '2026-05-29 09:10',
    handType: '冰肌玉指型 (Warm Jade)',
    handDescription: '指节微细、色温偏暖、匀净饱满、微红光泽。推荐微闪琥珀与极简流线金色。',
    recommendations: ['焦糖微醺琥珀', '复古流金法式'],
    coordinates: {
      thumb: { x: 23.0, y: 54.0, width: 9.0, height: 12.0, angle: -22, visible: true },
      index: { x: 36.0, y: 34.0, width: 7.5, height: 10.5, angle: -6, visible: true },
      middle: { x: 50.0, y: 27.0, width: 7.8, height: 11.5, angle: 0, visible: true },
      ring: { x: 64.0, y: 32.0, width: 7.2, height: 10.8, angle: 6, visible: true },
      pinky: { x: 78.0, y: 46.0, width: 6.5, height: 9.2, angle: 18, visible: true }
    }
  },
  ...HAND_IMAGE_URLS.slice(2).map((image, index) => ({
    id: `hand-pre-${index + 3}`,
    image,
    uploadTime: `2026-06-${String(index + 1).padStart(2, '0')} 10:00`,
    handType: index % 2 === 0 ? '匀称修长型 (Balanced Slender)' : '自然柔和型 (Natural Soft)',
    handDescription: '来自命题三表格的手型参考图。系统会使用预设指甲定位数据进入试戴流程，进入校准页后也可以手动微调。',
    recommendations: index % 2 === 0 ? ['极光星河猫眼', '欧泊星闪'] : ['水嫩蜜桃腮红', '珍珠法式'],
    coordinates: {
      thumb: { x: 21.0, y: 56.0, width: 8.5, height: 11.5, angle: -25, visible: true },
      index: { x: 35.0, y: 35.0, width: 7.2, height: 10.2, angle: -8, visible: true },
      middle: { x: 50.0, y: 28.0, width: 7.5, height: 11.0, angle: 0, visible: true },
      ring: { x: 65.0, y: 33.0, width: 7.0, height: 10.5, angle: 8, visible: true },
      pinky: { x: 79.0, y: 47.0, width: 6.2, height: 8.8, angle: 20, visible: true }
    }
  }))
];

interface StyleReview {
  userName: string;
  avatar: string;
  rating: number;
  comment: string;
  date: string;
  photoUrl: string;
}

const STYLE_REVIEWS: Record<string, StyleReview[]> = {
  'aurora-cateye': [
    { userName: '娜娜在努力💅', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120', rating: 5, comment: '极光闪真的很高级，吸猫眼的时候效果特别明显，特别显白，跟AI试戴模拟的效果几乎没有差别！', date: '2026-05-12', photoUrl: 'https://images.unsplash.com/photo-1632345031435-8797b2d58045?auto=format&fit=crop&q=80&w=350' },
    { userName: '蜜桃气泡水', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120', rating: 4.8, comment: '透亮仙气十足！在阳光下晃动手指的时候真的有极光偏光，简直美哭了。', date: '2026-05-20', photoUrl: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=350' }
  ],
  'peach-blush': [
    { userName: '软糯小丸子', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=120', rating: 5, comment: '超级粉嫩！果冻渐变很有蜜桃腮红的初恋甜美感，很少女！', date: '2026-05-15', photoUrl: 'https://images.unsplash.com/photo-1604654894610-df490651e18c?auto=format&fit=crop&q=80&w=350' },
    { userName: '晴天小狗🐾', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120', rating: 4.9, comment: '透亮感做得极好，温润干净，非常日常百搭。', date: '2026-05-24', photoUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=350' }
  ],
  'gold-french': [
    { userName: 'Vicky_律政通勤', avatar: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&q=80&w=120', rating: 5, comment: '极光描金细边太高级了，属于通勤办公都非常低调却很有贵气的一款，被同事夸了好几次！', date: '2026-05-10', photoUrl: 'https://images.unsplash.com/photo-1607779097040-26e80aa78e66?auto=format&fit=crop&q=80&w=350' }
  ],
  'milky-shell': [
    { userName: '茉莉椰椰', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120', rating: 4.9, comment: '碎贝壳的偏光泛着淡淡的反光，非常温柔的韩系名媛风格，真的很知性。', date: '2026-05-18', photoUrl: 'https://images.unsplash.com/photo-1522335939851-91a5ec4cf41a?auto=format&fit=crop&q=80&w=350' }
  ],
  'cyber-silver': [
    { userName: '赛博朋克拽姐', avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=120', rating: 5, comment: '金属液体质感太绝了！绝对是的甜酷酷女孩首选！Y2K未来科技感拉满！', date: '2026-05-22', photoUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=350' }
  ],
  'amber-sunset': [
    { userName: '落日弥散', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120', rating: 4.8, comment: '琥珀晕染得极其有层次感，搭配深色衣服完美！特别显手修长。', date: '2026-05-26', photoUrl: 'https://images.unsplash.com/photo-1627384113710-424c9181ebbb?auto=format&fit=crop&q=80&w=350' }
  ]
};

const getStyleVisualStyle = (style?: NailStyle | null): React.CSSProperties => {
  const colors = style?.colors?.length ? style.colors : ['#736efe', '#5fb0ff', '#ffffff'];
  const image = style?.image;

  if (image && !image.startsWith('#')) {
    return {
      backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.02), rgba(0,0,0,0.18)), url("${image}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }

  return {
    background: `linear-gradient(135deg, ${colors[0]}, ${colors[1] || colors[0]}, ${colors[2] || colors[1] || colors[0]})`,
  };
};

const displayStyleName = (name?: string | null) => {
  if (!name) return '';
  return name.replace(/\s*\([^)]*\)\s*$/g, '').trim();
};

const getCssNailShape = (shape: string): React.CSSProperties => {
  if (shape === 'square') {
    return { borderRadius: '34% 34% 42% 42%' };
  }
  if (shape === 'coffin') {
    return { clipPath: 'polygon(30% 0%, 70% 0%, 100% 42%, 82% 100%, 18% 100%, 0% 42%)', borderRadius: '26% 26% 44% 44%' };
  }
  if (shape === 'stiletto') {
    return { clipPath: 'polygon(50% 0%, 92% 54%, 78% 100%, 22% 100%, 8% 54%)', borderRadius: '50% 50% 44% 44%' };
  }
  if (shape === 'almond') {
    return { borderRadius: '50% 50% 46% 46%' };
  }
  return { borderRadius: '50% 50% 44% 44%' };
};

const getHandImageKey = (hand: any) => hand?.image || hand?.id || '';

const dedupeHandRecords = (hands: any[]) => {
  const seen = new Set<string>();
  return hands.reduce<any[]>((acc, hand) => {
    const key = getHandImageKey(hand);
    if (!key || seen.has(key)) return acc;
    seen.add(key);
    acc.push({
      ...hand,
      coordinates: getCoordinatesForHandImage(hand.image, hand.coordinates)
    });
    return acc;
  }, []);
};

export default function App() {
  // Navigation Router state
  const [currentScreen, setCurrentScreen] = useState<'home' | 'trend-list' | 'upload-ref' | 'choose-tags' | 'camera' | 'select-hand' | 'tryon' | 'confirm' | 'history' | 'style-details' | 'profile'>('home');
  const [screenBeforeStyleDetails, setScreenBeforeStyleDetails] = useState<'home' | 'trend-list' | 'history'>('home');

  // New primary bottom navigation and sub-segment tab selections
  const [currentTab, setCurrentTab] = useState<'home' | 'trends' | 'booking' | 'profile'>('home');
  const [homeSubTab, setHomeSubTab] = useState<'leaderboard' | 'category' | 'activity'>('leaderboard');

  // Banner Index for Home Top Carousel
  const [bannerIndex, setBannerIndex] = useState<number>(0);

  // Auto-advance banner carousel every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setBannerIndex(prev => (prev + 1) % 4);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Custom filter selectors for standard elements
  const [categoryNailShape, setCategoryNailShape] = useState<string>('全部');
  const [categoryCraft, setCategoryCraft] = useState<string>('全部');
  const [categoryStyleTag, setCategoryStyleTag] = useState<string>('全部');
  const [activeCategoryFilterDrawer, setActiveCategoryFilterDrawer] = useState<'shape' | 'craft' | 'style' | null>(null);

  // Search input for Trends Tab
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Active appointment bookings
  const [bookings, setBookings] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('nail_user_bookings');
      return saved ? JSON.parse(saved) : [
        {
          id: 'book-demo-1',
          shopName: '五道口 Nail Studio',
          distance: '350m',
          rating: '4.9',
          date: '2026-06-01',
          time: '14:30',
          price: '¥128',
          nailStyleName: '极光星河猫眼',
          status: 'scheduled'
        }
      ];
    } catch {
      return [];
    }
  });

  // Keep bookings syncd
  useEffect(() => {
    localStorage.setItem('nail_user_bookings', JSON.stringify(bookings));
  }, [bookings]);

  // Modals status controls
  const [bookingModalCampaign, setBookingModalCampaign] = useState<any | null>(null);
  const [bookingModalTime, setBookingModalTime] = useState<string>('14:30');
  const [bookingModalDate, setBookingModalDate] = useState<string>('2026-05-30');
  
  // Custom redesigned Shop Booking Modal states
  const [selectedShopInModal, setSelectedShopInModal] = useState<any | null>(null);
  const [selectedPackageForBooking, setSelectedPackageForBooking] = useState<any | null>(null);
  const [selectedTechnician, setSelectedTechnician] = useState<any>(MOCK_TECHNICIANS[0]);
  const [selectedDateForBooking, setSelectedDateForBooking] = useState<string>('2026-06-02');
  const [selectedTimeForBooking, setSelectedTimeForBooking] = useState<string>('14:30');
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState('北京 · 五道口');
  const [selectedSort, setSelectedSort] = useState('综合排序');

  // Custom redesigned Shop Consultation states
  const [chatActiveShop, setChatActiveShop] = useState<any | null>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([
    { 
      id: 'msg-1', 
      sender: 'shop', 
      text: '您好！欢迎光临我店美甲空间，请问有什么可以帮您？您可以在下方发送您已经虚拟试戴出的效果图，我们会根据精准骨骼对版为您评估线下100%还原实作！', 
      timestamp: '12:00' 
    }
  ]);
  const [chatInputValue, setChatInputValue] = useState('');
  const [isHistorySelectOpenInChat, setIsHistorySelectOpenInChat] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // User uploaded hands database
  const [historyHands, setHistoryHands] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('nail_history_hands');
      return dedupeHandRecords(saved ? JSON.parse(saved) : DEFAULT_HISTORY_HANDS);
    } catch {
      return dedupeHandRecords(DEFAULT_HISTORY_HANDS);
    }
  });

  useEffect(() => {
    const deduped = dedupeHandRecords(historyHands);
    if (deduped.length !== historyHands.length) {
      setHistoryHands(deduped);
      return;
    }
    localStorage.setItem('nail_history_hands', JSON.stringify(deduped));
  }, [historyHands]);

  // Interactive core state
  const [selectedStyle, setSelectedStyle] = useState<NailStyle | null>(null);
  const [rankingsSubTab, setRankingsSubTab] = useState<'heat' | 'likes'>('heat');

  const filteredCategoryStyles = useMemo(() => {
    let list = [...TREND_STYLES];
    
    // shape filter
    if (categoryNailShape && categoryNailShape !== '全部') {
      if (categoryNailShape === '短甲') {
        list = list.filter(s => s.id === 'peach-blush' || s.id === 'milky-shell');
      } else if (categoryNailShape === '中长甲') {
        list = list.filter(s => s.id === 'gold-french' || s.id === 'aurora-cateye');
      } else if (categoryNailShape === '长甲') {
        list = list.filter(s => s.id === 'cyber-silver' || s.id === 'amber-sunset');
      } else if (categoryNailShape === '方圆甲') {
        list = list.filter(s => s.id === 'gold-french' || s.id === 'cyber-silver');
      } else if (categoryNailShape === '杏仁甲') {
        list = list.filter(s => s.id === 'aurora-cateye' || s.id === 'peach-blush');
      } else if (categoryNailShape === '尖甲') {
        list = list.filter(s => s.id === 'amber-sunset');
      }
    }
    
    // craft filter
    if (categoryCraft && categoryCraft !== '全部') {
      if (categoryCraft === '猫眼') {
        list = list.filter(s => s.id === 'aurora-cateye');
      } else if (categoryCraft === '法式') {
        list = list.filter(s => s.id === 'gold-french');
      } else if (categoryCraft === '晕染') {
        list = list.filter(s => s.id === 'peach-blush' || s.id === 'amber-sunset');
      } else if (categoryCraft === '腮红甲') {
        list = list.filter(s => s.id === 'peach-blush');
      } else if (categoryCraft === '贴钻') {
        list = list.filter(s => s.id === 'milky-shell');
      } else if (categoryCraft === '手绘') {
        list = list.filter(s => s.id === 'gold-french');
      } else if (categoryCraft === '渐变') {
        list = list.filter(s => s.id === 'peach-blush' || s.id === 'aurora-cateye');
      } else if (categoryCraft === '镜面') {
        list = list.filter(s => s.id === 'cyber-silver');
      } else if (categoryCraft === '磨砂') {
        list = list.filter(s => s.id === 'amber-sunset');
      }
    }
    
    // style tag filter
    if (categoryStyleTag && categoryStyleTag !== '全部') {
      if (categoryStyleTag === '显白') {
        list = list.filter(s => s.id === 'aurora-cateye' || s.id === 'amber-sunset');
      } else if (categoryStyleTag === '通勤') {
        list = list.filter(s => s.id === 'gold-french');
      } else if (categoryStyleTag === '甜酷') {
        list = list.filter(s => s.id === 'cyber-silver' || s.id === 'aurora-cateye');
      } else if (categoryStyleTag === '韩系') {
        list = list.filter(s => s.id === 'milky-shell' || s.id === 'peach-blush');
      } else if (categoryStyleTag === '高级感') {
        list = list.filter(s => s.id === 'gold-french' || s.id === 'amber-sunset');
      } else if (categoryStyleTag === '约会') {
        list = list.filter(s => s.id === 'peach-blush' || s.id === 'milky-shell');
      } else if (categoryStyleTag === '夏日') {
        list = list.filter(s => s.id === 'peach-blush' || s.id === 'milky-shell');
      } else if (categoryStyleTag === '新年') {
        list = list.filter(s => s.id === 'amber-sunset');
      }
    }
    
    return list;
  }, [categoryNailShape, categoryCraft, categoryStyleTag]);

  const [capturedHand, setCapturedHand] = useState<string | null>(null);
  const [coordinates, setCoordinates] = useState<HandNailsCoordinates>({
    thumb: { x: 21.0, y: 56.0, width: 8.5, height: 11.5, angle: -25, visible: true },
    index: { x: 35.0, y: 35.0, width: 7.2, height: 10.2, angle: -8, visible: true },
    middle: { x: 50.0, y: 28.0, width: 7.5, height: 11.0, angle: 0, visible: true },
    ring: { x: 65.0, y: 33.0, width: 7.0, height: 10.5, angle: 8, visible: true },
    pinky: { x: 79.0, y: 47.0, width: 6.2, height: 8.8, angle: 20, visible: true }
  });

  // Server-side AI hands inspection report
  const [analysis, setAnalysis] = useState<HandAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // Manual interactive sliders options
  const [renderOpts, setRenderOpts] = useState<RenderOptions>({
    shape: 'round',
    length: 0.95,
    scene: 'indoor',
    brightness: 1.0,
    opacity: 0.9,
    moreWhitening: false,
    moreDaily: false
  });

  // Image editing server results statement
  const [aiFeedback, setAiFeedback] = useState<string>('');
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [aiTryonImage, setAiTryonImage] = useState<string | null>(null);
  const [activeAlternativeKey, setActiveAlternativeKey] = useState<string>('');
  const [isAnalyzingStyle, setIsAnalyzingStyle] = useState<boolean>(false);

  // Before / After Hold states
  const [showBefore, setShowBefore] = useState<boolean>(false);

  // Style collection & preference tags state
  const [activeCategory, setActiveCategory] = useState<string>('全部');
  const [selectedPrefId, setSelectedPrefId] = useState<string>('');
  const [customNailRefImg, setCustomNailRefImg] = useState<string | null>(null);

  // Local storage history items
  const [historyItems, setHistoryItems] = useState<TryonHistoryItem[]>([]);

  // DOM Refs
  const tryonCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const confirmCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const refUploadInput = useRef<HTMLInputElement | null>(null);
  const handImageElementRef = useRef<HTMLImageElement | null>(null);
  const customStyleImageElementRef = useRef<HTMLImageElement | null>(null);
  const selectedStyleImageElementRef = useRef<HTMLImageElement | null>(null);
  const analyzedStyleCacheRef = useRef<Map<string, NailStyle>>(new Map());

  // Preload capturedHand image
  useEffect(() => {
    if (capturedHand) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        handImageElementRef.current = img;
        if (currentScreen === 'tryon') {
          handleRenderCanvas();
        }
      };
      img.src = capturedHand;
    } else {
      handImageElementRef.current = null;
    }
  }, [capturedHand, currentScreen]);

  // Preload custom reference style image
  useEffect(() => {
    if (customNailRefImg) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        customStyleImageElementRef.current = img;
        if (currentScreen === 'tryon') {
          handleRenderCanvas();
        }
      };
      img.src = customNailRefImg;
    } else {
      customStyleImageElementRef.current = null;
    }
  }, [customNailRefImg, currentScreen]);

  // Preload whichever style is currently selected so canvas uses the same source as the preview image.
  useEffect(() => {
    if (selectedStyle?.image) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        selectedStyleImageElementRef.current = img;
        if (currentScreen === 'tryon') {
          handleRenderCanvas();
        }
      };
      img.src = selectedStyle.image;
    } else {
      selectedStyleImageElementRef.current = null;
    }
  }, [selectedStyle?.image, currentScreen]);

  // Load history from localStorage on boot
  useEffect(() => {
    try {
      const stored = localStorage.getItem('nail_tryon_history');
      if (stored) {
        setHistoryItems(JSON.parse(stored));
      }
    } catch (e) {
      console.warn('Failed reading history logs:', e);
    }
  }, []);

  // Save history helper
  const saveHistoryToLocal = (newItem: TryonHistoryItem) => {
    const updated = [newItem, ...historyItems.slice(0, 24)];
    setHistoryItems(updated);
    try {
      localStorage.setItem('nail_tryon_history', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed writing history log:', e);
    }
  };

  // Delete matching history item
  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = historyItems.filter(item => item.id !== id);
    setHistoryItems(filtered);
    localStorage.setItem('nail_tryon_history', JSON.stringify(filtered));
  };

  const [scanningStep, setScanningStep] = useState<'idle' | 'detect_hand' | 'detect_nails' | 'analyze_shape' | 'done'>('idle');

  // 1. Hand Analysis Fetch call
  const triggerHandAnalysis = async (handBase64: string) => {
    setIsAnalyzing(true);
    setScanningStep('detect_hand');
    
    // Add to history hands registry immediately so it saves
    const newHandId = `hand-user-${Date.now()}`;
    const newHandObj = {
      id: newHandId,
      image: handBase64,
      uploadTime: new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-') + ' ' + new Date().toTimeString().substring(0, 5),
      handType: '分析中...',
      handDescription: '多模态 AI 正在深度分析指掌比例与色温...',
      recommendations: [],
      coordinates: {
        thumb: { x: 21.0, y: 56.0, width: 8.5, height: 11.5, angle: -25, visible: true },
        index: { x: 35.0, y: 35.0, width: 7.2, height: 10.2, angle: -8, visible: true },
        middle: { x: 50.0, y: 28.0, width: 7.5, height: 11.0, angle: 0, visible: true },
        ring: { x: 65.0, y: 33.0, width: 7.0, height: 10.5, angle: 8, visible: true },
        pinky: { x: 79.0, y: 47.0, width: 6.2, height: 8.8, angle: 20, visible: true }
      }
    };
    
    setHistoryHands(prev => {
      const existing = prev.find(hand => getHandImageKey(hand) === handBase64);
      if (existing) {
        return dedupeHandRecords([existing, ...prev.filter(hand => hand.id !== existing.id)]);
      }
      return dedupeHandRecords([newHandObj, ...prev]);
    });

    // Timed step updates to simulate progress indicators nicely
    const t1 = setTimeout(() => setScanningStep('detect_nails'), 700);
    const t2 = setTimeout(() => setScanningStep('analyze_shape'), 1400);

    try {
      const response = await fetch('/api/analyze-hand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: handBase64 })
      });
      const data = await response.json();
      
      setTimeout(() => {
        setScanningStep('done');
        if (data.success) {
          const finishedAnalysis = {
            success: true,
            source: data.source,
            handType: data.handType,
            handDescription: data.handDescription,
            skinTone: data.skinTone,
            skinToneDescription: data.skinToneDescription,
            nails: data.nails,
            recommendations: data.recommendations,
            calibrated: data.calibrated
          };
          setAnalysis(finishedAnalysis);
          setCoordinates(data.nails);

          // Update the history hand profile with realistic details from server
          setHistoryHands(prev => prev.map(h => h.id === newHandId ? {
            ...h,
            handType: data.handType,
            handDescription: data.skinToneDescription || '手指白皙，甲床圆润匀称',
            recommendations: data.recommendations,
            coordinates: data.nails
          } : h));

          // Auto route to tryon
          setCurrentScreen('tryon');
          if (selectedStyle) {
            triggerAiStylistSynthesis(selectedStyle);
          }
        } else {
          // Fallback static
          setCoordinates({
            thumb: { x: 21.0, y: 56.0, width: 8.5, height: 11.5, angle: -25, visible: true },
            index: { x: 35.0, y: 35.0, width: 7.2, height: 10.2, angle: -8, visible: true },
            middle: { x: 50.0, y: 28.0, width: 7.5, height: 11.0, angle: 0, visible: true },
            ring: { x: 65.0, y: 33.0, width: 7.0, height: 10.5, angle: 8, visible: true },
            pinky: { x: 79.0, y: 47.0, width: 6.2, height: 8.8, angle: 20, visible: true }
          });
          setHistoryHands(prev => prev.map(h => h.id === newHandId ? {
            ...h,
            handType: '标准白皙型手型',
            handDescription: '手指指型对称，比例匀称',
            recommendations: ['极光星河猫眼', '复古流金法式']
          } : h));
          setCurrentScreen('tryon');
        }
        setIsAnalyzing(false);
      }, 2100);

    } catch (e) {
      console.error('Inspect API error:', e);
      clearTimeout(t1);
      clearTimeout(t2);
      setTimeout(() => {
        setScanningStep('done');
        setCoordinates({
          thumb: { x: 21.0, y: 56.0, width: 8.5, height: 11.5, angle: -25, visible: true },
          index: { x: 35.0, y: 35.0, width: 7.2, height: 10.2, angle: -8, visible: true },
          middle: { x: 50.0, y: 28.0, width: 7.5, height: 11.0, angle: 0, visible: true },
          ring: { x: 65.0, y: 33.0, width: 7.0, height: 10.5, angle: 8, visible: true },
          pinky: { x: 79.0, y: 47.0, width: 6.2, height: 8.8, angle: 20, visible: true }
        });
        setHistoryHands(prev => prev.map(h => h.id === newHandId ? {
          ...h,
          handType: '标准白皙型手型',
          handDescription: '手指指型对称，比例匀称',
          recommendations: ['极光星河猫眼', '复古流金法式']
        } : h));
        setCurrentScreen('tryon');
        setIsAnalyzing(false);
      }, 1000);
    }
  };

  // Recount / snap a different hand
  const handleRetakeHand = () => {
    setCapturedHand(null);
    setAnalysis(null);
    setCurrentScreen('camera');
  };

  // Set selected hand base64 photo
  const handleHandImageSelected = (base64Data: string) => {
    setCapturedHand(base64Data);
    triggerHandAnalysis(base64Data);
  };

  // Filter trends
  const filteredTrends = useMemo(() => {
    if (activeCategory === '全部') return TREND_STYLES;
    return TREND_STYLES.filter(s => s.category === activeCategory);
  }, [activeCategory]);

  // Extract from tags preference
  const tagCandidates = useMemo(() => {
    if (!selectedPrefId) return [];
    const pref = RANDOM_PREFERENCES.find(p => p.id === selectedPrefId);
    if (!pref) return [];
    return TREND_STYLES.filter(s => pref.styleIds.includes(s.id));
  }, [selectedPrefId]);

  const normalizeTexturePatches = (patches?: Array<{ x: number; y: number; w: number; h: number }>) => {
    if (!Array.isArray(patches)) return undefined;
    const valid = patches
      .map((patch) => ({
        x: Math.min(0.98, Math.max(0, Number(patch.x) || 0)),
        y: Math.min(0.98, Math.max(0, Number(patch.y) || 0)),
        w: Math.min(0.35, Math.max(0.03, Number(patch.w) || 0.1)),
        h: Math.min(0.35, Math.max(0.03, Number(patch.h) || 0.14))
      }))
      .filter((patch) => patch.w > 0.02 && patch.h > 0.02)
      .slice(0, 5);
    return valid.length ? valid : undefined;
  };

  const imageUrlToDataUrl = async (imageUrl: string) => {
    if (imageUrl.startsWith('data:')) return imageUrl;
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Image conversion failed'));
      reader.onerror = () => reject(reader.error || new Error('Image conversion failed'));
      reader.readAsDataURL(blob);
    });
  };

  const buildAnalyzedStyle = (baseStyle: NailStyle, analysis: any, sourceImage: string, source = 'ai-style-analysis'): NailStyle => {
    const primaryColor = analysis.primaryColor || baseStyle.colors?.[0] || '#F2D6C8';
    const secondaryColor = analysis.secondaryColor || baseStyle.colors?.[1] || '#FFFFFF';
    const patternType = analysis.patternType || baseStyle.customParams?.patternType || 'solid';
    const shimmerLevel = Number.isFinite(Number(analysis.shimmerLevel)) ? Number(analysis.shimmerLevel) : (baseStyle.customParams?.shimmerLevel ?? 0.35);
    const transparency = analysis.transparency || baseStyle.customParams?.transparency || 'jelly';

    return {
      ...baseStyle,
      name: baseStyle.isCustomUploaded ? (analysis.description || baseStyle.name) : baseStyle.name,
      image: sourceImage,
      colors: [primaryColor, secondaryColor],
      description: analysis.description
        ? `AI 已从款式图真实甲面区域提取：${analysis.description}`
        : baseStyle.description,
      customParams: {
        patternType,
        shimmerLevel,
        transparency,
        primaryColor,
        secondaryColor,
        decalsDescription: analysis.decalsDescription || baseStyle.customParams?.decalsDescription
      },
      texturePatches: normalizeTexturePatches(analysis.texturePatches) || baseStyle.texturePatches,
      surchargeItems: Array.isArray(analysis.surchargeItems) ? analysis.surchargeItems : baseStyle.surchargeItems,
      aiAnalyzed: true,
      aiSource: source
    };
  };

  const analyzeStyleForTryon = async (style: NailStyle): Promise<NailStyle> => {
    if (style.aiAnalyzed) return style;
    const cacheKey = `${style.id}:${style.image}`;
    const cached = analyzedStyleCacheRef.current.get(cacheKey);
    if (cached) return cached;

    const imageData = await imageUrlToDataUrl(style.image);
    const response = await fetch('/api/analyze-style', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageData })
    });
    const data = await response.json();
    if (!data.success || !data.styleAnalysis) {
      throw new Error('Style analysis failed');
    }
    const analyzed = buildAnalyzedStyle(style, data.styleAnalysis, imageData, data.source || 'ai-style-analysis');
    analyzedStyleCacheRef.current.set(cacheKey, analyzed);
    return analyzed;
  };

  const handleStartTryon = (style: NailStyle) => {
    setSelectedStyle(style);
    setScreenBeforeStyleDetails(currentScreen === 'style-details' ? 'home' : (currentScreen as any));
    setCurrentScreen('style-details');
  };

  const continueToHandSelection = async (styleOverride?: NailStyle) => {
    const styleForTryon = styleOverride || selectedStyle;
    let preparedStyle = styleForTryon;

    if (styleForTryon) {
      setIsAnalyzingStyle(true);
      showToast('正在用 AI 识别款式图甲面位置');
      try {
        preparedStyle = await analyzeStyleForTryon(styleForTryon);
        setSelectedStyle(preparedStyle);
      } catch (e) {
        console.warn('Style AI analysis failed before tryon:', e);
        showToast('款式 AI 识别暂未成功，先使用本地贴片预览');
      } finally {
        setIsAnalyzingStyle(false);
      }
    }

    if (capturedHand) {
      setCurrentScreen('tryon');
      if (preparedStyle) {
        triggerAiStylistSynthesis(preparedStyle);
      }
    } else if (historyHands.length > 0) {
      setCurrentScreen('select-hand');
    } else {
      setCurrentScreen('camera');
    }
  };

  const openTryonForUploadedStyle = async (style: NailStyle) => {
    let preparedStyle = style;
    try {
      preparedStyle = style.aiAnalyzed ? style : await analyzeStyleForTryon(style);
      setSelectedStyle(preparedStyle);
    } catch (e) {
      console.warn('Uploaded style AI analysis failed before tryon:', e);
    }

    if (capturedHand) {
      setCurrentScreen('tryon');
      triggerAiStylistSynthesis(preparedStyle);
      return;
    }

    const latestHand = historyHands[0];
    if (latestHand?.image) {
      const handCoordinates = getCoordinatesForHandImage(latestHand.image, latestHand.coordinates || coordinates);
      setCapturedHand(latestHand.image);
      setCoordinates(handCoordinates);
      setAnalysis({
        success: true,
        source: 'history-hand',
        handType: latestHand.handType || '历史手型',
        handDescription: latestHand.handDescription || '已使用最近一次保存的手部照片进入试戴。',
        skinTone: '历史肤色档案',
        skinToneDescription: latestHand.handDescription || '已使用最近一次保存的手部照片进入试戴。',
        nails: handCoordinates,
        recommendations: latestHand.recommendations || [],
        calibrated: true
      });
      setCurrentScreen('tryon');
      triggerAiStylistSynthesis(preparedStyle);
      return;
    }

    setCurrentScreen('camera');
  };

  const useHistoryHandForTryon = async (hand: any) => {
    let preparedStyle = selectedStyle;
    if (selectedStyle) {
      setIsAnalyzingStyle(true);
      showToast('正在用 AI 提取款式图甲面区域');
      try {
        preparedStyle = await analyzeStyleForTryon(selectedStyle);
        setSelectedStyle(preparedStyle);
      } catch (e) {
        console.warn('Style AI analysis failed for history hand:', e);
        showToast('款式 AI 识别暂未成功，先使用本地贴片预览');
      } finally {
        setIsAnalyzingStyle(false);
      }
    }

    const handCoordinates = getCoordinatesForHandImage(hand.image, hand.coordinates || coordinates);
    setCapturedHand(hand.image);
    setCoordinates(handCoordinates);
    setAnalysis({
      success: true,
      source: hand.coordinates ? 'history-hand' : 'history-hand-default',
      handType: hand.handType || '历史手型',
      handDescription: hand.handDescription || '已载入历史手型。',
      skinTone: '历史肤色档案',
      skinToneDescription: hand.handDescription || '已载入历史手型。',
      nails: handCoordinates,
      recommendations: hand.recommendations || [],
      calibrated: Boolean(hand.coordinates)
    });
    setCurrentScreen('tryon');
    if (preparedStyle) {
      triggerAiStylistSynthesis(preparedStyle);
    }
  };

  const triggerStyleAnalysis = async (base64Image: string) => {
    setIsAnalyzingStyle(true);
    try {
      const response = await fetch('/api/analyze-style', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image })
      });
      const data = await response.json();
      if (data.success && data.styleAnalysis) {
        const analysis = data.styleAnalysis;
        const customStyleBase: NailStyle = {
          id: 'custom-ref-style',
          name: analysis.description || '相册导入参考款式',
          category: '本地参考',
          image: base64Image,
          tags: ['自订参考', analysis.patternType || 'gradient', '高定制'],
          rating: 5.0,
          description: `款式智能精解析：这款美甲底色为 ${analysis.primaryColor}，辅以 ${analysis.secondaryColor} 的 ${
            analysis.patternType === 'gradient' ? '层晕渐变' :
            analysis.patternType === 'french' ? '细腻法式' :
            analysis.patternType === 'cateye' ? '极光猫眼' :
            analysis.patternType === 'marble' ? '微羽大理石纹' :
            analysis.patternType === 'embellished' ? '晶莹闪钻精绘' : '经典纯色'
          } 设计。其具备 ${analysis.shimmerLevel > 0.4 ? '细密闪耀' : '水嫩温润'} 的物理折光度。`,
          colors: [analysis.primaryColor, analysis.secondaryColor],
          isCustomUploaded: true,
          customParams: {
            patternType: analysis.patternType,
            shimmerLevel: analysis.shimmerLevel,
            transparency: analysis.transparency,
            primaryColor: analysis.primaryColor,
            secondaryColor: analysis.secondaryColor,
            decalsDescription: analysis.decalsDescription
          }
        };
        const customStyle = buildAnalyzedStyle(customStyleBase, analysis, base64Image, data.source || 'ai-style-analysis');
        setSelectedStyle(customStyle);
        showToast('款式图上传成功，正在进入专属试戴页');
        openTryonForUploadedStyle(customStyle);
      }
    } catch (e) {
      console.error('Style analyzer error:', e);
      // Fallback
      const fallbackStyle: NailStyle = {
        id: 'custom-ref-style',
        name: '冰透腮红腮心款',
        category: '本地参考',
        image: base64Image,
        tags: ['自订参考', '桃腮腮红', '高定制'],
        colors: ['#febcbd', '#ffffff'],
        rating: 5.0,
        description: 'AI未能完全成功识别款式，已自动激活蜜桃腮红透视贴合技术。',
        isCustomUploaded: true,
        customParams: {
          patternType: 'gradient',
          shimmerLevel: 0.5,
          transparency: 'jelly',
          primaryColor: '#febcbd',
          secondaryColor: '#ffffff'
        }
      };
      setSelectedStyle(fallbackStyle);
      showToast('款式图上传成功，已启用本地智能提取');
      openTryonForUploadedStyle(fallbackStyle);
    } finally {
      setIsAnalyzingStyle(false);
    }
  };

  // Handle uploading reference photo of nail design
  const handleRefImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setCustomNailRefImg(reader.result);
          showToast('图片上传成功，正在提取美甲纹理');
          triggerStyleAnalysis(reader.result);
        }
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    }
  };

  // Run image blending on the server to get professional feedback or details
  const triggerAiStylistSynthesis = async (style: NailStyle) => {
    setIsSynthesizing(true);
    setAiTryonImage(null);
    try {
      const [feedbackResponse, imageResponse] = await Promise.all([
        fetch('/api/generate-tryon-ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image: capturedHand,
            styleName: style.name,
            shape: renderOpts.shape,
            length: renderOpts.length,
            brightness: renderOpts.brightness,
            opacity: renderOpts.opacity
          })
        }),
        capturedHand && style.image ? fetch('/api/generate-tryon-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            handImage: capturedHand,
            styleImage: style.image,
            styleName: style.name,
            shape: renderOpts.shape,
            length: renderOpts.length
          })
        }) : Promise.resolve(null)
      ]);

      const resData = await feedbackResponse.json();
      if (resData.success) {
        setAiFeedback(resData.aiFeedback);
      }

      if (imageResponse) {
        const imageData = await imageResponse.json();
        if (imageData.success && imageData.image) {
          setAiTryonImage(imageData.image);
          showToast('AI 生图试戴已生成');
        } else {
          console.warn('AI image tryon did not return an image:', imageData.error);
        }
      }
    } catch (e) {
      console.warn('AI Stylist failed:', e);
      setAiFeedback(`您的专属AI试戴已生成完毕。法式与指尖契合完美，色泽纯透优雅。`);
    } finally {
      setIsSynthesizing(false);
    }
  };

  const getCurrentTryonBaseImage = () => {
    if (aiTryonImage) return aiTryonImage;
    const canvas = tryonCanvasRef.current;
    if (!canvas) return null;
    try {
      return canvas.toDataURL('image/jpeg', 0.92);
    } catch {
      return null;
    }
  };

  const handleAlternativeRegenerate = async (
    item: SurchargeItem,
    alternative: { label: string; instruction: string }
  ) => {
    if (!selectedStyle) return;
    const currentImage = getCurrentTryonBaseImage();
    if (!currentImage) {
      showToast('当前试戴图还没准备好，请稍后再试');
      return;
    }

    const key = `${item.type}:${alternative.label}`;
    setActiveAlternativeKey(key);
    setIsSynthesizing(true);
    showToast(`正在生成降本方案：${alternative.label}`);

    try {
      const response = await fetch('/api/regenerate-tryon-alternative', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentImage,
          styleImage: selectedStyle.image,
          craftName: item.name || SURCHARGE_CONFIG[item.type]?.name,
          alternativeLabel: alternative.label,
          instruction: alternative.instruction
        })
      });
      const data = await response.json();
      if (data.success && data.image) {
        setAiTryonImage(data.image);
        setAiFeedback(`已生成「${alternative.label}」降本替代方案，保留原款主体风格并尽量只调整「${item.name}」。`);
        showToast('替代方案试戴图已更新');
      } else {
        showToast('替代方案生成失败，已保留当前试戴图');
        console.warn('Alternative regeneration failed:', data.error);
      }
    } catch (e) {
      console.warn('Alternative regeneration request failed:', e);
      showToast('替代方案生成失败，已保留当前试戴图');
    } finally {
      setActiveAlternativeKey('');
      setIsSynthesizing(false);
    }
  };

  // Render on Try-On view Canvas instantly using preloaded image cache
  const handleRenderCanvas = () => {
    const canvas = tryonCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const parentWidth = Math.round(rect.width || canvas.parentElement?.clientWidth || 360);
    const parentHeight = Math.round(rect.height || canvas.parentElement?.clientHeight || 480);

    if (canvas.width !== parentWidth || canvas.height !== parentHeight) {
      canvas.width = parentWidth;
      canvas.height = parentHeight;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Use cached/preloaded hand image
    const handImg = handImageElementRef.current;
    if (!handImg) {
      return;
    }

    // Redraw the hand with the same crop behavior as the visible object-cover image.
    const imgW = handImg.naturalWidth || handImg.width;
    const imgH = handImg.naturalHeight || handImg.height;
    const scale = Math.max(canvas.width / imgW, canvas.height / imgH);
    const sourceW = canvas.width / scale;
    const sourceH = canvas.height / scale;
    const sourceX = (imgW - sourceW) / 2;
    const sourceY = (imgH - sourceH) / 2;
    ctx.drawImage(handImg, sourceX, sourceY, sourceW, sourceH, 0, 0, canvas.width, canvas.height);

    if (selectedStyle) {
      // Redraw each individual nail procedurally on the canvas using active slider selections
      const nails = coordinates;
      const wRatio = canvas.width / 100;
      const hRatio = canvas.height / 100;

      const refImg = selectedStyleImageElementRef.current || customStyleImageElementRef.current || undefined;

      drawNail(ctx, nails.thumb.x * wRatio, nails.thumb.y * hRatio, nails.thumb.width * wRatio, nails.thumb.height * hRatio, nails.thumb.angle, selectedStyle, renderOpts, refImg, 0);
      drawNail(ctx, nails.index.x * wRatio, nails.index.y * hRatio, nails.index.width * wRatio, nails.index.height * hRatio, nails.index.angle, selectedStyle, renderOpts, refImg, 1);
      drawNail(ctx, nails.middle.x * wRatio, nails.middle.y * hRatio, nails.middle.width * wRatio, nails.middle.height * hRatio, nails.middle.angle, selectedStyle, renderOpts, refImg, 2);
      drawNail(ctx, nails.ring.x * wRatio, nails.ring.y * hRatio, nails.ring.width * wRatio, nails.ring.height * hRatio, nails.ring.angle, selectedStyle, renderOpts, refImg, 3);
      drawNail(ctx, nails.pinky.x * wRatio, nails.pinky.y * hRatio, nails.pinky.width * wRatio, nails.pinky.height * hRatio, nails.pinky.angle, selectedStyle, renderOpts, refImg, 4);
    }
  };

  // Re-trigger visual rendering when conditions vary
  useEffect(() => {
    if (currentScreen === 'tryon') {
      const frame = requestAnimationFrame(() => handleRenderCanvas());
      const timer = window.setTimeout(() => handleRenderCanvas(), 120);
      return () => {
        cancelAnimationFrame(frame);
        window.clearTimeout(timer);
      };
    }
  }, [capturedHand, coordinates, customNailRefImg, renderOpts, selectedStyle, currentScreen]);

  // Complete calibration step
  const handleCalibrationComplete = () => {
    if (selectedStyle) {
      setCurrentScreen('tryon');
      triggerAiStylistSynthesis(selectedStyle);
    } else {
      setCurrentScreen('trend-list');
    }
  };

  // Complete try-on, move to confirm card receipt creator
  const handleTryonNext = () => {
    setCurrentScreen('confirm');
    // Draw the final confirmation card summary
    setTimeout(() => {
      drawConfirmCertificate();
    }, 150);
  };

  // Settle back to start
  const handleResetApp = () => {
    setSelectedStyle(null);
    setCapturedHand(null);
    setCustomNailRefImg(null);
    setSelectedPrefId('');
    setAiFeedback('');
    setCurrentScreen('home');
  };

  // Dynamic composition to save Try-On inside History card log
  const handleSaveTryonResult = () => {
    if (!selectedStyle) return;

    const dataUrl = getCurrentTryonBaseImage();
    if (!dataUrl) return;

    const historyObj: TryonHistoryItem = {
      id: 'history_' + Date.now(),
      styleName: selectedStyle.name,
      shape: renderOpts.shape,
      length: renderOpts.length,
      scene: renderOpts.scene,
      handImage: capturedHand || '',
      renderedImage: dataUrl,
      timestamp: new Date().toLocaleDateString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    saveHistoryToLocal(historyObj);
    alert('🎉 已成功保存至「我的试戴记录」中！');
  };

  // Draw confirming card receipt
  const drawConfirmCertificate = async () => {
    const canvas = confirmCanvasRef.current;
    const tryonCanvas = tryonCanvasRef.current;
    if (!canvas || !tryonCanvas || !selectedStyle) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set dimensions for beautiful export card
    canvas.width = 400;
    canvas.height = 640;

    // Background base
    ctx.fillStyle = '#f8fafc'; // light slate
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dynamic brand header
    ctx.fillStyle = '#f43f5e'; // rose-500
    ctx.fillRect(0, 0, canvas.width, 14);

    // Draw main try-on image bounds centered
    if (aiTryonImage) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          ctx.drawImage(img, 24, 38, 352, 440);
          resolve();
        };
        img.onerror = () => {
          ctx.drawImage(tryonCanvas, 24, 38, 352, 440);
          resolve();
        };
        img.src = aiTryonImage;
      });
    } else {
      ctx.drawImage(tryonCanvas, 24, 38, 352, 440);
    }

    // Decorative paper look borders
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(24, 488, 352, 126);
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#e2e8f0';
    ctx.strokeRect(24, 488, 352, 126);

    // Print text
    ctx.font = 'bold 15px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#0f172a'; // slate-900
    ctx.fillText(displayStyleName(selectedStyle.name), 40, 520);

    ctx.font = '12px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#64748b'; // slate-500
    ctx.fillText(`已配甲型: ${translateShape(renderOpts.shape)}  |  佩戴长短: ${translateLength(renderOpts.length)}`, 40, 544);
    ctx.fillText(`选戴场景: ${translateScene(renderOpts.scene)} 环境`, 40, 564);

    // QR Mock / Design certification stamp of approval
    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('NAILTRY AI SIMULATOR', 40, 592);

    ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#ec4899'; // pink-500
    ctx.fillText('NailTry AI', 290, 544);
    ctx.font = '9px monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('DECISION ENGINE', 280, 560);
  };

  const handleDownloadCard = () => {
    const canvas = confirmCanvasRef.current;
    if (!canvas) return;

    try {
      const url = canvas.toDataURL('image/jpeg', 0.95);
      const link = document.createElement('a');
      link.download = `NailTryAI_${Date.now()}.jpg`;
      link.href = url;
      link.click();
    } catch (e) {
      alert('保存失败，请截屏保留此试戴结果卡片！');
    }
  };

  // Helper translations
  const translateShape = (s: string) => {
    const map: Record<string, string> = {
      round: '经典圆形 (Round)',
      square: '精致方圆 (Square)',
      almond: '优雅杏仁 (Almond)',
      coffin: '摩登梯形 (Coffin)',
      stiletto: '火辣尖形 (Stiletto)'
    };
    return map[s] || s;
  };

  const translateLength = (l: string | number) => {
    if (typeof l === 'number') {
      if (l < 1.18) return '精巧短甲 (1.0)';
      if (l > 1.52) return '修长长甲 (1.7)';
      return '标准通勤 (1.35)';
    }
    const map: Record<string, string> = {
      short: '优雅温润 (短甲/Short)',
      medium: '纤长通勤 (中甲/Medium)',
      long: '修长名媛 (长甲/Long)'
    };
    return map[l] || String(l);
  };

  const translateScene = (sc: string) => {
    const map: Record<string, string> = {
      indoor: '温馨室内 (Indoor)',
      outdoor: '温煦户外 (Outdoor)',
      sunlight: '璀璨强光 (Sunlight)',
      warm: '微醺酒会 (Warm Party)'
    };
    return map[sc] || sc;
  };

  return (
    <div id="desktop_layout_wrapper" className="min-h-screen w-full bg-[#F7F7F7] text-[#222222] font-sans flex items-center justify-center p-0 lg:p-6 select-none relative overflow-x-hidden">
      {/* Decorative background visual elements */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#EEEEEE_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />
      
      {/* Master 3-Panel Grid on Desktop, behaves responsively on mobile */}
      <div className="w-full max-w-[1200px] h-[100vh] lg:h-[880px] flex items-center justify-center gap-0 lg:gap-8 relative z-10">
        
        {/* PANEL 1: LEFT PANEL (Desktop only layout) */}
        <div id="layout_left_panel" className="hidden lg:flex w-[290px] h-full flex-col justify-between bg-[#FFFFFF]/85 backdrop-blur-md rounded-[32px] border border-[#EEEEEE] p-6 shadow-sm overflow-y-auto scrollbar-hide shrink-0">
          <div className="flex flex-col gap-6">
            {/* Identity */}
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-widest text-[#222222] font-extrabold font-mono">Bespoke Salon AI</span>
              <h1 className="font-serif italic text-3xl font-bold text-[#1A1A1A] tracking-wide mt-1">NailTry AI</h1>
              <p className="text-xs text-[#666666] leading-relaxed mt-2 font-medium">手形识别与色彩贴写真实试戴系统。精准拟定，优雅尽现。</p>
            </div>

            {/* Hand Analysis Status Diagnostics */}
            <div className="border-t border-[#EEEEEE] pt-5">
              <span className="text-[10px] text-[#999999] font-bold tracking-wider uppercase block mb-3">AI 诊断报告 (Diagnostics)</span>
              {analysis ? (
                <div className="bg-[#F7F7F7] border border-[#EEEEEE] rounded-2xl p-4 flex flex-col gap-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#FFD100] animate-pulse" />
                    <span className="text-xs font-bold text-[#1A1A1A]">{analysis.handType}</span>
                  </div>
                  <p className="text-[10px] text-[#222222] leading-relaxed font-medium bg-white p-2 rounded-xl border border-[#EEEEEE]/40 shadow-sm">{analysis.skinToneDescription}</p>
                  <div className="grid grid-cols-1 gap-1.5 text-[9px] font-bold">
                    <span className={`px-2 py-1 rounded-lg ${analysis.calibrated ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                      手部定位: {analysis.source || (analysis.calibrated ? 'AI' : '本地兜底')}
                    </span>
                    <span className={`px-2 py-1 rounded-lg ${selectedStyle?.aiAnalyzed ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                      款式提取: {selectedStyle?.aiAnalyzed ? (selectedStyle.aiSource || 'AI') : '本地贴片'}
                    </span>
                  </div>
                  
                  <div className="mt-1">
                    <span className="text-[9px] text-[#999999] font-bold block mb-1">专属美甲建议:</span>
                    <div className="flex flex-wrap gap-1">
                      {analysis.recommendations.map((rec, idx) => (
                        <span key={idx} className="text-[9px] bg-[#FFD100]/10 text-[#222222] px-2 py-0.5 rounded-full font-bold">#{rec}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-[#F7F7F7] border border-dashed border-[#EEEEEE] rounded-2xl p-4 text-center">
                  <Hand className="w-6 h-6 text-[#999999] mx-auto animate-pulse stroke-[1.5]" />
                  <span className="text-[11px] font-bold text-[#666666] block mt-2">诊断未激活 (Diagnostics Inactive)</span>
                  <p className="text-[10px] text-[#999999] leading-relaxed mt-1">请开启摄像头录入手部图片，神经网络将精确分析您的手骨骨格及冷暖肤色调性。</p>
                </div>
              )}
            </div>

            {/* Steps Progress */}
            <div className="border-t border-[#EEEEEE] pt-5">
              <span className="text-[10px] text-[#999999] font-bold tracking-wider uppercase block mb-3.5">当前体验进程 (Experience Flow)</span>
              <div className="flex flex-col gap-3">
                {[
                  { label: '选择款式首打样', active: ['home', 'trend-list', 'upload-ref', 'choose-tags'].includes(currentScreen), checked: ['camera', 'calibrate', 'tryon', 'confirm'].includes(currentScreen) },
                  { label: '手形图像数据采集', active: currentScreen === 'camera', checked: ['calibrate', 'tryon', 'confirm'].includes(currentScreen) },
                  { label: '指骨倾斜精密定标', active: currentScreen === 'calibrate', checked: ['tryon', 'confirm'].includes(currentScreen) },
                  { label: 'AI贴片试戴合成预览', active: currentScreen === 'tryon', checked: ['confirm'].includes(currentScreen) },
                  { label: '专属体验建议报告', active: currentScreen === 'confirm', checked: false }
                ].map((step, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all shrink-0 ${
                      step.checked
                      ? 'bg-[#FFD100] text-[#1A1A1A]'
                      : step.active
                      ? 'bg-[#FF7A1A] text-[#1A1A1A] ring-4 ring-[#FF7A1A]/20'
                      : 'bg-[#F2ECE4] text-[#999999]'
                    }`}>
                      {step.checked ? '✓' : idx + 1}
                    </div>
                    <span className={`text-[11px] font-bold transition-colors ${
                      step.active ? 'text-[#1A1A1A]' : 'text-[#999999]'
                    }`}>{step.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="text-[10px] text-[#999999] text-center pt-4 border-t border-[#EEEEEE]/60 font-medium">
            NAIL_TRYON_v1_DECISION_ENGINE
          </div>
        </div>

        {/* PANEL 2: CENTER PANEL (Contains the Phone Emulator Sandbox) */}
        <div id="layout_center_simulator" className="w-full lg:w-[412px] h-full flex items-center justify-center relative">
          <MobileFrame>
            {/* Top Navigation Row */}
            <div className={`px-4 py-3 border-b border-[#EEEEEE] flex items-center justify-between z-30 shrink-0 select-none ${currentScreen === 'home' && currentTab === 'home' ? 'bg-[#FFD100]' : 'bg-white'}`}>
              {currentScreen !== 'home' ? (
                <button 
                  onClick={() => {
                    // Standard screen back tracking logic
                    if (currentScreen === 'trend-list' || currentScreen === 'upload-ref' || currentScreen === 'choose-tags' || currentScreen === 'history') {
                      setCurrentScreen('home');
                    } else if (currentScreen === 'camera' || currentScreen === 'select-hand' || currentScreen === 'profile') {
                      setCurrentScreen('home');
                    } else if (currentScreen === 'tryon') {
                      setCurrentScreen('home');
                    } else if (currentScreen === 'confirm') {
                      setCurrentScreen('tryon');
                    } else if (currentScreen === 'style-details') {
                      setCurrentScreen(screenBeforeStyleDetails as any);
                    } else if (currentScreen === 'chat') {
                      setCurrentScreen('home');
                    }
                  }}
                  className="p-1.5 hover:bg-[#F7F7F7] rounded-lg text-[#666666] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5 text-[#222222]" />
                </button>
              ) : currentTab === 'home' ? (
                /* MEITUAN-STYLE TOP LOCATION ROW */
                <div className="flex items-center justify-between w-full h-8">
                  <div className="flex items-center gap-1.5 hover:opacity-85 active:scale-98 transition-all cursor-pointer">
                    <MapPin className="w-4 h-4 text-[#222222]" />
                    <span className="text-xs font-extrabold text-[#1A1A1A] font-sans tracking-wide">北京 · 五道口</span>
	                    <span className="text-[10px] text-[#1A1A1A]">▼</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => {
                        setHomeSubTab('category');
                        showToast('已为您切换至分类筛选搜索面板');
                      }}
	                      className="p-1 hover:bg-white/60 rounded-lg text-[#1A1A1A] transition-colors cursor-pointer"
                    >
                      <Search className="w-4 h-4 text-[#222222]" />
                    </button>
                    <button 
                      onClick={() => {
                        setHomeSubTab('profile');
                        showToast('已为您切换至我的预约与美甲档案');
                      }}
	                      className="relative p-1 hover:bg-white/60 rounded-lg text-[#1A1A1A] transition-colors cursor-pointer"
                    >
                      <Bell className="w-4 h-4 text-[#222222]" />
                      <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-[#FF7A1A] rounded-full" />
                    </button>
                    <button 
                      onClick={() => {
                        setCurrentScreen('profile');
                        showToast('已加载您的专属会员美甲档案');
                      }}
                      className="w-6 h-6 rounded-full overflow-hidden border border-[#EEEEEE] shadow-inner cursor-pointer"
                    >
                      <img 
                        src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120" 
                        alt="User" 
                        className="w-full h-full object-cover animate-pulse" 
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  </div>
                </div>
              ) : (
                /* OTHER MAIN LEVEL TAB TOP BARS */
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#222222] animate-spin" style={{ animationDuration: '6s' }} />
                  <span className="font-sans text-xs font-extrabold text-[#1A1A1A] tracking-wide">
                    {currentTab === 'profile' && '美甲诊断与个人档案'}
                  </span>
                </div>
              )}

              {currentScreen !== 'home' ? (
                <h1 className="text-sm font-bold text-[#1A1A1A] tracking-wide font-sans">
                  {currentScreen === 'trend-list' && '推荐潮流款式'}
                  {currentScreen === 'upload-ref' && '导入我的美甲图'}
                  {currentScreen === 'choose-tags' && '个性AI分类'}
                  {currentScreen === 'camera' && '上传手部照片'}
                  {currentScreen === 'calibrate' && '指缘精密标定'}
                  {currentScreen === 'tryon' && 'AI 美甲试戴'}
                  {currentScreen === 'confirm' && '我的试戴明细卡'}
                  {currentScreen === 'history' && '试戴记录本'}
                  {currentScreen === 'profile' && '专属VIP测评档案库'}
                  {currentScreen === 'style-details' && '美甲精选款式详情'}
                  {currentScreen === 'chat' && '在线客服与效果对版'}
                </h1>
              ) : null}

              {currentScreen !== 'home' ? (
                currentScreen === 'camera' ? (
                  <button
                    onClick={() => setCurrentScreen('select-hand')}
                    className="h-8 px-2.5 rounded-full bg-[#F7F7F7] border border-[#EEEEEE] text-[10px] font-black text-[#222222] flex items-center gap-1 cursor-pointer"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>历史手型</span>
                  </button>
                ) : (
                  <div className="w-8 h-8" />
                )
              ) : currentTab !== 'home' ? (
                <button
                  onClick={() => setCurrentTab('home')}
                  className="flex items-center gap-1 text-[#222222] hover:text-[#1A1A1A] transition-all py-1 px-2.5 rounded-lg border border-[#EEEEEE] text-[10px] font-bold bg-[#F7F7F7] cursor-pointer"
                >
                  <Compass className="w-3" />
                  <span>返回主页</span>
                </button>
              ) : null}
            </div>

            {/* Screen Router Viewports */}
            <div className="flex-1 flex flex-col overflow-y-auto bg-[#F7F7F7] relative scrollbar-hide">
              <AnimatePresence mode="wait">
                
                {/* SCREEN 1: COMPREHENSIVE TAB SYSTEM */}
                {currentScreen === 'home' && (
                  <motion.div 
                    key={`home-tab-${currentTab}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="p-4 flex flex-col gap-4 flex-1 overflow-y-auto scrollbar-hide select-none"
                  >
                    {/* TOAST SYSTEM CO-NOTIFICATIONS */}
                    {toastMessage && (
                      <div className="fixed top-[13%] left-1/2 transform -translate-x-1/2 bg-[#222222]/90 backdrop-blur-md text-[#FFFFFF] text-[10px] font-bold py-2 px-4 rounded-xl shadow-lg border border-white/10 z-50 flex items-center gap-1.5 animate-bounce">
                        <Check className="w-3 h-3 text-[#FF7A1A]" />
                        <span>{toastMessage}</span>
                      </div>
                    )}

                    {/* TAB A: MEITUAN NAIL SECTION HOME */}
                    {currentTab === 'home' && (
                      <div className="flex flex-col gap-4">
                        
                        {/* 1. TOP CAROUSEL BANNER SECTION */}
                        <div className="flex flex-col gap-2 rounded-[24px] bg-gradient-to-br from-[#FFD100] to-[#FFE879] p-3 shadow-[0_4px_12px_rgba(0,0,0,0.06)]">
                          {/* Banner Header: Label and More Button */}
                          <div className="flex items-center justify-between px-1 select-none">
                            <div className="flex flex-col gap-1 min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] bg-[#1A1A1A] text-white px-2 py-0.5 rounded-full font-black">AI 推荐</span>
                                <span className="text-[10px] bg-white/70 text-[#1A1A1A] px-2 py-0.5 rounded-full font-black">本周热款</span>
                                <span className="text-[10px] bg-white/70 text-[#1A1A1A] px-2 py-0.5 rounded-full font-black">适合通勤</span>
                              </div>
                              <span className="text-[13px] leading-snug font-bold text-[#1A1A1A] max-w-[250px]">
                                AI 正在匹配你的喜好，要不要试试今年很火的冰透猫眼甲？
                              </span>
                            </div>
                            <button
                              onClick={() => {
                                setCurrentScreen('trend-list');
                                showToast('已为您加载全部潮流打样方案');
                              }}
                              className="shrink-0 whitespace-nowrap text-[10px] text-[#1A1A1A] font-black inline-flex items-center gap-0.5 cursor-pointer bg-white/70 rounded-full px-2 py-1"
                            >
                              <span>更多</span>
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Carousel viewport wrapper */}
                          <div className="relative h-32 w-full rounded-[20px] overflow-hidden shadow-sm border border-white/70">
                            {/* Slide Render with smooth scale & fade */}
                            {[
                              TREND_STYLES[0],
                              TREND_STYLES[1],
                              TREND_STYLES[2],
                              TREND_STYLES[3]
                            ].map((style, idx) => {
                              if (!style) return null;
                              const isCurrent = bannerIndex === idx;
                              return (
                                <div
                                  key={style.id}
                                  onClick={() => handleStartTryon(style)}
                                  className={`absolute inset-0 w-full h-full transition-all duration-700 ease-in-out cursor-pointer ${
                                    isCurrent ? 'opacity-100 scale-100 translate-x-0 z-10' : 'opacity-0 scale-95 pointer-events-none z-0'
                                  }`}
                                  style={getStyleVisualStyle(style)}
                                >
                                  {/* Wet glass gloss overlay & sparkle textures to simulate beautiful gel coat visual */}
                                  <div className="absolute inset-0 bg-gradient-to-tr from-black/10 via-white/10 to-white/35 mix-blend-overlay" />
                                  <div className="absolute top-2 left-6 w-3/4 h-6 bg-white/20 blur-md rounded-full -rotate-12 pointer-events-none opacity-80" />
                                  <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-[#F7F7F7]/10 rounded-full blur-xl pointer-events-none" />

                                  {/* Click instruction highlight top right */}
                                  <div className="absolute top-3 right-3 bg-black/25 backdrop-blur-xs px-2 py-0.5 rounded-full text-white text-[8px] font-medium tracking-tight font-sans">
                                    点击立即试戴 💅
                                  </div>

                                  {/* Bottom Right label with style name */}
                                  <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/15 text-[10px] font-bold text-white shadow-md">
                                    {displayStyleName(style.name)}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Dots Indicators at the bottom */}
                          <div className="flex justify-center items-center gap-1.5 mt-0.5 select-none">
                            {[0, 1, 2, 3].map((idx) => (
                              <button
                                key={idx}
                                onClick={() => setBannerIndex(idx)}
                                className={`h-1.5 transition-all duration-300 rounded-full cursor-pointer ${
                                  bannerIndex === idx ? 'w-4 bg-[#FFD100]' : 'w-1.5 bg-[#EEEEEE]'
                                }`}
                                aria-label={`Go to slide ${idx + 1}`}
                              />
                            ))}
                          </div>
                        </div>

                        {/* 2. THREE-SEGMENT CONTENT TAP COMPONENT */}
                        <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-2xl font-bold select-none text-center border border-[#EEEEEE] shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
                          {[
                            { id: 'leaderboard', label: '热门榜单' },
                            { id: 'category', label: '分类筛选' },
                            { id: 'activity', label: '附近活动' }
                          ].map(t => (
                            <button
                               key={t.id}
                               onClick={() => setHomeSubTab(t.id as any)}
                               className={`py-2 text-[10px] rounded-lg font-extrabold transition-all duration-200 cursor-pointer ${
                                 homeSubTab === t.id 
                                 ? 'bg-[#FFD100] text-[#1A1A1A] shadow-sm scale-[1.02]' 
                                 : 'text-[#666666] hover:text-[#1A1A1A] bg-[#F7F7F7]'
                               }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>

                        {/* 3. SWITCHABLE AREA PANELS */}
                        {homeSubTab === 'category' && (
                          <div className="relative flex flex-col gap-3 overflow-hidden rounded-2xl">
                            {/* Horizontal scroll multi selector filters */}
                            <div className="bg-white p-3 rounded-2xl border border-[#EEEEEE]/80 flex flex-col gap-2.5 shadow-sm relative overflow-hidden">
                              {[
                                { key: 'shape' as const, label: '甲型', shortOptions: ['全部', '短甲', '中长甲'], allOptions: ['全部', '短甲', '中长甲', '长甲', '方圆甲', '杏仁甲', '尖甲'], value: categoryNailShape, setValue: setCategoryNailShape },
                                { key: 'craft' as const, label: '工艺', shortOptions: ['全部', '猫眼', '法式'], allOptions: ['全部', '猫眼', '法式', '晕染', '腮红甲', '贴钻', '手绘制', '渐变', '镜面'], value: categoryCraft, setValue: (v: string) => setCategoryCraft(v === '手绘制' ? '手绘' : v) },
                                { key: 'style' as const, label: '风格', shortOptions: ['全部', '显白', '通勤'], allOptions: ['全部', '显白', '通勤', '甜酷', '韩系', '高级感', '约会', '夏日', '新年'], value: categoryStyleTag, setValue: setCategoryStyleTag }
                              ].map((group) => (
                                <div key={group.label} className="flex items-center gap-1.5">
                                  <span className="text-[10px] text-[#999999] font-bold w-10 shrink-0">{group.label}:</span>
                                  <div className="flex gap-1 min-w-0 flex-1">
                                    {group.shortOptions.map(f => {
                                      const normalized = f === '手绘制' ? '手绘' : f;
                                      return (
                                        <button
                                          key={f}
                                          onClick={() => group.setValue(f)}
                                          className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full transition-all whitespace-nowrap ${
                                            group.value === normalized
                                            ? 'bg-[#FFD100] text-[#1A1A1A] border border-[#FFD100]' 
                                            : 'bg-[#F7F7F7] text-[#666666] border border-transparent hover:bg-slate-100'
                                          }`}
                                        >
                                          {f}
                                        </button>
                                      );
                                    })}
                                  </div>
                                  <button
                                    aria-label={`${activeCategoryFilterDrawer === group.key ? '收起' : '展开'}更多${group.label}筛选`}
                                    onClick={() => setActiveCategoryFilterDrawer(prev => prev === group.key ? null : group.key)}
                                    className={`shrink-0 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-black border transition-all ${
                                      activeCategoryFilterDrawer === group.key
                                      ? 'bg-[#FFD100] border-[#FFD100] text-[#1A1A1A]'
                                      : 'bg-[#FFF4BF] border-[#FFD100]/50 text-[#1A1A1A]'
                                    }`}
                                  >
                                    <span>更多</span>
                                    <ChevronRight className={`w-3 h-3 transition-transform ${activeCategoryFilterDrawer === group.key ? 'rotate-180' : ''}`} />
                                  </button>
                                </div>
                              ))}

                            </div>

                            {/* Style lists results */}
                            <div className="flex flex-col gap-2">
                              <div className="flex justify-between items-center px-1">
                                <span className="text-[10px] text-[#999999] font-bold">匹配出的款式方案 ({filteredCategoryStyles.length} 款)</span>
                                {(categoryNailShape !== '全部' || categoryCraft !== '全部' || categoryStyleTag !== '全部') && (
                                  <button 
                                    onClick={() => { setCategoryNailShape('全部'); setCategoryCraft('全部'); setCategoryStyleTag('全部'); }}
                                    className="text-[10px] text-red-700 font-bold hover:underline"
                                  >
                                    重置筛选 X
                                  </button>
                                )}
                              </div>
                              
                              {filteredCategoryStyles.length > 0 ? (
                                <div className="grid grid-cols-2 gap-3">
                                  {filteredCategoryStyles.map(item => (
                                    <div
                                      key={item.id}
                                      onClick={() => {
                                        handleStartTryon(item);
                                      }}
                                      className="bg-white rounded-[18px] overflow-hidden border border-[#EEEEEE] flex flex-col hover:border-[#FFD100] hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)] transition-all cursor-pointer shadow-[0_4px_12px_rgba(0,0,0,0.04)] p-2.5 gap-2"
                                    >
                                      <div className="aspect-[4/3] rounded-xl relative flex items-center justify-center font-extrabold text-white text-[10px] p-2 overflow-hidden" style={getStyleVisualStyle(item)}>
                                        <span className="bg-black/35 backdrop-blur-md px-2 py-1 rounded-lg text-center leading-tight line-clamp-1 truncate w-full">{displayStyleName(item.name)}</span>
                                      </div>
                                      
                                      <div className="flex flex-col gap-1.5 flex-1 justify-between">
                                        <div>
                                          <h4 className="text-[11px] font-bold text-[#1A1A1A] truncate">{displayStyleName(item.name)}</h4>
                                          <div className="flex flex-wrap gap-1 mt-0.5">
                                            {item.tags.slice(0, 2).map((tg, i) => (
                                              <span key={i} className="text-[8px] bg-[#F7F7F7] text-[#222222] border border-[#FFD100]/10 px-1 rounded font-bold">#{tg}</span>
                                            ))}
                                          </div>
                                        </div>
                                        
                                        <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                                          <span className="text-[9px] text-[#999999] font-medium">9.4k+人试戴</span>
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleStartTryon(item);
                                            }}
                                            className="bg-[#FFD100] hover:bg-[#FFCC00] text-[#1A1A1A] text-[10px] font-black px-3 py-1 rounded-full cursor-pointer"
                                          >
                                            试戴
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="py-8 bg-white rounded-2xl border border-[#EEEEEE] text-center">
                                  <Pocket className="w-8 h-8 text-[#EEEEEE] mx-auto stroke-[1.5]" />
                                  <p className="text-[10px] text-[#999999] font-bold mt-2">暂无该组合条件下的款式</p>
                                  <button 
                                    onClick={() => { setCategoryNailShape('全部'); setCategoryCraft('全部'); setCategoryStyleTag('全部'); }}
                                    className="text-[10px] text-[#222222] font-bold underline mt-1"
                                  >
                                    恢复显示全部物理库
                                  </button>
                                </div>
                              )}
                            </div>

                            <AnimatePresence>
                              {activeCategoryFilterDrawer && (() => {
                                const activeGroup = [
                                  { key: 'shape' as const, label: '甲型', options: ['全部', '短甲', '中长甲', '长甲', '方圆甲', '杏仁甲', '尖甲'], value: categoryNailShape, setValue: setCategoryNailShape },
                                  { key: 'craft' as const, label: '工艺', options: ['全部', '猫眼', '法式', '晕染', '腮红甲', '贴钻', '手绘制', '渐变', '镜面'], value: categoryCraft, setValue: (v: string) => setCategoryCraft(v === '手绘制' ? '手绘' : v) },
                                  { key: 'style' as const, label: '风格', options: ['全部', '显白', '通勤', '甜酷', '韩系', '高级感', '约会', '夏日', '新年'], value: categoryStyleTag, setValue: setCategoryStyleTag }
                                ].find(group => group.key === activeCategoryFilterDrawer);

                                if (!activeGroup) return null;

                                return (
                                  <motion.div
                                    key={activeGroup.key}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.22, ease: "easeOut" }}
                                    className="absolute top-0 right-0 bottom-0 w-[52%] bg-white/98 border-l border-[#FFD100]/45 shadow-[-10px_0_24px_rgba(0,0,0,0.10)] rounded-r-2xl p-3 z-30 flex flex-col gap-2"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="text-[11px] font-black text-[#1A1A1A]">{activeGroup.label}</span>
                                      <button
                                        aria-label={`关闭${activeGroup.label}筛选面板`}
                                        onClick={() => setActiveCategoryFilterDrawer(null)}
                                        className="text-[10px] font-black text-[#999999] px-1"
                                      >
                                        收起
                                      </button>
                                    </div>
                                    <div className="flex flex-wrap content-start gap-1.5 overflow-y-auto scrollbar-hide">
                                      {activeGroup.options.map(f => {
                                        const normalized = f === '手绘制' ? '手绘' : f;
                                        return (
                                          <button
                                            key={f}
                                            onClick={() => activeGroup.setValue(f)}
                                            className={`px-2.5 py-1 text-[10px] font-black rounded-full transition-all whitespace-nowrap ${
                                              activeGroup.value === normalized
                                              ? 'bg-[#FFD100] text-[#1A1A1A] border border-[#FFD100]' 
                                              : 'bg-[#F7F7F7] text-[#666666] border border-transparent hover:bg-slate-100'
                                            }`}
                                          >
                                            {f}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </motion.div>
                                );
                              })()}
                            </AnimatePresence>
                          </div>
                        )}

                        {homeSubTab === 'leaderboard' && (
                          <div className="flex flex-col gap-3">
                            {/* Sub category tabs */}
                            <div className="flex bg-[#F2ECE4] p-0.5 rounded-lg select-none">
                              {[
                                { id: 'heat', label: '🔥 本周热度' },
                                { id: 'likes', label: '❤️ 收藏激增' }
                              ].map(sub => (
                                <button
                                  key={sub.id}
                                  onClick={(e) => { e.stopPropagation(); setRankingsSubTab(sub.id as any); }}
                                  className={`flex-1 py-1.5 text-[9px] font-extrabold rounded-md transition-all cursor-pointer ${
                                    rankingsSubTab === sub.id 
                                    ? 'bg-white text-[#1A1A1A] shadow-xs' 
                                    : 'text-[#666666] hover:text-[#1A1A1A]'
                                  }`}
                                >
                                  {sub.label}
                                </button>
                              ))}
                            </div>

                            {/* Render rankings list */}
                            <div className="flex flex-col gap-2">
                              {(() => {
                                let rankedItems: any[] = [];
                                let statSuffix = '';
                                if (rankingsSubTab === 'heat') {
                                  rankedItems = [
                                    { style: TREND_STYLES[0], stat: '98.6k 热度', badge: '持续爆款' },
                                    { style: TREND_STYLES[1], stat: '92.4k 热度', badge: '初恋纯欲' },
                                    { style: TREND_STYLES[2], stat: '87.5k 热度', badge: '名媛首选' }
                                  ];
                                } else {
                                  rankedItems = [
                                    { style: TREND_STYLES[5], stat: '+1,250 收藏', badge: '富贵气质' },
                                    { style: TREND_STYLES[3], stat: '+890 收藏', badge: '沙龙强推' },
                                    { style: TREND_STYLES[4], stat: '+620 收藏', badge: '赛博前卫' }
                                  ];
                                }

                                return rankedItems.map((item, index) => {
                                  const colorMedal = index === 0 ? 'bg-amber-400 text-amber-950 font-black' : index === 1 ? 'bg-slate-300 text-slate-800 font-extrabold' : 'bg-[#FF7A1A] text-[#1A1A1A] font-bold';
                                  return (
                                    <div 
                                      key={item.style.id}
                                      onClick={() => {
                                        setSelectedStyle(item.style);
                                        setScreenBeforeStyleDetails('home');
                                        setCurrentScreen('style-details');
                                      }}
                                      className="p-3 bg-white rounded-[18px] border border-[#EEEEEE] flex gap-3 shadow-[0_4px_12px_rgba(0,0,0,0.04)] hover:border-[#FFD100] transition-all cursor-pointer relative items-center"
                                    >
                                      {/* Nail premium representation graphic occupying 1/3 slot width */}
                                      <div 
                                        className="w-[115px] h-16 rounded-xl relative overflow-hidden flex items-center justify-center border border-[#EEEEEE]/80 shrink-0 shadow-xs" 
                                        style={getStyleVisualStyle(item.style)}
                                      >
                                        <div className="absolute inset-0 bg-white/10 backdrop-blur-[0.5px]" />
                                        {/* Rank Medal floated overlay */}
                                        <div className={`absolute top-1 left-1 w-5 h-5 rounded-full flex items-center justify-center text-[9px] ${colorMedal} shadow-sm z-10`}>
                                          {index + 1}
                                        </div>
                                      </div>

                                      {/* Content metrics */}
                                      <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start">
                                          <h4 className="text-[11px] font-extrabold text-[#1A1A1A] truncate">{displayStyleName(item.style.name)}</h4>
                                        </div>
                                        
                                        <div className="flex justify-between items-center mt-1">
                                          <span className="text-[9px] text-[#999999]">#{item.style.category}</span>
                                        <span className="text-[8px] bg-[#FFF4BF] text-[#FF7A1A] px-1.5 py-0.5 rounded-full font-black border border-[#FF7A1A]/20 font-mono shrink-0">{item.stat}</span>
                                        </div>
                                        <div className="text-[9px] text-[#222222] font-extrabold mt-0.5">{item.badge}</div>
                                      </div>

                                      {/* Mini button */}
                                      <button 
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedStyle(item.style);
                                          setScreenBeforeStyleDetails('home');
                                          setCurrentScreen('style-details');
                                        }}
                                        className="h-8 py-1.5 px-3 bg-[#FFD100] hover:bg-[#FFCC00] text-[#1A1A1A] text-[10px] font-black rounded-full shadow-xs shrink-0 cursor-pointer"
                                      >
                                        查看详情
                                      </button>
                                    </div>
                                  );
                                });
                              })()}
                            </div>
                          </div>
                        )}

                        {homeSubTab === 'activity' && (
                          <div className="flex flex-col gap-3">
                            <span className="text-[10px] text-[#999999] font-bold block">推荐五道口及周边口碑美甲沙龙活动:</span>
                            
                            {/* Merchant list */}
                            {[
                              { id: 'cam-1', shopName: '「五道口 Nail Studio」', distance: '350m', rating: '4.9', offer: '新客爆款星河猫眼精选特惠', price: '¥128', openSlots: '今日剩余 3 个到店时段', styleId: 'aurora-cateye', styleName: '极光星河猫眼' },
                              { id: 'cam-2', shopName: '「韩系美甲集合馆五道口店」', distance: '800m', rating: '4.8', offer: '本周流金冰透法式 8 折爆款体验', price: '¥156', openSlots: '明日全天可约', styleId: 'gold-french', styleName: '复古流金法式' },
                              { id: 'cam-3', shopName: '「甜酷美甲设计研究所」', distance: '1.2km', rating: '4.7', offer: 'Y2K赛博镜面辣妹定制指尖拼抢', price: '¥188', openSlots: '14:00-18:00可立即承接', styleId: 'cyber-silver', styleName: '甜酷极光赛博银' }
                            ].map(campaign => {
                              const styleObj = TREND_STYLES.find(s => s.id === campaign.styleId) || TREND_STYLES[0];
                              return (
                                <div 
                                  key={campaign.id}
                                  className="p-3.5 bg-white rounded-2xl border border-[#EEEEEE] flex flex-col gap-3 shadow-xs"
                                >
                                  {/* Salon Header info */}
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <h3 className="text-xs font-black text-[#1A1A1A]">{campaign.shopName}</h3>
                                      <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[9px] bg-slate-100 text-slate-700 font-extrabold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                                          <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500" />
                                          <span>{campaign.rating}分</span>
                                        </span>
                                        <span className="text-[9px] text-[#999999] font-medium font-sans">距离：{campaign.distance}</span>
                                      </div>
                                    </div>
                                    <span className="text-sm font-black text-red-600 font-mono">{campaign.price} 起</span>
                                  </div>

                                  {/* Coupon offer details with swatch block */}
                                  <div className="p-2.5 bg-[#F7F7F7] rounded-xl border border-[#EEEEEE]/50 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <div className="w-8 h-8 rounded-lg shrink-0 bg-cover bg-center" style={getStyleVisualStyle(styleObj)} />
                                      <div className="min-w-0">
                                        <p className="text-[10px] text-[#222222] font-bold truncate leading-snug">{campaign.offer}</p>
                                        <span className="text-[8px] text-[#FF7A1A] block font-extrabold font-sans mt-0.5">{campaign.openSlots}</span>
                                      </div>
                                    </div>

                                    {/* Action button trigger dynamic calendar modal */}
                                    <button
                                      onClick={() => {
                                        setBookingModalCampaign(campaign);
                                        setBookingModalTime('14:30');
                                      }}
                                      className="py-1.5 px-3 bg-[#FFD100] hover:bg-[#FFCC00] text-[#1A1A1A] text-[9px] font-black rounded-full shadow-xs shrink-0 cursor-pointer"
                                    >
                                      预约美甲
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <button
                          onClick={() => {
                            setCustomNailRefImg(null);
                            setCurrentScreen('upload-ref');
                          }}
                          className="w-full py-3.5 bg-[#FFD100] hover:bg-[#FFCC00] text-[#1A1A1A] rounded-full font-black text-[14px] shadow-[0_8px_20px_rgba(255,209,0,0.28)] flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer border border-[#FFCC00]"
                        >
                          <UploadCloud className="w-4 h-4" />
                          <span>上传款式图</span>
                        </button>
                        
                        {/* TAB D: VIP PROFILE CENTER WITH CORES GRAPHICS */}
                        {/* Profile moved to separate screen */}
                      </div>
                    )}
                  </motion.div>
                )}

                {/* SCREEN 12: VIP PROFILE CENTER WITH CORES GRAPHICS */}
                {currentScreen === 'profile' && (
                  <motion.div 
                    key="profile"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="p-4 flex flex-col gap-4 overflow-y-auto scrollbar-hide flex-1 bg-[#F7F7F7]"
                  >
                    {/* VIP ID CARD */}
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-[#222222] to-[#2D2825] border border-white/5 relative overflow-hidden shadow-md flex gap-3 text-[#FFFFFF] shrink-0">
                          <div className="absolute right-[-20px] bottom-[-20px] w-24 h-24 bg-white/5 rounded-full blur-2xl" />
                          
                          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-stone-400 shrink-0">
                            <img referrerPolicy="no-referrer" src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120" alt="User Avatar" className="w-full h-full object-cover" />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                              <h3 className="text-xs font-black tracking-wide">NailTry VIP 专属会员</h3>
                              <span className="text-[8px] bg-[#FF7A1A] text-[#2D2825] px-2 py-0.5 rounded-full font-black">AI 特约测评官</span>
                            </div>
                            <p className="text-[10px] text-stone-300 font-medium font-mono mt-1">ID: #9042-8835</p>
                            
                            {/* Short diagnostic description summary box */}
                            <div className="mt-2.5 p-2 bg-white/5 border border-white/10 rounded-xl">
                              <span className="text-[7.5px] uppercase tracking-widest text-[#FF7A1A] font-black">我的智能手部诊断报告</span>
                              {analysis ? (
                                <div className="mt-1 flex flex-col gap-1">
                                  <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black text-rose-200">★ {analysis.handType}</span>
                                    <span className="text-[8px] text-stone-300">色温：{analysis.skinTone}</span>
                                  </div>
                                  <p className="text-[9px] text-stone-300 leading-normal font-medium">{analysis.skinToneDescription}</p>
                                </div>
                              ) : (
                                <p className="text-[9px] text-stone-300 leading-normal mt-0.5 font-medium">
                                  系统尚未完成您的多维手部骨架录入。点击下方的 AI 试戴 开启分析，即可同步解构您的手部色彩与设计建议！
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Booking List Block */}
                        <div className="flex flex-col gap-2.5 shrink-0">
                          <div className="flex justify-between items-center px-1 select-none">
                            <span className="text-[10px] text-[#999999] font-bold">履约记录 & 约店预约券池 ({bookings.length})</span>
                            {bookings.length > 0 && (
                              <button
                                onClick={() => {
                                  if (confirm('要清除历史所有的打样服务预约单吗？')) {
                                    setBookings([]);
                                  }
                                }}
                                className="text-[10px] text-red-700 font-bold hover:underline cursor-pointer"
                              >
                                全部一键退款
                              </button>
                            )}
                          </div>

                          {bookings.length > 0 ? (
                            <div className="flex flex-col gap-3">
                              {bookings.map((book) => {
                                const styleObj = TREND_STYLES.find(s => s.name === book.nailStyleName) || TREND_STYLES[0];
                                return (
                                  <div 
                                    key={book.id}
                                    className="bg-white rounded-2xl border border-[#EEEEEE] overflow-hidden flex flex-col shadow-xs"
                                  >
                                    <div className="p-3.5 bg-gradient-to-r from-stone-50 to-neutral-50 flex justify-between items-center border-b border-stone-100 select-none">
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-base">💅</span>
                                        <span className="text-xs font-black text-[#1A1A1A]">{book.shopName}</span>
                                      </div>
                                      <span className="text-[10px] text-emerald-800 font-extrabold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                                        待店扫码履约
                                      </span>
                                    </div>

                                    <div className="p-3.5 flex gap-3">
                                      <div className="w-12 h-12 rounded-xl shrink-0 border border-neutral-100 bg-cover bg-center" style={getStyleVisualStyle(styleObj)} />
                                      
                                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                                        <div>
                                          <div className="flex justify-between items-center">
                                            <h4 className="text-xs font-black text-[#1A1A1A]">{displayStyleName(book.nailStyleName)}</h4>
                                            <span className="text-sm font-mono font-black text-red-600">{book.price}</span>
                                          </div>
                                          <div className="flex items-center gap-2 mt-1">
                                            <span className="text-[9px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-bold font-sans">预约券号：{book.id.replace('book-', '#')}</span>
                                          </div>
                                        </div>

                                        <div className="flex justify-between items-center pt-2 mt-2 border-t border-dashed border-stone-100 select-none">
                                          <div className="flex items-center gap-1 text-[9px] text-stone-600 font-extrabold">
                                            <Calendar className="w-3 h-3 text-[#222222]" />
                                            <span>约期: {book.date} {book.time}</span>
                                          </div>
                                          
                                          <div className="flex gap-2">
                                            <button
                                              onClick={() => {
                                                if (capturedHand) {
                                                  setSelectedStyle(styleObj);
                                                  setCurrentScreen('tryon');
                                                } else {
                                                  handleStartTryon(styleObj);
                                                }
                                                showToast('进入试戴，验证款式契合');
                                              }}
                                              className="px-2.5 py-1 bg-[#FFD100] text-[#1A1A1A] text-[9px] rounded-lg font-bold shadow-xs hover:bg-[#FFCC00] cursor-pointer"
                                            >
                                              去线上试戴
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="py-20 text-center bg-white rounded-2xl border border-dashed border-[#EEEEEE]">
                              <Calendar className="w-10 h-10 text-[#EEEEEE] mx-auto stroke-[1.5]" />
                              <p className="text-[#999999] text-[11px] font-bold mt-2">目前没有找到您进行的沙龙约期单</p>
                              <p className="text-[9px] text-stone-400 max-w-xs mx-auto mt-1 leading-normal font-semibold">
                                您可以在附近活动中选中特定商家与定制套餐，生成实时履约通证。
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Hand Photos Record (Accumulated Hands) */}
                        <div className="flex flex-col gap-2.5 shrink-0">
                          <div className="flex justify-between items-center px-1">
                            <span className="text-[10px] text-[#999999] font-bold">我的手型记录 ({historyHands.length})</span>
                            {historyHands.length > 0 && (
                              <button 
                                onClick={() => {
                                  if (confirm('确认清空所有历史手型档案吗？')) {
                                    setHistoryHands([]);
                                    localStorage.removeItem('nail_history_hands');
                                  }
                                }}
                                className="text-[10px] text-red-700 font-extrabold hover:underline cursor-pointer"
                              >
                                全部清空
                              </button>
                            )}
                          </div>

                          {historyHands.length > 0 ? (
                            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide px-1">
                              {historyHands.map((hand, idx) => (
                                <div 
                                  key={hand.id}
                                  className="w-16 h-20 bg-stone-100 rounded-xl border border-[#EEEEEE] flex flex-col items-center overflow-hidden shrink-0 shadow-sm relative group cursor-pointer hover:border-[#FFD100] transition-colors"
                  onClick={() => {
                    setCapturedHand(hand.image);
                    showToast('已加载该手型记录！请前往首页试戴款式。');
                  }}
                                >
                                  <img referrerPolicy="no-referrer" src={hand.image} alt="手部记录" className="w-full h-full object-cover rounded-t-xl" />
                                  <div className="absolute bottom-0 w-full bg-black/60 backdrop-blur-md pb-1 pt-0.5 px-1">
                                    <p className="text-[8px] text-white text-center font-mono leading-none">{hand.uploadTime.split(' ')[0]}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="py-4 text-center bg-white rounded-xl border border-dashed border-[#EEEEEE]">
                              <p className="text-[#999999] text-[10px] font-bold">暂无手型记录</p>
                            </div>
                          )}
                        </div>

                        {/* Traditional Try-On snaps history database (Backward elements) */}
                        <div className="flex flex-col gap-2.5 shrink-0 pb-16">
                          <div className="flex justify-between items-center px-1">
                            <span className="text-[10px] text-[#999999] font-bold">我的试戴偏好档案库 ({historyItems.length})</span>
                            {historyItems.length > 0 && (
                              <button 
                                onClick={() => {
                                  if (confirm('确认清空所有历史试戴档案吗？')) {
                                    setHistoryItems([]);
                                    localStorage.removeItem('nail_tryon_history');
                                  }
                                }}
                                className="text-[10px] text-red-700 font-extrabold hover:underline"
                              >
                                全部清空
                              </button>
                            )}
                          </div>

                          {historyItems.length > 0 ? (
                            <div className="flex flex-col gap-3">
                              {historyItems.map((item) => (
                                <div 
                                  key={item.id}
                                  className="p-3 bg-white rounded-2xl border border-[#EEEEEE] flex gap-3 shadow-xs hover:border-[#FFD100] transition-colors"
                                >
                                  {/* Left Thumbnail showing final composition */}
                                  <div className="w-12 h-16 bg-slate-900 rounded-xl overflow-hidden shrink-0 relative">
                                    <img referrerPolicy="no-referrer" src={item.renderedImage} alt={item.styleName} className="w-full h-full object-cover" />
                                  </div>

                                  {/* Right metadata and buttons */}
                                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                                    <div>
                                      <h4 className="text-xs font-black text-[#1A1A1A] truncate">{displayStyleName(item.styleName)}</h4>
                                      <div className="flex flex-wrap gap-1 mt-0.5">
                                        <span className="text-[8px] bg-[#F7F7F7] text-[#222222] px-1.5 py-0.5 rounded font-black">
                                          {translateShape(item.shape).split(' (')[0]}
                                        </span>
                                        <span className="text-[8px] bg-[#F7F7F7] text-[#FF7A1A] px-1.5 py-0.5 rounded font-black">
                                          {translateLength(item.length).split(' (')[0]}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="flex justify-between items-center mt-1">
                                      <span className="text-[9px] text-[#999999] font-mono">{item.timestamp}</span>
                                      <div className="flex gap-1.5">
                                        <button
                                          onClick={() => {
                                            // Reload historical layout indices
                                            setCapturedHand(item.handImage);
                                            const selected = TREND_STYLES.find(s => s.name === item.styleName) || {
                                              id: 'custom-ref-style',
                                              name: item.styleName,
                                              category: '我的自选',
                                              image: '',
                                              tags: ['历史重温'],
                                              rating: 5.0,
                                              description: '重新回顾此款试戴设计效果。',
                                              colors: ['#ffccd5'],
                                              isCustomUploaded: true
                                            };
                                            setSelectedStyle(selected);
                                            setRenderOpts(o => ({
                                              ...o,
                                              shape: item.shape,
                                              length: item.length,
                                              scene: item.scene
                                            }));
                                            setCurrentScreen('tryon');
                                            showToast('成功恢复该款式参数渲染');
                                          }}
                                          className="text-[9px] font-black bg-[#F7F7F7] hover:bg-[#FFD100]/10 text-[#222222] px-2.5 py-1 rounded-md transition-colors border border-[#EEEEEE]"
                                        >
                                          再次调配
                                        </button>
                                        <button
                                          onClick={(e) => deleteHistoryItem(item.id, e)}
                                          className="p-1 text-[#999999] hover:text-red-700 transition-colors cursor-pointer"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="py-12 bg-white rounded-2xl border border-dashed border-[#EEEEEE] text-center">
                              <Pocket className="w-8 h-8 text-[#EEEEEE] mx-auto stroke-[1.5]" />
                              <p className="text-[10px] text-[#999999] font-extrabold mt-1">暂无试戴快照记录</p>
                              <p className="text-[8px] text-stone-400 mt-0.5">请到款式页保存您心仪的美甲照片到此库中。</p>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}

                    {/* DYNAMIC CAMPAIGN APPOINTMENT BOOKING MODAL */}
                    {bookingModalCampaign && (
                      <div className="absolute inset-0 bg-[#1A1A1A]/60 backdrop-blur-xs flex items-end justify-center z-50 p-2 overflow-hidden">
                        <motion.div 
                          initial={{ y: 200 }} 
                          animate={{ y: 0 }} 
                          className="w-full max-w-full bg-[#F7F7F7] rounded-t-3xl border-t border-[#EEEEEE] p-4 flex flex-col relative max-h-full overflow-hidden shadow-[0_-10px_25px_rgba(0,0,0,0.1)]"
                        >
                          {/* Close button */}
                          <button 
                            onClick={() => {
                              setBookingModalCampaign(null);
                              setSelectedShopInModal(null);
                              setSelectedPackageForBooking(null);
                              setIsLocationDropdownOpen(false);
                              setIsSortDropdownOpen(false);
                            }}
                            className="absolute right-4 top-4 w-7 h-7 bg-white border border-[#EEEEEE] rounded-full flex items-center justify-center font-extrabold text-[#1A1A1A] text-xs cursor-pointer hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-all z-25"
                          >
                            ✕
                          </button>

                          {/* Header */}
                          <div className="border-b border-[#EEEEEE]/60 pb-2 mb-2.5 shrink-0 flex flex-col">
                            <span className="text-[9px] uppercase tracking-wider text-[#FF7A1A] font-black">AI 智能指骨识别联动</span>
                            <h3 className="text-sm font-black text-[#1A1A1A] mt-0.5">咨询联系店家</h3>
                          </div>

                          {/* Modal Body */}
                          {!selectedShopInModal ? (
                            // Sub-view A: Shop Selection Menu List
                            <div className="flex flex-col gap-3 overflow-hidden flex-1">
                              {/* Filter Dropdown selection row */}
                              <div className="grid grid-cols-2 gap-2 relative z-30 select-none">
                                {/* Geolocation selection */}
                                <div className="relative">
                                  <button
                                    onClick={() => {
                                      setIsLocationDropdownOpen(!isLocationDropdownOpen);
                                      setIsSortDropdownOpen(false);
                                    }}
                                    className="w-full py-1.5 px-2.5 bg-white border border-[#EEEEEE]/80 rounded-xl text-[10px] font-black text-[#222222] flex items-center justify-between shadow-2xs cursor-pointer hover:bg-[#F7F7F7]"
                                  >
                                    <div className="flex items-center gap-1 truncate">
                                      <MapPin className="w-3 h-3 text-[#222222] shrink-0" />
                                      <span className="truncate">{selectedLocation}</span>
                                    </div>
                                    <ChevronDown className={`w-3 h-3 text-[#999999] transition-transform shrink-0 ${isLocationDropdownOpen ? 'rotate-180' : ''}`} />
                                  </button>

                                  {isLocationDropdownOpen && (
                                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#EEEEEE] rounded-xl shadow-lg py-1 z-55 text-[10px] font-bold">
                                      {['北京 · 五道口', '北京 · 中关村', '北京 · 清华园'].map(loc => (
                                        <button
                                          key={loc}
                                          onClick={() => {
                                            setSelectedLocation(loc);
                                            setIsLocationDropdownOpen(false);
                                            showToast(`已成功为您切换地理位置至: ${loc}`);
                                          }}
                                          className={`w-full text-left px-3 py-2 hover:bg-[#F7F7F7] block cursor-pointer ${selectedLocation === loc ? 'text-[#222222] bg-[#F7F7F7]' : 'text-[#666666]'}`}
                                        >
                                          {loc}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                {/* Sorting options */}
                                <div className="relative">
                                  <button
                                    onClick={() => {
                                      setIsSortDropdownOpen(!isSortDropdownOpen);
                                      setIsLocationDropdownOpen(false);
                                    }}
                                    className="w-full py-1.5 px-2.5 bg-white border border-[#EEEEEE]/80 rounded-xl text-[10px] font-black text-[#222222] flex items-center justify-between shadow-2xs cursor-pointer hover:bg-[#F7F7F7]"
                                  >
                                    <span>{selectedSort}</span>
                                    <ChevronDown className={`w-3 h-3 text-[#999999] transition-transform shrink-0 ${isSortDropdownOpen ? 'rotate-180' : ''}`} />
                                  </button>

                                  {isSortDropdownOpen && (
                                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#EEEEEE] rounded-xl shadow-lg py-1 z-55 text-[10px] font-bold">
                                      {['综合排序', '离我最近', '好评优先', '销量优先', '人均最低'].map(sortType => (
                                        <button
                                          key={sortType}
                                          onClick={() => {
                                            setSelectedSort(sortType);
                                            setIsSortDropdownOpen(false);
                                            showToast(`已按 "${sortType}" 为您重排商家`);
                                          }}
                                          className={`w-full text-left px-3 py-2 hover:bg-[#F7F7F7] block cursor-pointer ${selectedSort === sortType ? 'text-[#222222] bg-[#F7F7F7]' : 'text-[#666666]'}`}
                                        >
                                          {sortType}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Shop list container - Showing 3-4 shops */}
                              <div className="flex flex-col gap-2 overflow-y-auto pr-1 pb-4 flex-1 scrollbar-hide max-h-[360px]">
                                {(() => {
                                  // Sorting math helper inside render
                                  let list = [...MOCK_SHOPS];
                                  if (selectedSort === '离我最近') {
                                    list.sort((a, b) => {
                                      const getVal = (s: string) => s.endsWith('km') ? parseFloat(s) * 1000 : parseFloat(s);
                                      return getVal(a.distance) - getVal(b.distance);
                                    });
                                  } else if (selectedSort === '好评优先') {
                                    list.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
                                  } else if (selectedSort === '销量优先') {
                                    list.sort((a, b) => {
                                      const getVal = (s: string) => parseInt(s.replace(/[^0-9]/g, ''));
                                      return getVal(b.sales) - getVal(a.sales);
                                    });
                                  } else if (selectedSort === '人均最低') {
                                    list.sort((a, b) => {
                                      const getVal = (s: string) => parseInt(s.replace(/[^0-9]/g, ''));
                                      return getVal(a.avgPrice) - getVal(b.avgPrice);
                                    });
                                  }

                                  return list.map((shop) => (
                                    <div
                                      key={shop.id}
                                      onClick={() => setSelectedShopInModal(shop)}
                                      className="p-2 bg-white border border-[#EEEEEE] rounded-xl flex gap-3.5 shadow-2xs cursor-pointer hover:border-[#FFD100] transition-all relative items-center"
                                    >
                                      {/* Image placeholder - occupies exactly 1/3 of row card */}
                                      <div className="w-[30%] h-[72px] rounded-lg overflow-hidden shrink-0 bg-stone-100">
                                        <img referrerPolicy="no-referrer" src={shop.image} alt={shop.name} className="w-full h-full object-cover" />
                                      </div>

                                      {/* Descriptions on remaining 2/3 */}
                                      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                                        <div>
                                          <h4 className="text-[11px] font-black text-[#1A1A1A] truncate">{shop.name}</h4>
                                          <div className="flex items-center gap-1.5 mt-0.5 text-[9px] text-[#666666] font-bold">
                                            <span className="flex items-center text-amber-500 font-extrabold gap-0.5">
                                              <Star className="w-2.5 h-2.5 fill-current" />
                                              {shop.rating}
                                            </span>
                                            <span>|</span>
                                            <span>{shop.distance}</span>
                                            <span>|</span>
                                            <span className="font-mono text-[#FF7A1A]">{shop.avgPrice}</span>
                                          </div>
                                        </div>
                                        
                                        <div className="flex justify-between items-center mt-1">
                                          <span className="text-[9px] text-stone-400 font-bold font-mono">{shop.sales}</span>
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setSelectedShopInModal(shop);
                                            }}
                                            className="px-2.5 h-6 bg-[#FFD100] hover:bg-[#FFCC00] text-[#1A1A1A] text-[9px] font-black rounded-lg transition-transform hover:scale-103 active:scale-97 shadow-2xs flex items-center justify-center shrink-0 cursor-pointer"
                                          >
                                            咨询预约
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  ));
                                })()}
                              </div>
                            </div>
                          ) : selectedPackageForBooking ? (
                            // Sub-view C: Select Technician & Timeslot (新一代定制预约)
                            <div className="flex flex-col overflow-hidden flex-1 relative">
                              {/* Navigation links */}
                              <div className="flex items-center justify-between mb-2.5 shrink-0">
                                <button 
                                  onClick={() => setSelectedPackageForBooking(null)}
                                  className="text-[10px] text-[#222222] font-black flex items-center gap-1 hover:underline cursor-pointer"
                                >
                                  ◀ 返回修改服务套餐
                                </button>
                                <span className="text-[9px] bg-[#FFD100]/10 text-[#222222] px-2 py-0.5 rounded-full font-black">
                                  第 2/2 步: 定制档期
                                </span>
                              </div>

                              <div className="overflow-y-auto pr-1 pb-16 flex-1 scrollbar-hide max-h-[350px] flex flex-col gap-3.5">
                                {/* Selected package summary */}
                                <div className="p-2.5 bg-white border border-[#EEEEEE] rounded-xl flex justify-between items-center bg-stone-50">
                                  <div className="min-w-0 flex-1">
                                    <span className="text-[7px] bg-[#FF7A1A] text-[#1A1A1A] font-black px-1.5 py-0.5 rounded-sm uppercase">已选预订服务</span>
                                    <h4 className="text-[10px] font-black text-[#1A1A1A] truncate mt-1">{selectedPackageForBooking.name}</h4>
                                    <p className="text-[8px] text-stone-400 mt-0.5 truncate">{selectedPackageForBooking.desc}</p>
                                  </div>
                                  <div className="text-right shrink-0 leading-none ml-2">
                                    <span className="text-xs font-black font-mono text-red-600 block">{selectedPackageForBooking.price}</span>
                                    <span className="text-[7.5px] text-[#999999] line-through font-mono mt-0.5 block">{selectedPackageForBooking.originPrice}</span>
                                  </div>
                                </div>

                                {/* 1. Select Specialist */}
                                <div className="flex flex-col gap-1.5">
                                  <h5 className="text-[10px] font-black text-[#1A1A1A] px-1 flex items-center gap-1">
                                    💅 挑选在线金牌美甲师 (骨骼还原评估)
                                  </h5>
                                  <div className="flex flex-col gap-1.5">
                                    {MOCK_TECHNICIANS.map((tech) => {
                                      const isSelected = selectedTechnician?.id === tech.id;
                                      return (
                                        <div 
                                          key={tech.id}
                                          onClick={() => setSelectedTechnician(tech)}
                                          className={`p-2 rounded-xl border transition-all cursor-pointer flex gap-2.5 items-center ${
                                            isSelected 
                                            ? 'bg-[#FFD100]/5 border-[#FFD100] shadow-3xs' 
                                            : 'bg-white border-[#EEEEEE] hover:border-stone-400'
                                          }`}
                                        >
                                          {/* Avatar with status */}
                                          <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 border border-[#EEEEEE] relative">
                                            <img referrerPolicy="no-referrer" src={tech.avatar} alt={tech.name} className="w-full h-full object-cover" />
                                            {isSelected && (
                                              <div className="absolute inset-0 bg-[#FFD100]/40 flex items-center justify-center">
                                                <Check className="w-4 h-4 text-white font-extrabold" />
                                              </div>
                                            )}
                                          </div>

                                          <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between">
                                              <h4 className="text-[10px] font-black text-[#1A1A1A]">{tech.name}</h4>
                                              <span className="text-[8.5px] text-amber-500 font-extrabold flex items-center gap-0.5">
                                                ★ {tech.rating}
                                              </span>
                                            </div>
                                            <p className="text-[8px] text-[#666666] font-semibold truncate mt-0.2">{tech.specialty}</p>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                              <span className="text-[7px] bg-[#666666]/10 text-[#666666] px-1 rounded font-bold">{tech.experience}</span>
                                              <span className="text-[7.5px] text-red-600 font-black scale-95 origin-left">{tech.status}</span>
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* 2. Select Booking Date */}
                                <div className="flex flex-col gap-1.5">
                                  <h5 className="text-[10px] font-black text-[#1A1A1A] px-1 flex items-center gap-1">
                                    📅 选择到店服务预约日期
                                  </h5>
                                  <div className="grid grid-cols-3 gap-2">
                                    {[
                                      { key: '2026-06-02', label: '今日 (周二)', date: '06-02' },
                                      { key: '2026-06-03', label: '明日 (周三)', date: '06-03' },
                                      { key: '2026-06-04', label: '后天 (周四)', date: '06-04' }
                                    ].map((d) => {
                                      const isSelected = selectedDateForBooking === d.key;
                                      return (
                                        <button
                                          key={d.key}
                                          type="button"
                                          onClick={() => setSelectedDateForBooking(d.key)}
                                          className={`py-1 px-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                                            isSelected 
                                            ? 'bg-[#FFD100] border-[#FFD100] text-[#1A1A1A] font-black' 
                                            : 'bg-white border-[#EEEEEE] text-[#1A1A1A] hover:border-stone-400 font-bold'
                                          }`}
                                        >
                                          <p className="text-[9px] font-black">{d.label}</p>
                                          <p className={`text-[7px] font-mono mt-0.2 ${isSelected ? 'text-white/80' : 'text-stone-400'}`}>{d.date}</p>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* 3. Select Service Timeslot */}
                                <div className="flex flex-col gap-1.5">
                                  <h5 className="text-[10px] font-black text-[#1A1A1A] px-1 flex items-center gap-1">
                                    ⏰ 选择到店服务时间段
                                  </h5>
                                  <div className="grid grid-cols-4 gap-1.5">
                                    {[
                                      { time: '10:00', busy: true },
                                      { time: '11:00', busy: false },
                                      { time: '13:30', busy: false },
                                      { time: '14:30', busy: false },
                                      { time: '16:00', busy: true },
                                      { time: '17:00', busy: false },
                                      { time: '19:00', busy: false },
                                      { time: '20:30', busy: false }
                                    ].map((t) => {
                                      const isSelected = selectedTimeForBooking === t.time;
                                      if (t.busy) {
                                        return (
                                          <div 
                                            key={t.time}
                                            className="p-1.5 rounded-lg bg-[#EEEEEE]/30 border border-[#EEEEEE]/50 text-[#999999] text-[8px] font-mono text-center select-none cursor-not-allowed flex flex-col items-center justify-center"
                                          >
                                            <span className="font-bold">{t.time}</span>
                                            <span className="text-[6.5px] font-sans block text-stone-400 font-extrabold -mt-1 scale-[0.9]">约满</span>
                                          </div>
                                        );
                                      }
                                      return (
                                        <button
                                          key={t.time}
                                          type="button"
                                          onClick={() => setSelectedTimeForBooking(t.time)}
                                          className={`p-1.5 rounded-lg border text-center transition-all cursor-pointer font-mono text-[8px] flex flex-col items-center justify-center ${
                                            isSelected 
                                            ? 'bg-[#FFD100] border-[#FFD100] text-[#1A1A1A] font-extrabold shadow-3xs' 
                                            : 'bg-white border-[#EEEEEE] text-[#1A1A1A] hover:border-stone-400 font-semibold'
                                          }`}
                                        >
                                          <span className="font-bold">{t.time}</span>
                                          <span className={`text-[6.5px] font-sans block font-black -mt-1 scale-[0.9] ${isSelected ? 'text-white/90' : 'text-emerald-700'}`}>可约</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>

                              {/* Action Footer */}
                              <div className="shrink-0 p-1 bg-white border-t border-[#EEEEEE]/40 pt-2 flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    // Complete and record reservation
                                    const newBooking = {
                                      id: `book-user-${Date.now().toString().substring(8)}`,
                                      shopName: selectedShopInModal.name,
                                      distance: selectedShopInModal.distance,
                                      rating: selectedShopInModal.rating,
                                      date: selectedDateForBooking,
                                      time: selectedTimeForBooking,
                                      price: selectedPackageForBooking.price,
                                      nailStyleName: bookingModalCampaign?.styleName || selectedStyle?.name || '极光星河猫眼',
                                      technicianName: selectedTechnician?.name || 'Kiki 主理人',
                                      packageName: selectedPackageForBooking.name,
                                      status: 'scheduled'
                                    };
                                    setBookings(prev => [newBooking, ...prev]);
                                    
                                    // Clean up
                                    setBookingModalCampaign(null);
                                    setSelectedShopInModal(null);
                                    setSelectedPackageForBooking(null);
                                    showToast(`预约成功！专属美甲师 ${selectedTechnician?.name} 已为您锁定 ${selectedDateForBooking} ${selectedTimeForBooking} 时段！💅`);
                                  }}
                                  className="w-full py-2 bg-[#FFD100] hover:bg-[#FFCC00] text-[#1A1A1A] font-black rounded-lg text-[10px] text-center active:scale-98 transition-transform cursor-pointer shadow-sm"
                                >
                                  提交预订，确认此服务档期 📅
                                </button>
                              </div>
                            </div>
                          ) : (
                            // Sub-view B: Shop Detail, Packages & Reviews
                            <div className="flex flex-col overflow-hidden flex-1 relative">
                              {/* Back navigation button */}
                              <button 
                                onClick={() => setSelectedShopInModal(null)}
                                className="self-start text-[10px] text-[#222222] font-black mb-2 flex items-center gap-1 hover:underline cursor-pointer"
                              >
                                ◀ 返回美甲店列表
                              </button>

                              <div className="overflow-y-auto pr-1 pb-16 flex-1 scrollbar-hide max-h-[390px] flex flex-col gap-3.5">
                                {/* Salon Banner style card */}
                                <div className="p-2.5 bg-white border border-[#EEEEEE] rounded-xl flex gap-3 shadow-2xs items-center">
                                  <div className="w-[72px] h-[64px] rounded-lg overflow-hidden shrink-0">
                                    <img referrerPolicy="no-referrer" src={selectedShopInModal.image} alt={selectedShopInModal.name} className="w-full h-full object-cover" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h4 className="text-xs font-black text-[#1A1A1A] truncate">{selectedShopInModal.name}</h4>
                                    <div className="flex items-center gap-2 mt-0.5 text-[9px] text-[#666666]">
                                      <span className="text-amber-500 font-black flex items-center gap-0.5">★ {selectedShopInModal.rating}</span>
                                      <span>离我 {selectedShopInModal.distance}</span>
                                      <span className="font-mono font-bold text-[#FF7A1A]">{selectedShopInModal.avgPrice}</span>
                                    </div>
                                    <p className="text-[9px] text-stone-400 font-mono font-bold mt-0.5">{selectedShopInModal.sales}</p>
                                  </div>
                                </div>

                                {/* 1. Publicity (店铺宣传) */}
                                <div className="p-3 bg-[#FFD100]/5 border border-[#FFD100]/15 rounded-xl">
                                  <h5 className="text-[10px] font-black text-[#222222] flex items-center gap-1 mb-1">
                                    📢 店铺特色宣传
                                  </h5>
                                  <p className="text-[10px] text-[#222222] leading-relaxed font-semibold">
                                    {selectedShopInModal.publicity}
                                  </p>
                                </div>

                                {/* 2. Packages List (团购特惠套餐) */}
                                <div className="flex flex-col gap-2">
                                  <h5 className="text-[10px] font-black text-[#1A1A1A] px-1 flex items-center gap-1">
                                    🏷️ 团购特惠套餐 (预约锁定款)
                                  </h5>
                                  <div className="flex flex-col gap-2">
                                    {selectedShopInModal.packages.map((pkg: any, idx: number) => (
                                      <div key={idx} className="p-2.5 bg-white border border-[#EEEEEE] rounded-xl flex justify-between items-center gap-2 shadow-3xs">
                                        <div className="flex-1 min-w-0">
                                          <p className="text-[10px] font-black text-[#1A1A1A] truncate">{pkg.name}</p>
                                          <p className="text-[8px] text-stone-400 leading-normal line-clamp-1 mt-0.5">{pkg.desc}</p>
                                          <p className="text-[9px] font-bold text-red-600 mt-1 font-mono">
                                            {pkg.price} <span className="text-[8px] text-[#999999] font-normal line-through ml-1.5">{pkg.originPrice}</span>
                                          </p>
                                        </div>
                                        <button
                                          onClick={() => {
                                            // Open select technician & slot wizard step
                                            setSelectedPackageForBooking(pkg);
                                          }}
                                          className="px-2.5 py-1 text-[9px] font-black bg-[#FF7A1A] text-[#1A1A1A] rounded-lg border border-[#FF7A1A]/30 hover:bg-[#FFB000] cursor-pointer"
                                        >
                                          立即预订
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* 3. Reviews List (评价) */}
                                <div className="flex flex-col gap-2">
                                  <h5 className="text-[10px] font-black text-[#1A1A1A] px-1 flex items-center gap-1">
                                    💬 真实到店实拍返图评价
                                  </h5>
                                  <div className="flex flex-col gap-3">
                                    {selectedShopInModal.reviews.map((rev: any, idx: number) => (
                                      <div key={idx} className="bg-white p-3.5 rounded-2xl border border-[#EEEEEE] flex flex-col gap-3 shadow-xs">
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center gap-2 min-w-0">
                                            <div className="w-7 h-7 rounded-full overflow-hidden border border-[#EEEEEE]/80 shrink-0 bg-[#FFF4BF] flex items-center justify-center">
                                              <span className="text-[10px] font-black text-[#1A1A1A]">{String(rev.user || '顾客').slice(0, 1)}</span>
                                            </div>
                                            <div className="min-w-0">
                                              <p className="text-[10px] font-black text-[#1A1A1A] truncate">{rev.user}</p>
                                              <p className="text-[8px] text-[#999999] font-medium font-sans">真实到店 · {idx === 0 ? '本周' : '近期'}评价</p>
                                            </div>
                                          </div>
                                          <div className="flex items-center gap-0.5 text-amber-500 text-[10px] font-bold shrink-0">
                                            {Array.from({ length: Math.max(1, Math.floor(Number(rev.rating) || 5)) }).slice(0, 5).map((_, starIdx) => (
                                              <Star key={starIdx} className="w-3 h-3 fill-amber-400 text-amber-500" />
                                            ))}
                                            <span>{rev.rating}</span>
                                          </div>
                                        </div>

                                        <p className="text-[10px] text-[#222222] leading-relaxed font-bold">
                                          {rev.comment}
                                        </p>

                                        <div className="relative w-28 h-36 rounded-xl overflow-hidden border border-[#EEEEEE] shadow-sm bg-stone-100 shrink-0 mt-0.5 hover:scale-102 transition-transform cursor-pointer">
                                          <img
                                            referrerPolicy="no-referrer"
                                            src={idx % 2 === 0 ? selectedShopInModal.image : (TREND_STYLES[idx % TREND_STYLES.length]?.image || selectedShopInModal.image)}
                                            alt="真实到店美甲返图"
                                            className="w-full h-full object-cover"
                                          />
                                          <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/10 text-[8px] font-bold text-white tracking-wide">
                                            💅 到店返图
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* Sticky Bottom-Right "咨询试戴效果图" floating CTA */}
                              <div className="absolute bottom-2 right-1 z-20">
                                <button
                                  onClick={() => {
                                    const activeShop = selectedShopInModal || MOCK_SHOPS[0];
                                    setChatActiveShop(activeShop);
                                    
                                    // Custom greet from this specific shop
                                    setChatMessages([
                                      {
                                        id: 'msg-shop-init-' + Date.now(),
                                        sender: 'shop',
                                        text: `您好！欢迎接入「${activeShop.name}」数智化对版客房。我是专属美甲主理人。💅 您可以使用键盘上方的【历史生成款式】直接将自己满意的试戴图发给我，我来核实线下100%还原实作！`,
                                        timestamp: '刚刚'
                                      }
                                    ]);
                                    
                                    setBookingModalCampaign(null);
                                    setSelectedShopInModal(null);
                                    setCurrentScreen('chat');
                                    showToast(`已为您和「${activeShop.name}」开启效果对版咨询!`);
                                  }}
                                  className="py-2 px-3.5 bg-[#FFD100] text-[#1A1A1A] text-[9px] font-black rounded-full shadow-lg shadow-[#FFD100]/30 flex items-center gap-1.5 active:scale-[0.98] hover:bg-[#FFCC00] hover:shadow-xl transition-all cursor-pointer border border-[#FFCC00] whitespace-nowrap animate-bounce"
                                >
                                  <Sparkles className="w-3 h-3 animate-pulse" />
                                  <span>咨询试戴效果图 💅</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      </div>
                    )}

                {/* SCREEN 2: TREND LIST CARD COLLECTION */}
                {currentScreen === 'trend-list' && (
                  <motion.div 
                    key="trend-list"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-5 flex flex-col gap-4"
                  >
                    {/* Category selector row */}
                    <div className="flex gap-1.5 overflow-x-auto pb-1 select-none shrink-0 scrollbar-hide">
                      {STYLE_CATEGORIES.map(category => (
                        <button
                          key={category}
                          onClick={() => setActiveCategory(category)}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg whitespace-nowrap transition-all border ${
                            activeCategory === category 
                            ? 'bg-[#FFD100] text-[#1A1A1A] border-[#FFD100] shadow-sm' 
                            : 'bg-white text-[#666666] border-[#EEEEEE] hover:bg-[#F7F7F7]'
                          }`}
                        >
                          {category}
                        </button>
                      ))}
                    </div>

                    {/* Grid cards listing */}
                    <div className="grid grid-cols-2 gap-3.5">
                      {filteredTrends.map(item => (
                        <div
                          key={item.id}
                          onClick={() => {
                            handleStartTryon(item);
                          }}
                          className="bg-white rounded-2xl overflow-hidden border border-[#EEEEEE] flex flex-col hover:border-[#FFD100] hover:shadow-md transition-all duration-200 cursor-pointer shadow-sm relative group"
                        >
                          <div className="aspect-[4/3] relative flex items-center justify-center font-bold text-white text-xs bg-cover bg-center" style={getStyleVisualStyle(item)}>
                            {/* Interactive hover elements */}
                            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/5 transition-colors" />
                            <div className="absolute top-2 left-2 z-10 text-[9px] bg-[#FF7A1A] text-[#1A1A1A] px-1.5 py-0.5 rounded-full flex items-center gap-0.5 shadow-sm font-bold">
                              <Star className="w-2.5 h-2.5 fill-[#1A1A1A]" />
                              <span>{item.rating}</span>
                            </div>
                            
                            <div className="z-10 flex flex-col items-center gap-1 scale-90">
                              <span className="bg-black/30 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs leading-none tracking-wide text-white">{displayStyleName(item.name)}</span>
                            </div>
                          </div>

                          <div className="p-3 flex-1 flex flex-col justify-between gap-3">
                            <div>
                              <h4 className="text-xs font-bold text-[#1A1A1A] line-clamp-1">{displayStyleName(item.name)}</h4>
                              <p className="text-[10px] text-[#666666] mt-1 line-clamp-2 leading-relaxed font-medium">{item.description}</p>
                            </div>

                            <div className="flex gap-1 flex-wrap">
                              {item.tags.map(t => (
                                <span key={t} className="text-[9px] bg-[#F7F7F7] text-[#222222] px-1 py-0.5 rounded font-bold">#{t}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* SCREEN 3: UPLOAD REFERENCE PHOTO STYLIER */}
                {currentScreen === 'upload-ref' && (
                  <motion.div 
                    key="upload-ref"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-5 flex flex-col gap-6 items-center justify-center flex-1 relative overflow-hidden"
                  >
                    {isAnalyzingStyle && (
                      <div className="absolute inset-0 bg-[#1A1A1A]/95 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center select-none">
                        <div className="w-20 h-20 mb-6 relative flex items-center justify-center">
                          <div className="absolute inset-0 border border-[#FF7A1A]/35 rounded-full animate-ping" />
                          <Sparkles className="w-10 h-10 text-[#FF7A1A] animate-pulse" />
                          <div className="absolute left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#FF7A1A] to-transparent shadow-[0_0_12px_#FF7A1A] animate-scan" style={{ top: '48%' }} />
                        </div>
                        <h3 className="text-xs font-bold text-white tracking-widest uppercase font-sans">款式智慧解构: 神经特征计算中</h3>
                        <p className="text-[10px] text-orange-100/70 mt-2 font-mono max-w-xs leading-relaxed">
                          正激活多模态神经网络精确测量美甲底色冷暖度，识别层晕梯度与微闪颗粒比率，融合骨架透视配比...
                        </p>
                        <div className="mt-4 w-40 h-1 bg-[#222222] rounded-full overflow-hidden">
                          <div className="w-[78%] h-full bg-[#FF7A1A] animate-progress" />
                        </div>
                      </div>
                    )}

                    <div className="w-20 h-20 bg-organic-light rounded-full flex items-center justify-center shrink-0 border border-[#EEEEEE]">
                      <UploadCloud className="w-10 h-10 text-organic-primary animate-bounce" />
                    </div>

                    <div className="text-center max-w-sm px-2">
                      <h3 className="text-sm font-bold text-organic-dark font-sans">导入美甲图，AI 拟真打样</h3>
                      <p className="text-xs text-organic-muted mt-2 leading-relaxed">
                        在小红书、微博或朋友圈看到心仪的款式图，均可在此导入。系统将智能提取该图片的底色、渐变特质及高光，实时应用到您的指缝中。
                      </p>
                    </div>

                    {customNailRefImg ? (
                      <div className="w-full max-w-xs flex flex-col items-center gap-3">
                        <div className="relative w-40 aspect-square rounded-2xl border-4 border-white shadow-md overflow-hidden bg-white">
                          <img referrerPolicy="no-referrer" src={customNailRefImg} alt="custom reference review" className="w-full h-full object-cover" />
                          <button
                            onClick={() => setCustomNailRefImg(null)}
                            className="absolute top-1.5 right-1.5 p-1 bg-black/60 rounded-full text-white hover:bg-black/80 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="w-full rounded-2xl border border-[#FFD100] bg-[#FFF8D8] px-3 py-2 text-center">
                          <span className="block text-xs text-[#1A1A1A] font-black">上传成功，已提取参考图美甲纹理</span>
                          <span className="block text-[10px] text-[#666666] font-bold mt-0.5">系统会自动跳转到该款式的试戴页</span>
                        </div>

                        <button
                          onClick={() => continueToHandSelection()}
                          className="w-full mt-4 py-3 bg-organic-primary hover:bg-[#FFCC00] text-[#1A1A1A] rounded-xl font-bold text-xs transition-all shadow-sm"
                        >
                          继续进入该款式试戴
                        </button>
                      </div>
                    ) : (
                      <div className="w-full max-w-xs">
                        <button
                          onClick={() => refUploadInput.current?.click()}
                          className="w-full py-8 border-2 border-dashed border-[#EEEEEE] hover:border-[#FFD100] bg-white hover:bg-organic-light rounded-2xl flex flex-col items-center justify-center gap-3 text-organic-muted transition-all shrink-0 cursor-pointer"
                        >
                          <ImageIcon className="w-8 h-8 text-[#FF7A1A]" />
                          <span className="text-xs font-bold text-organic-dark">点击选择美甲图片</span>
                          <span className="text-[10px] text-organic-muted">支持 JPG, PNG, WebP 格式</span>
                        </button>

                        <input 
                          type="file" 
                          ref={refUploadInput}
                          onChange={handleRefImageUpload}
                          accept="image/*"
                          className="hidden"
                        />
                      </div>
                    )}
                  </motion.div>
                )}

                {/* SCREEN 4: CHOOSE TAGS CONFIG (C: RANDOM INSPIRATION) */}
                {currentScreen === 'choose-tags' && (
                  <motion.div 
                    key="choose-tags"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-5 flex flex-col gap-6"
                  >
                    <div>
                      <h3 className="text-xs font-bold text-organic-dark tracking-wide uppercase">您期待哪种风格美甲？</h3>
                      <p className="text-[11px] text-organic-muted mt-1 leading-relaxed">系统将结合手型骨骼长短推荐最显肤白、最温和衬指节的系列美感标签</p>
                    </div>

                    {/* Tags panel */}
                    <div className="flex flex-wrap gap-2.5 py-1">
                      {RANDOM_PREFERENCES.map(pref => {
                        const isChecked = selectedPrefId === pref.id;
                        return (
                          <button
                            key={pref.id}
                            onClick={() => setSelectedPrefId(pref.id)}
                            className={`px-4 py-3 text-xs font-bold rounded-2xl border transition-all ${
                              isChecked 
                              ? 'bg-organic-light border-[#FFD100] text-[#222222] shadow-sm scale-[1.02]' 
                              : 'bg-white border-[#EEEEEE] text-organic-text hover:border-organic-primary'
                            }`}
                          >
                            {pref.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Show matching models if selected */}
                    {selectedPrefId && (
                      <div className="flex flex-col gap-3 mt-2">
                        <h4 className="text-[10px] font-bold text-organic-muted tracking-wider uppercase">为您专属智能筛选的潮流设计:</h4>
                        <div className="flex flex-col gap-3">
                          {tagCandidates.map(s => (
                            <div
                              key={s.id}
                              onClick={() => {
                                setSelectedStyle(s);
                                setCurrentScreen('camera');
                              }}
                              className="p-3 bg-white hover:bg-organic-light border border-[#EEEEEE] rounded-xl flex items-center gap-3 cursor-pointer hover:border-[#FFD100] transition-all shadow-sm"
                            >
                              <div className="w-12 h-12 rounded-lg shrink-0 bg-cover bg-center" style={getStyleVisualStyle(s)} />
                              <div className="flex-1 min-w-0">
                                <h4 className="text-xs font-bold text-organic-dark truncate">{displayStyleName(s.name)}</h4>
                                <p className="text-[10px] text-organic-muted truncate mt-0.5 font-medium">{s.description}</p>
                              </div>
                              <ChevronRight className="w-4 h-4 text-[#EEEEEE] shrink-0" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* SCREEN 5: CAMERA SNAPPING / ALBUM SELECTION */}
                {currentScreen === 'camera' && (
                  <motion.div 
                    key="camera"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col"
                  >
                    <CameraUploader
                      onImageReady={handleHandImageSelected}
                      onCancel={() => handleResetApp()}
                    />
                  </motion.div>
                )}

                {/* SCREEN 6: SELECT PAST HAND */}
                {currentScreen === 'select-hand' && (
                  <motion.div 
                    key="select-hand"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col p-4"
                  >
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-bold text-[#1A1A1A]">选择要试戴的手型</h2>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Take new photo option */}
                      <button 
                        onClick={() => setCurrentScreen('camera')}
                        className="bg-[#F7F7F7] border-2 border-dashed border-[#FFD100]/30 rounded-2xl flex flex-col items-center justify-center p-6 hover:border-[#FFD100] hover:bg-[#F7F7F7] transition-colors cursor-pointer aspect-[3/4]"
                      >
                        <Camera className="w-8 h-8 text-[#222222] mb-2" />
                        <span className="text-xs font-bold text-[#222222]">重新拍摄手部</span>
                      </button>

                      {/* History hands */}
                      {historyHands.map(hand => (
                        <button
                          key={hand.id}
                          onClick={() => useHistoryHandForTryon(hand)}
                          className="relative rounded-2xl overflow-hidden border-2 border-transparent hover:border-[#FFD100] focus:border-[#FFD100] transition-colors cursor-pointer aspect-[3/4] group"
                        >
                          <img referrerPolicy="no-referrer" src={hand.image} alt="历史手型" className="w-full h-full object-cover" />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2 text-left">
                            <span className="text-[10px] text-white font-mono">{hand.uploadTime.split(' ')[0]}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* GLOBAL LOADING / GENERATING OVERLAY */}
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-[#F7F7F7]/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-6 text-center select-none">
                    <div className="w-full max-w-[300px] bg-white rounded-[24px] border border-[#EEEEEE] shadow-[0_4px_12px_rgba(0,0,0,0.06)] p-6 flex flex-col items-center">
                      <div className="w-20 h-20 mb-5 rounded-full bg-[#FFF4BF] flex items-center justify-center relative">
                        <div className="absolute inset-0 rounded-full border border-[#FFD100] animate-ping" />
                        <Sparkles className="w-10 h-10 text-[#1A1A1A] animate-pulse stroke-[1.8]" />
                      </div>
                      
                      <h3 className="text-[16px] font-black text-[#1A1A1A] font-sans">正在识别手部区域</h3>
                      <p className="text-[12px] text-[#666666] mt-2 max-w-xs leading-relaxed font-sans">
                        正在识别指甲位置，并分析手型特征，为 {displayStyleName(selectedStyle?.name) || '指定款式'} 匹配试戴效果。
                      </p>
                      
                      <div className="mt-5 w-full h-2 bg-[#F7F7F7] rounded-full overflow-hidden relative">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: "100%" }}
                          transition={{ duration: 2.1, ease: "easeInOut" }}
                          className="h-full bg-gradient-to-r from-[#FFD100] to-[#FFE879]" 
                        />
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 w-full">
                        {['手部区域', '指甲位置', '手型特征'].map((step) => (
                          <span key={step} className="bg-[#FFF4BF] rounded-full py-1 text-[10px] font-black text-[#1A1A1A]">{step}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* SCREEN 8: SYSTEM GENERATION / ACTIVE DYNAMIC TRYON SLIDERS PANEL */}
                {currentScreen === 'tryon' && (
                  <motion.div 
                    key="tryon"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col h-full bg-[#F7F7F7]"
                  >
                    {/* Superimposed Hand & Nails Area with CSS tone filter mapping */}
                    <div className="flex-1 relative bg-[#F7F7F7] overflow-hidden flex items-center justify-center min-h-[300px] p-3">
                      {/* Before/After button absolute overlay */}
                      <div className="absolute top-4 left-4 z-20">
                        <button
                          onMouseDown={() => setShowBefore(true)}
                          onMouseUp={() => setShowBefore(false)}
                          onMouseLeave={() => setShowBefore(false)}
                          onTouchStart={() => setShowBefore(true)}
                          onTouchEnd={() => setShowBefore(false)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1A1A]/80 hover:bg-[#1A1A1A] backdrop-blur-md rounded-full text-[11px] text-white font-bold shadow-md border border-white/10 select-none active:scale-95 transition-all cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#FF7A1A]" />
                          <span>按住查看款式图</span>
                        </button>
                      </div>

                      {/* Camera retake shortcut */}
                      <div className="absolute top-4 right-4 z-20">
                        <button
                          onClick={handleRetakeHand}
                          className="p-2 bg-[#1A1A1A]/80 hover:bg-[#1A1A1A] backdrop-blur-md rounded-full text-white shadow-md border border-white/10 select-none cursor-pointer"
                          title="重新拍摄"
                        >
                          <RefreshCw className="w-4 h-4 text-[#FF7A1A]" />
                        </button>
                      </div>

                      <div 
                        className="relative w-full aspect-[3/4] max-h-[440px] select-none rounded-[20px] overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.08)] bg-white"
                        style={{ filter: applyHandSceneFilters(renderOpts) }}
                      >
                        <img 
                          ref={containerRef}
                          referrerPolicy="no-referrer"
                          src={capturedHand || ''} 
                          alt="tryon background hand" 
                          className="w-full h-full object-cover select-none"
                          onLoad={(event) => {
                            handImageElementRef.current = event.currentTarget;
                            requestAnimationFrame(() => handleRenderCanvas());
                            window.setTimeout(() => handleRenderCanvas(), 120);
                          }}
                        />
                        <canvas 
                          ref={tryonCanvasRef}
                          className="absolute inset-0 z-10 w-full h-full pointer-events-none opacity-100"
                        />
                        {aiTryonImage && !showBefore && (
                          <img
                            referrerPolicy="no-referrer"
                            src={aiTryonImage}
                            alt="AI 生成美甲试戴效果"
                            className="absolute inset-0 z-20 w-full h-full object-cover"
                          />
                        )}
                        {isSynthesizing && !aiTryonImage && !showBefore && (
                          <div className="absolute inset-x-4 bottom-4 z-20 rounded-2xl bg-[#1A1A1A]/80 text-white px-4 py-3 shadow-lg backdrop-blur-md">
                            <div className="flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-[#FFD100] animate-pulse" />
                              <span className="text-xs font-black">Gemini 正在生成真实试戴图</span>
                            </div>
                          </div>
                        )}
                        {showBefore && selectedStyle && (
                          <div className="absolute inset-0 z-30 bg-white flex items-center justify-center">
                            {selectedStyle.image ? (
                              <img
                                referrerPolicy="no-referrer"
                                src={selectedStyle.image}
                                alt="美甲款式原图"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full" style={getStyleVisualStyle(selectedStyle)} />
                            )}
                            <div className="absolute left-4 bottom-4 bg-[#1A1A1A]/80 text-white text-[11px] font-black px-3 py-1.5 rounded-full border border-white/15">
                              当前美甲款式原图
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Dynamic Sliders and Scene controller layout */}
                    <div className="bg-white rounded-t-[28px] px-5 py-4 flex flex-col shrink-0 gap-4 relative z-10 shadow-[0_-6px_18px_rgba(0,0,0,0.06)]">
                      
                      {/* Parameter sliders: Active model title */}
                      <div className="flex flex-col gap-2 bg-white p-3 rounded-[18px] border border-[#EEEEEE] shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="text-[11px] text-[#666666] font-bold">当前配戴款式</span>
                            <h3 className="text-xs font-bold text-organic-dark line-clamp-1">{displayStyleName(selectedStyle?.name)}</h3>
                          </div>
                          <button 
                            onClick={() => setCurrentScreen('trend-list')}
                            className="text-xs text-[#1A1A1A] font-black px-3 py-1 rounded-full border border-[#FFD100] bg-[#FFF4BF] cursor-pointer"
                          >
                            更换美甲款
                          </button>
                        </div>
                      </div>

                      {selectedStyle?.surchargeItems?.some(item => item.detected) && (
                        <div className="flex flex-col gap-2.5 bg-[#FFF8E6] border border-[#FFD100]/70 rounded-[18px] p-3 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-[#FF7A1A] shrink-0" />
                            <span className="text-[12px] font-black text-[#1A1A1A]">可能加价项目</span>
                          </div>

                          <div className="flex flex-col gap-2">
                            {selectedStyle.surchargeItems
                              .filter(item => item.detected)
                              .map((item) => {
                                const config = SURCHARGE_CONFIG[item.type];
                                if (!config) return null;
                                return (
                                  <div key={item.type} className="bg-white rounded-2xl border border-[#FFE2A8] p-3 flex flex-col gap-2">
                                    <div className="flex items-start gap-2">
                                      <AlertTriangle className="w-3.5 h-3.5 text-[#FF7A1A] mt-0.5 shrink-0" />
                                      <div className="min-w-0">
                                        <h4 className="text-[12px] font-black text-[#1A1A1A]">识别到【{config.name}】</h4>
                                        <p className="text-[10px] text-[#666666] font-bold mt-0.5">该工艺在部分门店可能需要额外收费。</p>
                                        <p className="text-[10px] text-[#1A1A1A] font-black mt-0.5">预计加价：10-20元/手</p>
                                      </div>
                                    </div>

                                    <div className="bg-[#F7F7F7] rounded-xl px-3 py-2">
                                      <p className="text-[10px] text-[#666666] font-bold">降低价格建议：</p>
                                      <p className="text-[10px] text-[#1A1A1A] font-black mt-0.5">{config.suggestion}</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                      {config.alternatives.map((alternative) => {
                                        const key = `${item.type}:${alternative.label}`;
                                        const loading = activeAlternativeKey === key;
                                        return (
                                          <button
                                            key={alternative.label}
                                            onClick={() => handleAlternativeRegenerate(item, alternative)}
                                            disabled={Boolean(activeAlternativeKey)}
                                            className={`py-2 px-2 rounded-xl border text-[10px] font-black flex items-center justify-center gap-1.5 transition-all ${
                                              loading
                                                ? 'bg-[#FFD100] border-[#FFD100] text-[#1A1A1A]'
                                                : 'bg-white border-[#EEEEEE] text-[#1A1A1A] hover:border-[#FFD100]'
                                            } ${activeAlternativeKey && !loading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                                          >
                                            {loading ? <RefreshCw className="w-3 h-3 animate-spin" /> : <span className="w-2 h-2 rounded-full border border-[#999999]" />}
                                            <span>{alternative.label}</span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      )}

                      {/* Double Tabs Adjusters layout: Shape Selection & Scenes Selection */}
                      <div className="flex flex-col gap-3.5">
                        
                        {/* Selector - Nail Shapes */}
                        <div>
                          <span className="text-[12px] text-[#666666] font-bold block mb-2">甲型</span>
                          <div className="grid grid-cols-5 gap-1.5">
                            {(['round', 'square', 'almond', 'coffin', 'stiletto'] as const).map((s) => (
                              <button
                                key={s}
                                onClick={() => setRenderOpts(o => ({ ...o, shape: s }))}
                                className={`py-2 text-[10px] font-bold rounded-xl border transition-colors cursor-pointer ${
                                  renderOpts.shape === s 
                                  ? 'bg-[#FFD100] border-[#FFD100] text-[#1A1A1A] shadow-sm' 
                                  : 'bg-[#FFFFFF] border-[#EEEEEE] text-[#666666] hover:border-[#FFD100]'
                                }`}
                              >
                                {s === 'round' && '圆形'}
                                {s === 'square' && '方圆'}
                                {s === 'almond' && '杏仁'}
                                {s === 'coffin' && '梯形'}
                                {s === 'stiletto' && '尖形'}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Selector - Nail Lengths Slider */}
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[12px] text-[#666666] font-bold">长度</span>
                            <span className="text-[11px] text-[#FF7A1A] font-black">
                              {translateLength(renderOpts.length)}
                            </span>
                          </div>
                          
                          {/* Rich slider layout */}
                          <div className="flex flex-col gap-1 p-2 bg-[#F7F7F7] rounded-xl border border-[#EEEEEE] mt-1 select-none">
                            <input
                              type="range"
                              min="1.0"
                              max="1.7"
                              step="0.05"
                              value={typeof renderOpts.length === 'number' ? renderOpts.length : (renderOpts.length === 'short' ? 1.0 : renderOpts.length === 'long' ? 1.7 : 1.35)}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value);
                                setRenderOpts(o => ({ ...o, length: val }));
                              }}
                              className="w-full h-1.5 bg-[#EEEEEE] rounded-lg appearance-none cursor-pointer accent-[#FFD100]"
                            />
                            
                            {/* Slider range indicators: Short, Standard, Long */}
                            <div className="flex justify-between text-[9px] text-organic-muted px-1 mt-1 font-bold">
                              <span>短甲</span>
                              <span className="text-[#222222] underline decoration-dotted">标准</span>
                              <span>长甲</span>
                            </div>
                          </div>
                        </div>

                        {/* Scene Illumination controller */}
                        <div>
                          <span className="text-[12px] text-[#666666] font-bold block mb-2">光线</span>
                          <div className="grid grid-cols-4 gap-1.5">
                            {(['indoor', 'outdoor', 'sunlight', 'warm'] as const).map((sc) => (
                              <button
                                key={sc}
                                onClick={() => setRenderOpts(o => ({ ...o, scene: sc }))}
                                className={`py-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-[10px] font-bold cursor-pointer ${
                                  renderOpts.scene === sc 
                                  ? 'bg-[#FFD100] border-[#FFD100] text-[#1A1A1A] shadow-sm' 
                                  : 'bg-[#FFFFFF] border-[#EEEEEE] text-[#666666]'
                                }`}
                              >
                                {sc === 'indoor' && (
                                  <>
                                    <Layers className="w-3.5 h-3.5" />
                                    <span>温馨室内</span>
                                  </>
                                )}
                                {sc === 'outdoor' && (
                                  <>
                                    <CloudSun className="w-3.5 h-3.5" />
                                    <span>温煦户外</span>
                                  </>
                                )}
                                {sc === 'sunlight' && (
                                  <>
                                    <Sun className="w-3.5 h-3.5" />
                                    <span>璀璨强光</span>
                                  </>
                                )}
                                {sc === 'warm' && (
                                  <>
                                    <Sunset className="w-3.5 h-3.5" />
                                    <span>微醺酒会</span>
                                  </>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Multi modifiers: Whitening & Daily switches */}
                        <div className="grid grid-cols-2 gap-3 pb-1">
                          {/* Switch: moreWhitening */}
                          <button
                            onClick={() => setRenderOpts(o => ({ ...o, moreWhitening: !o.moreWhitening }))}
                            className={`py-2 text-[11px] font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                              renderOpts.moreWhitening 
                              ? 'bg-[#FFF4BF] border-[#FFD100] text-[#1A1A1A]' 
                              : 'bg-white border-[#EEEEEE] text-[#666666]'
                            }`}
                          >
                            <Smile className="w-4 h-4" />
                            <span>美肤偏亮色 ({renderOpts.moreWhitening ? '已开' : '未开'})</span>
                          </button>

                          {/* Switch: moreDaily */}
                          <button
                            onClick={() => setRenderOpts(o => ({ ...o, moreDaily: !o.moreDaily }))}
                            className={`py-2 text-[11px] font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                              renderOpts.moreDaily 
                              ? 'bg-[#FFF4BF] border-[#FFD100] text-[#1A1A1A]' 
                              : 'bg-white border-[#EEEEEE] text-[#666666]'
                            }`}
                          >
                            <Heart className="w-4 h-4" />
                            <span>温柔低调微闪 ({renderOpts.moreDaily ? '开启' : '关闭'})</span>
                          </button>
                        </div>
                      </div>

                      {/* AI advice quote line if available */}
                      {isSynthesizing ? (
                        <div className="h-5 flex items-center gap-1.5 text-[10px] text-organic-muted font-mono italic">
                          <RefreshCw className="w-3 h-3 animate-spin text-[#222222]" />
                          <span>AI 造型师正在计算折光与甲油物理质感融合...</span>
                        </div>
                      ) : (
                        aiFeedback && (
                          <div className="p-3 bg-organic-light border border-organic-border rounded-xl text-[10px] text-organic-text font-medium flex items-start gap-1.5 leading-relaxed">
                            <Sparkles className="w-3.5 h-3.5 text-[#222222] shrink-0 mt-0.5" />
                            <span>{aiFeedback}</span>
                          </div>
                        )
                      )}

                      {/* Navigation next */}
                      <div className="grid grid-cols-2 gap-3 shrink-0">
                        <button
                          onClick={handleSaveTryonResult}
                          className="py-3.5 border border-[#EEEEEE] bg-white hover:bg-[#F7F7F7] text-[#1A1A1A] font-black text-[13px] rounded-full flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Pocket className="w-4 h-4" />
                          保存试戴图
                        </button>
                        <button
                          onClick={handleTryonNext}
                          className="py-3.5 bg-[#FFD100] hover:bg-[#FFCC00] text-[#1A1A1A] font-black text-[13px] rounded-full flex items-center justify-center gap-1.5 shadow-[0_8px_20px_rgba(255,209,0,0.35)] cursor-pointer"
                        >
                          <span>生成分享卡片</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* SCREEN 9: RESULTS CONFIRM CARD PANEL */}
                {currentScreen === 'confirm' && (
                  <motion.div 
                    key="confirm"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-5 flex flex-col gap-5 items-center justify-center flex-1"
                  >
                    <h3 className="text-sm font-bold text-organic-dark leading-tight font-sans">认证款配戴配方单已就绪</h3>
                    
                    {/* helper rendering canvas */}
                    <div className="w-full max-w-[280px] aspect-[4/6.4] border-4 border-white rounded-[24px] overflow-hidden shadow-lg bg-white relative">
                      <canvas 
                        ref={confirmCanvasRef} 
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="w-full max-w-[280px] flex flex-col gap-2.5 mt-2">
                      <button
                        onClick={handleDownloadCard}
                        className="w-full py-3 bg-[#FFD100] hover:bg-[#FFCC00] text-[#1A1A1A] font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-md shadow-organic-primary/10 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        保存体验报告至手机
                      </button>

                      <button
                        onClick={handleResetApp}
                        className="w-full py-3 bg-white hover:bg-organic-light text-organic-text font-bold text-xs rounded-xl border border-organic-border flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-[#FF7A1A]" />
                        重新试看其它设计
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* SCREEN 10: USER COLLECTION LOG HISTORY */}
                {currentScreen === 'history' && (
                  <motion.div 
                    key="history"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-5 flex flex-col gap-4"
                  >
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold text-organic-muted tracking-wider uppercase">我的个人试戴设计库 ({historyItems.length})</h3>
                      {historyItems.length > 0 && (
                        <button 
                          onClick={() => {
                            if (confirm('确认清空所有历史试戴档案吗？')) {
                              setHistoryItems([]);
                              localStorage.removeItem('nail_tryon_history');
                            }
                          }}
                          className="text-xs text-red-700 font-bold hover:underline"
                        >
                          全部清空
                        </button>
                      )}
                    </div>

                    {historyItems.length > 0 ? (
                      <div className="flex flex-col gap-3.5">
                        {historyItems.map((item) => (
                          <div 
                            key={item.id}
                            className="p-3 bg-white rounded-2xl border border-organic-border flex gap-3 shadow-sm hover:border-[#FFD100] transition-colors"
                          >
                            {/* Left Thumbnail showing final composition */}
                            <div className="w-16 h-20 bg-slate-900 rounded-xl overflow-hidden shrink-0 relative">
                              <img referrerPolicy="no-referrer" src={item.renderedImage} alt={item.styleName} className="w-full h-full object-cover" />
                            </div>

                            {/* Right metadata and buttons */}
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <h4 className="text-xs font-bold text-organic-dark line-clamp-1">{displayStyleName(item.styleName)}</h4>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  <span className="text-[9px] bg-[#F7F7F7] text-organic-primary px-1.5 py-0.5 rounded font-bold">
                                    {translateShape(item.shape).split(' (')[0]}
                                  </span>
                                  <span className="text-[9px] bg-[#F7F7F7] text-[#FF7A1A] px-1.5 py-0.5 rounded font-bold">
                                    {translateLength(item.length).split(' (')[0]}
                                  </span>
                                </div>
                              </div>

                              <div className="flex justify-between items-center mt-2">
                                <span className="text-[10px] text-organic-muted font-mono">{item.timestamp}</span>
                                <div className="flex gap-1.5">
                                  <button
                                    onClick={() => {
                                      // Reload historical layout indices
                                      setCapturedHand(item.handImage);
                                      const selected = TREND_STYLES.find(s => s.name === item.styleName) || {
                                        id: 'custom-ref-style',
                                        name: item.styleName,
                                        category: '我的自选',
                                        image: '',
                                        tags: ['历史重温'],
                                        rating: 5.0,
                                        description: '重新回顾此款试戴设计效果。',
                                        colors: ['#ffccd5'],
                                        isCustomUploaded: true
                                      };
                                      setSelectedStyle(selected);
                                      setRenderOpts(o => ({
                                        ...o,
                                        shape: item.shape,
                                        length: item.length,
                                        scene: item.scene
                                      }));
                                      setCurrentScreen('tryon');
                                    }}
                                    className="text-[9px] font-bold bg-[#F7F7F7] hover:bg-organic-light text-organic-primary px-2.5 py-1 rounded-md transition-colors border border-organic-border"
                                  >
                                    再次调配
                                  </button>
                                  <button
                                    onClick={(e) => deleteHistoryItem(item.id, e)}
                                    className="p-1 text-organic-muted hover:text-red-700 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-12 flex flex-col items-center justify-center text-center">
                        <Pocket className="w-12 h-12 text-[#EEEEEE] mb-2 stroke-[1.5]" />
                        <p className="text-xs text-[#666666] font-bold">暂无试戴记录</p>
                        <p className="text-[10px] text-organic-muted mt-1 max-w-xs leading-relaxed font-semibold">
                          快去物理设计库试戴心仪的设计方案，并保存至个人配戴档案吧！
                        </p>
                        <button
                          onClick={() => setCurrentScreen('home')}
                          className="mt-4 px-4 py-2 bg-white text-organic-text text-xs font-bold rounded-lg hover:bg-organic-light border border-organic-border transition-colors cursor-pointer"
                        >
                          立即探索灵感 →
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* SCREEN 12: REALTIME CHAT DIALOGUE / 商家效果对版在线咨询 */}
                {currentScreen === 'chat' && (
                  <motion.div
                    key="chat"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col flex-1 h-full select-none bg-[#F7F7F7] relative overflow-hidden"
                  >
                    {/* Active Shop Information Header */}
                    <div className="px-4 py-3 bg-white border-b border-[#EEEEEE] flex items-center justify-between shrink-0 shadow-3xs z-10">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full overflow-hidden border border-[#EEEEEE]">
                          <img 
                            referrerPolicy="no-referrer" 
                            src={chatActiveShop?.image || 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=300'} 
                            alt="Shop Avatar" 
                            className="w-full h-full object-cover" 
                          />
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-[#1A1A1A] truncate max-w-[190px]">
                            {chatActiveShop?.name || 'Molly Nail 极客美甲工作室'}
                          </h4>
                          <span className="text-[8px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-black border border-emerald-100 mt-0.5 inline-block">
                            ● 在线对版客服
                          </span>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <span className="text-xs text-amber-500 font-extrabold flex items-center gap-0.5 justify-end">
                          ★ {chatActiveShop?.rating || '4.9'}
                        </span>
                        <span className="text-[9px] text-stone-400 font-bold block">
                          距离您 {chatActiveShop?.distance || '150m'}
                        </span>
                      </div>
                    </div>

                    {/* Conversation area (Messages list) */}
                    <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3.5 scrollbar-hide pb-20">
                      {chatMessages.map((msg) => {
                        const isShop = msg.sender === 'shop';
                        return (
                          <div 
                            key={msg.id} 
                            className={`flex gap-2.5 max-w-[85%] ${isShop ? 'self-start' : 'self-end flex-row-reverse'}`}
                          >
                            {/* Avatar */}
                            {isShop ? (
                              <div className="w-8 h-8 rounded-full overflow-hidden border border-[#EEEEEE] shrink-0">
                                <img 
                                  referrerPolicy="no-referrer" 
                                  src={chatActiveShop?.image || 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=300'} 
                                  alt="shop" 
                                  className="w-full h-full object-cover" 
                                />
                              </div>
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-[#FFD100] text-[#1A1A1A] flex items-center justify-center font-black text-[10px] shrink-0">
                                Me
                              </div>
                            )}

                            {/* Message Bubble */}
                            <div className="flex flex-col gap-0.5">
                              <div 
                                className={`p-3 rounded-2xl border text-xs font-bold leading-relaxed shadow-3xs ${
                                  isShop 
                                  ? 'bg-white border-[#EEEEEE] text-[#1A1A1A] rounded-tl-xs' 
                                  : 'bg-[#FFD100] border-[#FFD100] text-[#1A1A1A] rounded-tr-xs'
                                }`}
                              >
                                {msg.text && <p className="whitespace-pre-line">{msg.text}</p>}
                                
                                {msg.image && (
                                  <div className="mt-1.5 rounded-xl overflow-hidden border border-[#EEEEEE]/30 max-w-[180px] bg-slate-900 shadow-2xs">
                                    <img referrerPolicy="no-referrer" src={msg.image} alt="Sent tryon template" className="w-[180px] hover:opacity-90 object-cover" />
                                    {msg.styleName && (
                                      <div className="bg-black/40 backdrop-blur-xs p-1.5 text-center">
                                        <p className="text-[10px] font-black text-white truncate">款式: {displayStyleName(msg.styleName)}</p>
                                        <span className="text-[8px] text-white/80 font-mono block">3D姿标精细对版</span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                              <span className="text-[8px] text-stone-400 font-mono mt-0.5 self-start px-0.5">
                                {msg.timestamp}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Bottom Input Area container with Floating "历史生成款式 💅" Tool */}
                    <div className="absolute bottom-0 left-0 right-0 bg-[#F7F7F7] p-3 border-t border-[#EEEEEE] flex flex-col gap-2 z-20 shadow-[0_-4px_15px_rgba(0,0,0,0.04)]">
                      {/* 1. Historically Generated Styles selector row */}
                      <div className="relative">
                        <div className="flex justify-between items-center px-1">
                          <button
                            onClick={() => setIsHistorySelectOpenInChat(!isHistorySelectOpenInChat)}
                            className="h-7 px-3 bg-white hover:bg-[#F7F7F7] border border-[#FF7A1A] text-[#1A1A1A] text-[10px] font-black rounded-lg shadow-3xs flex items-center gap-1 cursor-pointer transition-all active:scale-98"
                          >
                            <Sparkles className="w-3 h-3 text-[#FF7A1A] animate-pulse" />
                            <span>历史生成款式 💅</span>
                            <span className="text-[8px] text-[#999999] font-medium">({historyItems.length})</span>
                          </button>
                        </div>

                        {/* History Tray overlay */}
                        {isHistorySelectOpenInChat && (
                          <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-[#EEEEEE] rounded-xl shadow-lg p-3 z-30 max-h-[170px] overflow-y-auto scrollbar-hide flex flex-col gap-2">
                            <div className="flex justify-between items-center border-b border-[#EEEEEE]/50 pb-1.5">
                              <span className="text-[9px] text-[#222222] font-black">选择要咨询的3D试戴返图给商家 :</span>
                              <button 
                                onClick={() => setIsHistorySelectOpenInChat(false)}
                                className="text-[#999999] font-extrabold text-[10px] hover:text-[#1A1A1A]"
                              >
                                ✕
                              </button>
                            </div>

                            {historyItems.length > 0 ? (
                              <div className="flex gap-2.5 overflow-x-auto py-1 scrollbar-hide select-none">
                                {historyItems.map((item) => (
                                  <div 
                                    key={item.id}
                                    onClick={() => {
                                      // 1. Send user tryon image
                                      const userMsgId = 'msg-user-item-' + Date.now();
                                      const userMsg = {
                                        id: userMsgId,
                                        sender: 'user',
                                        text: `发给您我之前生成的 ${displayStyleName(item.styleName)} 的对版试戴图，您看看效果可以做吗？`,
                                        image: item.renderedImage,
                                        styleName: item.styleName,
                                        timestamp: '刚刚'
                                      };
                                      setChatMessages(prev => [...prev, userMsg]);
                                      setIsHistorySelectOpenInChat(false);
                                      showToast('试戴效果图已成功发送！');

                                      // 2. Schedule shop's custom auto-reply
                                      setTimeout(() => {
                                        const replies = [
                                          `哇！这款「${displayStyleName(item.styleName)}」做在您的指型上真的太契合了！您的指甲偏${item.shape === 'round' ? '圆润' : '方正'}，建构弧度极佳。我们店里的金牌美甲师完全可以100%为您精细还原！`,
                                          `这款「${displayStyleName(item.styleName)}」非常适合您的肤色！我们这里有正版进口植物凝树脂胶，您可以随时购买我们的「试戴特惠预约套餐」来锁定优惠时段，期待您的到店体验！💅`
                                        ];
                                        const randomReply = replies[Math.floor(Math.random() * replies.length)];
                                        setChatMessages(prev => [...prev, {
                                          id: 'msg-shop-reply-' + Date.now(),
                                          sender: 'shop',
                                          text: randomReply,
                                          timestamp: '刚刚'
                                        }]);
                                      }, 1500);
                                    }}
                                    className="w-16 flex flex-col items-center cursor-pointer shrink-0 group border border-transparent hover:border-[#FFD100] p-1 rounded-lg transition-all"
                                  >
                                    <div className="w-14 h-18 bg-stone-100 rounded-lg overflow-hidden border border-[#EEEEEE]/80 relative shadow-3xs">
                                      <img referrerPolicy="no-referrer" src={item.renderedImage} alt={item.styleName} className="w-full h-full object-cover" />
                                    </div>
                                    <span className="text-[7px] text-[#1A1A1A] font-black truncate w-14 text-center mt-1">
                                      {displayStyleName(item.styleName)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="py-4 text-center">
                                <p className="text-[10px] text-stone-400 font-bold">暂无虚拟试戴保存的效果图 💅</p>
                                <button
                                  onClick={() => {
                                    setCurrentScreen('home');
                                    setIsHistorySelectOpenInChat(false);
                                  }}
                                  className="mt-1.5 px-3 py-1 bg-[#FFD100] text-[#1A1A1A] text-[9px] rounded font-black cursor-pointer hover:bg-[#FFCC00]"
                                >
                                  去试戴一个款式
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* 2. Chat Input and Send Button Form */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!chatInputValue.trim()) return;

                          const textToSend = chatInputValue;
                          const userMsg = {
                            id: 'msg-user-text-' + Date.now(),
                            sender: 'user',
                            text: textToSend,
                            timestamp: '刚刚'
                          };
                          setChatMessages(prev => [...prev, userMsg]);
                          setChatInputValue('');

                          // Schedule basic automated text reply
                          setTimeout(() => {
                            setChatMessages(prev => [...prev, {
                              id: 'msg-shop-text-reply-' + Date.now(),
                              sender: 'shop',
                              text: `收到！主理人与值班金牌美甲师正在为您评估还原工艺。您可以一键预订特惠团购套餐并随时到店体验哦。请问需要为您预留今日黄金时段吗？🌸`,
                              timestamp: '刚刚'
                            }]);
                          }, 1200);
                        }}
                        className="flex gap-2 items-center"
                      >
                        <input
                          type="text"
                          value={chatInputValue}
                          onChange={(e) => setChatInputValue(e.target.value)}
                          placeholder="给店家发送您的专属诉求吧..."
                          className="flex-1 h-9 px-3 bg-white border border-[#EEEEEE] rounded-xl text-[10px] font-bold text-[#1A1A1A] placeholder-stone-400 focus:outline-none focus:border-[#FFD100]"
                        />
                        <button
                          type="submit"
                          className="w-9 h-9 bg-[#FFD100] hover:bg-[#FFCC00] rounded-xl flex items-center justify-center text-[#1A1A1A] cursor-pointer active:scale-95 transition-transform shrink-0"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </div>
                  </motion.div>
                )}

                {/* SCREEN 11: STYLE DETAIL VIEW / 款式详情介绍 */}
                {currentScreen === 'style-details' && selectedStyle && (
                  <motion.div 
                    key="style-details"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="p-5 flex flex-col gap-5 flex-1 overflow-y-auto scrollbar-hide select-none bg-[#F7F7F7]"
                  >
                    {/* 1. Large Aesthetic Render Card (Simulating high-end gel finish) */}
                    <div className="relative h-44 w-full rounded-2xl overflow-hidden shadow-md border border-[#EEEEEE] shrink-0 bg-cover bg-center"
                      style={getStyleVisualStyle(selectedStyle)}
                    >
                      {/* Gloss coat shimmer layers */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-black/10 via-white/10 to-white/35 mix-blend-overlay" />
                      <div className="absolute top-2 left-6 w-3/4 h-12 bg-white/20 blur-lg rounded-full -rotate-12 pointer-events-none opacity-85 animate-pulse" />
                      <div className="absolute -bottom-10 -right-10 w-36 h-36 bg-[#F7F7F7]/10 rounded-full blur-xl pointer-events-none" />

                      {/* Glossy Sphere Preview */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="relative w-24 h-24 rounded-full border-2 border-white/20 shadow-lg flex items-center justify-center overflow-hidden transition-transform duration-500 scale-100 hover:scale-105 animate-pulse bg-cover bg-center"
                          style={getStyleVisualStyle(selectedStyle)}
                        >
                          <div className="absolute top-1 right-3 w-4 h-4 bg-white/30 rounded-full blur-[1px]" />
                          <span className="text-[10px] text-white font-extrabold bg-black/30 px-2 py-0.5 rounded-full backdrop-blur-xs">
                            💅 Real render
                          </span>
                        </div>
                      </div>

                      {/* Floating matching percentage badge */}
                      <div className="absolute bottom-3 left-3 bg-white/85 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20 flex items-center gap-1 shadow-sm">
                        <Sparkles className="w-3 h-3 text-[#222222]" />
                        <span className="text-[10px] text-[#222222] font-black">AI 匹配度适合你的款式</span>
                      </div>
                    </div>

                    {/* 2. Textual details introduction */}
                    <div className="bg-white p-4 rounded-2xl border border-[#EEEEEE]/80 flex flex-col gap-3.5 shadow-sm">
                      <div>
                        {/* Rating and category capsule */}
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] bg-[#FFD100]/10 text-[#222222] px-2 py-0.5 rounded font-black tracking-normal border border-[#FFD100]/15">
                            {selectedStyle.category}
                          </span>
                          <div className="flex items-center gap-0.5 text-amber-500 font-bold">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                            <span className="text-[11px] text-[#1A1A1A] font-black">{selectedStyle.rating || '4.9'}分 口碑</span>
                          </div>
                        </div>

                        {/* Title */}
                        <h2 className="text-sm font-black text-[#1A1A1A] mt-1.5 tracking-tight">
                          {displayStyleName(selectedStyle.name)}
                        </h2>
                      </div>
                      
                      {/* Description */}
                      <p className="text-[11px] text-[#222222] leading-relaxed font-semibold bg-[#F7F7F7] p-3 rounded-xl border border-[#EEEEEE]/50">
                        {selectedStyle.description}
                      </p>

                      {/* Style Color swatches */}
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[10px] text-[#999999] font-bold">色别配方 (Color Signature):</span>
                        <div className="flex gap-2">
                          {selectedStyle.colors.map((c, i) => (
                            <div key={i} className="flex items-center gap-1 bg-[#F7F7F7] border border-[#EEEEEE]/50 rounded-lg px-2 py-1 shadow-xs">
                              <div className="w-3.5 h-3.5 rounded-full border border-[#EEEEEE]/80 shadow-xs" style={{ backgroundColor: c }} />
                              <span className="text-[9px] font-mono font-bold text-[#666666]">{c.toUpperCase()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* 3. Suitability suitability style tag badges (款式标签) */}
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[11px] text-[#999999] font-bold px-1 flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-[#222222]" />
                        <span>契合度标签 (Suitability Design Tags):</span>
                      </span>
                      <div className="flex flex-wrap gap-2 px-1">
                        {selectedStyle.tags.map((tag) => (
                          <span 
                            key={tag}
                            className="text-[10px] bg-white border border-[#EEEEEE] text-[#222222] px-3 py-1 rounded-full font-black shadow-xs hover:scale-103 transition-transform"
                          >
                            #{tag}
                          </span>
                        ))}
                        <span className="text-[10px] bg-[#FFD100]/10 border border-[#FFD100]/25 text-[#222222] px-3 py-1 rounded-full font-black shadow-xs">
                          #AI指骨骼匹配
                        </span>
                        <span className="text-[10px] bg-[#FF7A1A]/15 border border-[#FF7A1A]/30 text-[#4A3B2C] px-3 py-1 rounded-full font-black shadow-xs">
                          #高拟真折光
                        </span>
                      </div>
                    </div>

                    {/* 4. Client Review Feedback Photos (评论返图) */}
                    <div className="flex flex-col gap-3">
                      <span className="text-[11px] text-[#999999] font-bold px-1 flex items-center gap-1 justify-between">
                        <div className="flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5 text-[#222222]" />
                          <span>实作美甲评论与美甲返图 ({STYLE_REVIEWS[selectedStyle.id]?.length || 1} 条精选):</span>
                        </div>
                        <span className="text-[9px] text-[#222222] font-bold">100% 真实回访</span>
                      </span>

                      <div className="flex flex-col gap-3">
                        {(STYLE_REVIEWS[selectedStyle.id] || [
                          {
                            userName: '爱做指甲的CC💅',
                            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120',
                            rating: 5,
                            comment: '真的超级无敌透亮好看！完全和系统里的AI试戴预测图没有两样，非常适合日常和职场。强烈安利大家点击试戴看看！',
                            date: '2026-05-29',
                            photoUrl: 'https://images.unsplash.com/photo-1604654894610-df490651e18c?auto=format&fit=crop&q=80&w=350'
                          }
                        ]).map((review, idx) => (
                          <div key={idx} className="bg-white p-3.5 rounded-2xl border border-[#EEEEEE] flex flex-col gap-3 shadow-xs">
                            {/* User Header */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full overflow-hidden border border-[#EEEEEE]/80 shrink-0">
                                  <img referrerPolicy="no-referrer" src={review.avatar} alt="User avatar" className="w-full h-full object-cover" />
                                </div>
                                <div>
                                  <p className="text-[10px] font-black text-[#1A1A1A]">{review.userName}</p>
                                  <p className="text-[8px] text-[#999999] font-medium font-sans">{review.date}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-0.5 text-amber-500 text-[10px] font-bold">
                                {Array.from({ length: Math.floor(review.rating) }).map((_, i) => (
                                  <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-500" />
                                ))}
                                <span>{review.rating}</span>
                              </div>
                            </div>

                            {/* Comment */}
                            <p className="text-[10px] text-[#222222] leading-relaxed font-bold">
                              {review.comment}
                            </p>

                            {/* 返图 Return photo of hand manicures */}
                            <div className="relative w-28 h-36 rounded-xl overflow-hidden border border-[#EEEEEE] shadow-sm bg-stone-100 shrink-0 mt-0.5 hover:scale-102 transition-transform cursor-pointer">
                              <img 
                                referrerPolicy="no-referrer" 
                                src={review.photoUrl} 
                                alt="美甲实作返图" 
                                className="w-full h-full object-cover" 
                              />
                              <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/10 text-[8px] font-bold text-white tracking-wide">
                                💅 实做返图
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Bottom Sticky Action CTA buttons */}
                    <div className="sticky bottom-0 pt-2 pb-2 bg-[#F7F7F7]/90 backdrop-blur-md border-t border-[#EEEEEE]/60 mt-3 grid grid-cols-2 gap-2 select-none z-10 shadow-[0_-5px_15px_-5px_rgba(0,0,0,0.05)]">
                      <button
                        onClick={() => {
                          showToast(`正在准备 AI 款式提取 -「${displayStyleName(selectedStyle.name)}」`);
                          continueToHandSelection();
                        }}
                        className="py-3 h-12 bg-[#FFD100] hover:bg-[#FFCC00] text-[#1A1A1A] opacity-95 hover:opacity-100 text-xs font-black rounded-full text-center shadow-md shadow-[#FFD100]/25 flex items-center justify-center gap-1 active:scale-[0.98] transition-all cursor-pointer border border-[#FFCC00] relative overflow-hidden"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#1A1A1A] animate-pulse" />
                        <span>虚拟试戴 💅</span>
                      </button>

                      <button
                        onClick={() => {
                          const customCampaign = {
                            id: `cam-${selectedStyle.id}`,
                            shopName: '「五道口 Nail Studio 本部」',
                            distance: '200m',
                            rating: '4.9',
                            offer: `${displayStyleName(selectedStyle.name)} 独家限量及店面对版实作`,
                            price: '¥148',
                            openSlots: '今日、明日均有可预约时段',
                            styleId: selectedStyle.id,
                            styleName: selectedStyle.name
                          };
                          setBookingModalCampaign(customCampaign);
                          setBookingModalTime('14:30');
                          showToast(`已同步定制「${displayStyleName(selectedStyle.name)}」专属预约特惠券！`);
                        }}
                        className="py-3 h-12 bg-[#FF7A1A] hover:bg-[#FFB000] text-[#2D2825] text-xs font-black rounded-xl text-center shadow-md flex items-center justify-center gap-1 active:scale-[0.98] transition-all cursor-pointer border border-transparent relative overflow-hidden"
                      >
                        <Calendar className="w-3.5 h-3.5 text-[#2D2825]" />
                        <span>预约美甲</span>
                      </button>
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

          </MobileFrame>
        </div>

        {/* PANEL 3: RIGHT PANEL (Desktop only layout) */}
        <div id="layout_right_panel" className="hidden lg:flex w-[290px] h-full flex-col justify-between bg-[#FFFFFF]/85 backdrop-blur-md rounded-[32px] border border-[#EEEEEE] p-6 shadow-sm overflow-y-auto scrollbar-hide shrink-0">
          <div className="flex flex-col gap-5 flex-1 justify-between">
            {/* Swatch Closeup Section */}
            <div className="flex flex-col gap-4">
              <span className="text-[10px] text-[#999999] font-bold tracking-wider uppercase">色泽打样特写 (Swatch Proof)</span>
              {selectedStyle ? (
                <div className="bg-[#F7F7F7] border border-[#EEEEEE] rounded-2xl p-4 shadow-inner flex flex-col gap-3">
                  {/* Swatch Material Sphere */}
                  <div className="relative w-16 h-16 rounded-full self-center flex items-center justify-center overflow-hidden border border-[#EEEEEE] shadow-md transition-transform duration-500 scale-105 bg-cover bg-center" style={getStyleVisualStyle(selectedStyle)}>
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/35" />
                    <div className="absolute top-1 right-2 w-3 h-3 bg-white/20 rounded-full blur-[1px]" />
                  </div>
                  <div className="text-center">
                    <h3 className="text-xs font-bold text-[#1A1A1A] line-clamp-1">{displayStyleName(selectedStyle.name)}</h3>
                    <span className="text-[8px] bg-white border border-[#EEEEEE]/60 text-[#222222] px-2 py-0.5 rounded-full font-bold mt-1 inline-block">{selectedStyle.category}</span>
                  </div>
                  <p className="text-[10px] text-[#666666] leading-relaxed text-center font-medium font-sans mt-0.5">{selectedStyle.description}</p>
                </div>
              ) : (
                <div className="bg-[#F7F7F7] border border-dashed border-[#EEEEEE] rounded-2xl p-5 text-center">
                  <div className="w-10 h-10 rounded-full bg-white border border-[#EEEEEE] flex items-center justify-center mx-auto mb-2 text-[#999999] tracking-tighter shadow-sm font-mono text-[9px]">Palette</div>
                  <h3 className="text-xs font-bold text-[#666666]">未选定定制设计款</h3>
                  <p className="text-[10px] text-[#999999] leading-relaxed mt-1">请在中心模拟器中点击心仪的指尖彩胶系列以解构细节微闪和渲染参数。</p>
                </div>
              )}
            </div>

            {/* Swatches Selector Swinger */}
            <div className="flex flex-col gap-3 mt-2 flex-1">
              <span className="text-[10px] text-[#999999] font-bold tracking-wider uppercase">快速美甲仓试件 (Fast Swatches)</span>
              <div className="flex flex-col gap-2 overflow-y-auto max-h-[300px] pr-1 scrollbar-hide py-1">
                {TREND_STYLES.map(s => {
                  const isSelected = selectedStyle?.id === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => {
                        handleStartTryon(s);
                      }}
                      className={`w-full p-2 rounded-xl border flex items-center gap-3 text-left transition-all hover:translate-x-0.5 cursor-pointer ${
                        isSelected 
                        ? 'bg-[#FFD100]/10 border-[#FFD100]' 
                        : 'bg-white border-[#EEEEEE] hover:border-[#FFD100]/50'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg shrink-0 border border-[#EEEEEE]/30 relative overflow-hidden bg-cover bg-center" style={getStyleVisualStyle(s)}>
                        <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-[11px] font-bold truncate text-[#222222]">{displayStyleName(s.name)}</h4>
                        <span className="text-[9px] text-[#999999] block mt-0.5 font-semibold">#{s.category}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="text-[10px] text-[#999999] text-center pt-4 border-t border-[#EEEEEE]/60 font-medium">
            © NailTry AI Bespoke Lab
          </div>
        </div>

      </div>
    </div>
  );
}
