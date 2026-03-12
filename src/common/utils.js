// 节流
export const throttle = (fn, delay) => {
    //进入的时间，其实就是用户什么时候 触发 的 滚动条
    var enterTime = 0
    var gapTime = delay || 200 //间隔时间
    return function () {
        var context = this
        //第一次 执行 return 里面的匿名函数方法的时间
        var backTime = new Date()
        if (backTime - enterTime > gapTime) {
            fn.apply(context, arguments)
            enterTime = backTime
        }
    }
}

// 防抖
export function debounce(fn, interval) {
    const delay = interval || 1500
    let timer = null
    return function () {
        const that = this
        const args = arguments
        timer && clearTimeout(timer)
        timer = setTimeout(function () {
            fn.apply(that, args)
        }, delay)
    }
}

/**
 * 根据url地址获取query参数
 * @return {{}}
 */
export const getQueryParams = url => {
    const search = url.split('?')
    if (search.length !== 2) {
        return {}
    }
    let queryData = {}
    let queryStrList = search[1].split('&')
    queryStrList.forEach(it => {
        let q = it.split('=')
        queryData[q[0]] = q[1]
    })
    return queryData
}

/**
 * 加载图片
 */
export function loadImg(url) {
    return new Promise((resolve, reject) => {
        const img = new Image()
        img.src = url
        img.onload = () => {
            img.onload = null
            resolve(url)
        }
        img.onerror = () => {
            const err = new Error('加载失败')
            reject(err)
        }
    })
}

/*
    @desc: 时间格式化
    @params: {
        date: 需格式化时间,时间戳
        fmt: 想要格式化的类型，比如 'yyyy-MM-dd hh:mm:ss'
    }
*/
export const formatDateTime = (date, fmt = 'yyyy-MM-dd hh:mm:ss') => {
    if (date == null || date == undefined) {
        date = new Date()
    } else if (typeof date == 'string') {
        date = new Date(date.replace(/-/g, '/'))
    } else if (typeof date == 'number') {
        date = new Date(date)
    }

    let o = {
        'M+': date.getMonth() + 1, // 月份
        'd+': date.getDate(), // 日
        'h+': date.getHours(), // 小时
        'm+': date.getMinutes(), // 分
        's+': date.getSeconds(), // 秒
        'q+': Math.floor((date.getMonth() + 3) / 3), // 季度
        S: date.getMilliseconds() // 毫秒
    }
    if (/(y+)/.test(fmt)) {
        fmt = fmt.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length))
    }
    for (let k in o) {
        if (new RegExp('(' + k + ')').test(fmt)) {
            fmt = fmt.replace(
                RegExp.$1,
                RegExp.$1.length === 1 ? o[k] : ('00' + o[k]).substr(('' + o[k]).length)
            )
        }
    }
    return fmt
}

export const getYesterDayStr = () => {
    let date = new Date()
    return formatDateTime(date.getTime() - 24 * 3600 * 1000, 'yyyy-MM-dd')
}

// 获取嵌套的值
export const getNestVal = (key, obj) => {
    if (obj) {
        if (key.indexOf('.') !== -1) {
            return key.split('.').reduce((result, key) => {
                if (result && typeof result === 'object') {
                    return result[key]
                }
                return null
            }, obj)
        } else {
            return obj[key]
        }
    }
    return null
}

export function scanCode(callBack) {
    // #ifndef H5
    uni.scanCode({
        success: function (res) {
            if (res && res.result) {
                try {
                    uni.$toast('扫码信息：', res.result)
                    callBack(JSON.parse(res.result))
                } catch (error) {
                    console.log('error:::', error)
                }
            }
        },
        fail(res) {
            uni.$toast('扫码异常')
        },
        complete(res) { }
    })
}

// 根据屏宽动态计算px的值，由于echarts部分属性值只能支持px, 需要手动转换一遍
export function calcPx(pxVal) {
    // 横屏之后页面异常，暂时先注释掉
    const info = uni.getSystemInfoSync()
    const { screenWidth } = info
    return pxVal
}

export const dataListFormat = (list = [], activeTab) => {
    const _column = [];
    const _list = [];
    const arr = JSON.parse(JSON.stringify(list));
    arr.forEach(item => {
        const _listItem = {
            ...item,
            flowOrientate: item.flowOrientate || '--',
            name_flowOrientate:
                item.name + (item.flowOrientate ? '-' : '') + (item.flowOrientate || '--')
        };
        item?.dataList?.forEach(o => {
            const _key = `time${o.time}`;
            const _diffKey = `time${o.time}_diffVal`;
            const _item = {
                name: o.time,
                title: o.time,
                key: _key,
                width: 110
            };

            const _i = _column.findIndex(o => o.key === _key);
            if (_i === -1) {
                _column.push(_item);
            }
            _listItem[_key] = o.curVal || '--';
            _listItem[_diffKey] = o.diffVal || 0;
        });
        _list.push(_listItem);
    });

    const _columnsArr = [
        {
            name: activeTab === 'price' ? '价格信息(含税)(元/吨)' : '销量信息（吨）',
            title: activeTab === 'price' ? '价格信息(含税)(元/吨)' : '销量信息（吨）',
            key: 'type2',
            width: 'auto',
            children: _column
        }
    ];

    return {
        columns: _columnsArr,
        list: _list
    };
};


export const formatNumber = num => {
    return num?.toString()?.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}