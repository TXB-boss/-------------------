package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.*;
import com.education.studentcenter.mapper.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@RestController
@RequestMapping("/test")
@RequiredArgsConstructor
public class TestDataController {

    private final CourseMapper courseMapper;
    private final CourseEnrollmentMapper courseEnrollmentMapper;
    private final ChapterMapper chapterMapper;
    private final SectionMapper sectionMapper;
    private final KnowledgePointMapper knowledgePointMapper;
    private final LearningProgressMapper learningProgressMapper;
    private final LearningRecordMapper learningRecordMapper;
    private final StudentUserMapper studentUserMapper;
    private final PasswordEncoder passwordEncoder;
    private final ScoreMapper scoreMapper;
    private final ScoreAppealMapper scoreAppealMapper;
    private final ExamMapper examMapper;
    private final ExamPaperMapper examPaperMapper;
    private final ExamQuestionMapper examQuestionMapper;
    private final ExamRecordMapper examRecordMapper;
    private final ExamAnswerMapper examAnswerMapper;
    private final NoteMapper noteMapper;
    private final NoteTagMapper noteTagMapper;
    private final NoteTagRelationMapper noteTagRelationMapper;
    private final NoteHistoryMapper noteHistoryMapper;

    // 已禁用，使用 database/full_test_data.sql 来初始化数据
    @PostMapping("/init-data")
    @Transactional(rollbackFor = Exception.class)
    public Result<String> initTestData() {
        return Result.error("此接口已禁用，请使用 database/full_test_data.sql 来初始化数据");
    }
    
    private void clearAllData() {
        // 按顺序删除，避免外键约束
        LambdaQueryWrapper<ExamAnswer> examAnswerWrapper = new LambdaQueryWrapper<>();
        examAnswerMapper.delete(examAnswerWrapper);

        LambdaQueryWrapper<ExamRecord> examRecordWrapper = new LambdaQueryWrapper<>();
        examRecordMapper.delete(examRecordWrapper);

        LambdaQueryWrapper<ExamQuestion> examQuestionWrapper = new LambdaQueryWrapper<>();
        examQuestionMapper.delete(examQuestionWrapper);

        LambdaQueryWrapper<ExamPaper> examPaperWrapper = new LambdaQueryWrapper<>();
        examPaperMapper.delete(examPaperWrapper);

        LambdaQueryWrapper<Exam> examWrapper = new LambdaQueryWrapper<>();
        examMapper.delete(examWrapper);

        LambdaQueryWrapper<ScoreAppeal> appealWrapper = new LambdaQueryWrapper<>();
        scoreAppealMapper.delete(appealWrapper);
        
        LambdaQueryWrapper<Score> scoreWrapper = new LambdaQueryWrapper<>();
        scoreMapper.delete(scoreWrapper);
        
        LambdaQueryWrapper<LearningRecord> recordWrapper = new LambdaQueryWrapper<>();
        learningRecordMapper.delete(recordWrapper);
        
        LambdaQueryWrapper<LearningProgress> progressWrapper = new LambdaQueryWrapper<>();
        learningProgressMapper.delete(progressWrapper);
        
        LambdaQueryWrapper<KnowledgePoint> knowledgeWrapper = new LambdaQueryWrapper<>();
        knowledgePointMapper.delete(knowledgeWrapper);
        
        LambdaQueryWrapper<Section> sectionWrapper = new LambdaQueryWrapper<>();
        sectionMapper.delete(sectionWrapper);
        
        LambdaQueryWrapper<Chapter> chapterWrapper = new LambdaQueryWrapper<>();
        chapterMapper.delete(chapterWrapper);
        
        LambdaQueryWrapper<CourseEnrollment> enrollmentWrapper = new LambdaQueryWrapper<>();
        courseEnrollmentMapper.delete(enrollmentWrapper);
        
        LambdaQueryWrapper<Course> courseWrapper = new LambdaQueryWrapper<>();
        courseMapper.delete(courseWrapper);
        
        // 清除笔记相关数据
        LambdaQueryWrapper<NoteHistory> noteHistoryWrapper = new LambdaQueryWrapper<>();
        noteHistoryMapper.delete(noteHistoryWrapper);
        
        LambdaQueryWrapper<NoteTagRelation> noteTagRelationWrapper = new LambdaQueryWrapper<>();
        noteTagRelationMapper.delete(noteTagRelationWrapper);
        
        LambdaQueryWrapper<NoteTag> noteTagWrapper = new LambdaQueryWrapper<>();
        noteTagMapper.delete(noteTagWrapper);
        
        LambdaQueryWrapper<Note> noteWrapper = new LambdaQueryWrapper<>();
        noteMapper.delete(noteWrapper);
        
        // 清除所有用户（不只TXB）
        LambdaQueryWrapper<StudentUser> userWrapper = new LambdaQueryWrapper<>();
        studentUserMapper.delete(userWrapper);
    }
    
    private void createScoreTestData(Long userId, Long course1Id, Long course2Id) {
        Random random = new Random();
        
        // 课程成绩
        createScore(userId, course1Id, 1, 1L, "Java程序设计基础-期末成绩", 
            new BigDecimal(85), new BigDecimal(100), 3, "良好", "2024-2025第一学期");
        createScore(userId, course2Id, 1, 2L, "数据结构与算法-期末成绩", 
            new BigDecimal(78), new BigDecimal(100), 8, "中等", "2024-2025第一学期");
        
        // 作业成绩
        for (int i = 1; i <= 5; i++) {
            int score = 60 + random.nextInt(40);
            createScore(userId, course1Id, 2, 100L + i, "Java第" + i + "次作业", 
                new BigDecimal(score), new BigDecimal(100), i + 2, null, "2024-2025第一学期");
        }
        
        // 考试成绩
        createScore(userId, course1Id, 3, 201L, "Java期中考试", 
            new BigDecimal(82), new BigDecimal(100), 5, "继续努力", "2024-2025第一学期");
        createScore(userId, course1Id, 3, 202L, "Java期末考试", 
            new BigDecimal(88), new BigDecimal(100), 2, "优秀", "2024-2025第一学期");
        createScore(userId, course2Id, 3, 203L, "数据结构期中考试", 
            new BigDecimal(75), new BigDecimal(100), 10, null, "2024-2025第一学期");
        
        // 实验成绩
        createScore(userId, course1Id, 4, 301L, "Java基础实验", 
            new BigDecimal(90), new BigDecimal(100), 1, "完成出色", "2024-2025第一学期");
        createScore(userId, course2Id, 4, 302L, "链表实现实验", 
            new BigDecimal(72), new BigDecimal(100), 6, null, "2024-2025第一学期");
        
        // 实训成绩
        createScore(userId, course1Id, 5, 401L, "Java实训项目", 
            new BigDecimal(85), new BigDecimal(100), 3, null, "2024-2025第一学期");
        
        // 创建一个申诉记录
        ScoreAppeal appeal = new ScoreAppeal();
        appeal.setUserId(userId);
        appeal.setScoreId(1L);
        appeal.setType(3);
        appeal.setTitle("Java期中考试成绩申诉");
        appeal.setContent("我认为我的Java期中考试成绩有问题，希望老师重新检查一下我的试卷第3大题的评分。");
        appeal.setStatus(0);
        appeal.setCreateTime(LocalDateTime.now());
        appeal.setUpdateTime(LocalDateTime.now());
        scoreAppealMapper.insert(appeal);
    }
    
    private void createScore(Long userId, Long courseId, Integer type, Long relationId, 
                            String relationName, BigDecimal score, BigDecimal totalScore, 
                            Integer rank, String comment, String semester) {
        Score s = new Score();
        s.setUserId(userId);
        s.setCourseId(courseId);
        s.setType(type);
        s.setRelationId(relationId);
        s.setRelationName(relationName);
        s.setScore(score);
        s.setTotalScore(totalScore);
        s.setRank(rank);
        s.setComment(comment);
        s.setSemester(semester);
        s.setDeleted(0);
        s.setCreateTime(LocalDateTime.now());
        s.setUpdateTime(LocalDateTime.now());
        scoreMapper.insert(s);
    }
    
    private void createChapterAndSections(Long courseId, String chapterTitle, int sortOrder) {
        Chapter chapter = new Chapter();
        chapter.setCourseId(courseId);
        chapter.setParentId(0L);
        chapter.setTitle(chapterTitle);
        chapter.setDescription("本章主要讲解" + chapterTitle + "的相关内容。");
        chapter.setSortOrder(sortOrder);
        chapter.setDeleted(0);
        chapterMapper.insert(chapter);
        
        // 示例视频URL列表
        String[] videoUrls = {
            "https://www.w3schools.com/html/mov_bbb.mp4",
            "https://www.w3schools.com/html/movie.mp4",
            "https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4"
        };
        
        for (int i = 1; i <= 3; i++) {
            Section section = new Section();
            section.setChapterId(chapter.getId());
            section.setCourseId(courseId);
            section.setTitle(chapterTitle + " - 第" + i + "节");
            section.setDescription("这是" + chapterTitle + "第" + i + "节的内容。");
            section.setSortOrder(i);
            section.setDuration(45);
            section.setResourceType("video");
            section.setResourceUrl(videoUrls[(i - 1) % 3]);
            section.setIsFree(1);
            section.setDeleted(0);
            sectionMapper.insert(section);
        }
    }

    private void createExamTestData(Long userId, Long course1Id, Long course2Id) {
        // 创建Java期中考试
        Exam exam1 = new Exam();
        exam1.setCourseId(course1Id);
        exam1.setName("Java程序设计基础 - 期中考试");
        exam1.setDescription("本次考试主要测试学生对Java基础语法和面向对象编程的掌握程度。");
        exam1.setType(2);
        exam1.setTotalScore(new BigDecimal("100"));
        exam1.setPassScore(new BigDecimal("60"));
        exam1.setDuration(60);
        exam1.setStartTime(LocalDateTime.now().minusHours(1));
        exam1.setEndTime(LocalDateTime.now().plusDays(7));
        exam1.setMaxEnterCount(3);
        exam1.setAllowCheatScreenCount(3);
        exam1.setShowAnswer(1);
        exam1.setShowScore(1);
        exam1.setStatus(1);
        exam1.setDeleted(0);
        examMapper.insert(exam1);

        // 创建Java期中试卷
        ExamPaper paper1 = new ExamPaper();
        paper1.setExamId(exam1.getId());
        paper1.setName("Java期中试卷A卷");
        paper1.setTotalScore(new BigDecimal("100"));
        paper1.setTotalQuestions(10);
        paper1.setIsDeleted(0);
        examPaperMapper.insert(paper1);

        // 创建Java期末考试
        Exam exam2 = new Exam();
        exam2.setCourseId(course1Id);
        exam2.setName("Java程序设计基础 - 期末考试");
        exam2.setDescription("本次期末考试，全面考核本课程所学内容。");
        exam2.setType(3);
        exam2.setTotalScore(new BigDecimal("100"));
        exam2.setPassScore(new BigDecimal("60"));
        exam2.setDuration(90);
        exam2.setStartTime(LocalDateTime.now().minusDays(10));
        exam2.setEndTime(LocalDateTime.now().minusDays(5));
        exam2.setMaxEnterCount(1);
        exam2.setAllowCheatScreenCount(2);
        exam2.setShowAnswer(1);
        exam2.setShowScore(1);
        exam2.setStatus(2);
        exam2.setDeleted(0);
        examMapper.insert(exam2);

        // 创建Java期末试卷
        ExamPaper paper2 = new ExamPaper();
        paper2.setExamId(exam2.getId());
        paper2.setName("Java期末试卷A卷");
        paper2.setTotalScore(new BigDecimal("100"));
        paper2.setTotalQuestions(12);
        paper2.setIsDeleted(0);
        examPaperMapper.insert(paper2);

        // 创建一个已完成的考试记录
        ExamRecord record = new ExamRecord();
        record.setExamId(exam2.getId());
        record.setUserId(userId);
        record.setPaperId(paper2.getId());
        record.setEnterCount(1);
        record.setCheatScreenCount(0);
        record.setStatus(2);
        record.setTotalScore(new BigDecimal("88"));
        record.setObjectiveScore(new BigDecimal("78"));
        record.setSubjectiveScore(new BigDecimal("10"));
        record.setEnterTime(LocalDateTime.now().minusDays(8));
        record.setSubmitTime(LocalDateTime.now().minusDays(8));
        record.setComment("整体表现不错，继续保持！");
        examRecordMapper.insert(record);

        // 数据结构考试
        Exam exam3 = new Exam();
        exam3.setCourseId(course2Id);
        exam3.setName("数据结构与算法 - 期中考试");
        exam3.setDescription("测试学生对线性表、栈、队列等基础知识的掌握。");
        exam3.setType(2);
        exam3.setTotalScore(new BigDecimal("100"));
        exam3.setPassScore(new BigDecimal("60"));
        exam3.setDuration(60);
        exam3.setStartTime(LocalDateTime.now().plusDays(3));
        exam3.setEndTime(LocalDateTime.now().plusDays(10));
        exam3.setMaxEnterCount(2);
        exam3.setAllowCheatScreenCount(3);
        exam3.setShowAnswer(1);
        exam3.setShowScore(1);
        exam3.setStatus(1);
        exam3.setDeleted(0);
        examMapper.insert(exam3);

        // 创建数据结构试卷
        ExamPaper paper3 = new ExamPaper();
        paper3.setExamId(exam3.getId());
        paper3.setName("数据结构期中试卷A卷");
        paper3.setTotalScore(new BigDecimal("100"));
        paper3.setTotalQuestions(8);
        paper3.setIsDeleted(0);
        examPaperMapper.insert(paper3);
    }
    
    @DeleteMapping("/clear-data")
    @Transactional(rollbackFor = Exception.class)
    public Result<String> clearTestData() {
        try {
            clearAllData();
            return Result.success("测试数据清除成功！");
        } catch (Exception e) {
            e.printStackTrace();
            return Result.error("清除失败：" + e.getMessage());
        }
    }

    private void createNoteTestData(Long userId, Long course1Id, Long course2Id) {
        // 创建笔记标签
        NoteTag tag1 = new NoteTag();
        tag1.setUserId(userId);
        tag1.setName("重要");
        tag1.setColor("#ff4d4f");
        tag1.setSortOrder(1);
        tag1.setIsDeleted(0);
        noteTagMapper.insert(tag1);

        NoteTag tag2 = new NoteTag();
        tag2.setUserId(userId);
        tag2.setName("复习");
        tag2.setColor("#52c41a");
        tag2.setSortOrder(2);
        tag2.setIsDeleted(0);
        noteTagMapper.insert(tag2);

        NoteTag tag3 = new NoteTag();
        tag3.setUserId(userId);
        tag3.setName("疑问");
        tag3.setColor("#faad14");
        tag3.setSortOrder(3);
        tag3.setIsDeleted(0);
        noteTagMapper.insert(tag3);

        // 创建笔记1
        Note note1 = new Note();
        note1.setUserId(userId);
        note1.setCourseId(course1Id);
        note1.setTitle("Java基础语法要点");
        note1.setContent("## Java基础语法\n\n### 1. 变量与数据类型\n\nJava中有8种基本数据类型：\n- byte: 1字节\n- short: 2字节\n- int: 4字节\n- long: 8字节\n- float: 4字节\n- double: 8字节\n- char: 2字节\n- boolean: 1位\n\n### 2. 控制语句\n\n包括if-else、switch-case、for循环、while循环、do-while循环等。\n\n### 3. 方法定义\n\n```java\npublic void methodName(参数列表) {\n    // 方法体\n}\n```\n\n这是Java编程的基础，需要好好掌握。");
        note1.setIsTop(1);
        note1.setIsPublic(0);
        note1.setViewCount(5);
        note1.setLikeCount(2);
        note1.setDeleted(0);
        noteMapper.insert(note1);

        // 关联标签
        NoteTagRelation relation1 = new NoteTagRelation();
        relation1.setNoteId(note1.getId());
        relation1.setTagId(tag1.getId());
        noteTagRelationMapper.insert(relation1);

        NoteTagRelation relation2 = new NoteTagRelation();
        relation2.setNoteId(note1.getId());
        relation2.setTagId(tag2.getId());
        noteTagRelationMapper.insert(relation2);

        // 创建历史版本
        NoteHistory history1 = new NoteHistory();
        history1.setNoteId(note1.getId());
        history1.setVersion(1);
        history1.setTitle("Java基础语法要点");
        history1.setContent("## Java基础语法\n\n这是第一个版本");
        noteHistoryMapper.insert(history1);

        // 创建笔记2
        Note note2 = new Note();
        note2.setUserId(userId);
        note2.setCourseId(course1Id);
        note2.setTitle("面向对象编程总结");
        note2.setContent("## 面向对象编程\n\n### 核心概念\n\n1. 封装\n2. 继承\n3. 多态\n\n### 类与对象\n\n类是对象的模板，对象是类的实例。\n\n```java\npublic class Person {\n    private String name;\n    private int age;\n    \n    public Person(String name, int age) {\n        this.name = name;\n        this.age = age;\n    }\n    \n    // getter和setter方法\n}\n```\n\n面向对象编程是Java的核心思想。");
        note2.setIsTop(0);
        note2.setIsPublic(0);
        note2.setViewCount(3);
        note2.setLikeCount(1);
        note2.setDeleted(0);
        noteMapper.insert(note2);

        // 关联标签
        NoteTagRelation relation3 = new NoteTagRelation();
        relation3.setNoteId(note2.getId());
        relation3.setTagId(tag2.getId());
        noteTagRelationMapper.insert(relation3);

        // 创建笔记3
        Note note3 = new Note();
        note3.setUserId(userId);
        note3.setCourseId(course2Id);
        note3.setTitle("线性表的实现");
        note3.setContent("## 线性表\n\n线性表有两种实现方式：顺序表和链表。\n\n### 顺序表\n\n使用数组实现，随机访问快，插入删除慢。\n\n### 链表\n\n使用指针连接节点，插入删除快，随机访问慢。\n\n### 常见操作\n\n- 插入\n- 删除\n- 查找\n- 遍历\n\n关于链表的实现还有一些疑问，需要再仔细看一下教材。");
        note3.setIsTop(0);
        note3.setIsPublic(1);
        note3.setShareToken("abc123xyz789");
        note3.setViewCount(10);
        note3.setLikeCount(3);
        note3.setDeleted(0);
        noteMapper.insert(note3);

        // 关联标签
        NoteTagRelation relation4 = new NoteTagRelation();
        relation4.setNoteId(note3.getId());
        relation4.setTagId(tag3.getId());
        noteTagRelationMapper.insert(relation4);
    }
}
