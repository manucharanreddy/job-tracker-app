package jobtracker.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import jobtracker.model.JobApplication;

public interface JobRepository extends JpaRepository<JobApplication, Long> {
}