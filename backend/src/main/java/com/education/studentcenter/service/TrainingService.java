package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.entity.*;

import java.util.List;

public interface TrainingService extends IService<Training> {
    Page<Training> getMyTrainings(Long userId, Integer page, Integer size);
    Training getTrainingDetail(Long id);
    Team createTeam(Long trainingId, Long userId, String teamName, String description);
    Team getMyTeam(Long trainingId, Long userId);
    List<Team> getTeamList(Long trainingId);
    boolean joinTeam(Long teamId, Long userId);
    List<TeamMember> getTeamMembers(Long teamId);
    TrainingDocument uploadDocument(Long teamId, Long trainingId, Long userId, String type, String name, String fileUrl, Long fileSize, String description);
    List<TrainingDocument> getTeamDocuments(Long teamId, Long trainingId);
    TrainingProgress updateProgress(Long teamId, Long trainingId, Long userId, String stage, String description, Integer progressPercent);
    List<TrainingProgress> getTeamProgress(Long teamId, Long trainingId);
    TrainingSubmission submitReport(Long teamId, Long trainingId, Long userId, String reportUrl, String reportContent, String demoUrl);
    TrainingSubmission getMySubmission(Long teamId, Long trainingId);
}
