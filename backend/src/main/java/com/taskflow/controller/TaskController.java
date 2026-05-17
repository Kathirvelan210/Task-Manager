package com.taskflow.controller;

import com.taskflow.dto.request.TaskRequest;
import com.taskflow.service.impl.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getTasks(
        @AuthenticationPrincipal UserDetails userDetails,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String priority,
        @RequestParam(required = false) String dueDateFrom,
        @RequestParam(required = false) String dueDateTo,
        @RequestParam(required = false) String search,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String sortDir,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        Map<String, Object> result = taskService.getTasks(
            userDetails.getUsername(), status, priority, dueDateFrom, dueDateTo,
            search, sortBy, sortDir, page, size
        );
        return ResponseEntity.ok(Map.of("success", true, "data", result));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getTask(
        @AuthenticationPrincipal UserDetails userDetails,
        @PathVariable Long id
    ) {
        Map<String, Object> task = taskService.getTask(userDetails.getUsername(), id);
        return ResponseEntity.ok(Map.of("success", true, "data", task));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createTask(
        @AuthenticationPrincipal UserDetails userDetails,
        @Valid @RequestBody TaskRequest request
    ) {
        Map<String, Object> task = taskService.createTask(userDetails.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("success", true, "data", task));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateTask(
        @AuthenticationPrincipal UserDetails userDetails,
        @PathVariable Long id,
        @Valid @RequestBody TaskRequest request
    ) {
        Map<String, Object> task = taskService.updateTask(userDetails.getUsername(), id, request);
        return ResponseEntity.ok(Map.of("success", true, "data", task));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Map<String, Object>> updateStatus(
        @AuthenticationPrincipal UserDetails userDetails,
        @PathVariable Long id,
        @RequestBody Map<String, String> body
    ) {
        Map<String, Object> task = taskService.updateTaskStatus(
            userDetails.getUsername(), id, body.get("status")
        );
        return ResponseEntity.ok(Map.of("success", true, "data", task));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteTask(
        @AuthenticationPrincipal UserDetails userDetails,
        @PathVariable Long id
    ) {
        taskService.deleteTask(userDetails.getUsername(), id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Task deleted successfully"));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats(
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        Map<String, Object> stats = taskService.getDashboardStats(userDetails.getUsername());
        return ResponseEntity.ok(Map.of("success", true, "data", stats));
    }
}
