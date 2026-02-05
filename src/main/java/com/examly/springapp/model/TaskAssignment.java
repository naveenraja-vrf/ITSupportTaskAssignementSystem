package com.examly.springapp.model;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class TaskAssignment {

    @Id
    private Long id;

    private Long taskId;
    private Long userId;

    public TaskAssignment() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getTaskId() {
        return taskId;
    }

    public void setTaskId(Long taskId) {
        this.taskId = taskId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }
}
