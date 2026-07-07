function splitCssValues(value) {
  const values = String(value || '').trim().split(/\s+/).filter(Boolean);
  if (values.length <= 1) {
    return [values[0], values[0]];
  }
  return [values[0], values[1]];
}

function isZeroCssValue(value) {
  return !value || value === '0' || value === '0px' || value === '0rpx';
}

function prefixSelector(selector, prefix) {
  if (!prefix) return selector;
  return selector
    .split(',')
    .map(item => `${prefix} ${item.trim()}`)
    .join(', ');
}

/** 按 uni-app 编译平台返回 flex-gap PostCSS 插件参数 */
export function resolveFlexGapPostcssOptions() {
  const platform = process.env.UNI_PLATFORM || '';
  const isAppPlus = platform === 'app' || platform === 'app-plus' || platform === 'app-harmony';
  if (isAppPlus) {
    // App WebView 无 document，无法挂载 .no-flex-gap；编译期直接输出无前缀 margin 兜底
    return {
      assumeFlexForGapOnly: true,
      selectorPrefix: '',
      resetGap: true,
    };
  }
  return {};
}

export function flexGapFallbackPostcssPlugin(options = {}) {
  const selectorPrefix = options.selectorPrefix ?? '.no-flex-gap';
  const resetGap = options.resetGap === true;
  const assumeFlexForGapOnly = options.assumeFlexForGapOnly === true;
  const stats = options.stats;
  const selectorState = new Map();

  return {
    postcssPlugin: 'flex-gap-fallback',
    Rule(rule) {
      // 跳过已生成的 gap 兜底规则，避免重复插入破坏 CSS 结构
      if (/> \*(\s*\+\s*\*)?/.test(rule.selector)) {
        return;
      }

      let display = '';
      let direction = 'row';
      let wrap = 'nowrap';
      let rowGap = '';
      let columnGap = '';
      const gapDecls = [];

      rule.walkDecls(decl => {
        if (decl.prop === 'display') {
          display = decl.value;
        } else if (decl.prop === 'flex-direction') {
          direction = decl.value;
        } else if (decl.prop === 'flex-wrap') {
          wrap = decl.value;
        } else if (decl.prop === 'gap') {
          const values = splitCssValues(decl.value);
          rowGap = values[0];
          columnGap = values[1];
          gapDecls.push(decl);
        } else if (decl.prop === 'row-gap') {
          rowGap = decl.value;
          gapDecls.push(decl);
        } else if (decl.prop === 'column-gap') {
          columnGap = decl.value;
          gapDecls.push(decl);
        }
      });

      if (display || direction !== 'row' || wrap !== 'nowrap') {
        const prev = selectorState.get(rule.selector) || {};
        selectorState.set(rule.selector, {
          display: display || prev.display || '',
          direction: direction !== 'row' ? direction : prev.direction || direction,
          wrap: wrap !== 'nowrap' ? wrap : prev.wrap || wrap,
        });
      }

      if (!display) {
        const prev = selectorState.get(rule.selector);
        display = prev?.display || '';
        direction = prev?.direction || direction;
        wrap = prev?.wrap || wrap;
      }
      if (!display && assumeFlexForGapOnly && (rowGap || columnGap)) {
        display = 'flex';
        wrap = 'wrap';
      }

      const isFlex = /\binline-flex\b|\bflex\b/.test(display);
      const isGrid = /\binline-grid\b|\bgrid\b/.test(display);
      if ((!isFlex && !isGrid) || (!rowGap && !columnGap)) {
        return;
      }

      rowGap = rowGap || columnGap;
      columnGap = columnGap || rowGap;
      if (isZeroCssValue(rowGap) && isZeroCssValue(columnGap)) {
        return;
      }
      const isColumn = /^column/.test(direction);
      const isWrap = wrap !== 'nowrap';
      if (resetGap) {
        gapDecls.forEach(decl => {
          decl.value = '0';
        });
      }
      if (stats) {
        stats.count += 1;
      }

      if (isWrap || isGrid) {
        const prefixedSelector = prefixSelector(rule.selector, selectorPrefix);
        const containerRule = rule.clone({ selector: prefixedSelector, nodes: [] });
        const childRule = rule.clone({ selector: `${prefixedSelector} > *`, nodes: [] });
        if (!isZeroCssValue(rowGap)) {
          containerRule.append({ prop: 'margin-top', value: `calc(${rowGap} * -1)` });
          childRule.append({ prop: 'margin-top', value: rowGap });
        }
        if (!isZeroCssValue(columnGap)) {
          containerRule.append({ prop: 'margin-left', value: `calc(${columnGap} * -1)` });
          childRule.append({ prop: 'margin-left', value: columnGap });
        }
        rule.after(childRule);
        rule.after(containerRule);
        return;
      }

      const childRule = rule.clone({ selector: `${prefixSelector(rule.selector, selectorPrefix)} > * + *`, nodes: [] });
      if (isColumn) {
        if (!isZeroCssValue(rowGap)) {
          childRule.append({ prop: 'margin-top', value: rowGap });
        }
      } else if (!isZeroCssValue(columnGap)) {
        childRule.append({ prop: 'margin-left', value: columnGap });
      }

      if (childRule.nodes.length > 0) {
        rule.after(childRule);
      }
    },
  };
}

flexGapFallbackPostcssPlugin.postcss = true;
