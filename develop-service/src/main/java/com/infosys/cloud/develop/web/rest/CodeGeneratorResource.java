package com.infosys.cloud.develop.web.rest;

import com.baomidou.mybatisplus.generator.config.IDbQuery;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.develop.domain.FieldDictionary;
import com.infosys.cloud.develop.repository.FieldDictionaryRepository;
import com.infosys.cloud.develop.web.rest.vm.CodeGeneratorVm;
import com.infosys.code.generator.bean.GeneratorConfig;
import com.infosys.code.generator.builder.GeneratorConfigBuilder;
import com.infosys.code.generator.generator.Generator;
import com.infosys.code.generator.util.YamlUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.io.*;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * 代码生成服务
 */
@Tag(name = "代码生成服务")
@RestController
@RequestMapping("/api/code")
public class CodeGeneratorResource {

    @Autowired
    private FieldDictionaryRepository fieldDictionaryRepository;

    @Autowired
    private JdbcTemplateP jdbcTemplateP;

    @Autowired
    private IDbQuery iDbQuery;

    private static final String[] ignoreFields = new String[] {
        "createdby",
        "createddate",
        "lastmodifiedby",
        "lastmodifieddate",
        "workflowid",
        "workflowstate",
    };

    /**
     * 代码生成
     *
     * @param data
     * @return
     */
    @Operation(summary = "代码生成")
    @PostMapping
    public ResponseEntity genCode(@RequestBody CodeGeneratorVm data) {
        GeneratorConfig config = GeneratorConfigBuilder
            .fromString(StringUtils.isEmpty(data.getConfig()) ? getConfig("config") : data.getConfig())
            .addTemplateByYamlString(data.getTemplate())
            .addTable(data.getTables())
            .ignoreFields(ignoreFields)
            .build();
        List<FieldDictionary> fds = fieldDictionaryRepository.findAll();
        config
            .getVelocityContext()
            .put("dictionary", fds.stream().collect(Collectors.toMap(fd -> fd.getTableName() + "_" + fd.getFieldName(), fd -> fd)));
        Generator.generateFile(config);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
     * 数据库配置
     * @return
     */
    @Operation(summary = "数据库配置")
    @GetMapping("/config")
    public String getConfig(@RequestParam(defaultValue = "config") String c) {
        return readResource("/code-template/" + c + ".yml");
    }

    /**
     * 模板配置
     * @return
     */
    @Operation(summary = "模板配置")
    @GetMapping("/template")
    public String getTemplate(@RequestParam(defaultValue = "template") String t) {
        return readResource("/code-template/" + t + ".yml");
    }

    /**
     * 表清单
     * @return
     */
    @Operation(summary = "表清单")
    @GetMapping("/table")
    public List getTable() {
        return jdbcTemplateP
            .queryForList(iDbQuery.tablesSql())
            .stream()
            .filter(t -> {
                String tableName = (String) t.get("Name");
                return !tableName.startsWith("act_") && !tableName.startsWith("flw_");
            })
            .collect(Collectors.toList());
    }

    /**
     * 表字段清单
     * @return
     */
    @Operation(summary = "表字段清单")
    @GetMapping("/{table}/fields")
    public List getFields(@PathVariable String table) {
        List ifs = List.of(ignoreFields);
        return jdbcTemplateP
            .queryForList(String.format(iDbQuery.tableFieldsSql(), table))
            .stream()
            .filter(t -> !ifs.contains(t.get("Field")))
            .collect(Collectors.toList());
    }

    private String readResource(String resClassPath) {
        Resource res = new ClassPathResource(resClassPath);
        try (InputStream is = res.getInputStream(); ByteArrayOutputStream os = new ByteArrayOutputStream();) {
            byte[] b = new byte[1024];
            int i;
            while ((i = is.read(b)) > -1) {
                os.write(b, 0, i);
            }
            os.flush();
            return os.toString();
        } catch (IOException e) {
            e.printStackTrace();
        }
        return "";
    }

    public static void main(String[] args) {
        GeneratorConfig config = GeneratorConfigBuilder
            .fromClassPath("/code-template/config.yml")
            .addTemplateByYamlClassPath("/code-template/template.yml")
            .addTable("zzaa")
            .ignoreFields(ignoreFields)
            .build();
        Connection conn = config.getDataSourceConfig().getConn();
        try (Statement stm = conn.createStatement(); ResultSet rs = stm.executeQuery("select * from field_dictionary")) {
            Map<String, FieldDictionary> dictionary = new HashMap<>();
            while (rs.next()) {
                FieldDictionary fd = new FieldDictionary();
                fd.setId(rs.getInt(1));
                fd.setTableName(rs.getString(2));
                fd.setFieldName(rs.getString(3));
                fd.setDictionaryCatalog(rs.getString(4));
                fd.setUrl(rs.getString(5));
                fd.setData(rs.getString(6));
                dictionary.put(fd.getTableName() + "_" + fd.getFieldName(), fd);
            }
            config.getVelocityContext().put("dictionary", dictionary);
        } catch (SQLException throwables) {
            throwables.printStackTrace();
        }
        Generator.generateFile(config);
    }
}
