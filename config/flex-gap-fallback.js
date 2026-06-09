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

function prefixNoFlexGapSelector(selector) {
  return selector
    .split(',')
    .map(item => `.no-flex-gap ${item.trim()}`)
    .join(', ');
}

export function flexGapFallbackPostcssPlugin() {
  return {
    postcssPlugin: 'flex-gap-fallback',
    Rule(rule) {
      let display = '';
      let direction = 'row';
      let wrap = 'nowrap';
      let rowGap = '';
      let columnGap = '';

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
        } else if (decl.prop === 'row-gap') {
          rowGap = decl.value;
        } else if (decl.prop === 'column-gap') {
          columnGap = decl.value;
        }
      });

      if (!/\binline-flex\b|\bflex\b/.test(display) || (!rowGap && !columnGap)) {
        return;
      }

      rowGap = rowGap || columnGap;
      columnGap = columnGap || rowGap;
      const isColumn = /^column/.test(direction);
      const isWrap = wrap !== 'nowrap';

      if (isWrap) {
        const containerRule = rule.clone({ selector: prefixNoFlexGapSelector(rule.selector), nodes: [] });
        const childRule = rule.clone({ selector: `${prefixNoFlexGapSelector(rule.selector)} > *`, nodes: [] });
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

      const childRule = rule.clone({ selector: `${prefixNoFlexGapSelector(rule.selector)} > * + *`, nodes: [] });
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
