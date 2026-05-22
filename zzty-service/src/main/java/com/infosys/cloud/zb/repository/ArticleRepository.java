package com.infosys.cloud.zb.repository;

import com.infosys.cloud.zb.domain.*;
import java.util.*;
import java.util.Date;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>article Repository</p>
 *
 * @author: ${author}
 * @date: 2023-07-04 15:57:08
 */
@Repository
public interface ArticleRepository extends JpaRepository<Article, Integer> {
    Page findAll(Specification spec, Pageable pageable);

    @EntityGraph(attributePaths = "articleCategorys")
    Optional<Article> findOneWithArticleCategorysById(Integer id);

    List<Article> findAllByStatusOrderByOrderNumberAscIdAsc(String status);
}
