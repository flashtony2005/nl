FROM eclipse-temurin:17

ADD main-app/build/libs/main-app.jar  /opt

ENTRYPOINT ["java", "-Xmx1024m", "-Dfile.encoding=UTF-8","-Duser.timezone=GMT+08", "-Djava.awt.headless=true","-jar", "/opt/main-app.jar"]
