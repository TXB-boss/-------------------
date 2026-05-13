import request from '../utils/request'

export const authApi = {
  login: (data: any) => request.post('/auth/login', data),
  register: (data: any) => request.post('/auth/register', data),
  sendCode: (phone: string, type: string) => request.get('/auth/send-code', { params: { phone, type } }),
  getCaptchaInfo: () => request.get('/auth/captcha-info'),
  logout: () => request.post('/auth/logout'),
  refreshToken: () => request.post('/auth/refresh-token'),
}

export const homeApi = {
  getAnnouncements: () => request.get('/home/announcements'),
  getTodos: () => request.get('/home/todos'),
  getStatistics: () => request.get('/home/statistics'),
}

export const courseApi = {
  getMyCourses: (params: { page?: number; size?: number; status?: number }) => 
    request.get('/courses/my', { params }),
  getCourseDetail: (id: number) => request.get(`/courses/${id}`),
  toggleFavorite: (id: number, isFavorite: boolean) => 
    request.post(`/courses/${id}/favorite`, {}, { params: { isFavorite } }),
  getChapters: (courseId: number) => request.get(`/courses/${courseId}/chapters`),
  completeChapter: (id: number) => request.put(`/courses/chapters/${id}/complete`),
}

export const resourceApi = {
    getResource: (id: number) => request.get(`/resources/${id}`),
    updateProgress: (id: number, position: number, duration?: number) => 
        request.put(`/resources/${id}/progress`, {}, { params: { position, duration } }),
    getResourceList: (params: { page?: number; size?: number; type?: string; categoryId?: number; courseId?: number }) => 
        request.get('/resources/list', { params }),
    getResourceDetail: (id: number) => request.get(`/resources/detail/${id}`),
    searchResources: (keyword: string, page?: number, size?: number) => 
        request.get('/resources/search', { params: { keyword, page, size } }),
    getKnowledgePointTree: () => request.get('/resources/knowledge-points/tree'),
    getCategoryTree: () => request.get('/resources/categories/tree'),
    addFavorite: (id: number) => request.post(`/resources/${id}/favorite`),
    removeFavorite: (id: number) => request.delete(`/resources/${id}/favorite`),
    checkFavorite: (id: number) => request.get(`/resources/${id}/favorite/check`),
    getFavorites: (params: { page?: number; size?: number }) => 
        request.get('/resources/favorites', { params }),
    addHistory: (id: number, viewDuration?: number, lastPosition?: number) => 
        request.post(`/resources/${id}/history`, {}, { params: { viewDuration, lastPosition } }),
    getHistory: (params: { page?: number; size?: number }) => 
        request.get('/resources/history', { params }),
    clearHistory: () => request.delete('/resources/history'),
}

export const learningApi = {
  saveProgress: (data: { sectionId: number; position: number; duration?: number }) => 
    request.post('/learning/progress', data),
  completeProgress: (data: { sectionId: number }) => 
    request.post('/learning/progress/complete', data),
  getCourseProgress: (courseId: number) => request.get(`/learning/progress/${courseId}`),
  getLearningRecords: (params: { courseId?: number; startTime?: string; endTime?: string; page?: number; size?: number }) => 
    request.get('/learning/records', { params }),
  exportRecords: (params: { courseId?: number; startTime?: string; endTime?: string }) => 
    request.get('/learning/records/export', { params, responseType: 'blob' }),
}

export const homeworkApi = {
    getMyHomeworks: (params: { page?: number; size?: number; courseId?: number; status?: number }) => 
        request.get('/homework/my', { params }),
    getHomeworkDetail: (id: number) => request.get(`/homework/${id}`),
    getQuestions: (id: number) => request.get(`/homework/${id}/questions`),
    getSubmission: (id: number) => request.get(`/homework/${id}/submission`),
    saveDraft: (id: number, answers: any[]) => request.post(`/homework/${id}/draft`, answers),
    submitHomework: (id: number, answers: any[]) => request.post(`/homework/${id}/submit`, answers),
    getGradedResult: (submissionId: number) => request.get(`/homework/submission/${submissionId}/result`),
    getWrongQuestions: (params: { page?: number; size?: number; courseId?: number; isMastered?: number }) => 
        request.get('/homework/wrong-questions', { params }),
    retryWrongQuestion: (id: number, answer: string) => request.post(`/homework/wrong-questions/${id}/retry`, { answer }),
    markAsMastered: (id: number) => request.post(`/homework/wrong-questions/${id}/mastered`),
    deleteWrongQuestion: (id: number) => request.delete(`/homework/wrong-questions/${id}`),
}

export const examApi = {
    getMyExams: (params: { page?: number; size?: number; courseId?: number; status?: number }) => 
        request.get('/exams/my', { params }),
    getExamDetail: (id: number) => request.get(`/exams/${id}`),
    getQuestions: (id: number) => request.get(`/exams/${id}/questions`),
    enterExam: (id: number) => request.post(`/exams/${id}/enter`),
    saveAnswer: (data: { recordId: number; questionId: number; answer?: string; isMarked?: boolean }) => 
        request.post('/exams/answer/save', data),
    submitExam: (recordId: number) => request.post(`/exams/${recordId}/submit`),
    getExamResult: (id: number) => request.get(`/exams/${id}/result`),
    logAction: (data: { recordId: number; actionType: string; details?: string }) => 
        request.post('/exams/action/log', data),
}

export const scoreApi = {
    getCourseScores: (params: { page?: number; size?: number }) => 
        request.get('/scores/course', { params }),
    getHomeworkScores: (params: { page?: number; size?: number }) => 
        request.get('/scores/homework', { params }),
    getExamScores: (params: { page?: number; size?: number }) => 
        request.get('/scores/exam', { params }),
    getExperimentScores: (params: { page?: number; size?: number }) => 
        request.get('/scores/experiment', { params }),
    getTrainingScores: (params: { page?: number; size?: number }) => 
        request.get('/scores/training', { params }),
    getStatistics: (params: { courseId?: number; type?: number }) => 
        request.get('/scores/statistics', { params }),
    getTranscript: (params: { semester?: string }) => 
        request.get('/scores/transcript', { params }),
    downloadTranscriptExcel: (params: { semester?: string }) => 
        request.get('/scores/transcript/excel', { params, responseType: 'blob' }),
    submitAppeal: (data: any) => 
        request.post('/scores/appeal', data),
    cancelAppeal: (id: number) => 
        request.delete(`/scores/appeal/${id}`),
    getMyAppeals: (params: { page?: number; size?: number }) => 
        request.get('/scores/appeals/my', { params }),
}

export const noteApi = {
    getMyNotes: (params: { page?: number; size?: number; courseId?: number; keyword?: string; tagId?: number; isFavorite?: boolean }) => 
        request.get('/notes/my', { params }),
    getNoteDetail: (id: number) => request.get(`/notes/${id}`),
    createNote: (data: { title: string; content: string; courseId?: number; chapterId?: number; sectionId?: number; knowledgePointId?: number; tagIds?: number[] }) => 
        request.post('/notes', data),
    updateNote: (id: number, data: { title: string; content: string; courseId?: number; chapterId?: number; sectionId?: number; knowledgePointId?: number; tagIds?: number[] }) => 
        request.put(`/notes/${id}`, data),
    deleteNote: (id: number) => request.delete(`/notes/${id}`),
    toggleTop: (id: number, isTop: boolean) => 
        request.post(`/notes/${id}/toggle-top`, { isTop }),
    toggleFavorite: (id: number, isFavorite: boolean) => 
        request.post(`/notes/${id}/toggle-favorite`, { isFavorite }),
    getNoteHistory: (id: number) => request.get(`/notes/${id}/history`),
    restoreNote: (id: number, historyId: number) => 
        request.post(`/notes/${id}/restore/${historyId}`),
    shareNote: (id: number, isPublic: boolean) => 
        request.post(`/notes/${id}/share`, { isPublic }),
    getSharedNote: (token: string) => request.get(`/notes/shared/${token}`),
    getMyTags: () => request.get('/notes/tags/my'),
    createTag: (data: { name: string; color?: string; sortOrder?: number }) => 
        request.post('/notes/tags', data),
    deleteTag: (id: number) => request.delete(`/notes/tags/${id}`),
}

export const interactionApi = {
    getCourseComments: (courseId: number, page?: number, size?: number) => 
        request.get(`/comments/course/${courseId}`, { params: { page, size } }),
    addComment: (data: any) => request.post('/comments', data),
    deleteComment: (id: number) => request.delete(`/comments/${id}`),
    likeComment: (id: number) => request.post(`/comments/${id}/like`),
    getCourseQuestions: (courseId: number, page?: number, size?: number) => 
        request.get(`/questions/course/${courseId}`, { params: { page, size } }),
    getMyQuestions: (page?: number, size?: number) => 
        request.get('/questions/my', { params: { page, size } }),
    getQuestionDetail: (id: number) => request.get(`/questions/${id}`),
    askQuestion: (data: any) => request.post('/questions', data),
    answerQuestion: (data: any) => request.post('/questions/answer', data),
    acceptAnswer: (questionId: number, answerId: number) => 
        request.put(`/questions/${questionId}/accept/${answerId}`),
    getMyMessages: (type?: string, page?: number, size?: number) => 
        request.get('/messages/my', { params: { type, page, size } }),
    getUnreadCount: () => request.get('/messages/unread/count'),
    markAsRead: (id: number) => request.put(`/messages/${id}/read`),
    markAllAsRead: () => request.put('/messages/read-all'),
    getForumPosts: (courseId: number, page?: number, size?: number) => 
        request.get(`/forum/posts/course/${courseId}`, { params: { page, size } }),
    getForumPostDetail: (id: number) => request.get(`/forum/posts/${id}`),
    getForumReplies: (postId: number, page?: number, size?: number) => 
        request.get(`/forum/posts/${postId}/replies`, { params: { page, size } }),
    createForumPost: (data: any) => request.post('/forum/posts', data),
    replyForumPost: (data: any) => request.post('/forum/posts/reply', data),
}

export const problemApi = {
    getMyProblems: (page?: number, size?: number, status?: number, categoryId?: number) => 
        request.get('/problems/my', { params: { page, size, status, categoryId } }),
    searchProblems: (keyword?: string, categoryId?: number, status?: number, page?: number, size?: number) => 
        request.get('/problems/search', { params: { keyword, categoryId, status, page, size } }),
    createProblem: (data: any) => request.post('/problems', data),
    updateProblem: (id: number, data: any) => request.put(`/problems/${id}`, data),
    deleteProblem: (id: number) => request.delete(`/problems/${id}`),
    updateProblemStatus: (id: number, status: number) => request.put(`/problems/${id}/status`, {}, { params: { status } }),
    getProblemDetail: (id: number) => request.get(`/problems/${id}`),
    getQuestionCategories: () => request.get('/question-categories/all'),
    getHotFAQs: (page?: number, size?: number) => 
        request.get('/faq/hot', { params: { page, size } }),
    getFAQsByCategory: (categoryId: number, page?: number, size?: number) => 
        request.get(`/faq/category/${categoryId}`, { params: { page, size } }),
    searchFAQ: (keyword: string, page?: number, size?: number) => 
        request.get('/faq/search', { params: { keyword, page, size } }),
    getFAQDetail: (id: number) => request.get(`/faq/${id}`),
    createFAQ: (data: any) => request.post('/faq', data),
    updateFAQ: (id: number, data: any) => request.put(`/faq/${id}`, data),
    deleteFAQ: (id: number) => request.delete(`/faq/${id}`),
}

export const experimentApi = {
    getMyExperiments: (page?: number, size?: number) => 
        request.get('/experiments/my', { params: { page, size } }),
    getExperimentDetail: (id: number) => request.get(`/experiments/${id}`),
    getExperimentTask: (id: number) => request.get(`/experiments/${id}/task`),
    startExperiment: (id: number) => request.post(`/experiments/${id}/start`),
    submitReport: (taskId: number, data?: any) => 
        request.post(`/experiments/tasks/${taskId}/submit`, data),
    getMyExperimentTasks: (page?: number, size?: number) => 
        request.get('/experiments/tasks/my', { params: { page, size } }),
    getTaskDetail: (taskId: number) => request.get(`/experiments/tasks/${taskId}`),
}

export const trainingApi = {
    getMyTrainings: (page?: number, size?: number) => 
        request.get('/trainings/my', { params: { page, size } }),
    getTrainingDetail: (id: number) => request.get(`/trainings/${id}`),
    createTeam: (trainingId: number, data: any) => 
        request.post(`/trainings/${trainingId}/teams`, data),
    getMyTeam: (trainingId: number) => request.get(`/trainings/${trainingId}/my-team`),
    getTeamList: (trainingId: number) => request.get(`/trainings/${trainingId}/teams`),
    joinTeam: (teamId: number) => request.post(`/trainings/teams/${teamId}/join`),
    getTeamMembers: (teamId: number) => request.get(`/trainings/teams/${teamId}/members`),
    uploadDocument: (trainingId: number, teamId: number, data: any) => 
        request.post(`/trainings/${trainingId}/teams/${teamId}/documents`, data),
    getTeamDocuments: (trainingId: number, teamId: number) => 
        request.get(`/trainings/${trainingId}/teams/${teamId}/documents`),
    updateProgress: (trainingId: number, teamId: number, data: any) => 
        request.post(`/trainings/${trainingId}/teams/${teamId}/progress`, data),
    getTeamProgress: (trainingId: number, teamId: number) => 
        request.get(`/trainings/${trainingId}/teams/${teamId}/progress`),
    submitReport: (trainingId: number, teamId: number, data: any) => 
        request.post(`/trainings/${trainingId}/teams/${teamId}/submissions`, data),
    getMySubmission: (trainingId: number, teamId: number) => 
        request.get(`/trainings/${trainingId}/teams/${teamId}/submissions`),
}

export const analysisApi = {
    getLearningProfile: () => request.get('/analysis/profile'),
    updateLearningProfile: (data: any) => request.put('/analysis/profile', data),
    getLearningBehaviors: () => request.get('/analysis/behaviors'),
    getLearningStatistics: () => request.get('/analysis/statistics'),
    getKnowledgeMastery: () => request.get('/analysis/knowledge-mastery'),
    getLearningSuggestions: () => request.get('/analysis/suggestions'),
    
    // 学习目标
    getLearningGoals: () => request.get('/analysis/goals'),
    createLearningGoal: (data: any) => request.post('/analysis/goals', data),
    updateLearningGoal: (id: number, data: any) => request.put(`/analysis/goals/${id}`, data),
    deleteLearningGoal: (id: number) => request.delete(`/analysis/goals/${id}`),
    
    // 学习习惯
    getLearningHabit: () => request.get('/analysis/habit'),
    saveLearningHabit: (data: any) => request.post('/analysis/habit', data),
    
    // 学习进度
    getLearningProgress: () => request.get('/analysis/progress'),
    getProgressByCourse: (courseId: number) => request.get(`/analysis/progress/course/${courseId}`),
    
    // 学习记录
    getLearningRecords: () => request.get('/analysis/records'),
    
    // 学习路径
    getLearningPaths: () => request.get('/analysis/paths'),
    createLearningPath: (data: any) => request.post('/analysis/paths', data),
    getPathNodes: (pathId: number) => request.get(`/analysis/paths/${pathId}/nodes`),
    getPathProgress: (pathId: number) => request.get(`/analysis/paths/${pathId}/progress`),
    
    // 学习警告
    getLearningWarnings: () => request.get('/analysis/warnings'),
    handleWarning: (id: number) => request.put(`/analysis/warnings/${id}/handle`),
}

export const recommendationApi = {
    getRecommendations: (page?: number, size?: number) => 
        request.get('/recommendations', { params: { page, size } }),
    getRecommendationsByType: (type: string, page?: number, size?: number) => 
        request.get(`/recommendations/type/${type}`, { params: { page, size } }),
    updateRecommendationStatus: (id: number, status: number) => 
        request.put(`/recommendations/${id}/status`, {}, { params: { status } }),
    getRecommendedCourses: () => request.get('/recommendations/courses'),
    getRecommendedResources: () => request.get('/recommendations/resources'),
    getLearningWarnings: () => request.get('/recommendations/warnings'),
}

export const learningWarningApi = {
    getWarningList: (page?: number, size?: number) => 
        request.get('/learning-warnings', { params: { page, size } }),
    handleWarning: (id: number) => 
        request.post(`/learning-warnings/${id}/handle`),
}

export const userPreferenceApi = {
    getPreferences: (page?: number, size?: number) => 
        request.get('/user-preferences', { params: { page, size } }),
    getPreferencesByType: (targetType: string) => 
        request.get(`/user-preferences/type/${targetType}`),
    addPreference: (data: any) => 
        request.post('/user-preferences', data),
    removePreference: (id: number) => 
        request.delete(`/user-preferences/${id}`),
}

export const learningPathApi = {
    getHabits: () => request.get('/learning-path/habits'),
    saveHabits: (data: any) => request.post('/learning-path/habits', data),
    getGoals: () => request.get('/learning-path/goals'),
    createGoal: (data: any) => request.post('/learning-path/goals', data),
    getPaths: () => request.get('/learning-path'),
    getPath: (id: number) => request.get(`/learning-path/${id}`),
    getPathNodes: (id: number) => request.get(`/learning-path/${id}/nodes`),
    generatePath: (data: any) => request.post('/learning-path/generate', data),
    adjustPath: (id: number, data: any) => request.put(`/learning-path/${id}/adjust`, data),
    getPathProgress: (id: number) => request.get(`/learning-path/${id}/progress`),
    completeNode: (id: number, data: any) => request.post(`/learning-path/${id}/complete`, data),
}

export const studyGroupApi = {
    getAllGroups: () => request.get('/study-groups'),
    getMyGroups: () => request.get('/study-groups/my'),
    getGroupDetail: (id: number) => request.get(`/study-groups/${id}`),
    createGroup: (data: any) => request.post('/study-groups', data),
    updateGroup: (id: number, data: any) => request.put(`/study-groups/${id}`, data),
    deleteGroup: (id: number) => request.delete(`/study-groups/${id}`),
    joinGroup: (id: number) => request.post(`/study-groups/${id}/join`),
    leaveGroup: (id: number) => request.post(`/study-groups/${id}/leave`),
    getMembers: (id: number) => request.get(`/study-groups/${id}/members`),
    inviteMember: (id: number, data: any) => request.post(`/study-groups/${id}/members`, data),
    removeMember: (id: number, userId: number) => request.delete(`/study-groups/${id}/members/${userId}`),
    getAnnouncements: (id: number) => request.get(`/study-groups/${id}/announcements`),
    createAnnouncement: (id: number, data: any) => request.post(`/study-groups/${id}/announcements`, data),
    updateAnnouncement: (id: number, announcementId: number, data: any) => request.put(`/study-groups/${id}/announcements/${announcementId}`, data),
    deleteAnnouncement: (id: number, announcementId: number) => request.delete(`/study-groups/${id}/announcements/${announcementId}`),
    getTasks: (id: number) => request.get(`/study-groups/${id}/tasks`),
    createTask: (id: number, data: any) => request.post(`/study-groups/${id}/tasks`, data),
    updateTask: (id: number, taskId: number, data: any) => request.put(`/study-groups/${id}/tasks/${taskId}`, data),
    deleteTask: (id: number, taskId: number) => request.delete(`/study-groups/${id}/tasks/${taskId}`),
    getNotes: (id: number) => request.get(`/study-groups/${id}/notes`),
    createNote: (id: number, data: any) => request.post(`/study-groups/${id}/notes`, data),
    getNoteDetail: (id: number, noteId: number) => request.get(`/study-groups/${id}/notes/${noteId}`),
    updateNote: (id: number, noteId: number, data: any) => request.put(`/study-groups/${id}/notes/${noteId}`, data),
    deleteNote: (id: number, noteId: number) => request.delete(`/study-groups/${id}/notes/${noteId}`),
    getResources: (id: number) => request.get(`/study-groups/${id}/resources`),
    uploadResource: (id: number, data: any) => request.post(`/study-groups/${id}/resources`, data),
    deleteResource: (id: number, resourceId: number) => request.delete(`/study-groups/${id}/resources/${resourceId}`),
    getDiscussions: (id: number) => request.get(`/study-groups/${id}/discussions`),
    createDiscussion: (id: number, data: any) => request.post(`/study-groups/${id}/discussions`, data),
    getDiscussionDetail: (id: number, discussionId: number) => request.get(`/study-groups/${id}/discussions/${discussionId}`),
    updateDiscussion: (id: number, discussionId: number, data: any) => request.put(`/study-groups/${id}/discussions/${discussionId}`, data),
    deleteDiscussion: (id: number, discussionId: number) => request.delete(`/study-groups/${id}/discussions/${discussionId}`),
    getDiscussionReplies: (id: number, discussionId: number) => request.get(`/study-groups/${id}/discussions/${discussionId}/replies`),
    createDiscussionReply: (id: number, discussionId: number, data: any) => request.post(`/study-groups/${id}/discussions/${discussionId}/replies`, data),
    deleteDiscussionReply: (id: number, discussionId: number, replyId: number) => request.delete(`/study-groups/${id}/discussions/${discussionId}/replies/${replyId}`),
    getPeerReviews: (id: number) => request.get(`/study-groups/${id}/peer-reviews`),
    createPeerReview: (id: number, data: any) => request.post(`/study-groups/${id}/peer-reviews`, data),
    getPeerReviewDetail: (id: number, reviewId: number) => request.get(`/study-groups/${id}/peer-reviews/${reviewId}`),
    updatePeerReview: (id: number, reviewId: number, data: any) => request.put(`/study-groups/${id}/peer-reviews/${reviewId}`, data),
    deletePeerReview: (id: number, reviewId: number) => request.delete(`/study-groups/${id}/peer-reviews/${reviewId}`),
    getPeerReviewItems: (id: number, reviewId: number) => request.get(`/study-groups/${id}/peer-reviews/${reviewId}/items`),
    createPeerReviewItem: (id: number, reviewId: number, data: any) => request.post(`/study-groups/${id}/peer-reviews/${reviewId}/items`, data),
    updatePeerReviewItem: (id: number, reviewId: number, itemId: number, data: any) => request.put(`/study-groups/${id}/peer-reviews/${reviewId}/items/${itemId}`, data),
    deletePeerReviewItem: (id: number, reviewId: number, itemId: number) => request.delete(`/study-groups/${id}/peer-reviews/${reviewId}/items/${itemId}`),
}

export const userApi = {
    getUserInfo: () => request.get('/user/info'),
    updateUserInfo: (data: any) => request.put('/user/info', data),
    updatePassword: (oldPassword: string, newPassword: string) => 
        request.put('/user/password', { oldPassword, newPassword }),
}
