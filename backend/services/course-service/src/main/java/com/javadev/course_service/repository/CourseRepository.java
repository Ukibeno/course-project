package com.javadev.course_service.repository;

import com.javadev.course_service.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {

    Optional<Course> findByCourseCode(String courseCode);


    long countByIdIn(Set<Long> ids);

    @Query("SELECT p.id FROM Course c JOIN c.prerequisites p WHERE c.id = :courseId")
    Set<Long> findPrerequisiteIdsByCourseId(@Param("courseId") Long courseId);

    boolean existsByCourseCode(String courseCode);

    List<Course> findByIdIn(Set<Long> ids);
}
