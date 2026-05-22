import http from "node:http";
import https from "node:https";
import fs from "node:fs";
import path from "node:path";
import url from "url";
import browserSync from "browser-sync";
import process from "node:process";
import mime from "mime";

export class DevServer {

    constructor(options = {}) {
        this.serverOptions = options;
    }

    start() {
        const {dir = 'build', proxy = [], browserSyncOptions = {}, proxyHeaders = {}} = this.serverOptions;
        http.createServer((req, res) => {
            const {pathname} = url.parse(req.url);
            const proxyConfig = proxy.filter(p => pathname.indexOf(p.path) === 0);
            if (proxyConfig.length > 0) {
                const {protocol, hostname, port} = url.parse(proxyConfig[0].target);
                // delete req.headers.host
                const options = {
                    hostname,
                    port,
                    protocol,
                    path: req.url,
                    method: req.method,
                    headers: {...req.headers,...proxyHeaders},
                    rejectUnauthorized: false
                }
                let request;
                if(protocol === 'https:') {
                    request = https.request
                } else {
                    request = http.request
                }
                // Forward each incoming request
                const proxyReq = request(options, proxyRes => {
                    // If returns "not found", send a custom 404 page
                    /*if (proxyRes.statusCode === 404) {
                        res.writeHead(404, {'Content-Type': 'text/html'})
                        res.end('<h1>404 not found</h1>')
                        return
                    }*/
                    // Otherwise, forward the response from server to the client
                    res.writeHead(proxyRes.statusCode, proxyRes.headers)
                    proxyRes.pipe(res, {end: true})
                })
                proxyReq.on('error',function(e){ //响应出错调用函数
                    console.error(e.message);
                    res.writeHead(500);
                    res.end(e.message);
                });

                // Forward the body of the request to esbuild
                req.pipe(proxyReq, {end: true})
            } else {
                let filePath = path.join(process.cwd(), dir, pathname);
                let content;
                if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
                    filePath = path.join(process.cwd(), dir, pathname, "index.html");
                }
                if (!fs.existsSync(filePath)) {
                    filePath = path.join(process.cwd(), dir, "index.html");
                }
                let type = 'text/html';
                if (fs.existsSync(filePath)) {
                    content = fs.readFileSync(filePath);
                    type = mime.lookup(filePath, 'text/html');
                } else {
                    content = "<h1>404 not found</h1>";
                }
                res.writeHead(200, {"Content-type": type});
                res.end(content);
            }


        }).listen(29060)

        this.browserSync = browserSync.create();
        this.browserSync.init({
            host: '127.0.0.1',
            port: 9000,
            ghostMode: false,
            proxy: {
                target: `http://localhost:29060`,
                proxyOptions: {
                    changeOrigin: false,                 // https://github.com/Browsersync/browser-sync/issues/430
                    xfwd: true,
                },
            },
            open: "external",
            ...browserSyncOptions
        });
    }

    getPlugin() {
        return {
            name: 'DevServerPlugin',
            setup: function setup(build) {
                build.onStart(() => {
                    console.log('编译中...')
                    if (this.browserSync) {
                        this.browserSync.notify("编译中...");
                    }
                });
                build.onEnd(async function() {
                    if (this.browserSync) {
                        this.browserSync.reload();
                    }
                    console.log('编译完成')
                }.bind(this));
            }.bind(this)
        }
    }

    getBrowserSync(){
        return this.browserSync;
    }

}
