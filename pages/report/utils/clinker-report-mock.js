export function buildClinkerMockRows(query = {}) {
  // 根据 query.timeGrain / startDate / endDate 生成行
  return [
    {
      id: '2026-06-22 00',
      time: '2026-06-22 00',
      output: '120.5',
      hourlyOutput: '340',
      processPower: '2100',
      standardCoal: '95',
      powerPerTon: '38',
      kiln_mainPower: '1800',
      kiln_fan1Power: '900',
      // ... 窑系统、1#煤磨、2#煤磨所有 name 都要有
      kiln_rate: 90,
      mill1_output: '50',
      // ...
    },
    // 可选：底部 白班 / 中班 / 晚班 / 总计 行
  ];
}
