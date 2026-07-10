const DONUT_LABEL_RICH = {
  title: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 18,
  },
  value: {
    fontSize: 15,
    fontWeight: 'normal',
    color: '#333333',
    lineHeight: 20,
    padding: [4, 0, 0, 0],
  },
};

function buildCenterLabel(centerTitle, centerValue) {
  const lines = [];
  if (centerTitle) {
    lines.push(`{title|${centerTitle}}`);
  }
  if (centerValue != null && centerValue !== '') {
    lines.push(`{value|${centerValue}}`);
  }
  return lines.join('\n');
}

/** 中心 label 使用字符串 formatter，避免 JSON 序列化后函数丢失导致数量不显示 */
function buildCenterLabelOption(centerTitle, centerValue) {
  const centerLabel = buildCenterLabel(centerTitle, centerValue);
  return {
    show: !!centerLabel,
    position: 'center',
    formatter: centerLabel,
    rich: DONUT_LABEL_RICH,
  };
}

/** 中心文案挂第一项，其余扇区关闭 label，避免等分扇区名称覆盖中心 */
function mapDonutSegmentData(segments, centerTitle, centerValue) {
  const centerLabelOption = buildCenterLabelOption(centerTitle, centerValue);

  return segments.map((item, index) => {
    const base = {
      name: item.label || item.name || '',
      value: Number(item.value),
      itemStyle: { color: item.color },
    };

    if (index === 0) {
      return {
        ...base,
        label: centerLabelOption,
        emphasis: {
          label: centerLabelOption,
        },
      };
    }

    return {
      ...base,
      label: { show: false },
      emphasis: {
        label: { show: false },
      },
    };
  });
}

/** 设备驾驶舱运维看板环形图 option */
export function buildEquipmentCockpitDonutOption(segments, options = {}) {
  const {
    centerTitle = '',
    centerValue = null,
    emptyColor = '#eef1f6',
  } = options;
  const validSegments = (segments || []).filter(item => Number(item.value) > 0);
  const centerLabelOption = buildCenterLabelOption(centerTitle, centerValue);

  if (!validSegments.length) {
    return {
      animation: false,
      series: [
        {
          type: 'pie',
          radius: ['62%', '82%'],
          silent: true,
          label: centerLabelOption,
          labelLine: { show: false },
          data: [{ value: 1, itemStyle: { color: emptyColor } }],
        },
      ],
    };
  }

  return {
    animation: false,
    tooltip: {
      show: true,
      trigger: 'item',
      confine: true,
    },
    series: [
      {
        type: 'pie',
        radius: ['62%', '82%'],
        padAngle: 1,
        itemStyle: {
          borderRadius: 0,
          borderColor: '#ffffff',
          borderWidth: 1,
        },
        label: { show: false },
        labelLine: { show: false },
        emphasis: {
          scale: false,
        },
        data: mapDonutSegmentData(validSegments, centerTitle, centerValue),
      },
    ],
  };
}

/** TOP5 进度条宽度：以最大次数为 100% */
export function buildAlarmTop5BarStyle(count, maxCount) {
  const safeMax = Math.max(Number(maxCount) || 0, 1);
  const width = Math.max(8, Math.round((Number(count) / safeMax) * 100));
  return { width: `${width}%` };
}
