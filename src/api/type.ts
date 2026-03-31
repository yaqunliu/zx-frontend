export interface PageParams {
  page: number;
  page_size: number;
}

export interface Message {
  key: string;
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}
export interface WechatPhoneLoginRequest {
  loginCode: string;
  phoneAuthCode: string;
}

export interface WechatPhoneLoginResponse {
  phoneNumber?: string;
  phone?: string;
  mobile?: string;
  [key: string]: any;
}
export interface ErrorResponse {
  ret_code: number;
  code: number;
  message: string;
}
export interface GetHistoryListParams extends PageParams {
  type?: "core_summary" | "deep_research" | "qa" | "marketing_opportunity";
  title?: string;
}
export interface GenerateReportParams {
  stock_code: string;
}

export interface GetStockListParams {
  q: string;
}

export interface CompetitivenessItem {
  title: string;
  description: string[];
  evidence: string[];
  level: string; // 高、中、低
}

export interface OverviewType {
  founded_time: string;
  listed_time: string;
  main_products: string;
}

export interface IndicatorItem {
  year: string;
  evaluation: string;
  company_value: string;
  indicator: string;
  industry_avg: string;
}

export interface PerformanceItem {
  title: string;
  description: string[];
  year: string;
}

export interface ProductStructureItem {
  title: number;
  percent: number;
  year: string;
}

export interface CoreFeaturesItem {
  title: string;
  content: string;
}

export interface ExecutiveItem {
  name: string;
  position: string;
  age: number;
}
export interface IndustryChainType {
  upstream: string;
  midstream: string;
  downstream: string;
}
export interface KeyIndicatorType {
  gross_profit_margin: number; // 毛利率
  net_profit_growth: number; // 净利润增长率
  revenue_growth: number; // 营收增长率
  roe: number; // 净资产收益率
  year: string; // 年份
}
export interface UnifiedHistoryItem {
  messages?: Message[];
  report_id?: string;
  record_id: string;
  title: string;
  created_at: number;
  completed_at: number;
  type: "core_summary" | "deep_research" | "qa" | "marketing_opportunity";
  status: "pending" | "completed" | "failed" | "active";
  question?: string;
  fromType?: "core_summary" | "marketing_opportunity" | "deep_research";
  stock_code?: string;
  stock_name?: string;
}
export interface CooperationCaseItem {
  description: string;
  evaluation: string;
  partner: string;
}
export interface MainBusinessItem {
  number: string;
  description: string;
  name: string;
  evidence: string[];
}
export interface MilestoneItem {
  year: string;
  description: string;
  title: string;
}
export interface CoreStrategyItem {
  title: string;
  description: string;
  tag: string;
  name: string;
  evidence: string;
}
export interface FinancialPerformanceItem {
  title: string;
  financial_number: string;
  financial_description: string;
  evidence: EvidenceItem[];
  financial_indicator: string;
}
export interface EvidenceItem {
  name: string;
  number: string;
  comparison: string;
}
export interface ProductComparisonItem {
  product: string;
  brand: string;
  main_scenarios: string;
  product_score: number;
  price: string;
  brand_score: number;
}
export interface IndustryChainDeepType {
  upstream: string[];
  midstream: string[];
  downstream: string[];
}
export interface MarketScaleType {
  annual_growth: string;
  previous_year_data: string;
  previous_year: string;
  current_year: string;
  current_year_prediction: string;
  future_year: string;
  future_prediction: string;
  data_source: string;
}
export interface InvestmentAdviceType {
  company_controller_advice: {
    cooperation_competition: string;
    industry_insights: string;
  };
  company_value_assessment: string[];
  final_conclusion: string;
  fund_investment_advice: {
    short_term: string;
    long_term: string;
  };
  industry_investment_opportunities: string[];
}
export interface SummaryItem {
  core_conclusion: string;
  final_conclusion: string;
  investment_opportunities: string[];
  risk_challenges: string[];
}
export interface ReferenceItem {
  name: string;
  value: string;
}
export interface PriorityDirectionItem {
  title: string;
  contact_target: string;
  entry_topic: string;
  advantage: string;
}

export interface MarketingSummaryItem {
  precautions: MilestoneItem[];
  priority_direction: PriorityDirectionItem[];
  strategy_advice: string[];
}
export interface MarketingExecutiveLevelOpportunitiesItem {
  background: string;
  entry_logic: string;
  matched_services: string[];
  pain_point_ids: string[];
  reasonability_level: string;
  reasonability_reason: string;
  target_person: string;
  title: string;
}
export interface MarketingCompanyProfileItem {
  company_name: string;
  core_features: CoreFeaturesItem[];
  executives: ExecutiveItem[];
  governance_tags: string[];
  stock_code: string;
}
export interface SendChartMessageParams {
  conversation_id?: string;
  question: string;
  report_id?: string;
}
