import { defineConfig, loadEnv } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import { viteMockServe } from 'vite-plugin-mock'
import * as nodePath from "node:path";

export default ({ mode }) => {
    const proENV = loadEnv(mode, process.cwd())
    const isMock = proENV.VITE_USER_NODE_ENV === 'development' && JSON.parse(proENV.VITE_PROXY_MOCK)

    return defineConfig({
        plugins: [
            uni(),
            viteMockServe({
                mockPath: './src/mock',
                supportTs: false,
                localEnabled: false,
                logger: true,
                prodEnabled: false
            })
        ],
        css: {  
            preprocessorOptions: {  
                scss: {  
                    // 取消sass废弃API的报警
                    silenceDeprecations: ['legacy-js-api', 'color-functions', 'import'],  
                },  
            },  
        },
        resolve: {
            alias: {
                '@': nodePath.resolve(__dirname, 'src'),
                '@style': nodePath.resolve(__dirname, 'src/style')
            }
        },
        define: {
            'process.env': proENV
        },
        build: {
            // 构建去掉日志
            minify: 'terser',
            terserOptions: {
                compress: {
                    drop_console: proENV.VITE_USER_NODE_ENV === 'production'
                }
            }
        },
        server: {
            port: 8088, //启动端口
            open: true,
            hmr: {
                host: 'localhost',
                port: 8088
            },
            // 设置 https 代理
            proxy: {
                [proENV.VITE_PROXY_H5_API]: {
                    target: proENV.VITE_PROXY_URL,
                    changeOrigin: true,
                    rewrite: path => {
                        const reg = new RegExp(`^${proENV.VITE_PROXY_H5_API}`)
                        return path.replace(reg, '/api')
                    }
                },
                [proENV.VITE_PROXY_SPARK_API]: {
                    target: proENV.VITE_PROXY_SPARK_URL,
                    changeOrigin: true,
                    rewrite: path => {
                        const reg = new RegExp(`^${proENV.VITE_PROXY_SPARK_API}`)
                        return path.replace(reg, '')
                    },
                    configure: (proxy, options) => {
                        proxy.on('proxyReq', (proxyReq, req, res) => {
                            // 打印请求的URL
                            console.log(
                                `Forwarding request to: ${proxyReq.protocol}//${proxyReq.host}${proxyReq.path}`
                            )
                        })
                    }
                }
            }
        }
    })
}
