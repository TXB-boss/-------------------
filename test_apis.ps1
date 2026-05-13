$baseUrl = "http://localhost:8080/api"
$testResults = @()

function Log-Test {
    param(
        [string]$module,
        [string]$api,
        [string]$status,
        [string]$message = ""
    )
    $testResults += @{
        Module = $module
        Api = $api
        Status = $status
        Message = $message
        Time = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    }
    Write-Host "[$status] $module - $api : $message" -ForegroundColor $(if($status -eq "✅通过"){"Green"}elseif($status -eq "⚠️部分"){"Yellow"}else{"Red"})
}

function Test-Captcha {
    Write-Host "`n=== 测试认证模块 ===" -ForegroundColor Cyan
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/auth/captcha-info" -Method GET -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "认证模块" "获取验证码" "✅通过" "captchaId: $($data.data.captchaId.Substring(0, [Math]::Min(20, $data.data.captchaId.Length)))"
                return $data.data.captchaId
            }
        }
        Log-Test "认证模块" "获取验证码" "❌失败" $response.Content
    } catch {
        Log-Test "认证模块" "获取验证码" "❌失败" $_.Exception.Message
    }
    return $null
}

function Test-SendCode {
    try {
        $url = "$baseUrl/auth/send-code?phone=13800138000&type=register"
        $response = Invoke-WebRequest -Uri $url -Method GET -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "认证模块" "发送短信验证码" "✅通过" "验证码已发送"
                return
            }
        }
        Log-Test "认证模块" "发送短信验证码" "❌失败" $response.Content
    } catch {
        Log-Test "认证模块" "发送短信验证码" "❌失败" $_.Exception.Message
    }
}

function Test-Login {
    param([string]$captchaId)
    try {
        $loginData = @{
            username = "TXB"
            password = "Test123456"
            captcha = "1234"
            captchaId = if($captchaId) { $captchaId } else { "test" }
        } | ConvertTo-Json
        
        $response = Invoke-WebRequest -Uri "$baseUrl/auth/login" -Method POST -Body $loginData -ContentType "application/json" -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                $token = $data.data.token
                $userId = $data.data.userInfo.id
                Log-Test "认证模块" "用户登录" "✅通过" "token: $($token.Substring(0, [Math]::Min(30, $token.Length)))"
                return $token, $userId
            } else {
                Log-Test "认证模块" "用户登录" "⚠️部分" $data.message
                return $null, 1
            }
        }
        Log-Test "认证模块" "用户登录" "❌失败" $response.Content
    } catch {
        Log-Test "认证模块" "用户登录" "❌失败" $_.Exception.Message
    }
    return $null, 1
}

function Test-Logout {
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/auth/logout" -Method POST -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "认证模块" "用户登出" "✅通过"
                return
            }
        }
        Log-Test "认证模块" "用户登出" "❌失败" $response.Content
    } catch {
        Log-Test "认证模块" "用户登出" "❌失败" $_.Exception.Message
    }
}

function Test-CourseModule {
    param([string]$userId)
    Write-Host "`n=== 测试课程模块 ===" -ForegroundColor Cyan
    $headers = @{ "userId" = $userId }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/courses/my?page=1&size=10" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "课程模块" "获取我的课程" "✅通过" "返回数据"
                $courses = $data.data.records
                if ($courses -and $courses.Count -gt 0) {
                    return $courses[0].id
                }
            } else {
                Log-Test "课程模块" "获取我的课程" "⚠️部分" $data.message
            }
        } else {
            Log-Test "课程模块" "获取我的课程" "❌失败" "状态码: $($response.StatusCode)"
        }
    } catch {
        Log-Test "课程模块" "获取我的课程" "❌失败" $_.Exception.Message
    }
    return $null
}

function Test-CourseDetail {
    param([string]$courseId)
    if (-not $courseId) { return }
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/courses/$courseId" -Method GET -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "课程模块" "获取课程详情" "✅通过"
            } else {
                Log-Test "课程模块" "获取课程详情" "⚠️部分" $data.message
            }
        } else {
            Log-Test "课程模块" "获取课程详情" "❌失败" "状态码: $($response.StatusCode)"
        }
    } catch {
        Log-Test "课程模块" "获取课程详情" "❌失败" $_.Exception.Message
    }
}

function Test-ChapterModule {
    param([string]$courseId)
    if (-not $courseId) { 
        Write-Host "跳过章节测试，没有课程ID"
        return 
    }
    Write-Host "`n=== 测试章节模块 ===" -ForegroundColor Cyan
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/courses/$courseId/chapters" -Method GET -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "章节模块" "获取课程章节" "✅通过"
                $chapters = $data.data
                if ($chapters -and $chapters.Count -gt 0) {
                    return $chapters[0].id
                }
            } else {
                Log-Test "章节模块" "获取课程章节" "⚠️部分" $data.message
            }
        } else {
            Log-Test "章节模块" "获取课程章节" "❌失败" "状态码: $($response.StatusCode)"
        }
    } catch {
        Log-Test "章节模块" "获取课程章节" "❌失败" $_.Exception.Message
    }
    return $null
}

function Test-ScoreModule {
    param([string]$userId)
    Write-Host "`n=== 测试成绩模块 ===" -ForegroundColor Cyan
    $headers = @{ "userId" = $userId }
    
    $scoreTypes = @(
        @("course", "获取课程成绩"),
        @("homework", "获取作业成绩"),
        @("exam", "获取考试成绩"),
        @("experiment", "获取实验成绩"),
        @("training", "获取实训成绩")
    )
    
    foreach ($type in $scoreTypes) {
        $scoreType = $type[0]
        $apiName = $type[1]
        try {
            $response = Invoke-WebRequest -Uri "$baseUrl/scores/$scoreType?page=1&size=10" -Method GET -Headers $headers -UseBasicParsing
            if ($response.StatusCode -eq 200) {
                $data = $response.Content | ConvertFrom-Json
                if ($data.code -eq 200) {
                    Log-Test "成绩模块" $apiName "✅通过"
                } else {
                    Log-Test "成绩模块" $apiName "⚠️部分" $data.message
                }
            } else {
                Log-Test "成绩模块" $apiName "❌失败" "状态码: $($response.StatusCode)"
            }
        } catch {
            Log-Test "成绩模块" $apiName "❌失败" $_.Exception.Message
        }
    }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/scores/statistics" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "成绩模块" "获取成绩统计" "✅通过"
            } else {
                Log-Test "成绩模块" "获取成绩统计" "⚠️部分" $data.message
            }
        }
    } catch {
        Log-Test "成绩模块" "获取成绩统计" "❌失败" $_.Exception.Message
    }
}

function Test-ExamModule {
    param([string]$userId)
    Write-Host "`n=== 测试考试模块 ===" -ForegroundColor Cyan
    $headers = @{ "userId" = $userId }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/exams/my?page=1&size=10" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "考试模块" "获取我的考试" "✅通过"
                $exams = $data.data.records
                if ($exams -and $exams.Count -gt 0) {
                    return $exams[0].id
                }
            } else {
                Log-Test "考试模块" "获取我的考试" "⚠️部分" $data.message
            }
        } else {
            Log-Test "考试模块" "获取我的考试" "❌失败" "状态码: $($response.StatusCode)"
        }
    } catch {
        Log-Test "考试模块" "获取我的考试" "❌失败" $_.Exception.Message
    }
    return $null
}

function Test-NoteModule {
    param([string]$userId)
    Write-Host "`n=== 测试笔记模块 ===" -ForegroundColor Cyan
    $headers = @{ "userId" = $userId }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/notes/my?page=1&size=10" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "笔记模块" "获取我的笔记" "✅通过"
                $notes = $data.data.records
                if ($notes -and $notes.Count -gt 0) {
                    return $notes[0].id
                }
            } else {
                Log-Test "笔记模块" "获取我的笔记" "⚠️部分" $data.message
            }
        } else {
            Log-Test "笔记模块" "获取我的笔记" "❌失败" "状态码: $($response.StatusCode)"
        }
    } catch {
        Log-Test "笔记模块" "获取我的笔记" "❌失败" $_.Exception.Message
    }
    return $null
}

function Test-NoteTags {
    param([string]$userId)
    $headers = @{ "userId" = $userId }
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/notes/tags/my" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "笔记模块" "获取我的标签" "✅通过"
            } else {
                Log-Test "笔记模块" "获取我的标签" "⚠️部分" $data.message
            }
        }
    } catch {
        Log-Test "笔记模块" "获取我的标签" "❌失败" $_.Exception.Message
    }
}

function Test-ResourceModule {
    param([string]$userId)
    Write-Host "`n=== 测试资源模块 ===" -ForegroundColor Cyan
    $headers = @{ "userId" = $userId }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/resources/list?page=1&size=10" -Method GET -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "资源模块" "获取资源列表" "✅通过"
            } else {
                Log-Test "资源模块" "获取资源列表" "⚠️部分" $data.message
            }
        }
    } catch {
        Log-Test "资源模块" "获取资源列表" "❌失败" $_.Exception.Message
    }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/resources/favorites?page=1&size=10" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "资源模块" "获取我的收藏" "✅通过"
            }
        }
    } catch {
        Log-Test "资源模块" "获取我的收藏" "❌失败" $_.Exception.Message
    }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/resources/history?page=1&size=10" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "资源模块" "获取浏览历史" "✅通过"
            }
        }
    } catch {
        Log-Test "资源模块" "获取浏览历史" "❌失败" $_.Exception.Message
    }
}

function Test-MessageModule {
    param([string]$userId)
    Write-Host "`n=== 测试消息模块 ===" -ForegroundColor Cyan
    $headers = @{ "userId" = $userId }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/messages/my?page=1&size=10" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "消息模块" "获取我的消息" "✅通过"
            } else {
                Log-Test "消息模块" "获取我的消息" "⚠️部分" $data.message
            }
        }
    } catch {
        Log-Test "消息模块" "获取我的消息" "❌失败" $_.Exception.Message
    }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/messages/unread/count" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "消息模块" "获取未读消息数" "✅通过"
            }
        }
    } catch {
        Log-Test "消息模块" "获取未读消息数" "❌失败" $_.Exception.Message
    }
}

function Test-HomeworkModule {
    param([string]$userId)
    Write-Host "`n=== 测试作业模块 ===" -ForegroundColor Cyan
    $headers = @{ "userId" = $userId }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/homework/my?page=1&size=10" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "作业模块" "获取我的作业" "✅通过"
            } else {
                Log-Test "作业模块" "获取我的作业" "⚠️部分" $data.message
            }
        }
    } catch {
        Log-Test "作业模块" "获取我的作业" "❌失败" $_.Exception.Message
    }
}

function Test-LearningAnalysis {
    param([string]$userId)
    Write-Host "`n=== 测试学习分析模块 ===" -ForegroundColor Cyan
    $headers = @{ "userId" = $userId }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/analysis/profile" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "学习分析" "获取学习画像" "✅通过"
            } else {
                Log-Test "学习分析" "获取学习画像" "⚠️部分" $data.message
            }
        }
    } catch {
        Log-Test "学习分析" "获取学习画像" "❌失败" $_.Exception.Message
    }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/analysis/statistics" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "学习分析" "获取学习统计" "✅通过"
            }
        }
    } catch {
        Log-Test "学习分析" "获取学习统计" "❌失败" $_.Exception.Message
    }
}

function Test-LearningModule {
    param([string]$userId, [string]$courseId)
    Write-Host "`n=== 测试学习记录模块 ===" -ForegroundColor Cyan
    $headers = @{ "userId" = $userId }
    
    if ($courseId) {
        try {
            $response = Invoke-WebRequest -Uri "$baseUrl/learning/progress/$courseId" -Method GET -Headers $headers -UseBasicParsing
            if ($response.StatusCode -eq 200) {
                $data = $response.Content | ConvertFrom-Json
                if ($data.code -eq 200) {
                    Log-Test "学习记录" "获取课程进度" "✅通过"
                }
            }
        } catch {
            Log-Test "学习记录" "获取课程进度" "❌失败" $_.Exception.Message
        }
    }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/learning/records?page=1&size=10" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "学习记录" "获取学习记录" "✅通过"
            }
        }
    } catch {
        Log-Test "学习记录" "获取学习记录" "❌失败" $_.Exception.Message
    }
}

function Test-RecommendationModule {
    param([string]$userId)
    Write-Host "`n=== 测试推荐模块 ===" -ForegroundColor Cyan
    $headers = @{ "userId" = $userId }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/recommendations?page=1&size=10" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "推荐模块" "获取推荐列表" "✅通过"
            }
        }
    } catch {
        Log-Test "推荐模块" "获取推荐列表" "❌失败" $_.Exception.Message
    }
}

function Test-ExperimentModule {
    param([string]$userId)
    Write-Host "`n=== 测试实验模块 ===" -ForegroundColor Cyan
    $headers = @{ "userId" = $userId }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/experiments/my?page=1&size=10" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "实验模块" "获取我的实验" "✅通过"
            }
        }
    } catch {
        Log-Test "实验模块" "获取我的实验" "❌失败" $_.Exception.Message
    }
}

function Test-TrainingModule {
    param([string]$userId)
    Write-Host "`n=== 测试实训模块 ===" -ForegroundColor Cyan
    $headers = @{ "userId" = $userId }
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/trainings/my?page=1&size=10" -Method GET -Headers $headers -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "实训模块" "获取我的实训" "✅通过"
            }
        }
    } catch {
        Log-Test "实训模块" "获取我的实训" "❌失败" $_.Exception.Message
    }
}

function Test-ForumModule {
    param([string]$courseId)
    if (-not $courseId) { return }
    Write-Host "`n=== 测试论坛模块 ===" -ForegroundColor Cyan
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/forum/posts/course/$courseId?page=1&size=10" -Method GET -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            $data = $response.Content | ConvertFrom-Json
            if ($data.code -eq 200) {
                Log-Test "论坛模块" "获取课程帖子" "✅通过"
            }
        }
    } catch {
        Log-Test "论坛模块" "获取课程帖子" "❌失败" $_.Exception.Message
    }
}

function Print-Summary {
    Write-Host "`n" + ("=" * 80)
    Write-Host "测试汇总" -ForegroundColor Cyan
    Write-Host ("=" * 80)
    
    $passed = ($testResults | Where-Object { $_.Status -eq "✅通过" }).Count
    $failed = ($testResults | Where-Object { $_.Status -eq "❌失败" }).Count
    $partial = ($testResults | Where-Object { $_.Status -eq "⚠️部分" }).Count
    $total = $testResults.Count
    
    Write-Host "总测试数: $total"
    Write-Host "✅通过: $passed" -ForegroundColor Green
    Write-Host "⚠️部分: $partial" -ForegroundColor Yellow
    Write-Host "❌失败: $failed" -ForegroundColor Red
    if ($total -gt 0) {
        Write-Host "通过率: $([math]::Round(($passed / $total) * 100, 1))%"
    }
    
    Write-Host "`n" + ("=" * 80)
    Write-Host "详细结果:"
    Write-Host ("=" * 80)
    foreach ($result in $testResults) {
        Write-Host "[$($result.Time)] $($result.Module) - $($result.Api) : $($result.Status) $($result.Message)"
    }
}

Write-Host ("=" * 80)
Write-Host "开始API测试" -ForegroundColor Cyan
Write-Host ("=" * 80)

$captchaId = Test-Captcha
Test-SendCode
$token, $userId = Test-Login $captchaId

$courseId = Test-CourseModule $userId
Test-CourseDetail $courseId
$chapterId = Test-ChapterModule $courseId

Test-ScoreModule $userId
$examId = Test-ExamModule $userId
$noteId = Test-NoteModule $userId
Test-NoteTags $userId
Test-ResourceModule $userId
Test-MessageModule $userId
Test-HomeworkModule $userId
Test-LearningAnalysis $userId
Test-LearningModule $userId $courseId
Test-RecommendationModule $userId
Test-ExperimentModule $userId
Test-TrainingModule $userId
Test-ForumModule $courseId
Test-Logout

Print-Summary
