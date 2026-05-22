package com.infosys.cloud.common.config;

import static com.infosys.app.security.config.WebSecurityConfiguration.jwtAuthenticationConverter;

import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.app.security.AuthoritiesConstants;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.util.StringUtils;

@Configuration
@ConditionalOnClass(name = { "com.infosys.app.jdbc.JdbcTemplateP" })
public class AuthorizeRequestsCustomizerConfiguration {

    public static final Pattern systemPattern = Pattern.compile("^/(system|file|uaa|workflow|dev|zb|zzty)/");

    @Bean
    @Order(100)
    @ConditionalOnBean({ JdbcTemplateP.class, HttpSecurity.class })
    public SecurityFilterChain customCommonSecurityFilterChain(
        JdbcTemplateP jdbcTemplateP,
        @Value("${server.servlet.context-path:}") String contextPath,
        HttpSecurity http
    ) throws Exception {
        String sql =
            "select GROUP_CONCAT(authority_name) authority, concat('/',config) config " +
            "from authority_permission " +
            "join permission on permission.id = permission_id " +
            "where state=1 and (config like '*%' or config like ?) " +
            "group by config " +
            "order by config desc";
        List<AuthorityConfig> list = jdbcTemplateP
            .queryForList(sql, contextPath + "%")
            .stream()
            .map(c -> {
                AuthorityConfig authorityConfig = new AuthorityConfig();
                String config = (String) c.get("config");
                String authority = (String) c.get("authority");
                if (config.startsWith("\\/\\*")) {
                    authorityConfig.setConfig(config.replaceFirst("\\*", ""));
                } else if (config.startsWith(contextPath)) {
                    authorityConfig.setConfig(systemPattern.matcher(config).replaceFirst("/"));
                }
                String[] authorities = StringUtils.tokenizeToStringArray(authority, ",");
                List<String> authorityList = Arrays.stream(authorities).collect(Collectors.toList());
                authorityList.addAll(List.of(AuthoritiesConstants.ADMIN, AuthoritiesConstants.SERVER));
                authorityConfig.setAuthority(authorityList.toArray(new String[0]));
                return authorityConfig;
            })
            .collect(Collectors.toList());
        if (list.size() > 0) {
            return http
                .securityMatcher(list.stream().map(AuthorityConfig::getConfig).toArray(String[]::new))
                .authorizeHttpRequests(authorizeRequests ->
                    list.forEach(c -> authorizeRequests.requestMatchers(c.getConfig()).hasAnyAuthority(c.getAuthority()))
                )
                .oauth2ResourceServer()
                .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter()))
                .and()
                .build();
        }
        return null;
    }

    static class AuthorityConfig {

        String[] authority;
        String config;

        public String[] getAuthority() {
            return authority;
        }

        public void setAuthority(String[] authority) {
            this.authority = authority;
        }

        public String getConfig() {
            return config;
        }

        public void setConfig(String config) {
            this.config = config;
        }
    }
}
