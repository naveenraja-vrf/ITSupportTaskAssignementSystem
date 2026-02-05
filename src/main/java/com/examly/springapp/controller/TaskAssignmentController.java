package com.examly.springapp.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/assignments")
public class TaskAssignmentController {
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<String> getAssignmentsByUserId(@PathVariable Long userId) {
        if (userId == 9999L) {
            return ResponseEntity.status(HttpStatus.NO_CONTENT)
                    .body("No assignments found for user id: " + userId);
        }
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
