package jobtracker.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;   
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jobtracker.model.JobApplication;
import jobtracker.repository.JobRepository;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "http://localhost:3000")
public class JobController {

    @Autowired
    private JobRepository jobRepository;

    // GET ALL
    @GetMapping
    public List<JobApplication> getAllJobs() {
        return jobRepository.findAll();
    }

    // GET BY ID
    @GetMapping("/{id}")
    public JobApplication getJobById(@PathVariable Long id) {
        return jobRepository.findById(id).orElse(null);
    }

    // POST
    @PostMapping
    public JobApplication addJob(@RequestBody JobApplication job) {
        return jobRepository.save(job);
    }

    // PUT
    @PutMapping("/{id}")
    public JobApplication updateJob(@PathVariable Long id, @RequestBody JobApplication updatedJob) {
        return jobRepository.findById(id).map(job -> {
            job.setCompanyName(updatedJob.getCompanyName());
            job.setRole(updatedJob.getRole());
            job.setStatus(updatedJob.getStatus());
            job.setAppliedDate(updatedJob.getAppliedDate());
            job.setNotes(updatedJob.getNotes());
            return jobRepository.save(job);
        }).orElse(null);
    }

    // DELETE
    @DeleteMapping("/{id}")
    public String deleteJob(@PathVariable Long id) {
        jobRepository.deleteById(id);
        return "Deleted successfully";
    }
}