package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.LearningProgress;
import com.education.studentcenter.entity.Section;
import com.education.studentcenter.mapper.LearningProgressMapper;
import com.education.studentcenter.service.LearningProgressService;
import com.education.studentcenter.service.LearningRecordService;
import com.education.studentcenter.service.SectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class LearningProgressServiceImpl extends ServiceImpl<LearningProgressMapper, LearningProgress> implements LearningProgressService {
    private final SectionService sectionService;
    private final LearningRecordService learningRecordService;

    @Override
    public Map<String, Object> getCourseProgress(Long courseId, Long userId) {
        Map<String, Object> result = new HashMap<>();
        
        // 获取课程的所有小节
        LambdaQueryWrapper<Section> sectionWrapper = new LambdaQueryWrapper<>();
        sectionWrapper.eq(Section::getCourseId, courseId);
        List<Section> allSections = sectionService.list(sectionWrapper);
        int totalSections = allSections.size();
        
        // 获取用户的学习进度
        LambdaQueryWrapper<LearningProgress> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningProgress::getCourseId, courseId)
                .eq(LearningProgress::getUserId, userId);
        List<LearningProgress> progresses = this.list(wrapper);
        
        int completedSections = 0;
        int totalWatchDuration = 0;
        
        // 创建进度映射以便快速查找
        Map<Long, LearningProgress> progressMap = new HashMap<>();
        for (LearningProgress progress : progresses) {
            progressMap.put(progress.getSectionId(), progress);
            totalWatchDuration += progress.getWatchDuration();
            if (progress.getStatus() == 2) {
                completedSections++;
            }
        }
        
        int progressPercent = totalSections > 0 ? (completedSections * 100 / totalSections) : 0;
        
        result.put("totalSections", totalSections);
        result.put("completedSections", completedSections);
        result.put("progressPercent", progressPercent);
        result.put("totalWatchDuration", totalWatchDuration);
        
        // 构建所有小节的进度列表（包括未开始学习的）
        List<Map<String, Object>> sectionProgress = allSections.stream().map(section -> {
            Map<String, Object> map = new HashMap<>();
            LearningProgress progress = progressMap.get(section.getId());
            
            map.put("sectionId", section.getId());
            if (progress != null) {
                map.put("status", progress.getStatus());
                map.put("progressPercent", progress.getProgressPercent());
                map.put("lastPosition", progress.getLastPosition());
                map.put("watchDuration", progress.getWatchDuration());
            } else {
                map.put("status", 0);
                map.put("progressPercent", 0);
                map.put("lastPosition", 0);
                map.put("watchDuration", 0);
            }
            return map;
        }).collect(java.util.stream.Collectors.toList());
        result.put("sections", sectionProgress);
        
        return result;
    }

    @Override
    public boolean updateProgress(Long sectionId, Long userId, Integer position, Integer duration) {
        Section section = sectionService.getById(sectionId);
        if (section == null) {
            return false;
        }
        
        LambdaQueryWrapper<LearningProgress> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningProgress::getSectionId, sectionId)
                .eq(LearningProgress::getUserId, userId);
        LearningProgress progress = this.getOne(wrapper);
        
        // 如果已经完成，就不更新了
        if (progress != null && progress.getStatus() == 2) {
            return true;
        }
        
        boolean isNewProgress = false;
        if (progress == null) {
            progress = new LearningProgress();
            progress.setUserId(userId);
            progress.setCourseId(section.getCourseId());
            progress.setChapterId(section.getChapterId());
            progress.setSectionId(sectionId);
            progress.setStatus(1);
            progress.setTotalDuration(section.getDuration() != null ? section.getDuration() * 60 : 3600);
            progress.setWatchDuration(0);
            progress.setLastPosition(0);
            progress.setProgressPercent(0);
            progress.setLastLearnAt(LocalDateTime.now());
            isNewProgress = true;
            
            // 保存进入学习记录
            learningRecordService.addRecord(userId, section.getCourseId(), sectionId, "enter", null, 
                "开始学习：" + section.getTitle());
        }
        
        if (position != null) {
            progress.setLastPosition(position);
        }
        if (duration != null && duration > 0) {
            progress.setWatchDuration(progress.getWatchDuration() + duration);
        }
        progress.setLastLearnAt(LocalDateTime.now());
        
        int totalDuration = progress.getTotalDuration() > 0 ? progress.getTotalDuration() : 3600;
        
        // 检查是否完成：满足以下任一条件即可
        // 1. 播放位置 >= 总时长的80%
        // 2. 观看时长 >= 总时长
        // 3. 播放位置 >= 60秒（为了适配短测试视频）
        boolean shouldBeCompleted = false;
        if (totalDuration > 0 && position != null) {
            shouldBeCompleted = position >= totalDuration * 0.8 || 
                               progress.getWatchDuration() >= totalDuration ||
                               position >= 60;
        }
        
        if (shouldBeCompleted) {
            // 如果完成，直接设置为100%
            progress.setProgressPercent(100);
            if (progress.getStatus() != 2) {
                progress.setStatus(2);
                if (progress.getCompletedAt() == null) {
                    progress.setCompletedAt(LocalDateTime.now());
                }
                // 保存完成学习记录
                learningRecordService.addRecord(userId, section.getCourseId(), sectionId, "complete", 
                    progress.getWatchDuration(), "完成学习：" + section.getTitle());
            }
        } else {
            // 如果没完成，正常计算进度，取较大值
            int percentByPosition = 0;
            int percentByWatch = 0;
            
            if (totalDuration > 0 && progress.getLastPosition() > 0) {
                percentByPosition = Math.min(100, (progress.getLastPosition() * 100 / totalDuration));
            }
            
            if (totalDuration > 0 && progress.getWatchDuration() > 0) {
                percentByWatch = Math.min(100, (progress.getWatchDuration() * 100 / totalDuration));
            }
            
            progress.setProgressPercent(Math.max(percentByPosition, percentByWatch));
            
            // 保存学习进度记录（定时保存）
            if (duration != null && duration > 0) {
                learningRecordService.addRecord(userId, section.getCourseId(), sectionId, "progress", 
                    duration, "学习进度：" + position + "秒");
            }
        }
        
        boolean result;
        if (isNewProgress) {
            result = this.save(progress);
        } else {
            result = this.updateById(progress);
        }
        
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean completeProgress(Long sectionId, Long userId) {
        System.out.println("===== completeProgress 被调用 =====");
        System.out.println("用户ID: " + userId + ", 小节ID: " + sectionId);
        
        LambdaQueryWrapper<LearningProgress> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningProgress::getSectionId, sectionId)
                .eq(LearningProgress::getUserId, userId);
        LearningProgress progress = this.getOne(wrapper);
        
        if (progress == null) {
            System.out.println("未找到进度记录，创建新记录");
            // 如果还没有进度记录，先创建一个
            Section section = sectionService.getById(sectionId);
            if (section == null) {
                System.out.println("未找到小节信息");
                return false;
            }
            progress = new LearningProgress();
            progress.setUserId(userId);
            progress.setCourseId(section.getCourseId());
            progress.setChapterId(section.getChapterId());
            progress.setSectionId(sectionId);
            progress.setTotalDuration(section.getDuration() != null ? section.getDuration() * 60 : 3600);
            progress.setWatchDuration(progress.getTotalDuration());
            progress.setLastPosition(progress.getTotalDuration());
            progress.setLastLearnAt(LocalDateTime.now());
            boolean saved = this.save(progress);
            if (!saved) {
                System.out.println("创建进度记录失败");
                return false;
            }
            System.out.println("创建进度记录成功，记录ID: " + progress.getId());
        } else {
            System.out.println("找到现有进度记录: " + progress.getId());
        }
        
        // 直接标记为完成
        progress.setStatus(2);
        progress.setProgressPercent(100);
        if (progress.getCompletedAt() == null) {
            progress.setCompletedAt(LocalDateTime.now());
        }
        
        System.out.println("准备更新进度记录: status=" + progress.getStatus() + ", percent=" + progress.getProgressPercent());
        
        // 保存完成记录
        learningRecordService.addRecord(userId, progress.getCourseId(), sectionId, "complete", 
            progress.getWatchDuration(), "视频播放完成");
        
        boolean result = this.updateById(progress);
        System.out.println("更新结果: " + result);
        return result;
    }

    @Override
    public boolean completeChapter(Long chapterId, Long userId) {
        LambdaQueryWrapper<LearningProgress> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningProgress::getChapterId, chapterId)
                .eq(LearningProgress::getUserId, userId);
        List<LearningProgress> progresses = this.list(wrapper);
        
        for (LearningProgress progress : progresses) {
            progress.setStatus(2);
            progress.setProgressPercent(100);
            if (progress.getCompletedAt() == null) {
                progress.setCompletedAt(LocalDateTime.now());
            }
        }
        
        return this.updateBatchById(progresses);
    }

    @Override
    public List<LearningProgress> getProgressByCourseId(Long courseId, Long userId) {
        LambdaQueryWrapper<LearningProgress> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LearningProgress::getCourseId, courseId)
                .eq(LearningProgress::getUserId, userId);
        return this.list(wrapper);
    }
}
