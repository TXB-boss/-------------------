package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.dto.ExperimentVO;
import com.education.studentcenter.entity.Experiment;
import com.education.studentcenter.entity.ExperimentTask;
import com.education.studentcenter.mapper.ExperimentMapper;
import com.education.studentcenter.mapper.ExperimentTaskMapper;
import com.education.studentcenter.service.ExperimentService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExperimentServiceImpl extends ServiceImpl<ExperimentMapper, Experiment> implements ExperimentService {

    private final ExperimentTaskMapper experimentTaskMapper;

    @Override
    public Page<ExperimentVO> getMyExperiments(Long userId, Integer page, Integer size) {
        Page<Experiment> experimentPage = new Page<>(page, size);
        LambdaQueryWrapper<Experiment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Experiment::getDeleted, 0).orderByDesc(Experiment::getCreateTime);
        this.page(experimentPage, wrapper);

        // 获取实验ID列表
        List<Long> experimentIds = experimentPage.getRecords().stream()
                .map(Experiment::getId)
                .collect(Collectors.toList());

        // 获取当前用户的实验任务
        final Map<Long, ExperimentTask> taskMap = new HashMap<>();
        if (!experimentIds.isEmpty()) {
            LambdaQueryWrapper<ExperimentTask> taskWrapper = new LambdaQueryWrapper<>();
            taskWrapper.eq(ExperimentTask::getUserId, userId)
                    .in(ExperimentTask::getExperimentId, experimentIds);
            List<ExperimentTask> tasks = experimentTaskMapper.selectList(taskWrapper);
            Map<Long, ExperimentTask> tempMap = tasks.stream()
                    .collect(Collectors.toMap(ExperimentTask::getExperimentId, t -> t, (t1, t2) -> t1));
            taskMap.putAll(tempMap);
        }

        // 转换为VO
        Page<ExperimentVO> voPage = new Page<>(experimentPage.getCurrent(), experimentPage.getSize(), experimentPage.getTotal());
        List<ExperimentVO> voList = experimentPage.getRecords().stream().map(exp -> {
            ExperimentVO vo = new ExperimentVO();
            BeanUtils.copyProperties(exp, vo);
            ExperimentTask task = taskMap.get(exp.getId());
            if (task != null) {
                vo.setTaskId(task.getId());
                vo.setTaskStatus(task.getStatus());
                vo.setTaskStartTime(task.getStartTime());
                vo.setTaskSubmitTime(task.getSubmitTime());
                vo.setTaskScore(task.getScore());
                vo.setTaskComment(task.getComment());
            }
            return vo;
        }).collect(Collectors.toList());
        voPage.setRecords(voList);
        return voPage;
    }

    @Override
    public ExperimentVO getExperimentDetail(Long id, Long userId) {
        Experiment exp = this.getById(id);
        if (exp == null) {
            return null;
        }
        ExperimentVO vo = new ExperimentVO();
        BeanUtils.copyProperties(exp, vo);

        ExperimentTask task = getTaskByExperimentId(id, userId);
        if (task != null) {
            vo.setTaskId(task.getId());
            vo.setTaskStatus(task.getStatus());
            vo.setTaskStartTime(task.getStartTime());
            vo.setTaskSubmitTime(task.getSubmitTime());
            vo.setTaskScore(task.getScore());
            vo.setTaskComment(task.getComment());
        }
        return vo;
    }

    @Override
    public ExperimentTask getTaskByExperimentId(Long experimentId, Long userId) {
        LambdaQueryWrapper<ExperimentTask> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExperimentTask::getExperimentId, experimentId)
                .eq(ExperimentTask::getUserId, userId);
        return experimentTaskMapper.selectOne(wrapper);
    }

    @Override
    @Transactional
    public boolean startExperiment(Long experimentId, Long userId) {
        ExperimentTask existing = getTaskByExperimentId(experimentId, userId);
        if (existing != null) {
            return true;
        }
        Experiment exp = this.getById(experimentId);
        if (exp == null) {
            return false;
        }
        ExperimentTask task = new ExperimentTask();
        task.setExperimentId(experimentId);
        task.setUserId(userId);
        task.setTitle(exp.getName());
        task.setDescription(exp.getDescription());
        task.setStatus(1);
        task.setStartTime(LocalDateTime.now());
        return experimentTaskMapper.insert(task) > 0;
    }

    @Override
    @Transactional
    public boolean submitReport(Long taskId, Long userId, String reportUrl, String reportContent) {
        ExperimentTask task = experimentTaskMapper.selectById(taskId);
        if (task != null && task.getUserId().equals(userId)) {
            if (reportUrl != null) {
                task.setReportUrl(reportUrl);
            }
            if (reportContent != null) {
                task.setReportContent(reportContent);
            }
            task.setStatus(2);
            task.setSubmitTime(LocalDateTime.now());
            return experimentTaskMapper.updateById(task) > 0;
        }
        return false;
    }

    @Override
    public Page<ExperimentTask> getMyExperimentTasks(Long userId, Integer page, Integer size) {
        Page<ExperimentTask> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<ExperimentTask> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExperimentTask::getUserId, userId)
                .orderByDesc(ExperimentTask::getCreateTime);
        return experimentTaskMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public ExperimentTask getTaskDetail(Long taskId, Long userId) {
        ExperimentTask task = experimentTaskMapper.selectById(taskId);
        if (task != null && task.getUserId().equals(userId)) {
            return task;
        }
        return null;
    }
}
