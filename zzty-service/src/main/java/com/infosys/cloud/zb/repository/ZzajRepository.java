package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.Zzaj;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>zzaj Repository</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Repository
public interface ZzajRepository extends JpaRepository<Zzaj, Long> {
    Page findAll(Specification spec, Pageable pageable);
}
