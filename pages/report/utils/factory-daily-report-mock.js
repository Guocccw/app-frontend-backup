export const MOCK_DEFAULT_DATE = '2026-07-20';

// 1. 4个工序+内部所有指标
const INDICATOR_GROUPS = [
  {
    process: '石灰石破碎', //id:1
    indicators: [
      '石灰石产量(t)', //id:1-1
      '石灰石小时产量(t/h)', //id:1-2
      '石灰石工序电耗(kWh/t)', //id:1-3
    ],
  },
  {
    process: '原料粉磨',//id:2
    indicators: [
      '原料粉磨量(t)', //id:2-1
      '生料产量(t)', //id:2-2
      '生料工序台时产量(t/h)', //id:2-3
      '生料工序电耗(kWh/t)', //id:2-4
      '生料煤耗量(t)', //id:2-5
    ]
  },
  {
    process: '熟料烧成',//id:3
    indicators: [
      '熟料产量(t)', //id:3-1
      '熟料台时产量(t/h)', //id:3-2
      '熟料工序电耗(kWh/t)', //id:3-3
      '吨熟料耗电量(kWh/t)', //id:3-4
      '余热发电量(MWh)', //id:3-5 
      '煤磨漏耗(t)', //id:3-6
      '煤磨消耗(t)', //id:3-7
      '熟料实物煤耗(kg/t)', //id:3-8
      '熟料标煤耗(kg/t)', //id:3-9
    ],
  },
  {
    process: '水泥磨',//id:4
    indicators: ['水泥产量(t)', '台时产量(t/h)', '工序电耗(kWh/t)'], //id:4-1, id:4-2, id:4-3
  },
];

// 2. 导出生成mock行的函数，接收传入的查询日期date
export function buildFactoryDailyMockRows(date) {
  let groupId = 1;

  //数组.map(每一项单独叫什么 => { 对它做处理 })
  return INDICATOR_GROUPS.map(group => ({
    id: String(groupId++), // 工序编号1/2/3/4
    process: group.process,  // 工序名字：石灰石破碎、原料粉磨...
    date, // 传进来的报表日期
    //indicator：当前循环到的单个指标名称，比如 “石灰石产量 (t)”，索引index=0
    children: group.indicators.map((indicator, index) => ({
      //目的：子项 ID 格式统一为【父工序号 - 自己序号】，树形结构标准写法
      id: `${groupId - 1}-${index + 1}`,
      indicator, // 指标名字：石灰石产量(t)、石灰石小时产量(t/h)、石灰石工序电耗(kWh/t)
      dayShift: 100 + index * 5,
      middleShift: 95 + index * 5,
      nightShift: 98 + index * 5,
      dailyTotal: 293 + index * 15,
      weeklyTotal: 2051 + index * 100,
      monthlyTotal: 8790 + index * 400,
      yearlyTotal: 106470 + index * 5000,
    })),
  }));
  
}
