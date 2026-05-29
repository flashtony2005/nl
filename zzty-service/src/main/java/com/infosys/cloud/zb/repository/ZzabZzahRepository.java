package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.MarkerCategoryMapping;
import com.infosys.cloud.zb.domain.ZzabZzah;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>zzab_zzah Repository</p>
 *
 * @author: ${author}
 * @date: 2026-05-29 13:26:03
 */
@Repository
public interface ZzabZzahRepository extends JpaRepository<ZzabZzah, Integer> {
    Page findAll(Specification spec, Pageable pageable);

    @Query(
        value = "select a.order_num px,b.* from zzab_zzah a left join zzah b on a.zzah01=b.zzah01 where a.zzab01=? order by a.order_num",
        nativeQuery = true
    )
    List<Map> getZzahList(Long zzab01);

    @Modifying
    @Transactional
    @Query(value = "delete from zzab_zzah where zzab01=?", nativeQuery = true)
    void deleteAllByZzab01(Long zzab01);

    ZzabZzah findByZzab01AndZzah01(Long zzab01, Long zzah01);
}
