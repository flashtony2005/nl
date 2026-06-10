import stylePlugin from 'esbuild-style-plugin'
import jsonMerge from 'esbuild-plugin-json-merge'
import { copy } from 'esbuild-plugin-copy';
import { htmlPlugin } from '@craftamap/esbuild-plugin-html';
import process from "node:process";
import antdConfig from "../src/app/antd.config.js";

const output = 'build'

export const esbuildCommonOptions = {
    bundle: true,
    metafile: true,
    logLevel: 'error',
    outdir: output,
    loader: {
        '.jpg': 'file',
        '.jpeg': 'file',
        '.png': 'file',
        '.gif': 'file',
        '.svg': 'file',
        '.woff': 'file',
        '.woff2': 'file',
        '.ttf': 'file',
        '.eot': 'file',
    },
    plugins: [
        stylePlugin({
            renderOptions: {
                lessOptions: {
                    javascriptEnabled: true,
                    modifyVars: antdConfig.theme
                }
            },
            postcssConfigFile: "file://" + process.cwd() + "/postcss.config.js",
        }),
        jsonMerge({
            entryPoints: ['./src/i18n/en/*.json'],
            outfile: 'i18n/en.json',
        }),
        jsonMerge({
            entryPoints: ['./src/i18n/zh-cn/*.json'],
            outfile: 'i18n/zh-cn.json',
        }),
        copy({
            copyOnStart: true,
            once: true,
            assets: [
                { from: './node_modules/swagger-ui-dist/*.{js,css,html,png}', to: 'swagger-ui/' },
                { from: './node_modules/axios/dist/axios.min.js', to: 'swagger-ui/' },
                { from: './swagger-ui/**/*', to: 'swagger-ui/' },
                { from: './src/content/**/*', to: 'content/' },
                { from: './src/favicon.ico', to: 'favicon.ico' },
                { from: './src/manifest.webapp', to: 'manifest.webapp' },
                // { from: './src/robots.txt', to: 'robots.txt' },
                { from: './flowable/**/*', to: 'flowable/' },
                { from: './esbuild/index.html', to: './index.html' },
            ],
        }),
        htmlPlugin({
            files: [{
                entryPoints: ['src/app/index.tsx'],
                filename: 'index.html',
                htmlTemplate: 'src/index.html'
            }]
        }),
    ],
    define: {
        'process.env': JSON.stringify({
            NODE_ENV: process.env.NODE_ENV || 'development',
            BUILD_TIMESTAMP: `${new Date().getTime()}`,
            VERSION: `'${process.env.hasOwnProperty('APP_VERSION') ? process.env.APP_VERSION : 'DEV'}'`,
            DEBUG_INFO_ENABLED: process.env.NODE_ENV === 'development',
            SERVER_API_URL: `/`,
            BASE_PATH: `/`,
            SSO_PAGE: ssoPage(process.env.PROFILE),
        }),
    },
}

function ssoPage(profile) {
    switch (profile) {
        case 'test':
            return 'http://192.168.1.183:30733'
        case 'prod':
            return 'https://www.zhenzhutiyu.com'
        default:
            return 'http://127.0.0.1:9000'
    }
}
