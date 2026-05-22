package com.infosys.cloud.system.repository;

import com.infosys.cloud.system.domain.*;
import java.util.List;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>dictionary Repository</p>
 *
 * @author: ${author}
 * @date: 2021-05-19 10:09:00
 */
@Repository
public interface DictionaryRepository extends JpaRepository<Dictionary, Long> {
    String DICTIONARYS_BY_CATALOGCODE_CACHE = "findAllByCatalogCodeAndStateTrue";
    String DICTIONARYS_BY_CATALOGCODE_ALL_CACHE = "dictionarysByCatalogCode";

    Page findAll(Specification spec, Pageable pageable);

    @Cacheable(cacheNames = DICTIONARYS_BY_CATALOGCODE_CACHE)
    List<Dictionary> findAllByCatalogCodeAndStateTrue(String catalogCode);

    @Cacheable(cacheNames = DICTIONARYS_BY_CATALOGCODE_ALL_CACHE)
    List<Dictionary> findAllByCatalogCode(String catalogCode);
}
