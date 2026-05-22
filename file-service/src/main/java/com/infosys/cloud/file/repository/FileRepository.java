package com.infosys.cloud.file.repository;

import com.infosys.cloud.file.domain.File;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * <p>file Repository</p>
 *
 * @author: zyj
 * @date: 2020-12-28 17:06:27
 */
@Repository
public interface FileRepository extends JpaRepository<File, Long> {
    Page findAll(Specification spec, Pageable pageable);

    List<File> findAllByTableNameAndTableIdOrderBySortAscIdAsc(String tableName, String tableId);

    Optional<File> findTopByStoreNameLike(String storeName);

    List<File> findAllByTableNameAndTableIdAndTypeOrderBySortAscIdAsc(String tableName, String tableId, String type);
}
