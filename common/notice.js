export function loading(title = '') {
    uni.showLoading({
        title,
        mask: true
    })
}

export function toast(title, duration = 1500, icon) {
    return uni.showToast({
        title,
        duration,
        icon: icon ? icon : 'none',
        mask: true
    })
}

export function toastTop(title, position) {
    return uni.showToast({
        title,
        duration: 1500,
        icon: 'none',
        mask: true,
        position: position ? position : 'top'
    })
}

export async function alert(content, title, confirmText) {
    const opts = {
        title,
        confirmText,
        showCancel: false
    }
    return await modal(content, opts)
}

export async function confirm(content, title, confirmText) {
    const opts = {
        title,
        confirmText,
        showCancel: true
    }
    return await modal(content, opts)
}
export async function modal(content = '', opts = { showCancel: true }) {
    // 小程序平台，cancelText和confirmText有长度限制，最多允许 4 个字符
    await new Promise((resolve, reject) => {
        uni.showModal({
            title: opts.title || '提示',
            content: content,
            cancelText: (opts.cancelText || '取消').slice(0, 4),
            confirmText: (opts.confirmText || '确定').slice(0, 4),
            cancelColor: opts.cancelColor || '#bebebe',
            confirmColor: opts.confirmColor || '#317ee7',
            showCancel: opts.showCancel !== false,
            success: e => {
                if (e.confirm) {
                    resolve(true)
                } else if (e.cancel) {
                    resolve(false)
                }
            }
        })
    })
}

export default {
    $modal: modal,
    $toastTop: toastTop,
    $toast: toast,
    $loading: loading,
    $alert: alert,
    $confirm: confirm
}
