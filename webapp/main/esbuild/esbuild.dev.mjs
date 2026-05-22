import esbuild from 'esbuild'

import {esbuildCommonOptions} from './esbuild.common.mjs'
import {DevServer} from "./plugin/dev-server.mjs";

const output = 'build'

const apiServer = `http://localhost:8080`;

const devServer = new DevServer({
    dir: output,
    proxy: [
        {path: '/api', target: apiServer},
        {path: '/management', target: apiServer},
        {path: '/dev', target: apiServer},
        {path: '/uaa', target: apiServer},
        {path: '/system', target: apiServer},
        {path: '/workflow', target: apiServer},
        {path: '/file', target: apiServer},
        {path: '/zb', target: apiServer},
        {path: '/zzty', target: apiServer},

        {path: '/oauth2', target: apiServer},
        {path: '/login', target: apiServer},
        {path: '/v3', target: apiServer},
    ]
});

let ctx = await esbuild.context({
    ...esbuildCommonOptions,
    entryPoints: ['src/app/index.tsx'],
    entryNames: 'app/[name].bundle',
    chunkNames: 'app/[name].chunk',
    assetNames: 'content/[name][hash]',
    outdir: output,
    sourcemap: true,
    minify: false,
    treeShaking: false,
    target: ['chrome58'],
    plugins: [
        ...esbuildCommonOptions.plugins,
        devServer.getPlugin(),
    ]
})
await ctx.watch();
devServer.start();
