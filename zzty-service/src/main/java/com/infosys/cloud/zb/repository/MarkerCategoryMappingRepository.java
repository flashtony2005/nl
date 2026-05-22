package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.*;
import java.util.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>marker_category_mapping Repository</p>
 *
 * @author: ${author}
 * @date: 2023-08-01 16:46:08
 */
@Repository
public interface MarkerCategoryMappingRepository extends JpaRepository<MarkerCategoryMapping, Integer> {
    Page findAll(Specification spec, Pageable pageable);

    @Query(
        value = "select a.order_num px,b.* from marker_category_mapping a left join marker b on a.marker_id=b.id where a.category_id=? order by a.order_num",
        nativeQuery = true
    )
    List<Map> getMarkerList(Integer categoryId);

    @Modifying
    @Transactional
    @Query(value = "delete from marker_category_mapping where category_id=?", nativeQuery = true)
    void deleteAllByCategoryId(Integer categoryId);

    MarkerCategoryMapping findByMarkerIdAndCategoryId(Integer markerId, Integer categoryId);
}
