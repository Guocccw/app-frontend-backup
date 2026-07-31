/** 水泥报表固定假数据：先写死几行，能显示表格就行 */

const CEMENT_MOCK_ROWS = [
  {
    id: '1',
    time: '2026-06-22 00',
    output: '120',
    hourlyOutput: '340',
    processPower: '2100',
    mill1_output: '80',
    mill1_hourlyOutput: '120',
    mill1_mainPower: '1500',
    mill1_elevatorPower: '200',
    mill1_fanPower: '300',
    mill1_classifierPower: '180',
    mill1_rate: 90,
  },
  {
    id: '2',
    time: '2026-06-22 01',
    output: '121',
    hourlyOutput: '341',
    processPower: '2105',
    mill1_output: '81',
    mill1_hourlyOutput: '121',
    mill1_mainPower: '1510',
    mill1_elevatorPower: '201',
    mill1_fanPower: '301',
    mill1_classifierPower: '181',
    mill1_rate: 91,
  },
  {
    id: '3',
    time: '2026-06-22 02',
    output: '119',
    hourlyOutput: '338',
    processPower: '2098',
    mill1_output: '79',
    mill1_hourlyOutput: '119',
    mill1_mainPower: '1495',
    mill1_elevatorPower: '199',
    mill1_fanPower: '298',
    mill1_classifierPower: '179',
    mill1_rate: 88,
  },
  {
    id: '4',
    time: '白班',
    output: '500',
    hourlyOutput: '320',
    processPower: '2050',
    mill1_output: '350',
    mill1_hourlyOutput: '300',
    mill1_mainPower: '1450',
    mill1_elevatorPower: '195',
    mill1_fanPower: '290',
    mill1_classifierPower: '175',
    mill1_rate: 92,
  },
  {
    id: '5',
    time: '总计',
    output: '1200',
    hourlyOutput: '330',
    processPower: '2080',
    mill1_output: '850',
    mill1_hourlyOutput: '310',
    mill1_mainPower: '1480',
    mill1_elevatorPower: '198',
    mill1_fanPower: '295',
    mill1_classifierPower: '178',
    mill1_rate: 90,
  },
];

/**
 * 页面还是会调用这个函数，但先不管 query，永远返回同一批数据
 */
export function buildCementMockRows() {
  return CEMENT_MOCK_ROWS;
}
