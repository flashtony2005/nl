package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.*;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>zzab_spec Repository</p>
 *
 * @author: ${author}
 * @date: 2026-05-29 09:30:03
 */
@Repository
public interface ZzabSpecRepository extends JpaRepository<ZzabSpec, Long> {
    Page findAll(Specification spec, Pageable pageable);

    List<ZzabSpec> findAllByZzabSpec02OrderByZzabSpec01Asc(Long zzabSpec02);

    @Transactional
    void deleteAllByZzabSpec02(Long zzabSpec02);
}
