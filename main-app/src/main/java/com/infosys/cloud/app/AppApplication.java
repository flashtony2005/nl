package com.infosys.cloud.app;

import static com.infosys.app.base.BaseApp.runSpringApplication;

import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan({ "com.infosys.cloud" })
public class AppApplication {

    public static void main(String[] args) {
        runSpringApplication(AppApplication.class, args);
    }
}
