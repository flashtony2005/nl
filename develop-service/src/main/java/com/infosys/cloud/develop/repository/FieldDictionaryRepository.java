package com.infosys.cloud.develop.repository;

import com.infosys.cloud.develop.domain.*;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>field_dictionary Repository</p>
 *
 * @author: ${author}
 * @date: 2022-03-26 09:32:17
 */
@Repository
public interface FieldDictionaryRepository extends JpaRepository<FieldDictionary, Integer> {
    Page<FieldDictionary> findAll(Specification spec, Pageable pageable);

    List<FieldDictionary> findAllByTableNameOrderByFieldName(String tableName);
}
