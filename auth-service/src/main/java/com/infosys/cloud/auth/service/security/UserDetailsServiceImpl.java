package com.infosys.cloud.auth.service.security;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component("userDetailsService")
public class UserDetailsServiceImpl implements UserDetailsService {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Override
    @Transactional
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        String sql = "select id,login,password_hash,activated from user where login=?";
        List<Map<String, Object>> users = jdbcTemplate.queryForList(sql, username);
        Optional<Map<String, Object>> userFromDatabase;
        if (users.size() > 0) {
            Map<String, Object> m = new HashMap<>(users.get(0));
            sql = "select authority_name from user_authority where user_id=?";
            List<String> authorities = jdbcTemplate.queryForList(sql, String.class, m.get("id"));
            m.put("authorities", authorities);
            userFromDatabase = Optional.of(m);
        } else {
            userFromDatabase = Optional.empty();
        }
        return userFromDatabase
            .map(this::createSpringSecurityUser)
            .orElseThrow(() -> new UsernameNotFoundException("找不到用户: " + username));
    }

    @SuppressWarnings("unchecked")
    private org.springframework.security.core.userdetails.User createSpringSecurityUser(Map<String, Object> user) {
        List<GrantedAuthority> grantedAuthorities =
            ((List<String>) user.get("authorities")).stream().map(SimpleGrantedAuthority::new).collect(Collectors.toList());
        return new org.springframework.security.core.userdetails.User(
            (String) user.get("login"),
            (String) user.get("password_hash"),
            (Boolean) user.get("activated"),
            true,
            true,
            true,
            grantedAuthorities
        );
    }
}
