package com.infosys.cloud.develop.config;

import com.baomidou.mybatisplus.generator.config.IDbQuery;
import com.baomidou.mybatisplus.generator.config.querys.MySqlQuery;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DbQueryConfiguration {

    @Bean
    public IDbQuery getDbQuery() {
        return new MySqlQuery();
    }
}
