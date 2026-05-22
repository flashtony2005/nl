package com.infosys.cloud.system.repository;

import com.infosys.cloud.system.domain.Authority;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>permission Repository</p>
 *
 * @author: ${author}
 * @date: 2021-05-14 10:08:31
 */
@Repository
public interface AuthorityRepository extends JpaRepository<Authority, String> {
    Page findAll(Specification spec, Pageable pageable);

    @EntityGraph(attributePaths = { "menus", "permissions" })
    List<Authority> findAllByNameIn(Collection<String> name);

    @EntityGraph(attributePaths = { "menus", "permissions" })
    List<Authority> findAllByOrderByName();
}
