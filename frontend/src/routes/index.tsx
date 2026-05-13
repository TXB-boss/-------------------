import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { RootState } from '../store'
import MainLayout from '../components/Layout'
import Login from '../pages/Login'
import Register from '../pages/Register'
import Home from '../pages/Home'
import MyCourses from '../pages/Courses/MyCourses'
import CourseDetail from '../pages/Courses/CourseDetail'
import CourseLearning from '../pages/Courses/CourseLearning'
import LearningRecords from '../pages/Courses/LearningRecords'
import HomeworkList from '../pages/Homework/HomeworkList'
import HomeworkDetail from '../pages/Homework/HomeworkDetail'
import HomeworkDo from '../pages/Homework/HomeworkDo'
import HomeworkResult from '../pages/Homework/HomeworkResult'
import WrongQuestionBook from '../pages/Homework/WrongQuestionBook'
import ExamList from '../pages/Exams/ExamList'
import ExamDetail from '../pages/Exams/ExamDetail'
import ExamDo from '../pages/Exams/ExamDo'
import ExamResult from '../pages/Exams/ExamResult'
import ScoreQuery from '../pages/Scores/ScoreQuery'
import ScoreStatistics from '../pages/Scores/ScoreStatistics'
import Transcript from '../pages/Scores/Transcript'
import ScoreAppeal from '../pages/Scores/ScoreAppeal'
import MyNotes from '../pages/Notes/MyNotes'
import NoteDetail from '../pages/Notes/NoteDetail'
import NoteEdit from '../pages/Notes/NoteEdit'
import NoteShared from '../pages/Notes/NoteShared'
import ResourcesKnowledgePoints from '../pages/Resources/ResourcesKnowledgePoints'
import ResourcesList from '../pages/Resources/ResourcesList'
import ResourcesFavoritesHistory from '../pages/Resources/ResourcesFavoritesHistory'
import ResourceDetail from '../pages/Resources/ResourceDetail'
import CourseComments from '../pages/Interaction/CourseComments'
import Messages from '../pages/Interaction/Messages'
import DiscussionForum from '../pages/Interaction/DiscussionForum'
import ForumPostDetail from '../pages/Interaction/ForumPostDetail'
import AskQuestion from '../pages/Problem/AskQuestion'
import ProblemList from '../pages/Problem/ProblemList'
import FAQList from '../pages/Problem/FAQList'
import ExperimentList from '../pages/Experiment/ExperimentList'
import ExperimentDetail from '../pages/Experiment/ExperimentDetail'
import TrainingList from '../pages/Training/TrainingList'
import TrainingDetail from '../pages/Training/TrainingDetail'
import LearningProfile from '../pages/Analysis/LearningProfile'
import KnowledgeDiagnosis from '../pages/Analysis/KnowledgeDiagnosis'
import LearningStatistics from '../pages/Analysis/LearningStatistics'
import LearningGoals from '../pages/Analysis/LearningGoals'
import LearningHabits from '../pages/Analysis/LearningHabits'
import LearningWarnings from '../pages/Analysis/LearningWarnings'
import Recommendations from '../pages/Recommendation/Recommendations'
import LearningPathPage from '../pages/LearningPath/LearningPathPage'
import PathGenerator from '../pages/LearningPath/PathGenerator'
import PathViewer from '../pages/LearningPath/PathViewer'
import StudyGroupList from '../pages/StudyGroup/StudyGroupList'
import StudyGroupDetail from '../pages/StudyGroup/StudyGroupDetail'
import GroupCreate from '../pages/StudyGroup/GroupCreate'
import Profile from '../pages/Profile'
import Settings from '../pages/Settings'

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  // 临时去掉登录保护，便于测试
  // const isAuthenticated = useSelector((state: RootState) => state.user.isAuthenticated)
  // return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
  return <>{children}</>
}

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useSelector((state: RootState) => state.user.isAuthenticated)
  return isAuthenticated ? <Navigate to="/" replace /> : <>{children}</>
}

const ProtectedPage = ({ children }: { children: React.ReactNode }) => {
  return (
    <ProtectedRoute>
      <MainLayout>
        {children}
      </MainLayout>
    </ProtectedRoute>
  )
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/" element={<ProtectedPage><Home /></ProtectedPage>} />
        <Route path="/courses" element={<ProtectedPage><MyCourses /></ProtectedPage>} />
        <Route path="/courses/:id" element={<ProtectedPage><CourseDetail /></ProtectedPage>} />
        <Route path="/courses/:id/learn" element={<ProtectedPage><CourseLearning /></ProtectedPage>} />
        <Route path="/learning-records" element={<ProtectedPage><LearningRecords /></ProtectedPage>} />
        <Route path="/homework" element={<ProtectedPage><HomeworkList /></ProtectedPage>} />
        <Route path="/homework/:id" element={<ProtectedPage><HomeworkDetail /></ProtectedPage>} />
        <Route path="/homework/:id/do" element={<ProtectedPage><HomeworkDo /></ProtectedPage>} />
        <Route path="/homework/:id/result" element={<ProtectedPage><HomeworkResult /></ProtectedPage>} />
        <Route path="/wrong-questions" element={<ProtectedPage><WrongQuestionBook /></ProtectedPage>} />
        <Route path="/exams" element={<ProtectedPage><ExamList /></ProtectedPage>} />
        <Route path="/exams/:id" element={<ProtectedPage><ExamDetail /></ProtectedPage>} />
        <Route path="/exams/:id/do" element={<ProtectedPage><ExamDo /></ProtectedPage>} />
        <Route path="/exams/:id/result" element={<ProtectedPage><ExamResult /></ProtectedPage>} />
        <Route path="/scores" element={<ProtectedPage><ScoreQuery /></ProtectedPage>} />
        <Route path="/scores/query" element={<ProtectedPage><ScoreQuery /></ProtectedPage>} />
        <Route path="/scores/statistics" element={<ProtectedPage><ScoreStatistics /></ProtectedPage>} />
        <Route path="/scores/transcript" element={<ProtectedPage><Transcript /></ProtectedPage>} />
        <Route path="/scores/appeal" element={<ProtectedPage><ScoreAppeal /></ProtectedPage>} />
        <Route path="/notes" element={<ProtectedPage><MyNotes /></ProtectedPage>} />
        <Route path="/notes/new" element={<ProtectedPage><NoteEdit /></ProtectedPage>} />
        <Route path="/notes/edit/:id" element={<ProtectedPage><NoteEdit /></ProtectedPage>} />
        <Route path="/notes/:id" element={<ProtectedPage><NoteDetail /></ProtectedPage>} />
        <Route path="/notes/shared/:token" element={<NoteShared />} />
        <Route path="/resources/knowledge-points" element={<ProtectedPage><ResourcesKnowledgePoints /></ProtectedPage>} />
        <Route path="/resources/list" element={<ProtectedPage><ResourcesList /></ProtectedPage>} />
        <Route path="/resources/favorites-history" element={<ProtectedPage><ResourcesFavoritesHistory /></ProtectedPage>} />
        <Route path="/resources/:id" element={<ProtectedPage><ResourceDetail /></ProtectedPage>} />
        <Route path="/resources" element={<Navigate to="/resources/list" replace />} />
        <Route path="/interaction" element={<Navigate to="/interaction/comments" replace />} />
        <Route path="/interaction/comments" element={<ProtectedPage><CourseComments /></ProtectedPage>} />
        <Route path="/interaction/messages" element={<ProtectedPage><Messages /></ProtectedPage>} />
        <Route path="/interaction/forum" element={<ProtectedPage><DiscussionForum /></ProtectedPage>} />
        <Route path="/interaction/forum/:id" element={<ProtectedPage><ForumPostDetail /></ProtectedPage>} />
        <Route path="/questions" element={<Navigate to="/problem/list" replace />} />
        <Route path="/problem/ask" element={<ProtectedPage><AskQuestion /></ProtectedPage>} />
        <Route path="/problem/list" element={<ProtectedPage><ProblemList /></ProtectedPage>} />
        <Route path="/problem/faq" element={<ProtectedPage><FAQList /></ProtectedPage>} />
        <Route path="/experiment" element={<ProtectedPage><ExperimentList /></ProtectedPage>} />
        <Route path="/experiments/:id" element={<ProtectedPage><ExperimentDetail /></ProtectedPage>} />
        <Route path="/training" element={<ProtectedPage><TrainingList /></ProtectedPage>} />
        <Route path="/trainings/:id" element={<ProtectedPage><TrainingDetail /></ProtectedPage>} />
        <Route path="/analysis/profile" element={<ProtectedPage><LearningProfile /></ProtectedPage>} />
        <Route path="/analysis/knowledge" element={<ProtectedPage><KnowledgeDiagnosis /></ProtectedPage>} />
        <Route path="/analysis/statistics" element={<ProtectedPage><LearningStatistics /></ProtectedPage>} />
        <Route path="/analysis/goals" element={<ProtectedPage><LearningGoals /></ProtectedPage>} />
        <Route path="/analysis/habits" element={<ProtectedPage><LearningHabits /></ProtectedPage>} />
        <Route path="/analysis/warnings" element={<ProtectedPage><LearningWarnings /></ProtectedPage>} />
        <Route path="/recommendation" element={<ProtectedPage><Recommendations /></ProtectedPage>} />
        <Route path="/learning-path" element={<ProtectedPage><LearningPathPage /></ProtectedPage>} />
        <Route path="/learning-path/generate" element={<ProtectedPage><PathGenerator /></ProtectedPage>} />
        <Route path="/learning-path/:id" element={<ProtectedPage><PathViewer /></ProtectedPage>} />
        <Route path="/study-groups" element={<ProtectedPage><StudyGroupList /></ProtectedPage>} />
        <Route path="/study-groups/create" element={<ProtectedPage><GroupCreate /></ProtectedPage>} />
        <Route path="/study-groups/:id" element={<ProtectedPage><StudyGroupDetail /></ProtectedPage>} />
        <Route path="/profile" element={<ProtectedPage><Profile /></ProtectedPage>} />
        <Route path="/settings" element={<ProtectedPage><Settings /></ProtectedPage>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
