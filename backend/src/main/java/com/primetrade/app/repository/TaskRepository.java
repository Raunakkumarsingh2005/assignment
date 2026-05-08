package com.primetrade.app.repository;

import com.primetrade.app.entity.Task;
import com.primetrade.app.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByOwner(User owner);
    List<Task> findByOwnerId(Long ownerId);
}
