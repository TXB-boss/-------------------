package com.education.studentcenter.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.education.studentcenter.entity.*;
import com.education.studentcenter.mapper.ExamMapper;
import com.education.studentcenter.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExamServiceImpl extends ServiceImpl<ExamMapper, Exam> implements ExamService {
    private final ExamPaperService examPaperService;
    private final ExamQuestionService examQuestionService;
    private final ExamRecordService examRecordService;
    private final ExamAnswerService examAnswerService;
    private final ExamActionLogService examActionLogService;
    private final WrongQuestionService wrongQuestionService;
    private final CourseEnrollmentService courseEnrollmentService;
    private final ScoreService scoreService;
    private final MessageService messageService;

    @Override
    public Page<Map<String, Object>> getMyExams(Long userId, Integer courseId, Integer status, Integer page, Integer size) {
        Page<Map<String, Object>> resultPage = new Page<>(page, size);

        // 首先尝试获取用户的课程报名
        LambdaQueryWrapper<CourseEnrollment> enrollmentWrapper = new LambdaQueryWrapper<>();
        enrollmentWrapper.eq(CourseEnrollment::getUserId, userId).eq(CourseEnrollment::getStatus, 1);
        List<CourseEnrollment> enrollments = courseEnrollmentService.list(enrollmentWrapper);
        List<Long> courseIds = enrollments.stream().map(CourseEnrollment::getCourseId).toList();

        // 查询所有考试（不再只限制在已选课程内）
        LambdaQueryWrapper<Exam> examWrapper = new LambdaQueryWrapper<>();
        examWrapper.eq(Exam::getDeleted, 0);
        if (courseId != null) {
            examWrapper.eq(Exam::getCourseId, courseId);
        }
        // 如果有课程报名，优先显示这些课程的考试，否则显示所有考试
        if (!courseIds.isEmpty()) {
            examWrapper.in(Exam::getCourseId, courseIds);
        }
        examWrapper.orderByDesc(Exam::getCreateTime);

        List<Exam> allExams = this.list(examWrapper);
        List<Map<String, Object>> allRecords = new ArrayList<>();

        for (Exam exam : allExams) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", exam.getId());
            map.put("courseId", exam.getCourseId());
            map.put("name", exam.getName());
            map.put("description", exam.getDescription());
            map.put("type", exam.getType());
            map.put("totalScore", exam.getTotalScore());
            map.put("passScore", exam.getPassScore());
            map.put("duration", exam.getDuration());
            map.put("startTime", exam.getStartTime());
            map.put("endTime", exam.getEndTime());
            map.put("status", exam.getStatus());

            LambdaQueryWrapper<ExamRecord> recordWrapper = new LambdaQueryWrapper<>();
            recordWrapper.eq(ExamRecord::getExamId, exam.getId())
                       .eq(ExamRecord::getUserId, userId);
            ExamRecord record = examRecordService.getOne(recordWrapper);

            Integer recordStatus = 0;
            BigDecimal myScore = null;
            if (record != null) {
                recordStatus = record.getStatus();
                myScore = record.getTotalScore();
            }
            map.put("recordStatus", recordStatus);
            map.put("myScore", myScore);

            LocalDateTime now = LocalDateTime.now();
            Integer examStatus;
            if (now.isBefore(exam.getStartTime())) {
                examStatus = 0;
            } else if (now.isAfter(exam.getEndTime())) {
                examStatus = 2;
            } else {
                examStatus = 1;
            }
            map.put("examStatus", examStatus);

            allRecords.add(map);
        }

        // 根据status筛选
        List<Map<String, Object>> filteredRecords = allRecords;
        if (status != null) {
            filteredRecords = allRecords.stream()
                .filter(record -> {
                    Integer examStatusVal = (Integer) record.get("examStatus");
                    Integer recordStatusVal = (Integer) record.get("recordStatus");
                    if (status == 3) {
                        // 已阅卷状态：看recordStatus
                        return recordStatusVal >= 3;
                    } else {
                        // 其他状态：看examStatus
                        return examStatusVal.equals(status);
                    }
                })
                .toList();
        }

        // 手动分页
        int total = filteredRecords.size();
        int start = (page - 1) * size;
        int end = Math.min(start + size, total);
        List<Map<String, Object>> pageRecords = start < total ? filteredRecords.subList(start, end) : new ArrayList<>();

        resultPage.setRecords(pageRecords);
        resultPage.setTotal(total);
        resultPage.setSize(size);
        resultPage.setCurrent(page);

        return resultPage;
    }

    @Override
    public Map<String, Object> getExamDetail(Long examId, Long userId) {
        Exam exam = this.getById(examId);
        if (exam == null) {
            return null;
        }

        Map<String, Object> result = new HashMap<>();
        result.put("id", exam.getId());
        result.put("courseId", exam.getCourseId());
        result.put("name", exam.getName());
        result.put("description", exam.getDescription());
        result.put("type", exam.getType());
        result.put("totalScore", exam.getTotalScore());
        result.put("passScore", exam.getPassScore());
        result.put("duration", exam.getDuration());
        result.put("startTime", exam.getStartTime());
        result.put("endTime", exam.getEndTime());
        result.put("allowCheatScreenCount", exam.getAllowCheatScreenCount());
        result.put("showAnswer", exam.getShowAnswer());
        result.put("showScore", exam.getShowScore());

        LambdaQueryWrapper<ExamRecord> recordWrapper = new LambdaQueryWrapper<>();
        recordWrapper.eq(ExamRecord::getExamId, examId)
                   .eq(ExamRecord::getUserId, userId);
        ExamRecord record = examRecordService.getOne(recordWrapper);
        result.put("record", record);

        return result;
    }

    @Override
    public List<ExamQuestion> getQuestions(Long examId) {
        LambdaQueryWrapper<ExamPaper> paperWrapper = new LambdaQueryWrapper<>();
        paperWrapper.eq(ExamPaper::getExamId, examId)
                   .eq(ExamPaper::getIsDeleted, 0);
        ExamPaper paper = examPaperService.getOne(paperWrapper);

        if (paper == null) {
            return new ArrayList<>();
        }

        LambdaQueryWrapper<ExamQuestion> questionWrapper = new LambdaQueryWrapper<>();
        questionWrapper.eq(ExamQuestion::getPaperId, paper.getId())
                      .eq(ExamQuestion::getIsDeleted, 0)
                      .orderByAsc(ExamQuestion::getSortOrder);
        return examQuestionService.list(questionWrapper);
    }

    @Override
    public Map<String, Object> enterExam(Long examId, Long userId, String ipAddress, String userAgent) {
        try {
            Exam exam = this.getById(examId);
            if (exam == null) {
                return Map.of("success", false, "message", "考试不存在");
            }

            LocalDateTime now = LocalDateTime.now();
            if (now.isBefore(exam.getStartTime()) || now.isAfter(exam.getEndTime())) {
                return Map.of("success", false, "message", "不在考试时间范围内");
            }

            LambdaQueryWrapper<ExamPaper> paperWrapper = new LambdaQueryWrapper<>();
            paperWrapper.eq(ExamPaper::getExamId, examId)
                        .eq(ExamPaper::getIsDeleted, 0);
            ExamPaper paper = examPaperService.getOne(paperWrapper);

            if (paper == null) {
                return Map.of("success", false, "message", "试卷不存在");
            }

            // 先查询记录是否存在
            LambdaQueryWrapper<ExamRecord> recordWrapper = new LambdaQueryWrapper<>();
            recordWrapper.eq(ExamRecord::getExamId, examId)
                        .eq(ExamRecord::getUserId, userId);
            ExamRecord record = examRecordService.getOne(recordWrapper);

            if (record == null) {
                // 记录不存在，直接创建新记录
                record = new ExamRecord();
                record.setExamId(examId);
                record.setUserId(userId);
                record.setPaperId(paper.getId());
                record.setEnterCount(0);  // 设置为0，避免下面的逻辑重复加1
                record.setCheatScreenCount(0);
                record.setStatus(1);
                record.setEnterTime(now);
                record.setDeleted(0);
                
                examRecordService.save(record);
                
                // 创建答案记录
                LambdaQueryWrapper<ExamQuestion> questionWrapper = new LambdaQueryWrapper<>();
                questionWrapper.eq(ExamQuestion::getPaperId, paper.getId())
                              .eq(ExamQuestion::getIsDeleted, 0);
                List<ExamQuestion> questions = examQuestionService.list(questionWrapper);

                for (ExamQuestion question : questions) {
                    ExamAnswer answer = new ExamAnswer();
                    answer.setRecordId(record.getId());
                    answer.setQuestionId(question.getId());
                    answer.setUserId(userId);
                    answer.setIsMarked(0);
                    answer.setIsCorrect(0);
                    examAnswerService.save(answer);
                }
            }

            if (record.getStatus() >= 2) {
                return Map.of("success", false, "message", "考试已提交");
            }
            if (record.getEnterCount() > exam.getMaxEnterCount()) {
                return Map.of("success", false, "message", "超过最大进入次数");
            }

            // 更新进入次数
            record.setEnterCount(record.getEnterCount() + 1);
            examRecordService.updateById(record);

            try {
                logAction(record.getId(), userId, "enter", "进入考试", ipAddress, userAgent);
            } catch (Exception e) {
                // 忽略日志记录错误，不影响主要功能
            }

            LambdaQueryWrapper<ExamQuestion> questionWrapper = new LambdaQueryWrapper<>();
            questionWrapper.eq(ExamQuestion::getPaperId, paper.getId())
                          .eq(ExamQuestion::getIsDeleted, 0)
                          .orderByAsc(ExamQuestion::getSortOrder);
            List<ExamQuestion> questions = examQuestionService.list(questionWrapper);

            LambdaQueryWrapper<ExamAnswer> answerWrapper = new LambdaQueryWrapper<>();
            answerWrapper.eq(ExamAnswer::getRecordId, record.getId());
            List<ExamAnswer> answers = examAnswerService.list(answerWrapper);
            
            // 清理重复的答案记录（如果存在）
            if (answers != null && !answers.isEmpty()) {
                Map<Long, ExamAnswer> uniqueAnswers = new HashMap<>();
                List<Long> toDeleteIds = new ArrayList<>();
                
                for (ExamAnswer ans : answers) {
                    if (uniqueAnswers.containsKey(ans.getQuestionId())) {
                        // 发现重复，标记删除
                        toDeleteIds.add(ans.getId());
                    } else {
                        uniqueAnswers.put(ans.getQuestionId(), ans);
                    }
                }
                
                if (!toDeleteIds.isEmpty()) {
                    System.out.println("清理重复答案记录，recordId=" + record.getId() + "，删除" + toDeleteIds.size() + "条重复记录");
                    examAnswerService.removeByIds(toDeleteIds);
                    // 重新获取清理后的答案列表
                    answers = examAnswerService.list(answerWrapper);
                }
            }
            
            // 检查是否所有题目都有答案记录，没有的话创建
            Set<Long> existingQuestionIds = (answers != null ? answers : new ArrayList<ExamAnswer>()).stream()
                .map(ExamAnswer::getQuestionId)
                .collect(Collectors.toSet());
            
            boolean needRequery = false;
            for (ExamQuestion question : questions) {
                if (!existingQuestionIds.contains(question.getId())) {
                    ExamAnswer newAnswer = new ExamAnswer();
                    newAnswer.setRecordId(record.getId());
                    newAnswer.setQuestionId(question.getId());
                    newAnswer.setUserId(userId);
                    newAnswer.setIsMarked(0);
                    newAnswer.setIsCorrect(0);
                    examAnswerService.save(newAnswer);
                    needRequery = true;
                }
            }
            
            // 如果有新增，重新获取答案列表
            if (needRequery) {
                answers = examAnswerService.list(answerWrapper);
            }

            Map<Long, ExamAnswer> answerMap = new HashMap<>();
            for (ExamAnswer answer : answers) {
                answerMap.put(answer.getQuestionId(), answer);
            }

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("record", record);
            result.put("questions", questions);
            result.put("answers", answerMap);
            result.put("exam", exam);

            return result;
        } catch (Exception e) {
            e.printStackTrace();
            return Map.of("success", false, "message", "进入考试失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional
    public boolean saveAnswer(Long recordId, Long questionId, String answer, Boolean isMarked) {
        LambdaQueryWrapper<ExamAnswer> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExamAnswer::getRecordId, recordId)
              .eq(ExamAnswer::getQuestionId, questionId);
        
        // 使用 list() 替代 getOne()，防止多条记录的问题
        List<ExamAnswer> answerList = examAnswerService.list(wrapper);
        ExamAnswer examAnswer;
        
        if (answerList == null || answerList.isEmpty()) {
            // 如果答案记录不存在，创建一个新的
            examAnswer = new ExamAnswer();
            examAnswer.setRecordId(recordId);
            examAnswer.setQuestionId(questionId);
            
            // 获取用户ID
            ExamRecord record = examRecordService.getById(recordId);
            if (record != null) {
                examAnswer.setUserId(record.getUserId());
            }
            
            examAnswer.setIsMarked(0);
            examAnswer.setIsCorrect(0);
        } else {
            // 如果有多条记录，只保留第一条，删除其他的
            examAnswer = answerList.get(0);
            if (answerList.size() > 1) {
                System.out.println("发现重复答案记录，recordId=" + recordId + ", questionId=" + questionId + "，共" + answerList.size() + "条");
                // 从第2条开始删除重复记录
                for (int i = 1; i < answerList.size(); i++) {
                    examAnswerService.removeById(answerList.get(i).getId());
                }
            }
        }

        examAnswer.setAnswerContent(answer);
        if (isMarked != null) {
            examAnswer.setIsMarked(isMarked ? 1 : 0);
        }
        
        if (examAnswer.getId() == null) {
            return examAnswerService.save(examAnswer);
        } else {
            return examAnswerService.updateById(examAnswer);
        }
    }

    @Override
    public boolean submitExam(Long recordId, String ipAddress, String userAgent) {
        ExamRecord record = examRecordService.getById(recordId);
        if (record == null || record.getStatus() >= 2) {
            return false;
        }

        Exam exam = this.getById(record.getExamId());
        if (exam == null) {
            return false;
        }

        record.setStatus(2);
        record.setSubmitTime(LocalDateTime.now());

        LambdaQueryWrapper<ExamQuestion> questionWrapper = new LambdaQueryWrapper<>();
        questionWrapper.eq(ExamQuestion::getPaperId, record.getPaperId())
                      .eq(ExamQuestion::getIsDeleted, 0);
        List<ExamQuestion> questions = examQuestionService.list(questionWrapper);

        LambdaQueryWrapper<ExamAnswer> answerWrapper = new LambdaQueryWrapper<>();
        answerWrapper.eq(ExamAnswer::getRecordId, recordId);
        List<ExamAnswer> answers = examAnswerService.list(answerWrapper);

        Map<Long, ExamAnswer> answerMap = new HashMap<>();
        for (ExamAnswer answer : answers) {
            answerMap.put(answer.getQuestionId(), answer);
        }

        BigDecimal objectiveScore = BigDecimal.ZERO;
        for (ExamQuestion question : questions) {
            if (question.getType() <= 3) {
                ExamAnswer answer = answerMap.get(question.getId());
                if (answer != null) {
                    boolean isCorrect = false;
                    String answerContent = answer.getAnswerContent();
                    String correctAnswer = question.getAnswer();
                    
                    if (answerContent != null && correctAnswer != null) {
                        if (question.getType() == 2) {
                            // 多选题：按逗号分隔比较
                            java.util.List<String> studentAnswerList = java.util.Arrays.asList(answerContent.split(","));
                            java.util.List<String> correctAnswerList = java.util.Arrays.asList(correctAnswer.split(","));
                            
                            // 排序后比较
                            java.util.Collections.sort(studentAnswerList);
                            java.util.Collections.sort(correctAnswerList);
                            isCorrect = studentAnswerList.equals(correctAnswerList);
                        } else {
                            // 单选题或判断题，直接比较
                            isCorrect = answerContent.equals(correctAnswer);
                        }
                    }
                    
                    answer.setIsCorrect(isCorrect ? 1 : 0);
                    answer.setScore(isCorrect ? question.getScore() : BigDecimal.ZERO);
                    if (isCorrect) {
                        objectiveScore = objectiveScore.add(question.getScore());
                    }
                    examAnswerService.updateById(answer);
                    
                    if (!isCorrect) {
                        try {
                            addToWrongQuestion(record.getUserId(), question.getId(), "exam", exam.getCourseId(), answer.getAnswerContent());
                        } catch (Exception e) {
                            System.err.println("添加错题失败: " + e.getMessage());
                            e.printStackTrace();
                        }
                    }
                }
            }
        }

        record.setObjectiveScore(objectiveScore);
        record.setTotalScore(objectiveScore);
        examRecordService.updateById(record);

        // 创建成绩记录
        try {
            Score score = new Score();
            score.setUserId(record.getUserId());
            score.setCourseId(exam.getCourseId());
            score.setType(3); // 3表示考试类型
            score.setRelationId(exam.getId());
            score.setRelationName(exam.getName());
            score.setScore(objectiveScore);
            score.setTotalScore(exam.getTotalScore());
            score.setDeleted(0);
            scoreService.save(score);
        } catch (Exception e) {
            System.err.println("创建成绩记录失败: " + e.getMessage());
        }

        // 发送考试提交成功通知
        try {
            Message message = new Message();
            message.setUserId(record.getUserId());
            message.setType(2); // 2表示考试相关
            message.setTitle("考试提交成功");
            message.setContent("您提交的考试《" + exam.getName() + "》已成功提交，获得了 " + objectiveScore + " 分！");
            message.setRelationType("exam");
            message.setRelationId(exam.getId());
            message.setIsRead(0);
            message.setIsDeleted(0);
            messageService.save(message);
        } catch (Exception e) {
            System.err.println("发送考试提交通知失败: " + e.getMessage());
        }

        try {
            logAction(recordId, record.getUserId(), "submit", "提交考试", ipAddress, userAgent);
        } catch (Exception e) {
            System.err.println("记录操作日志失败: " + e.getMessage());
        }

        return true;
    }

    @Override
    public Map<String, Object> getExamResult(Long examId, Long userId) {
        LambdaQueryWrapper<ExamRecord> recordWrapper = new LambdaQueryWrapper<>();
        recordWrapper.eq(ExamRecord::getExamId, examId)
                   .eq(ExamRecord::getUserId, userId);
        ExamRecord record = examRecordService.getOne(recordWrapper);

        if (record == null) {
            return null;
        }

        Exam exam = this.getById(examId);
        if (exam == null) {
            return null;
        }

        Map<String, Object> result = new HashMap<>();
        result.put("record", record);
        result.put("exam", exam);

        LambdaQueryWrapper<ExamAnswer> answerWrapper = new LambdaQueryWrapper<>();
        answerWrapper.eq(ExamAnswer::getRecordId, record.getId());
        List<ExamAnswer> answers = examAnswerService.list(answerWrapper);

        LambdaQueryWrapper<ExamQuestion> questionWrapper = new LambdaQueryWrapper<>();
        questionWrapper.eq(ExamQuestion::getPaperId, record.getPaperId())
                      .eq(ExamQuestion::getIsDeleted, 0);
        List<ExamQuestion> questions = examQuestionService.list(questionWrapper);

        List<Map<String, Object>> answerDetails = new ArrayList<>();
        for (ExamAnswer answer : answers) {
            Map<String, Object> answerMap = new HashMap<>();
            answerMap.put("answer", answer);

            ExamQuestion question = questions.stream()
                    .filter(q -> q.getId().equals(answer.getQuestionId()))
                    .findFirst()
                    .orElse(null);
            answerMap.put("question", question);

            answerDetails.add(answerMap);
        }
        result.put("answers", answerDetails);

        return result;
    }

    @Override
    @Transactional
    public boolean logAction(Long recordId, String actionType, String details, String ipAddress, String userAgent) {
        ExamRecord record = examRecordService.getById(recordId);
        Long userId = record != null ? record.getUserId() : null;
        return logAction(recordId, userId, actionType, details, ipAddress, userAgent);
    }

    @Transactional
    public boolean logAction(Long recordId, Long userId, String actionType, String details, String ipAddress, String userAgent) {
        ExamActionLog log = new ExamActionLog();
        log.setRecordId(recordId);
        log.setUserId(userId);
        log.setActionType(actionType);
        log.setDetails(details);
        log.setIpAddress(ipAddress);
        log.setUserAgent(userAgent);
        return examActionLogService.save(log);
    }

    public void addToWrongQuestion(Long userId, Long questionId, String questionType, Long courseId, String wrongAnswer) {
        try {
            LambdaQueryWrapper<WrongQuestion> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(WrongQuestion::getUserId, userId)
                   .eq(WrongQuestion::getQuestionId, questionId)
                   .eq(WrongQuestion::getQuestionType, questionType);
            WrongQuestion existing = wrongQuestionService.getOne(wrapper);

            if (existing != null) {
                existing.setWrongCount(existing.getWrongCount() + 1);
                existing.setWrongTime(LocalDateTime.now());
                existing.setWrongAnswer(wrongAnswer);
                existing.setIsMastered(0);
                wrongQuestionService.updateById(existing);
            } else {
                WrongQuestion wrongQuestion = new WrongQuestion();
                wrongQuestion.setUserId(userId);
                wrongQuestion.setQuestionId(questionId);
                wrongQuestion.setQuestionType(questionType);
                wrongQuestion.setCourseId(courseId);
                wrongQuestion.setWrongAnswer(wrongAnswer);
                wrongQuestion.setWrongTime(LocalDateTime.now());
                wrongQuestion.setWrongCount(1);
                wrongQuestion.setIsMastered(0);
                wrongQuestionService.save(wrongQuestion);
            }
            System.out.println("错题添加成功: userId=" + userId + ", questionId=" + questionId + ", type=" + questionType);
        } catch (Exception e) {
            System.err.println("添加错题异常: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
