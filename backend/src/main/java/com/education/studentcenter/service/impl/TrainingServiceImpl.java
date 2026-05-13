package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.*;
import com.education.studentcenter.mapper.*;
import com.education.studentcenter.service.TrainingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TrainingServiceImpl extends ServiceImpl<TrainingMapper, Training> implements TrainingService {

    private final TeamMapper teamMapper;
    private final TeamMemberMapper teamMemberMapper;
    private final TrainingDocumentMapper trainingDocumentMapper;
    private final TrainingProgressMapper trainingProgressMapper;
    private final TrainingSubmissionMapper trainingSubmissionMapper;

    @Override
    public Page<Training> getMyTrainings(Long userId, Integer page, Integer size) {
        Page<Training> pageParam = new Page<>(page, size);
        
        // 返回所有可用的训练，让前端可以筛选显示用户已加入的和可加入的
        LambdaQueryWrapper<Training> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Training::getDeleted, 0).orderByDesc(Training::getCreateTime);
        return this.page(pageParam, wrapper);
    }

    @Override
    public Training getTrainingDetail(Long id) {
        return this.getById(id);
    }

    @Override
    @Transactional
    public Team createTeam(Long trainingId, Long userId, String teamName, String description) {
        Training training = this.getById(trainingId);
        Team team = new Team();
        team.setTrainingId(trainingId);
        team.setName(teamName);
        team.setDescription(description);
        team.setLeaderId(userId);
        team.setMaxSize(training != null ? training.getTeamMaxSize() : 5);
        team.setStatus(1);
        teamMapper.insert(team);
        
        TeamMember member = new TeamMember();
        member.setTeamId(team.getId());
        member.setUserId(userId);
        member.setRole("leader");
        member.setJoinTime(LocalDateTime.now());
        member.setIsDeleted(0);
        teamMemberMapper.insert(member);
        
        return team;
    }

    @Override
    public Team getMyTeam(Long trainingId, Long userId) {
        LambdaQueryWrapper<TeamMember> memberWrapper = new LambdaQueryWrapper<>();
        memberWrapper.eq(TeamMember::getUserId, userId)
                .eq(TeamMember::getIsDeleted, 0);
        TeamMember member = teamMemberMapper.selectOne(memberWrapper);
        if (member != null) {
            return teamMapper.selectById(member.getTeamId());
        }
        return null;
    }

    @Override
    public List<Team> getTeamList(Long trainingId) {
        LambdaQueryWrapper<Team> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Team::getTrainingId, trainingId)
                .eq(Team::getDeleted, 0);
        return teamMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public boolean joinTeam(Long teamId, Long userId) {
        LambdaQueryWrapper<TeamMember> checkWrapper = new LambdaQueryWrapper<>();
        checkWrapper.eq(TeamMember::getTeamId, teamId)
                .eq(TeamMember::getUserId, userId)
                .eq(TeamMember::getIsDeleted, 0);
        if (teamMemberMapper.selectCount(checkWrapper) > 0) {
            return false;
        }
        
        Team team = teamMapper.selectById(teamId);
        if (team == null) {
            return false;
        }
        
        LambdaQueryWrapper<TeamMember> countWrapper = new LambdaQueryWrapper<>();
        countWrapper.eq(TeamMember::getTeamId, teamId)
                .eq(TeamMember::getIsDeleted, 0);
        long memberCount = teamMemberMapper.selectCount(countWrapper);
        if (memberCount >= team.getMaxSize()) {
            return false;
        }
        
        TeamMember member = new TeamMember();
        member.setTeamId(teamId);
        member.setUserId(userId);
        member.setRole("member");
        member.setJoinTime(LocalDateTime.now());
        member.setIsDeleted(0);
        return teamMemberMapper.insert(member) > 0;
    }

    @Override
    public List<TeamMember> getTeamMembers(Long teamId) {
        LambdaQueryWrapper<TeamMember> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TeamMember::getTeamId, teamId)
                .eq(TeamMember::getIsDeleted, 0);
        return teamMemberMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public TrainingDocument uploadDocument(Long teamId, Long trainingId, Long userId, String type, String name, String fileUrl, Long fileSize, String description) {
        TrainingDocument doc = new TrainingDocument();
        doc.setTeamId(teamId);
        doc.setTrainingId(trainingId);
        doc.setType(type);
        doc.setName(name);
        doc.setFileUrl(fileUrl);
        doc.setFileSize(fileSize);
        doc.setDescription(description);
        doc.setUploadedBy(userId);
        trainingDocumentMapper.insert(doc);
        return doc;
    }

    @Override
    public List<TrainingDocument> getTeamDocuments(Long teamId, Long trainingId) {
        LambdaQueryWrapper<TrainingDocument> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TrainingDocument::getTeamId, teamId)
                .eq(TrainingDocument::getTrainingId, trainingId)
                .orderByDesc(TrainingDocument::getCreateTime);
        return trainingDocumentMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public TrainingProgress updateProgress(Long teamId, Long trainingId, Long userId, String stage, String description, Integer progressPercent) {
        TrainingProgress progress = new TrainingProgress();
        progress.setTeamId(teamId);
        progress.setTrainingId(trainingId);
        progress.setStage(stage);
        progress.setDescription(description);
        progress.setProgressPercent(progressPercent);
        progress.setCreatedBy(userId);
        trainingProgressMapper.insert(progress);
        return progress;
    }

    @Override
    public List<TrainingProgress> getTeamProgress(Long teamId, Long trainingId) {
        LambdaQueryWrapper<TrainingProgress> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TrainingProgress::getTeamId, teamId)
                .eq(TrainingProgress::getTrainingId, trainingId)
                .orderByDesc(TrainingProgress::getCreateTime);
        return trainingProgressMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public TrainingSubmission submitReport(Long teamId, Long trainingId, Long userId, String reportUrl, String reportContent, String demoUrl) {
        LambdaQueryWrapper<TrainingSubmission> checkWrapper = new LambdaQueryWrapper<>();
        checkWrapper.eq(TrainingSubmission::getTeamId, teamId)
                .eq(TrainingSubmission::getTrainingId, trainingId);
        TrainingSubmission existing = trainingSubmissionMapper.selectOne(checkWrapper);
        
        if (existing != null) {
            existing.setReportUrl(reportUrl);
            existing.setReportContent(reportContent);
            existing.setDemoUrl(demoUrl);
            existing.setSubmitTime(LocalDateTime.now());
            existing.setStatus(1);
            trainingSubmissionMapper.updateById(existing);
            return existing;
        }
        
        TrainingSubmission submission = new TrainingSubmission();
        submission.setTeamId(teamId);
        submission.setTrainingId(trainingId);
        submission.setReportUrl(reportUrl);
        submission.setReportContent(reportContent);
        submission.setDemoUrl(demoUrl);
        submission.setSubmitTime(LocalDateTime.now());
        submission.setStatus(1);
        trainingSubmissionMapper.insert(submission);
        return submission;
    }

    @Override
    public TrainingSubmission getMySubmission(Long teamId, Long trainingId) {
        LambdaQueryWrapper<TrainingSubmission> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TrainingSubmission::getTeamId, teamId)
                .eq(TrainingSubmission::getTrainingId, trainingId);
        return trainingSubmissionMapper.selectOne(wrapper);
    }
}
