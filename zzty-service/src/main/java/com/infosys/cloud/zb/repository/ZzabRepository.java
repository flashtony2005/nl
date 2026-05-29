package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.*;
import java.util.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

/**
 * <p>zzab Repository</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 15:59:19
 */
@Repository
public interface ZzabRepository extends JpaRepository<Zzab, Long> {
    Page findAll(Specification spec, Pageable pageable);

    @Query(value = "select ab.* from zzab ab ", nativeQuery = true)
    List<Map> getList(Integer type);
}
