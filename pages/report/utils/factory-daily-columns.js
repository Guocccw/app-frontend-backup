import { merge } from "zrender/lib/core/util";

// 导出常量，默认查询日期
export const MOCK_DEFAULT_DATE = '2026-07-20';

// 全厂生产日报 单层表头配置，无children分组，表头数组
export const FACTORY_DAILY_COLUMNS = [
  { name: 'process', title: '工序', width: 100, align: 'center', merge:true }, // name: 'process' 对应表头name=process
  { name: 'indicator', title: '指标', width: 140, align: 'center' },
  { name: 'dayShift', title: '白班', width: 80, align: 'center' },
  { name: 'middleShift', title: '中班', width: 80, align: 'center' },
  { name: 'nightShift', title: '夜班', width: 80, align: 'center' },
  { name: 'dailyTotal', title: '日累计', width: 90, align: 'center' },
  { name: 'weeklyTotal', title: '周累计', width: 90, align: 'center' },
  { name: 'monthlyTotal', title: '月累计', width: 90, align: 'center' },
  { name: 'yearlyTotal', title: '年累计', width: 90, align: 'center' },
];


