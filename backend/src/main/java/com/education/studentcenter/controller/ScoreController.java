package com.education.studentcenter.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.education.studentcenter.common.Result;
import com.education.studentcenter.entity.Score;
import com.education.studentcenter.entity.ScoreAppeal;
import com.education.studentcenter.service.ScoreAppealService;
import com.education.studentcenter.service.ScoreService;
import com.education.studentcenter.util.UserContextUtil;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.io.OutputStream;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/scores")
@RequiredArgsConstructor
public class ScoreController {
    private final ScoreService scoreService;
    private final ScoreAppealService scoreAppealService;

    @GetMapping("/course")
    public Result<Page<Score>> getCourseScores(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Score> result = scoreService.getScoresByType(userId, 1, page, size);
        return Result.success(result);
    }

    @GetMapping("/homework")
    public Result<Page<Score>> getHomeworkScores(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Score> result = scoreService.getScoresByType(userId, 2, page, size);
        return Result.success(result);
    }

    @GetMapping("/exam")
    public Result<Page<Score>> getExamScores(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Score> result = scoreService.getScoresByType(userId, 3, page, size);
        return Result.success(result);
    }

    @GetMapping("/experiment")
    public Result<Page<Score>> getExperimentScores(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Score> result = scoreService.getScoresByType(userId, 4, page, size);
        return Result.success(result);
    }

    @GetMapping("/training")
    public Result<Page<Score>> getTrainingScores(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<Score> result = scoreService.getScoresByType(userId, 5, page, size);
        return Result.success(result);
    }

    @GetMapping("/statistics")
    public Result<Map<String, Object>> getStatistics(
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) Integer type) {
        Long userId = UserContextUtil.getCurrentUserId();
        Map<String, Object> result = scoreService.getStatistics(userId, courseId, type);
        return Result.success(result);
    }

    @GetMapping("/transcript")
    public Result<Map<String, Object>> getTranscript(
            @RequestParam(required = false) String semester) {
        Long userId = UserContextUtil.getCurrentUserId();
        Map<String, Object> result = scoreService.getTranscript(userId, semester);
        return Result.success(result);
    }

    @GetMapping("/transcript/excel")
    public void downloadTranscriptExcel(
            @RequestParam(required = false) String semester,
            HttpServletResponse response) throws IOException {
        Long userId = UserContextUtil.getCurrentUserId();
        Map<String, Object> transcriptData = scoreService.getTranscript(userId, semester);
        @SuppressWarnings("unchecked")
        List<Score> scores = (List<Score>) transcriptData.get("scores");
        
        if (scores == null || scores.isEmpty()) {
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"code\":500,\"message\":\"暂无成绩单数据\"}");
            return;
        }

        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("成绩单");
            
            String[] typeMap = {"", "课程", "作业", "考试", "实验", "实训"};
            
            Row headerRow = sheet.createRow(0);
            String[] headers = {"名称", "类型", "得分", "满分", "排名", "学期", "评语"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                CellStyle headerStyle = workbook.createCellStyle();
                Font headerFont = workbook.createFont();
                headerFont.setBold(true);
                headerStyle.setFont(headerFont);
                cell.setCellStyle(headerStyle);
            }
            
            int rowNum = 1;
            double totalScore = 0;
            double totalMaxScore = 0;
            
            for (Score score : scores) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(score.getRelationName() != null ? score.getRelationName() : "");
                row.createCell(1).setCellValue(typeMap[score.getType()]);
                row.createCell(2).setCellValue(score.getScore() != null ? score.getScore().doubleValue() : 0);
                row.createCell(3).setCellValue(score.getTotalScore() != null ? score.getTotalScore().doubleValue() : 0);
                row.createCell(4).setCellValue(score.getRank() != null ? "第" + score.getRank() + "名" : "-");
                row.createCell(5).setCellValue(score.getSemester() != null ? score.getSemester() : "");
                row.createCell(6).setCellValue(score.getComment() != null ? score.getComment() : "");
                
                if (score.getScore() != null) totalScore += score.getScore().doubleValue();
                if (score.getTotalScore() != null) totalMaxScore += score.getTotalScore().doubleValue();
            }
            
            Row summaryRow = sheet.createRow(rowNum);
            summaryRow.createCell(0).setCellValue("平均成绩");
            summaryRow.createCell(2).setCellValue(scores.size() > 0 ? totalScore / scores.size() : 0);
            
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }
            
            response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
            String fileName = URLEncoder.encode("成绩单", StandardCharsets.UTF_8).replaceAll("\\+", "%20");
            response.setHeader("Content-Disposition", "attachment; filename*=UTF-8''" + fileName + ".xlsx");
            
            try (OutputStream outputStream = response.getOutputStream()) {
                workbook.write(outputStream);
            }
        }
    }

    @DeleteMapping("/appeal/{id}")
    public Result<String> cancelAppeal(@PathVariable Long id) {
        Long userId = UserContextUtil.getCurrentUserId();
        boolean success = scoreAppealService.cancelAppeal(id, userId);
        return success ? Result.success("撤销申诉成功") : Result.error("撤销申诉失败，申诉不存在或已处理完成");
    }

    @PostMapping("/appeal")
    public Result<String> submitAppeal(@RequestBody ScoreAppeal appeal) {
        Long userId = UserContextUtil.getCurrentUserId();
        appeal.setUserId(userId);
        boolean success = scoreAppealService.submitAppeal(appeal);
        return success ? Result.success("申诉提交成功") : Result.error("申诉提交失败");
    }

    @GetMapping("/appeals/my")
    public Result<Page<ScoreAppeal>> getMyAppeals(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        Long userId = UserContextUtil.getCurrentUserId();
        Page<ScoreAppeal> result = scoreAppealService.getMyAppeals(userId, page, size);
        return Result.success(result);
    }
}
