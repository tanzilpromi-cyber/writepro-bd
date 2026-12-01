import { Layout } from './components/Layout'
import { useRoute } from './router'
import Dashboard from './pages/Dashboard'
import Assessment from './pages/Assessment'
import LearningPath from './pages/LearningPath'
import Lesson from './pages/Lesson'
import GrammarLab from './pages/GrammarLab'
import Vocab from './pages/Vocab'
import SentenceLab from './pages/SentenceLab'
import CriticalReading from './pages/CriticalReading'
import Composition from './pages/Composition'
import EssayAcademy from './pages/EssayAcademy'
import Translation from './pages/Translation'
import Practice from './pages/Practice'
import Coach from './pages/Coach'
import Calibration from './pages/Calibration'
import Levels from './pages/Levels'
import Mock from './pages/Mock'
import Progress from './pages/Progress'
import Preferences from './pages/Preferences'
import Session from './pages/Session'
import Program from './pages/Program'
import LearnerReport from './pages/LearnerReport'
import { ErrorBoundary } from './components/ErrorBoundary'
import { TypingTracker } from './components/TypingTracker'
import { CurriculumSync } from './components/CurriculumSync'

export default function App() {
  const { page, param } = useRoute()
  const body = (() => {
    switch (page) {
      case 'assessment': return <Assessment />
      case 'path': return <LearningPath />
      case 'lesson': return <Lesson id={param} />
      case 'grammar': return <GrammarLab />
      case 'vocab': return <Vocab />
      case 'lab': return <SentenceLab />
      case 'reading': return <CriticalReading param={param} />
      case 'compose': return <Composition param={param} />
      case 'essay': return <EssayAcademy param={param} />
      case 'translate': return <Translation />
      case 'practice': return <Practice param={param} />
      case 'coach': return <Coach />
      case 'mock': return <Mock param={param} />
      case 'progress': return <Progress />
      case 'preferences': return <Preferences />
      case 'daily': case 'today': return <Session />
      case 'program': case 'exam': case 'report': return <Program page={page} param={param} />
      case 'learnerreport': return <LearnerReport />
      case 'calibrate': return <Calibration />
      case 'levels': return <Levels key={param} param={param} />
      default: return <Dashboard />
    }
  })()
  return <Layout page={page}><TypingTracker /><CurriculumSync /><ErrorBoundary key={page + (param ?? '')}>{body}</ErrorBoundary></Layout>
}
