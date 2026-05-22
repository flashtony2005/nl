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
 * <p>article_category_mapping Repository</p>
 *
 * @author: ${author}
 * @date: 2023-07-04 15:57:08
 */
@Repository
public interface ArticleCategoryMappingRepository extends JpaRepository<ArticleCategoryMapping, Integer> {
    Page findAll(Specification spec, Pageable pageable);

    @Modifying
    @Transactional
    @Query(value = "delete from article_category_mapping where article_id=?", nativeQuery = true)
    void deleteAllByArticleId(Integer articleId);

    @Modifying
    @Transactional
    @Query(value = "delete from article_category_mapping where category_id=?", nativeQuery = true)
    void deleteAllByCategoryId(Integer categoryId);

    @Query(
        value = "select a.order_num px,b.* from article_category_mapping a left join article b on a.article_id=b.id where a.category_id=? order by a.order_num",
        nativeQuery = true
    )
    List<Map> getArticleList(Integer categoryId);

    ArticleCategoryMapping findByArticleIdAndCategoryId(Integer articleId, Integer categoryId);
}
