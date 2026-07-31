package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.*;
import java.util.*;
import java.util.Date;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

/**
 * <p>zzag Repository</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Repository
public interface ZzagRepository extends JpaRepository<Zzag, Long> {
    Page findAll(Specification spec, Pageable pageable);

    @Query(value = "select ag.* from zzag ag where ag.zzag12=true order by ag.zzag14 asc,ag.zzag01 desc limit ?1 ", nativeQuery = true)
    List<Map> getList(Integer limit);

    @Query(value = "select ag.* from zzag ag where ag.zzag12=true", nativeQuery = true)
    List<Map> getAllList();
}
