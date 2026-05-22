import esbuild from 'esbuild'

import {esbuildCommonOptions} from './esbuild.common.mjs'
import eslintPlugin from "./plugin/eslint.mjs";

const output = 'dist'

await esbuild.build({
    ...esbuildCommonOptions,
    entryPoints: ['src/app/index.tsx'],
    entryNames: 'app/[name].[hash].bundle',
    chunkNames: 'app/[name].[hash].chunk',
    assetNames: 'content/[name][hash]',
    outdir: output,
    minify: true,
    treeShaking: true,
    target: ['chrome58', 'firefox57', 'safari11'],
    logLevel: 'info',
    plugins: [
        ...esbuildCommonOptions.plugins,
        eslintPlugin(),
    ]
})


