package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.*;
import com.education.studentcenter.mapper.HomeworkMapper;
import com.education.studentcenter.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class HomeworkServiceImpl extends ServiceImpl<HomeworkMapper, Homework> implements HomeworkService {
    private final HomeworkQuestionService homeworkQuestionService;
    private final SubmissionRecordService submissionRecordService;
    private final SubmissionAnswerService submissionAnswerService;
    private final WrongQuestionService wrongQuestionService;
    private final CourseEnrollmentService courseEnrollmentService;
    private final ExamQuestionService examQuestionService;
    private final ScoreService scoreService;
    private final MessageService messageService;

    @Override
    public Page<Map<String, Object>> getMyHomeworks(Long userId, Integer courseId, Integer status, Integer page, Integer size) {
        Page<Map<String, Object>> resultPage = new Page<>(page, size);
        
        LambdaQueryWrapper<CourseEnrollment> enrollmentWrapper = new LambdaQueryWrapper<>();
        enrollmentWrapper.eq(CourseEnrollment::getUserId, userId).eq(CourseEnrollment::getStatus, 1);
        List<CourseEnrollment> enrollments = courseEnrollmentService.list(enrollmentWrapper);
        List<Long> courseIds = enrollments.stream().map(CourseEnrollment::getCourseId).toList();
        
        if (courseIds.isEmpty()) {
            return resultPage;
        }
        
        LambdaQueryWrapper<Homework> homeworkWrapper = new LambdaQueryWrapper<>();
        homeworkWrapper.in(Homework::getCourseId, courseIds).eq(Homework::getStatus, 1);
        if (courseId != null) {
            homeworkWrapper.eq(Homework::getCourseId, courseId);
        }
        homeworkWrapper.orderByDesc(Homework::getCreateTime);
        
        // 先查询所有符合条件的作业，不进行分页
        List<Homework> allHomeworks = this.list(homeworkWrapper);
        
        List<Map<String, Object>> allRecords = new ArrayList<>();
        for (Homework homework : allHomeworks) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", homework.getId());
            map.put("courseId", homework.getCourseId());
            map.put("title", homework.getTitle());
            map.put("description", homework.getDescription());
            map.put("totalScore", homework.getTotalScore());
            map.put("startTime", homework.getStartTime());
            map.put("endTime", homework.getEndTime());
            map.put("createTime", homework.getCreateTime());
            
            LambdaQueryWrapper<SubmissionRecord> submissionWrapper = new LambdaQueryWrapper<>();
            submissionWrapper.eq(SubmissionRecord::getBusinessType, "homework")
                           .eq(SubmissionRecord::getBusinessId, homework.getId())
                           .eq(SubmissionRecord::getUserId, userId);
            SubmissionRecord submission = submissionRecordService.getOne(submissionWrapper);
            
            Integer submissionStatus = 0;
            BigDecimal myScore = null;
            if (submission != null) {
                submissionStatus = submission.getStatus();
                myScore = submission.getTotalScore();
            }
            map.put("submissionStatus", submissionStatus);
            map.put("myScore", myScore);
            
            LocalDateTime now = LocalDateTime.now();
            Integer homeworkStatus;
            if (now.isBefore(homework.getStartTime())) {
                homeworkStatus = 0;
            } else if (now.isAfter(homework.getEndTime())) {
                homeworkStatus = 2;
            } else {
                homeworkStatus = 1;
            }
            map.put("homeworkStatus", homeworkStatus);
            
            allRecords.add(map);
        }
        
        // 根据 status 参数进行筛选
        List<Map<String, Object>> filteredRecords;
        if (status != null) {
            filteredRecords = allRecords.stream()
                    .filter(record -> status.equals(record.get("homeworkStatus")))
                    .toList();
        } else {
            filteredRecords = allRecords;
        }
        
        // 手动进行分页
        int total = filteredRecords.size();
        int fromIndex = (page - 1) * size;
        int toIndex = Math.min(fromIndex + size, total);
        
        List<Map<String, Object>> pageRecords;
        if (fromIndex < total) {
            pageRecords = filteredRecords.subList(fromIndex, toIndex);
        } else {
            pageRecords = new ArrayList<>();
        }
        
        resultPage.setRecords(pageRecords);
        resultPage.setTotal(total);
        resultPage.setSize(size);
        resultPage.setCurrent(page);
        
        return resultPage;
    }

    @Override
    public Map<String, Object> getHomeworkDetail(Long homeworkId, Long userId) {
        Homework homework = this.getById(homeworkId);
        if (homework == null) {
            return null;
        }
        
        Map<String, Object> result = new HashMap<>();
        result.put("id", homework.getId());
        result.put("courseId", homework.getCourseId());
        result.put("title", homework.getTitle());
        result.put("description", homework.getDescription());
        result.put("content", homework.getContent());
        result.put("totalScore", homework.getTotalScore());
        result.put("passScore", homework.getPassScore());
        result.put("startTime", homework.getStartTime());
        result.put("endTime", homework.getEndTime());
        result.put("allowLate", homework.getAllowLate());
        result.put("submitType", homework.getSubmitType());
        
        LambdaQueryWrapper<SubmissionRecord> submissionWrapper = new LambdaQueryWrapper<>();
        submissionWrapper.eq(SubmissionRecord::getBusinessType, "homework")
                       .eq(SubmissionRecord::getBusinessId, homeworkId)
                       .eq(SubmissionRecord::getUserId, userId);
        SubmissionRecord submission = submissionRecordService.getOne(submissionWrapper);
        result.put("submission", submission);
        
        return result;
    }

    @Override
    public List<HomeworkQuestion> getQuestions(Long homeworkId) {
        LambdaQueryWrapper<HomeworkQuestion> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HomeworkQuestion::getHomeworkId, homeworkId)
              .orderByAsc(HomeworkQuestion::getSortOrder);
        return homeworkQuestionService.list(wrapper);
    }

    @Override
    public SubmissionRecord getSubmission(Long homeworkId, Long userId) {
        LambdaQueryWrapper<SubmissionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(SubmissionRecord::getBusinessType, "homework")
              .eq(SubmissionRecord::getBusinessId, homeworkId)
              .eq(SubmissionRecord::getUserId, userId);
        return submissionRecordService.getOne(wrapper);
    }

    @Override
    @Transactional
    public boolean saveDraft(Long homeworkId, Long userId, List<Map<String, Object>> answers) {
        try {
            Homework homework = this.getById(homeworkId);
            if (homework == null) {
                return false;
            }
            
            // 检查时间限制
            LocalDateTime now = LocalDateTime.now();
            if (now.isBefore(homework.getStartTime()) || now.isAfter(homework.getEndTime())) {
                return false;
            }
            
            // 检查是否已提交
            LambdaQueryWrapper<SubmissionRecord> submissionWrapper = new LambdaQueryWrapper<>();
            submissionWrapper.eq(SubmissionRecord::getBusinessType, "homework")
                           .eq(SubmissionRecord::getBusinessId, homeworkId)
                           .eq(SubmissionRecord::getUserId, userId);
            SubmissionRecord submission = submissionRecordService.getOne(submissionWrapper);
            
            if (submission != null && (submission.getStatus() == 1 || submission.getStatus() == 2)) {
                return false;
            }
            
            if (submission == null) {
                submission = new SubmissionRecord();
                submission.setBusinessType("homework");
                submission.setBusinessId(homeworkId);
                submission.setUserId(userId);
                submission.setVersion(1);
                submission.setStatus(0);
                submissionRecordService.save(submission);
            }
            
            for (Map<String, Object> answerData : answers) {
                Long questionId = Long.valueOf(answerData.get("questionId").toString());
                String answer = answerData.get("answer") != null ? answerData.get("answer").toString() : null;
                String fileUrl = answerData.get("fileUrl") != null ? answerData.get("fileUrl").toString() : null;
                
                LambdaQueryWrapper<SubmissionAnswer> answerWrapper = new LambdaQueryWrapper<>();
                answerWrapper.eq(SubmissionAnswer::getRecordId, submission.getId())
                            .eq(SubmissionAnswer::getQuestionId, questionId);
                SubmissionAnswer submissionAnswer = submissionAnswerService.getOne(answerWrapper);
                
                if (submissionAnswer == null) {
                    submissionAnswer = new SubmissionAnswer();
                    submissionAnswer.setRecordId(submission.getId());
                    submissionAnswer.setQuestionId(questionId);
                    submissionAnswer.setUserId(userId);
                    submissionAnswer.setAnswerContent(answer);
                    submissionAnswer.setFileUrl(fileUrl);
                    submissionAnswer.setIsMarked(0);
                    submissionAnswerService.save(submissionAnswer);
                } else {
                    submissionAnswer.setAnswerContent(answer);
                    submissionAnswer.setFileUrl(fileUrl);
                    submissionAnswerService.updateById(submissionAnswer);
                }
            }
            
            return true;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    @Override
    @Transactional
    public boolean submitHomework(Long homeworkId, Long userId, List<Map<String, Object>> answers) {
        try {
            Homework homework = this.getById(homeworkId);
            if (homework == null) {
                return false;
            }
            
            LocalDateTime now = LocalDateTime.now();
            boolean isLate = now.isAfter(homework.getEndTime());
            
            // 检查时间限制（但允许迟交）
            if (now.isBefore(homework.getStartTime())) {
                return false;
            }
            
            if (isLate && homework.getAllowLate() != 1) {
                return false;
            }
            
            LambdaQueryWrapper<SubmissionRecord> submissionWrapper = new LambdaQueryWrapper<>();
            submissionWrapper.eq(SubmissionRecord::getBusinessType, "homework")
                           .eq(SubmissionRecord::getBusinessId, homeworkId)
                           .eq(SubmissionRecord::getUserId, userId);
            SubmissionRecord submission = submissionRecordService.getOne(submissionWrapper);
            
            // 检查是否已提交
            if (submission != null && (submission.getStatus() == 1 || submission.getStatus() == 2)) {
                return false;
            }
            
            if (submission == null) {
                submission = new SubmissionRecord();
                submission.setBusinessType("homework");
                submission.setBusinessId(homeworkId);
                submission.setUserId(userId);
                submission.setVersion(1);
                submissionRecordService.save(submission);
            }
            
            submission.setStatus(1);
            submission.setSubmitTime(now);
            submission.setIsLate(isLate ? 1 : 0);
            submissionRecordService.updateById(submission);
            
            BigDecimal totalScore = BigDecimal.ZERO;
            
            for (Map<String, Object> answerData : answers) {
                try {
                    Long questionId = Long.valueOf(answerData.get("questionId").toString());
                    String answer = answerData.get("answer") != null ? answerData.get("answer").toString() : null;
                    String fileUrl = answerData.get("fileUrl") != null ? answerData.get("fileUrl").toString() : null;
                    
                    LambdaQueryWrapper<SubmissionAnswer> answerWrapper = new LambdaQueryWrapper<>();
                    answerWrapper.eq(SubmissionAnswer::getRecordId, submission.getId())
                                .eq(SubmissionAnswer::getQuestionId, questionId);
                    SubmissionAnswer submissionAnswer = submissionAnswerService.getOne(answerWrapper);
                    
                    if (submissionAnswer == null) {
                        submissionAnswer = new SubmissionAnswer();
                        submissionAnswer.setRecordId(submission.getId());
                        submissionAnswer.setQuestionId(questionId);
                        submissionAnswer.setUserId(userId);
                    }
                    submissionAnswer.setAnswerContent(answer);
                    submissionAnswer.setFileUrl(fileUrl);
                    
                    // 只对客观题自动评分（单选、多选、判断、填空）
                    HomeworkQuestion question = homeworkQuestionService.getById(questionId);
                    if (question != null && (question.getType() == 1 || question.getType() == 2 || question.getType() == 3 || question.getType() == 4)) {
                        String correctAnswer = question.getAnswer();
                        // 清理答案格式 - 去掉多余的引号和空格
                        if (correctAnswer != null) {
                            correctAnswer = correctAnswer.trim();
                            if (correctAnswer.startsWith("\"") && correctAnswer.endsWith("\"")) {
                                correctAnswer = correctAnswer.substring(1, correctAnswer.length() - 1).trim();
                            }
                            if (correctAnswer.startsWith("'") && correctAnswer.endsWith("'")) {
                                correctAnswer = correctAnswer.substring(1, correctAnswer.length() - 1).trim();
                            }
                        }
                        
                        String userAnswer = answer;
                        if (userAnswer != null) {
                            userAnswer = userAnswer.trim();
                            if (userAnswer.startsWith("\"") && userAnswer.endsWith("\"")) {
                                userAnswer = userAnswer.substring(1, userAnswer.length() - 1).trim();
                            }
                            if (userAnswer.startsWith("'") && userAnswer.endsWith("'")) {
                                userAnswer = userAnswer.substring(1, userAnswer.length() - 1).trim();
                            }
                        }
                        
                        boolean isCorrect = userAnswer != null && correctAnswer != null && userAnswer.equalsIgnoreCase(correctAnswer);
                        submissionAnswer.setIsCorrect(isCorrect ? 1 : 0);
                        submissionAnswer.setScore(isCorrect ? question.getScore() : BigDecimal.ZERO);
                        
                        if (isCorrect) {
                            totalScore = totalScore.add(question.getScore());
                        }
                        
                        // 错题收集
                        if (!isCorrect) {
                            try {
                                LambdaQueryWrapper<WrongQuestion> wrongWrapper = new LambdaQueryWrapper<>();
                                wrongWrapper.eq(WrongQuestion::getUserId, userId)
                                           .eq(WrongQuestion::getQuestionId, questionId);
                                WrongQuestion wrongQuestion = wrongQuestionService.getOne(wrongWrapper);
                                if (wrongQuestion == null) {
                                    wrongQuestion = new WrongQuestion();
                                    wrongQuestion.setUserId(userId);
                                    wrongQuestion.setQuestionId(questionId);
                                    wrongQuestion.setQuestionType("homework");
                                    wrongQuestion.setCourseId(homework.getCourseId());
                                    wrongQuestion.setWrongAnswer(userAnswer);
                                    wrongQuestion.setWrongTime(now);
                                    wrongQuestion.setWrongCount(1);
                                    wrongQuestion.setIsMastered(0);
                                    wrongQuestionService.save(wrongQuestion);
                                } else {
                                    wrongQuestion.setWrongCount(wrongQuestion.getWrongCount() + 1);
                                    wrongQuestion.setWrongAnswer(userAnswer);
                                    wrongQuestion.setWrongTime(now);
                                    wrongQuestionService.updateById(wrongQuestion);
                                }
                            } catch (Exception e) {
                                // 错题收集失败不影响提交
                                e.printStackTrace();
                            }
                        }
                    } else {
                        submissionAnswer.setIsCorrect(null);
                        submissionAnswer.setScore(null);
                    }
                    
                    submissionAnswer.setIsMarked(question != null && (question.getType() == 1 || question.getType() == 2 || question.getType() == 3 || question.getType() == 4) ? 1 : 0);
                    
                    if (submissionAnswer.getId() == null) {
                        submissionAnswerService.save(submissionAnswer);
                    } else {
                        submissionAnswerService.updateById(submissionAnswer);
                    }
                } catch (Exception e) {
                    // 单道题处理失败不影响其他题
                    e.printStackTrace();
                }
            }
            
            // 更新总分
            submission.setTotalScore(totalScore);
            submission.setGradeTime(now);
            submissionRecordService.updateById(submission);

            // 创建成绩记录
            try {
                Score score = new Score();
                score.setUserId(userId);
                score.setCourseId(homework.getCourseId());
                score.setType(2); // 2表示作业类型
                score.setRelationId(homework.getId());
                score.setRelationName(homework.getTitle());
                score.setScore(totalScore);
                score.setTotalScore(homework.getTotalScore());
                score.setDeleted(0);
                scoreService.save(score);
            } catch (Exception e) {
                System.err.println("创建成绩记录失败: " + e.getMessage());
            }
            
            // 发送作业提交成功通知
            try {
                Message message = new Message();
                message.setUserId(userId);
                message.setType(1); // 1表示作业相关
                message.setTitle("作业提交成功");
                message.setContent("您提交的作业《" + homework.getTitle() + "》已成功提交，获得了 " + totalScore + " 分！");
                message.setRelationType("homework");
                message.setRelationId(homework.getId());
                message.setIsRead(0);
                message.setIsDeleted(0);
                messageService.save(message);
            } catch (Exception e) {
                System.err.println("发送作业提交通知失败: " + e.getMessage());
            }
            
            return true;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    @Override
    public Map<String, Object> getGradedResult(Long submissionId) {
        SubmissionRecord submission = submissionRecordService.getById(submissionId);
        if (submission == null) {
            return null;
        }
        
        Map<String, Object> result = new HashMap<>();
        result.put("submission", submission);
        
        Homework homework = this.getById(submission.getBusinessId());
        result.put("homework", homework);
        
        LambdaQueryWrapper<SubmissionAnswer> answerWrapper = new LambdaQueryWrapper<>();
        answerWrapper.eq(SubmissionAnswer::getRecordId, submissionId);
        List<SubmissionAnswer> answers = submissionAnswerService.list(answerWrapper);
        
        List<Map<String, Object>> answerDetails = new ArrayList<>();
        for (SubmissionAnswer answer : answers) {
            Map<String, Object> answerMap = new HashMap<>();
            
            // 把 answerContent 映射为 answer，并且保留 answerContent
            Map<String, Object> answerCopy = new HashMap<>();
            answerCopy.put("id", answer.getId());
            answerCopy.put("recordId", answer.getRecordId());
            answerCopy.put("questionId", answer.getQuestionId());
            answerCopy.put("userId", answer.getUserId());
            answerCopy.put("answerContent", answer.getAnswerContent());
            answerCopy.put("answer", answer.getAnswerContent()); // 前端需要这个字段
            answerCopy.put("fileUrl", answer.getFileUrl());
            answerCopy.put("score", answer.getScore());
            answerCopy.put("comment", answer.getComment());
            answerCopy.put("isCorrect", answer.getIsCorrect());
            answerCopy.put("isMarked", answer.getIsMarked());
            answerCopy.put("isAccepted", answer.getIsAccepted());
            answerCopy.put("createTime", answer.getCreateTime());
            answerCopy.put("updateTime", answer.getUpdateTime());
            
            answerMap.put("answer", answerCopy);
            
            HomeworkQuestion question = homeworkQuestionService.getById(answer.getQuestionId());
            answerMap.put("question", question);
            
            answerDetails.add(answerMap);
        }
        result.put("answers", answerDetails);
        
        return result;
    }

    @Override
    public Page<Map<String, Object>> getWrongQuestions(Long userId, Long courseId, Integer isMastered, Integer page, Integer size) {
        Page<Map<String, Object>> resultPage = new Page<>(page, size);
        
        LambdaQueryWrapper<WrongQuestion> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(WrongQuestion::getUserId, userId);
        if (courseId != null) {
            wrapper.eq(WrongQuestion::getCourseId, courseId);
        }
        if (isMastered != null) {
            wrapper.eq(WrongQuestion::getIsMastered, isMastered);
        }
        wrapper.orderByDesc(WrongQuestion::getWrongTime);
        
        Page<WrongQuestion> wrongQuestionPage = wrongQuestionService.page(new Page<>(page, size), wrapper);
        
        List<Map<String, Object>> records = new ArrayList<>();
        for (WrongQuestion wrongQuestion : wrongQuestionPage.getRecords()) {
            try {
                Map<String, Object> map = new HashMap<>();
                map.put("id", wrongQuestion.getId());
                map.put("questionId", wrongQuestion.getQuestionId());
                map.put("courseId", wrongQuestion.getCourseId());
                map.put("wrongAnswer", wrongQuestion.getWrongAnswer());
                map.put("wrongTime", wrongQuestion.getWrongTime());
                map.put("wrongCount", wrongQuestion.getWrongCount());
                map.put("isMastered", wrongQuestion.getIsMastered());
                map.put("lastRetryTime", wrongQuestion.getLastRetryTime());
                map.put("questionType", wrongQuestion.getQuestionType());
                
                // 根据错题类型获取对应的题目
                Object question = null;
                try {
                    String qType = wrongQuestion.getQuestionType();
                    if ("exam".equals(qType)) {
                        if (examQuestionService != null) {
                            question = examQuestionService.getById(wrongQuestion.getQuestionId());
                        }
                    } else {
                        // 默认为homework类型，或者null也尝试
                        question = homeworkQuestionService.getById(wrongQuestion.getQuestionId());
                    }
                } catch (Exception e) {
                    // 忽略获取题目异常，继续处理
                }
                map.put("question", question);
                
                records.add(map);
            } catch (Exception e) {
                // 忽略单条记录异常，继续处理
            }
        }
        
        resultPage.setRecords(records);
        resultPage.setTotal(wrongQuestionPage.getTotal());
        resultPage.setSize(wrongQuestionPage.getSize());
        resultPage.setCurrent(wrongQuestionPage.getCurrent());
        
        return resultPage;
    }

    @Override
    @Transactional
    public boolean retryWrongQuestion(Long wrongQuestionId, String answer) {
        try {
            WrongQuestion wrongQuestion = wrongQuestionService.getById(wrongQuestionId);
            if (wrongQuestion == null) {
                return false;
            }
            
            boolean isCorrect = false;
            try {
                String qType = wrongQuestion.getQuestionType();
                if ("exam".equals(qType)) {
                    ExamQuestion question = examQuestionService.getById(wrongQuestion.getQuestionId());
                    if (question != null) {
                        isCorrect = answer != null && answer.equals(question.getAnswer());
                    }
                } else {
                    HomeworkQuestion question = homeworkQuestionService.getById(wrongQuestion.getQuestionId());
                    if (question != null) {
                        isCorrect = answer != null && answer.equals(question.getAnswer());
                    }
                }
            } catch (Exception e) {
                // 忽略检查答案异常
            }
            
            wrongQuestion.setLastRetryTime(LocalDateTime.now());
            
            if (isCorrect) {
                wrongQuestion.setIsMastered(1);
            }
            
            return wrongQuestionService.updateById(wrongQuestion);
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public boolean markAsMastered(Long wrongQuestionId) {
        try {
            WrongQuestion wrongQuestion = wrongQuestionService.getById(wrongQuestionId);
            if (wrongQuestion == null) {
                return false;
            }
            wrongQuestion.setIsMastered(1);
            return wrongQuestionService.updateById(wrongQuestion);
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public boolean deleteWrongQuestion(Long wrongQuestionId) {
        try {
            WrongQuestion wrongQuestion = wrongQuestionService.getById(wrongQuestionId);
            if (wrongQuestion == null) {
                return false;
            }
            return wrongQuestionService.removeById(wrongQuestionId);
        } catch (Exception e) {
            return false;
        }
    }
}
