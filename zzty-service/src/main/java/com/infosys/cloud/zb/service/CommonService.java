package com.infosys.cloud.zb.service;

import com.infosys.app.jdbc.JdbcTemplateP;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CommonService {

    private final JdbcTemplateP jdbcTemplateP;

    // 白名单：表名 -> 排序字段
    private static final Map<String, String> TABLE_SORT_COLUMN_MAP;

    static {
        TABLE_SORT_COLUMN_MAP = new HashMap<>();
        TABLE_SORT_COLUMN_MAP.put("zzab", "zzab15");
        TABLE_SORT_COLUMN_MAP.put("zzac", "zzac15");
        TABLE_SORT_COLUMN_MAP.put("zzad", "zzad16");
        TABLE_SORT_COLUMN_MAP.put("zzae", "zzae16");
        TABLE_SORT_COLUMN_MAP.put("zzag", "zzag14");
        TABLE_SORT_COLUMN_MAP.put("zzah", "zzah15");
        TABLE_SORT_COLUMN_MAP.put("zzaj", "zzaj10");
        TABLE_SORT_COLUMN_MAP.put("zzak", "zzak09");
    }

    public CommonService(JdbcTemplateP jdbcTemplateP) {
        this.jdbcTemplateP = jdbcTemplateP;
    }

    /**
     * 根据表名获取下一个排序号
     * @param tableName 表名
     * @return 下一个排序值；表不在白名单返回默认1
     */
    @Transactional(readOnly = true)
    public Integer nextSort(String tableName) {
        if (tableName == null || tableName.isBlank()) {
            return 1;
        }
        String realTable = tableName.trim();
        // 白名单校验，不存在直接返回1
        String sortColumn = TABLE_SORT_COLUMN_MAP.get(realTable);
        if (sortColumn == null) {
            return 1;
        }

        // 表名、字段全部来自内部白名单，外部输入只用来匹配key，无注入风险
        String sql = "SELECT IFNULL(MAX(" + sortColumn + "), 0) + 1 AS co FROM " + realTable;
        Map<String, Object> resultMap = jdbcTemplateP.queryForMap(sql);

        Object coObj = resultMap.get("co");
        if (coObj instanceof Number) {
            return ((Number) coObj).intValue();
        }
        return 1;
    }
}
