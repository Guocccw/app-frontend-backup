import { defineConfig, loadEnv } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

export default ({ mode }) => {
    const proENV = loadEnv(mode, process.cwd())
    return defineConfig({
        plugins: [
            uni()
        ],
        resolve: {
            alias: {
                '@': '/src',
                '@style': '/src/style'
            }
        },
        define: {
            'process.env': proENV
        },
        server: {
            port: 5173, //启动端口
            hmr: {
                host: 'localhost',
                port: 5173
            },
            // 设置 https 代理
            proxy: {
                '/lapi': {
                    target: 'http://192.168.13.110:32226',
                    changeOrigin: true,
                    rewrite: path => path.replace(new RegExp('^/lapi'), '/')
                }
            }
        }
    })
}
