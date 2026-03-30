import $storage from '@/common/uni_storage';
import { getDictsAll } from '@/api/modules/common';
import _ from 'lodash';

Date.prototype.format = function (fmt) {
  var o = {
    'M+': this.getMonth() + 1,
    'd+': this.getDate(),
    'h+': this.getHours(),
    'm+': this.getMinutes(),
    's+': this.getSeconds(),
    'q+': Math.floor((this.getMonth() + 3) / 3),
    S: this.getMilliseconds(),
  };
  if (/(y+)/.test(fmt))
    fmt = fmt.replace(
      RegExp.$1,
      (this.getFullYear() + '').substr(4 - RegExp.$1.length)
    );
  for (var k in o)
    if (new RegExp('(' + k + ')').test(fmt))
      fmt = fmt.replace(
        RegExp.$1,
        RegExp.$1.length == 1 ? o[k] : ('00' + o[k]).substr(('' + o[k]).length)
      );
  return fmt;
};
// 节流
export const throttle = (fn, delay) => {
  //进入的时间，其实就是用户什么时候 触发 的 滚动条
  var enterTime = 0;
  var gapTime = delay || 200; //间隔时间
  return function () {
    var context = this;
    //第一次 执行 return 里面的匿名函数方法的时间
    var backTime = new Date();
    if (backTime - enterTime > gapTime) {
      fn.apply(context, arguments);
      enterTime = backTime;
    }
  };
};
// 防抖
export function debounce(fn, interval) {
  const delay = interval || 1500;
  let timer = null;
  return function () {
    const that = this;
    const args = arguments;
    timer && clearTimeout(timer);
    timer = setTimeout(function () {
      fn.apply(that, args);
    }, delay);
  };
}
export function checkNum(e) {
  let val = e.replace(/(^\s*)|(\s*$)/g, '');
  if (!val) {
    return '';
  }
  var reg = /[^\d.]/g;
  // 只能是数字和小数点，不能是其他输入
  val = val.replace(reg, '');
  // // 保证第一位只能是数字，不能是点
  val = val.replace(/^\./g, '');
  // // 小数只能出现1位
  val = val.replace('.', '$#$').replace(/\./g, '').replace('$#$', '.');
  // // 小数点后面保留2位
  val = val.replace(/^(\-)*(\d+)\.(\d\d).*$/, '$1$2.$3');

  return val;
}
/**
 * 根据url地址获取query参数
 * @return {{}}
 */
export const getQueryParams = url => {
  const search = url.split('?');
  if (search.length !== 2) {
    return {};
  }
  let queryData = {};
  let queryStrList = search[1].split('&');
  queryStrList.forEach(it => {
    let q = it.split('=');
    queryData[q[0]] = q[1];
  });
  return queryData;
};

/**
 * 加载图片
 */
export function loadImg(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = url;
    img.onload = () => {
      img.onload = null;
      resolve(url);
    };
    img.onerror = () => {
      const err = new Error('加载失败');
      reject(err);
    };
  });
}

/*
    @desc: 时间格式化
    @params: {
        date: 需格式化时间,时间戳
        fmt: 想要格式化的类型，比如 'yyyy-MM-dd hh:mm:ss'
    }
*/
export const formatDateToMinutes = (date, fmt = 'yyyy/MM/dd hh:mm') => {
  if (!date) return '';
  date = new Date(date);
  return date.format(fmt);
};
export const formatDateTime = (date, fmt = 'yyyy-MM-dd hh:mm:ss') => {
  if (!date) return '';
  date = new Date(date);
  return date.format(fmt);
};

export const formatDate = (date, fmt = 'yyyy-MM-dd') => {
  if (!date) return '';
  date = new Date(date);
  return date.format(fmt);
};
export const getNextDay = (date, zero = true) => {
  const nextDate = date ? new Date(date) : new Date();
  // 将日期设置为下一天
  nextDate.setDate(nextDate.getDate() + 1);
  // 是否是零点零分零秒
  if (zero) {
    nextDate.setHours(0, 0, 0, 0);
  }
  return nextDate;
};
export const getStartTime = time => {
  return time ? new Date(time).setHours(0, 0, 0, 0) : new Date().setHours(0, 0, 0, 0);
};
export const getEndTime = time => {
  return time ? new Date(time).setHours(23, 59, 59, 999) : new Date().setHours(23, 59, 59, 999);
};
// 获取嵌套的值
export const getNestVal = (key, obj) => {
  if (obj) {
    if (key.indexOf('.') !== -1) {
      return key.split('.').reduce((result, key) => {
        if (result && typeof result === 'object') {
          return result[key];
        }
        return null;
      }, obj);
    } else {
      return obj[key];
    }
  }
  return null;
};

export function scanCode(callBack) {
  // #ifndef H5
  uni.scanCode({
    success: function (res) {
      if (res && res.result) {
        try {
          uni.$toast('扫码信息：', res.result);
          callBack(JSON.parse(res.result));
        } catch (error) {
          console.log('error:::', error);
        }
      }
    },
    fail(res) {
      uni.$toast('扫码异常');
    },
    complete(res) { },
  });
  // #endif
}
export function getApiUrl() {
  let url = import.meta.env.VITE_PROXY_URL;
  // #ifdef H5 || APP-PLUS
  url = import.meta.env.VITE_PROXY_API;
  // #endif
  // #ifdef MP-WEIXIN
  url = import.meta.env.VITE_PROXY_WX_API;
  // #endif
  if ($storage.apiurl) {
    url = $storage.apiurl;
  }
  return url;
}
export function getDownloadAtt(no) {
  return `${getApiUrl()}/leapower-oss/download/${no}`;
}
export function getPreviewAtt(no) {
  return `${getApiUrl()}/leapower-oss/filePreview/${no}`;
}

export function getOssFileWithId(id) {
  let BASE_URL = import.meta.env.VITE_PROXY_URL;
  // #ifdef H5 || APP-PLUS
  BASE_URL = import.meta.env.VITE_PROXY_API;
  // #endif
  // #ifdef MP-WEIXIN
  BASE_URL = import.meta.env.VITE_PROXY_WX_API;
  // #endif
  return `${BASE_URL}/oss/endpoint/object/view/${id}`;
}

export function isValidIP(ip) {
  // 基本格式检查：四段数字，由点分隔
  const segments = ip.split('.');
  if (segments.length !== 4) return false;
  for (const segment of segments) {
    // 空段检查
    if (segment.length === 0) return false;
    // 纯数字检查（允许负数会通过parseInt但会被后续逻辑捕获）
    if (/[^0-9]/.test(segment)) return false;
    // 前导零检查（0本身是允许的）
    if (segment.length > 1 && segment[0] === '0') return false;
    // 数值范围检查
    const num = parseInt(segment, 10);
    if (num < 0 || num > 255) return false;
  }
  return true;
}
export function isValidPortStrict(port) {
  if (isNaN(port)) return false;
  const portNum = Number(port);
  return Number.isInteger(portNum) && portNum > 0 && portNum <= 65535;
}

//过滤表情符
export function filterEmoji(str) {
  if (str != '' && str != null) {
    str = str.replace(/\uD83C[\uDF00-\uDFFF]|\uD83D[\uDC00-\uDE4F]/g, '');
  }
  return str;
}
export function getValueByName(dict, name) {
  const item = Object.values(dict).find(item => item.name === name);
  return item?.value ?? '';
}
export function getNameByValue(dict, value) {
  const item = Object.values(dict).find(item => item.value === value);
  return item?.name ?? '';
}
// 立即执行函数创建独立作用域，避免变量污染全局
// DictUtils.getDictValueByKey('category1', 'key1');
export const DictUtils = (() => {
  // 私有缓存变量，仅在当前模块内部可见
  let _dictCache = $storage.dict || null;
  let _dictLoadingPromise = null;

  /**
   * 获取所有字典数据（带缓存）
   * @returns {Object} 解析后的字典对象
   */
  const getDicts = () => {
    if (_dictCache) {
      return _dictCache;
    }

    if ($storage.dict) {
      _dictCache = $storage.dict;
      return _dictCache;
    }

    if (!_dictLoadingPromise) {
      _dictLoadingPromise = getDictsAll()
        .then(res => {
          const dictData = _(res?.data || [])
            .groupBy('categoryKey')
            .mapValues(group => _.orderBy(group, 'sort', 'asc'))
            .value();
          $storage.dict = dictData;
          _dictCache = dictData;
        })
        .finally(() => {
          _dictLoadingPromise = null;
        });
    }

    return {};
  };
  //
  const getDictsByCategoryKey = category => {
    if (!category) return [];
    const dictList = getDicts()[category];
    if (!Array.isArray(dictList)) return [];
    return dictList;
  };
  /**
   * 根据类别和键获取字典值
   * @param {string} category - 字典类别
   * @param {string|number} key - 字典键
   * @returns {string|undefined} 对应的字典值
   */
  const getDictValueByKey = (category, key) => {
    if (!category || key === undefined || key === null) return undefined;
    const dictList = getDicts()[category];
    if (!Array.isArray(dictList)) return undefined;
    const matchedItem = dictList.find(item => item?.key === key);
    return matchedItem?.value;
  };

  const getDictKeyByValue = (category, value) => {
    const dicts = getDicts();
    if (!dicts || !dicts[category]) return;
    const item = dicts[category].find(item => item.value === value);
    return item?.key;
  };
  // 暴露公共方法
  return {
    getDicts,
    getDictsByCategoryKey,
    getDictValueByKey,
    getDictKeyByValue,
  };
})();
