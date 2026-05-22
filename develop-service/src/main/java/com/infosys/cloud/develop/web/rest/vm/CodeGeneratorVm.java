package com.infosys.cloud.develop.web.rest.vm;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "代码生成配置")
public class CodeGeneratorVm {

    @Schema(name = "数据库配置")
    public String config;

    @Schema(name = "模板配置")
    public String template;

    @Schema(name = "表名")
    public String[] tables;

    public String getConfig() {
        return config;
    }

    public void setConfig(String config) {
        this.config = config;
    }

    public String getTemplate() {
        return template;
    }

    public void setTemplate(String template) {
        this.template = template;
    }

    public String[] getTables() {
        return tables;
    }

    public void setTables(String[] tables) {
        this.tables = tables;
    }
}
