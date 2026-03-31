import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ProductStructureItem } from '../api/type';
/**
 * verify phone number
 */
export const isPhoneNumberValid = (phone: string) => {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
};

/**
 * 是否是股票代码
 * @param query 
 * @returns 
 */
export const isStockCode = (query: string) => {
  return /^\d{6}$/.test(query.trim());
};

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
export const transformMarketShareData = (data: ProductStructureItem[], colors?: string[]) => {
  return data.map((item, index) => ({
    name: item.title,
    value: item.percent,
    fill: colors ? colors[index % colors.length] : undefined, // 添加颜色到数据中
  }));
};
export const formatTime = (timestamp: number) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) {
    return `${diffMins}分钟前`;
  } else if (diffHours < 24) {
    return `${diffHours}小时前`;
  } else if (diffDays < 7) {
    return `${diffDays}天前`;
  } else {
    return date.toLocaleDateString("zh-CN");
  }
};

export const isInMiniProgram = () => {
  const ua = navigator.userAgent.toLowerCase();
  const isInWechat = ua.indexOf('micromessenger') !== -1;
  return isInWechat;
};