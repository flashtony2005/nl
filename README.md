# 左步旅游

## 运行环境

- Java 17
- Mysql 8

## 构建

### 后台构建

```shell
./gradlew bootJar -Pprofile=prod
```

### 前台构建

```shell
cd webapp/main/
npm install
npm run esbuild:prod
```

## 运行

### 后台运行

1. 拷贝 main-app/build/libs/main-app.jar 到运行目录，如：/app/，运行：

   ```shell
   java -Xmx1024m \
       -Dfile.encoding=UTF-8 \
       -Duser.timezone=GMT+08 \
       -Djava.awt.headless=true \
       -jar /app/main-app.jar
   ```

   _参数：-Xmx1024m 配置建议不少于 1024m_

2. 新建附件目录：

   ```shell
   mkdir -p /files
   ```

3. 新建日志目录：

   ```shell
   mkdir -p /logs
   ```

#### Docker 运行

```shell
docker run -d \
       -p 8080:8080 \
       -v <附件目录>:/files \
       -v <日志目录>:/logs \
       -v main-app.jar:/opt/main-app.jar \
       eclipse-temurin:17 \
       java \
       -Xmx1024m \
       -Dfile.encoding=UTF-8 \
       -Duser.timezone=GMT+08 \
       -Djava.awt.headless=true \
       -jar /opt/main-app.jar
```

### 前台运行

1. 拷贝 webapp/main/dist/下文件到 nginx 的 html 目录中，如/usr/share/nginx/html

2. nginx 配置 server 中添加：

   ```
   server {
        listen 80;
        client_max_body_size 1024M;
        sendfile on;
        keepalive_timeout 1800;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Host $http_host;
        proxy_http_version 1.1;

     location ~ ^/(api|management|oauth2|v3|uaa|system|workflow|file|dev|zb|login) {
        proxy_pass http://<后台ip>:<端口>;
     }

     location / {
        root   /usr/share/nginx/html;
        index  index.html index.htm;
        try_files $uri $uri/ /index.html;
     }
   }
   ```
