package com.repairtrace.repository;

import com.repairtrace.model.Incident;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface IncidentRepository extends JpaRepository<Incident, String> {
    Optional<Incident> findByLocationIgnoreCase(String location);
    List<Incident> findAllByOrderByCreatedAtDesc();
}
