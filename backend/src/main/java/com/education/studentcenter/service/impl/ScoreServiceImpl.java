package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.Score;
import com.education.studentcenter.mapper.ScoreMapper;
import com.education.studentcenter.service.ScoreService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ScoreServiceImpl extends ServiceImpl<ScoreMapper, Score> implements ScoreService {

    @Override
    public Page<Score> getScoresByType(Long userId, Integer type, Integer page, Integer size) {
        LambdaQueryWrapper<Score> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Score::getUserId, userId);
        if (type != null) {
            wrapper.eq(Score::getType, type);
        }
        wrapper.orderByDesc(Score::getCreateTime);
        return this.page(new Page<>(page, size), wrapper);
    }

    @Override
    public Map<String, Object> getStatistics(Long userId, Long courseId, Integer type) {
        Map<String, Object> result = new HashMap<>();
        
        LambdaQueryWrapper<Score> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Score::getUserId, userId);
        if (courseId != null) {
            wrapper.eq(Score::getCourseId, courseId);
        }
        if (type != null) {
            wrapper.eq(Score::getType, type);
        }
        wrapper.orderByAsc(Score::getCreateTime);
        
        List<Score> scores = this.list(wrapper);
        
        if (scores.isEmpty()) {
            result.put("avgScore", 0);
            result.put("maxScore", 0);
            result.put("minScore", 0);
            result.put("totalCount", 0);
            result.put("passCount", 0);
            result.put("excellentCount", 0);
            result.put("scoreDistribution", new HashMap<>());
            result.put("scoreTrend", new ArrayList<>());
            result.put("trendLabels", new ArrayList<>());
            return result;
        }
        
        BigDecimal total = BigDecimal.ZERO;
        BigDecimal max = scores.get(0).getScore();
        BigDecimal min = scores.get(0).getScore();
        int passCount = 0;
        int excellentCount = 0;
        
        Map<String, Integer> distribution = new HashMap<>();
        distribution.put("0-59", 0);
        distribution.put("60-69", 0);
        distribution.put("70-79", 0);
        distribution.put("80-89", 0);
        distribution.put("90-100", 0);
        
        List<BigDecimal> scoreTrend = new ArrayList<>();
        List<String> trendLabels = new ArrayList<>();
        
        for (int i = 0; i < scores.size(); i++) {
            Score score = scores.get(i);
            BigDecimal s = score.getScore();
            total = total.add(s);
            
            if (s.compareTo(max) > 0) max = s;
            if (s.compareTo(min) < 0) min = s;
            
            if (s.compareTo(new BigDecimal("60")) >= 0) passCount++;
            if (s.compareTo(new BigDecimal("90")) >= 0) excellentCount++;
            
            if (s.compareTo(new BigDecimal("60")) < 0) {
                distribution.put("0-59", distribution.get("0-59") + 1);
            } else if (s.compareTo(new BigDecimal("70")) < 0) {
                distribution.put("60-69", distribution.get("60-69") + 1);
            } else if (s.compareTo(new BigDecimal("80")) < 0) {
                distribution.put("70-79", distribution.get("70-79") + 1);
            } else if (s.compareTo(new BigDecimal("90")) < 0) {
                distribution.put("80-89", distribution.get("80-89") + 1);
            } else {
                distribution.put("90-100", distribution.get("90-100") + 1);
            }
            
            scoreTrend.add(s);
            trendLabels.add("第" + (i + 1) + "次");
        }
        
        BigDecimal avg = total.divide(new BigDecimal(scores.size()), 2, RoundingMode.HALF_UP);
        
        result.put("avgScore", avg);
        result.put("maxScore", max);
        result.put("minScore", min);
        result.put("totalCount", scores.size());
        result.put("passCount", passCount);
        result.put("excellentCount", excellentCount);
        result.put("scoreDistribution", distribution);
        result.put("scoreTrend", scoreTrend);
        result.put("trendLabels", trendLabels);
        
        return result;
    }

    @Override
    public Map<String, Object> getTranscript(Long userId, String semester) {
        Map<String, Object> result = new HashMap<>();
        
        LambdaQueryWrapper<Score> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Score::getUserId, userId);
        if (semester != null && !semester.isEmpty()) {
            wrapper.eq(Score::getSemester, semester);
        }
        wrapper.orderByDesc(Score::getCreateTime);
        
        List<Score> scores = this.list(wrapper);
        result.put("scores", scores);
        
        Map<String, List<Score>> groupedScores = new HashMap<>();
        for (Score score : scores) {
            String key;
            switch (score.getType()) {
                case 1: key = "course"; break;
                case 2: key = "homework"; break;
                case 3: key = "exam"; break;
                case 4: key = "experiment"; break;
                case 5: key = "training"; break;
                default: key = "other";
            }
            groupedScores.computeIfAbsent(key, k -> new ArrayList<>()).add(score);
        }
        result.put("groupedScores", groupedScores);
        
        return result;
    }
}
