import requests
import json
from datetime import datetime

BASE_URL = "http://localhost:8080/api"

# 全局变量存储测试结果
test_results = []


def log_test(module, api, status, message=""):
    test_results.append({
        "module": module,
        "api": api,
        "status": status,
        "message": message,
        "time": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    })
    print(f"[{status}] {module} - {api}: {message}")


def test_captcha():
    print("\n=== 测试认证模块 ===")
    try:
        response = requests.get(f"{BASE_URL}/auth/captcha-info")
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("认证模块", "获取验证码", "✅ 通过", f"captchaId: {data['data']['captchaId'][:20]}...")
                return data['data']['captchaId'], data['data'].get('code', '')
        log_test("认证模块", "获取验证码", "❌ 失败", str(response.text))
        return None, None
    except Exception as e:
        log_test("认证模块", "获取验证码", "❌ 失败", str(e))
        return None, None


def test_send_code():
    try:
        response = requests.get(f"{BASE_URL}/auth/send-code", params={"phone": "13800138000", "type": "register"})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("认证模块", "发送短信验证码", "✅ 通过", "验证码已发送")
                return
        log_test("认证模块", "发送短信验证码", "❌ 失败", str(response.text))
    except Exception as e:
        log_test("认证模块", "发送短信验证码", "❌ 失败", str(e))


def test_login(captcha_id, captcha_code):
    try:
        login_data = {
            "username": "TXB",
            "password": "Test123456",
            "captcha": captcha_code if captcha_code else "1234",
            "captchaId": captcha_id if captcha_id else "test"
        }
        response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("认证模块", "用户登录", "✅ 通过", f"token: {data['data']['token'][:30]}...")
                return data['data']['token'], data['data']['userInfo'].get('id', 1)
            else:
                log_test("认证模块", "用户登录", "⚠️ 部分成功", data.get("message", ""))
                return None, 1
        log_test("认证模块", "用户登录", "❌ 失败", str(response.text))
        return None, 1
    except Exception as e:
        log_test("认证模块", "用户登录", "❌ 失败", str(e))
        return None, 1


def test_logout():
    try:
        response = requests.post(f"{BASE_URL}/auth/logout")
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("认证模块", "用户登出", "✅ 通过")
                return
        log_test("认证模块", "用户登出", "❌ 失败", str(response.text))
    except Exception as e:
        log_test("认证模块", "用户登出", "❌ 失败", str(e))


def test_course_module(user_id):
    print("\n=== 测试课程模块 ===")
    headers = {"userId": str(user_id)}
    
    # 测试获取我的课程
    try:
        response = requests.get(f"{BASE_URL}/courses/my", headers=headers, params={"page": 1, "size": 10})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("课程模块", "获取我的课程", "✅ 通过", f"返回数据")
                courses = data.get('data', {}).get('records', [])
                if courses:
                    return courses[0].get('id')
            else:
                log_test("课程模块", "获取我的课程", "⚠️ 有响应", data.get("message", ""))
        else:
            log_test("课程模块", "获取我的课程", "❌ 失败", f"状态码: {response.status_code}")
    except Exception as e:
        log_test("课程模块", "获取我的课程", "❌ 失败", str(e))
    
    return None


def test_chapter_module(course_id):
    if not course_id:
        print("跳过章节测试，没有课程ID")
        return
    
    print("\n=== 测试章节模块 ===")
    # 测试获取课程章节
    try:
        response = requests.get(f"{BASE_URL}/courses/{course_id}/chapters")
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("章节模块", "获取课程章节", "✅ 通过")
                chapters = data.get('data', [])
                if chapters:
                    return chapters[0].get('id')
            else:
                log_test("章节模块", "获取课程章节", "⚠️ 有响应", data.get("message", ""))
        else:
            log_test("章节模块", "获取课程章节", "❌ 失败", f"状态码: {response.status_code}")
    except Exception as e:
        log_test("章节模块", "获取课程章节", "❌ 失败", str(e))
    
    return None


def test_course_detail(course_id):
    if not course_id:
        return
    try:
        response = requests.get(f"{BASE_URL}/courses/{course_id}")
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("课程模块", "获取课程详情", "✅ 通过")
            else:
                log_test("课程模块", "获取课程详情", "⚠️ 有响应", data.get("message", ""))
        else:
            log_test("课程模块", "获取课程详情", "❌ 失败", f"状态码: {response.status_code}")
    except Exception as e:
        log_test("课程模块", "获取课程详情", "❌ 失败", str(e))


def test_favorite_course(course_id, user_id):
    if not course_id:
        return
    headers = {"userId": str(user_id)}
    try:
        response = requests.post(f"{BASE_URL}/courses/{course_id}/favorite", headers=headers, params={"isFavorite": 1})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("课程模块", "收藏课程", "✅ 通过")
            else:
                log_test("课程模块", "收藏课程", "⚠️ 有响应", data.get("message", ""))
        else:
            log_test("课程模块", "收藏课程", "❌ 失败", f"状态码: {response.status_code}")
    except Exception as e:
        log_test("课程模块", "收藏课程", "❌ 失败", str(e))


def test_score_module(user_id):
    print("\n=== 测试成绩模块 ===")
    headers = {"userId": str(user_id)}
    
    score_types = [
        ("course", "获取课程成绩"),
        ("homework", "获取作业成绩"),
        ("exam", "获取考试成绩"),
        ("experiment", "获取实验成绩"),
        ("training", "获取实训成绩")
    ]
    
    for score_type, api_name in score_types:
        try:
            response = requests.get(f"{BASE_URL}/scores/{score_type}", headers=headers, params={"page": 1, "size": 10})
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    log_test("成绩模块", api_name, "✅ 通过")
                else:
                    log_test("成绩模块", api_name, "⚠️ 有响应", data.get("message", ""))
            else:
                log_test("成绩模块", api_name, "❌ 失败", f"状态码: {response.status_code}")
        except Exception as e:
            log_test("成绩模块", api_name, "❌ 失败", str(e))
    
    # 测试成绩统计
    try:
        response = requests.get(f"{BASE_URL}/scores/statistics", headers=headers)
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("成绩模块", "获取成绩统计", "✅ 通过")
            else:
                log_test("成绩模块", "获取成绩统计", "⚠️ 有响应", data.get("message", ""))
    except Exception as e:
        log_test("成绩模块", "获取成绩统计", "❌ 失败", str(e))


def test_exam_module(user_id):
    print("\n=== 测试考试模块 ===")
    headers = {"userId": str(user_id)}
    
    # 测试获取我的考试
    try:
        response = requests.get(f"{BASE_URL}/exams/my", headers=headers, params={"page": 1, "size": 10})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("考试模块", "获取我的考试", "✅ 通过")
                exams = data.get('data', {}).get('records', [])
                if exams:
                    return exams[0].get('id')
            else:
                log_test("考试模块", "获取我的考试", "⚠️ 有响应", data.get("message", ""))
        else:
            log_test("考试模块", "获取我的考试", "❌ 失败", f"状态码: {response.status_code}")
    except Exception as e:
        log_test("考试模块", "获取我的考试", "❌ 失败", str(e))
    
    return None


def test_note_module(user_id):
    print("\n=== 测试笔记模块 ===")
    headers = {"userId": str(user_id)}
    
    # 测试获取我的笔记
    try:
        response = requests.get(f"{BASE_URL}/notes/my", headers=headers, params={"page": 1, "size": 10})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("笔记模块", "获取我的笔记", "✅ 通过")
                notes = data.get('data', {}).get('records', [])
                if notes:
                    return notes[0].get('id')
            else:
                log_test("笔记模块", "获取我的笔记", "⚠️ 有响应", data.get("message", ""))
        else:
            log_test("笔记模块", "获取我的笔记", "❌ 失败", f"状态码: {response.status_code}")
    except Exception as e:
        log_test("笔记模块", "获取我的笔记", "❌ 失败", str(e))
    
    return None


def test_note_tags(user_id):
    headers = {"userId": str(user_id)}
    try:
        response = requests.get(f"{BASE_URL}/notes/tags/my", headers=headers)
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("笔记模块", "获取我的标签", "✅ 通过")
            else:
                log_test("笔记模块", "获取我的标签", "⚠️ 有响应", data.get("message", ""))
    except Exception as e:
        log_test("笔记模块", "获取我的标签", "❌ 失败", str(e))


def test_resource_module(user_id):
    print("\n=== 测试资源模块 ===")
    headers = {"userId": str(user_id)}
    
    # 测试获取资源列表
    try:
        response = requests.get(f"{BASE_URL}/resources/list", params={"page": 1, "size": 10})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("资源模块", "获取资源列表", "✅ 通过")
            else:
                log_test("资源模块", "获取资源列表", "⚠️ 有响应", data.get("message", ""))
        else:
            log_test("资源模块", "获取资源列表", "❌ 失败", f"状态码: {response.status_code}")
    except Exception as e:
        log_test("资源模块", "获取资源列表", "❌ 失败", str(e))
    
    # 测试获取我的收藏
    try:
        response = requests.get(f"{BASE_URL}/resources/favorites", headers=headers, params={"page": 1, "size": 10})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("资源模块", "获取我的收藏", "✅ 通过")
            else:
                log_test("资源模块", "获取我的收藏", "⚠️ 有响应", data.get("message", ""))
    except Exception as e:
        log_test("资源模块", "获取我的收藏", "❌ 失败", str(e))
    
    # 测试获取浏览历史
    try:
        response = requests.get(f"{BASE_URL}/resources/history", headers=headers, params={"page": 1, "size": 10})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("资源模块", "获取浏览历史", "✅ 通过")
            else:
                log_test("资源模块", "获取浏览历史", "⚠️ 有响应", data.get("message", ""))
    except Exception as e:
        log_test("资源模块", "获取浏览历史", "❌ 失败", str(e))


def test_message_module(user_id):
    print("\n=== 测试消息模块 ===")
    headers = {"userId": str(user_id)}
    
    # 测试获取我的消息
    try:
        response = requests.get(f"{BASE_URL}/messages/my", headers=headers, params={"page": 1, "size": 10})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("消息模块", "获取我的消息", "✅ 通过")
            else:
                log_test("消息模块", "获取我的消息", "⚠️ 有响应", data.get("message", ""))
    except Exception as e:
        log_test("消息模块", "获取我的消息", "❌ 失败", str(e))
    
    # 测试获取未读消息数
    try:
        response = requests.get(f"{BASE_URL}/messages/unread/count", headers=headers)
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("消息模块", "获取未读消息数", "✅ 通过")
            else:
                log_test("消息模块", "获取未读消息数", "⚠️ 有响应", data.get("message", ""))
    except Exception as e:
        log_test("消息模块", "获取未读消息数", "❌ 失败", str(e))


def test_homework_module(user_id):
    print("\n=== 测试作业模块 ===")
    headers = {"userId": str(user_id)}
    
    # 测试获取我的作业
    try:
        response = requests.get(f"{BASE_URL}/homework/my", headers=headers, params={"page": 1, "size": 10})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("作业模块", "获取我的作业", "✅ 通过")
            else:
                log_test("作业模块", "获取我的作业", "⚠️ 有响应", data.get("message", ""))
    except Exception as e:
        log_test("作业模块", "获取我的作业", "❌ 失败", str(e))


def test_learning_analysis(user_id):
    print("\n=== 测试学习分析模块 ===")
    headers = {"userId": str(user_id)}
    
    # 测试获取学习画像
    try:
        response = requests.get(f"{BASE_URL}/analysis/profile", headers=headers)
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("学习分析", "获取学习画像", "✅ 通过")
            else:
                log_test("学习分析", "获取学习画像", "⚠️ 有响应", data.get("message", ""))
    except Exception as e:
        log_test("学习分析", "获取学习画像", "❌ 失败", str(e))
    
    # 测试获取学习统计
    try:
        response = requests.get(f"{BASE_URL}/analysis/statistics", headers=headers)
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("学习分析", "获取学习统计", "✅ 通过")
            else:
                log_test("学习分析", "获取学习统计", "⚠️ 有响应", data.get("message", ""))
    except Exception as e:
        log_test("学习分析", "获取学习统计", "❌ 失败", str(e))


def test_learning_module(user_id, course_id):
    print("\n=== 测试学习记录模块 ===")
    headers = {"userId": str(user_id)}
    
    if course_id:
        # 测试获取课程进度
        try:
            response = requests.get(f"{BASE_URL}/learning/progress/{course_id}", headers=headers)
            if response.status_code == 200:
                data = response.json()
                if data.get("code") == 200:
                    log_test("学习记录", "获取课程进度", "✅ 通过")
                else:
                    log_test("学习记录", "获取课程进度", "⚠️ 有响应", data.get("message", ""))
        except Exception as e:
            log_test("学习记录", "获取课程进度", "❌ 失败", str(e))
    
    # 测试获取学习记录
    try:
        response = requests.get(f"{BASE_URL}/learning/records", headers=headers, params={"page": 1, "size": 10})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("学习记录", "获取学习记录", "✅ 通过")
            else:
                log_test("学习记录", "获取学习记录", "⚠️ 有响应", data.get("message", ""))
    except Exception as e:
        log_test("学习记录", "获取学习记录", "❌ 失败", str(e))


def test_recommendation_module(user_id):
    print("\n=== 测试推荐模块 ===")
    headers = {"userId": str(user_id)}
    
    # 测试获取推荐列表
    try:
        response = requests.get(f"{BASE_URL}/recommendations", headers=headers, params={"page": 1, "size": 10})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("推荐模块", "获取推荐列表", "✅ 通过")
            else:
                log_test("推荐模块", "获取推荐列表", "⚠️ 有响应", data.get("message", ""))
    except Exception as e:
        log_test("推荐模块", "获取推荐列表", "❌ 失败", str(e))


def test_experiment_module(user_id):
    print("\n=== 测试实验模块 ===")
    headers = {"userId": str(user_id)}
    
    # 测试获取我的实验
    try:
        response = requests.get(f"{BASE_URL}/experiments/my", headers=headers, params={"page": 1, "size": 10})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("实验模块", "获取我的实验", "✅ 通过")
            else:
                log_test("实验模块", "获取我的实验", "⚠️ 有响应", data.get("message", ""))
    except Exception as e:
        log_test("实验模块", "获取我的实验", "❌ 失败", str(e))


def test_training_module(user_id):
    print("\n=== 测试实训模块 ===")
    headers = {"userId": str(user_id)}
    
    # 测试获取我的实训
    try:
        response = requests.get(f"{BASE_URL}/trainings/my", headers=headers, params={"page": 1, "size": 10})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("实训模块", "获取我的实训", "✅ 通过")
            else:
                log_test("实训模块", "获取我的实训", "⚠️ 有响应", data.get("message", ""))
    except Exception as e:
        log_test("实训模块", "获取我的实训", "❌ 失败", str(e))


def test_forum_module(course_id):
    if not course_id:
        return
    print("\n=== 测试论坛模块 ===")
    
    # 测试获取课程帖子
    try:
        response = requests.get(f"{BASE_URL}/forum/posts/course/{course_id}", params={"page": 1, "size": 10})
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == 200:
                log_test("论坛模块", "获取课程帖子", "✅ 通过")
            else:
                log_test("论坛模块", "获取课程帖子", "⚠️ 有响应", data.get("message", ""))
    except Exception as e:
        log_test("论坛模块", "获取课程帖子", "❌ 失败", str(e))


def print_summary():
    print("\n" + "="*80)
    print("测试汇总")
    print("="*80)
    
    passed = sum(1 for r in test_results if "✅" in r['status'])
    failed = sum(1 for r in test_results if "❌" in r['status'])
    partial = sum(1 for r in test_results if "⚠️" in r['status'])
    
    print(f"总测试数: {len(test_results)}")
    print(f"✅ 通过: {passed}")
    print(f"⚠️ 部分成功: {partial}")
    print(f"❌ 失败: {failed}")
    print(f"通过率: {(passed / len(test_results) * 100):.1f}%" if test_results else "0%")
    
    print("\n" + "="*80)
    print("详细结果:")
    print("="*80)
    for result in test_results:
        print(f"[{result['time']}] {result['module']} - {result['api']}: {result['status']} {result['message']}")


def main():
    print("="*80)
    print("开始API测试")
    print("="*80)
    
    # 1. 测试认证模块
    captcha_id, captcha_code = test_captcha()
    test_send_code()
    token, user_id = test_login(captcha_id, captcha_code)
    
    # 2. 测试课程模块
    course_id = test_course_module(user_id)
    test_course_detail(course_id)
    test_favorite_course(course_id, user_id)
    chapter_id = test_chapter_module(course_id)
    
    # 3. 测试其他模块
    test_score_module(user_id)
    exam_id = test_exam_module(user_id)
    note_id = test_note_module(user_id)
    test_note_tags(user_id)
    test_resource_module(user_id)
    test_message_module(user_id)
    test_homework_module(user_id)
    test_learning_analysis(user_id)
    test_learning_module(user_id, course_id)
    test_recommendation_module(user_id)
    test_experiment_module(user_id)
    test_training_module(user_id)
    test_forum_module(course_id)
    test_logout()
    
    # 打印汇总
    print_summary()


if __name__ == "__main__":
    main()
