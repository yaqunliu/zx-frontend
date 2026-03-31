export const PAGE_SIZE = 20;
export const isPc = window.innerWidth > 768;

export const HISTORY_TYPE = [
  {
    label: '核心摘要',
    value: 'core_summary',
  },
  {
    label: '深度研究',
    value: 'deep_research',
  },
  {
    label: '问答',
    value: 'qa',
  },
  {
    label: '营销机会',
    value: 'marketing_opportunity',
  },
]
export const REPORT_GENERATION_STEPS = {
  'core_summary': ["生成公司信息", "生成行业信息", "生成投资逻辑"],
  'deep_research': [
    "收集基础信息",
    "生成行业分析",
    "生成公司分析",
    "生成投资建议",
    "生成摘要",
  ],
};

export const CHART_COLORS = [
  '#8884d8',
  '#82ca9d',
  '#ffc658',
  '#ff6384',
  '#36a2eb',
  '#9966ff',
  '#ff9f40',
  '#4bc0c0',
  '#ffcd56',
  '#c984eb',
];
export const KEY_INDICATOR_LABELS = {
  gross_profit_margin: '毛利率',
  net_profit_growth: '净利润增长',
  revenue_growth: '营收增长',
  roe: 'ROE',
};
export const COMPANY_VIEW_TITLE_MAP = {
  founded_time: '成立时间',
  listed_time: '上市时间',
};
export const HISTORY_TYPE_MAP = {
  core_summary: 'report',
  deep_research: 'report',
  qa: 'chat',
  marketing_opportunity: 'marketing',
};
export const REPORT_STATUS_MAP = {
  pending: '待生成',
  completed: '已完成',
  failed: '生成失败',
};
export const STATUS_MAP_COLOR = {
  pending: 'text-yellow-500',
  completed: 'text-green-500',
  failed: 'text-red-500',
};
export const MACRO_ENVIRONMENT_LABELS = {
  global_market_trends: '全球市场趋势',
  policy_environment: '政策环境分析',
};
export const MARKET_SCALE_LABELS = {
  global: '全球市场规模',
  china: '中国市场规模',
};
export const INDUSTRY_CHAIN_LABELS = {
  upstream: '上游',
  midstream: '中游',
  downstream: '下游',
};
export const COMPETITION_LANDSCAPE_LABELS = {
  international_giants: '国际巨头',
  domestic_players: '国内主要玩家',
  competition_focus: "竞争焦点分析"
};
export const COMPANY_OVERVIEW_LABELS = {
  founding_time: '成立时间',
  controlling_shareholder: '控股股东',
  listing_location: '上市地点',
  latest_financing: '最新融资',
};
export const RISK_ASSESSMENT_LABELS = {
  '高': 'bg-red-50',
  '中': 'bg-orange-50',
  '低': 'bg-yellow-50',
};
export const MARKETING_OPPORTUNITY_STEPS = [
  '获取信息并识别痛点',
  '匹配痛点库',
  '生成营销报告',
];