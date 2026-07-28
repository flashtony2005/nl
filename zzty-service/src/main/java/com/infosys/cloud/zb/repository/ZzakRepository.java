package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.Zzak;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>zzak Repository</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Repository
public interface ZzakRepository extends JpaRepository<Zzak, Long> {
    Page findAll(Specification spec, Pageable pageable);
}
