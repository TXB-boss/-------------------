package com.education.studentcenter.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.education.studentcenter.dto.ExperimentVO;
import com.education.studentcenter.entity.Experiment;
import com.education.studentcenter.entity.ExperimentTask;

public interface ExperimentService extends IService<Experiment> {
    Page<ExperimentVO> getMyExperiments(Long userId, Integer page, Integer size);
    ExperimentVO getExperimentDetail(Long id, Long userId);
    boolean startExperiment(Long experimentId, Long userId);
    boolean submitReport(Long taskId, Long userId, String reportUrl, String reportContent);
    Page<ExperimentTask> getMyExperimentTasks(Long userId, Integer page, Integer size);
    ExperimentTask getTaskDetail(Long taskId, Long userId);
    ExperimentTask getTaskByExperimentId(Long experimentId, Long userId);
}
