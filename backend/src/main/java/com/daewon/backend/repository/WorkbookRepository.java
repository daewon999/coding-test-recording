package com.daewon.backend.repository;

import com.daewon.backend.entity.Workbook;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface WorkbookRepository extends JpaRepository<Workbook, Long> {
    @EntityGraph(attributePaths = "problems")
    List<Workbook> findAllByOrderByIdDesc();

    @Override
    @EntityGraph(attributePaths = "problems")
    Optional<Workbook> findById(Long id);
}
