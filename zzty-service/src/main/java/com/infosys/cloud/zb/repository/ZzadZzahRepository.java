package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.ZzabZzah;
import com.infosys.cloud.zb.domain.ZzadZzah;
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
 * <p>zzad_zzah Repository</p>
 *
 * @author: ${author}
 * @date: 2026-05-29 13:26:03
 */
@Repository
public interface ZzadZzahRepository extends JpaRepository<ZzadZzah, Integer> {
    Page findAll(Specification spec, Pageable pageable);

    @Query(
        value = "select a.order_num px,b.* from zzad_zzah a left join zzah b on a.zzah01=b.zzah01 where a.zzad01=? order by a.order_num",
        nativeQuery = true
    )
    List<Map> getZzahList(Long zzad01);

    @Modifying
    @Transactional
    @Query(value = "delete from zzad_zzah where zzad01=?", nativeQuery = true)
    void deleteAllByZzad01(Long zzad01);

    ZzadZzah findByZzad01AndZzah01(Long zzad01, Long zzah01);
}
