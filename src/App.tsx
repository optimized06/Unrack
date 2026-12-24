import { Routes, Route } from 'react-router-dom'
import { AppShell } from './layouts/AppShell'
import { FoundationPage } from './pages/FoundationPage'
import { HomePage } from './pages/HomePage'
import { LibraryPage } from './pages/LibraryPage'
import { TrainPageComplete as TrainPage } from './pages/TrainPageComplete'
import { ProgressPage } from './pages/ProgressPage'
import { ProfilePage } from './pages/ProfilePage'
import { ActiveWorkoutPage } from './pages/ActiveWorkoutPage'
import { WorkoutSummaryPage } from './pages/WorkoutSummaryPage'
import { TicketCollectionPage } from './pages/TicketCollectionPage'
import { HomeWorkoutsPage } from './pages/HomeWorkoutsPage'
import { HomeExerciseLibrary } from './pages/HomeExerciseLibrary'
import { SettingsPage } from './pages/SettingsPage'
import { ShareStudio } from './share/ShareStudio'

export function App() {
  return <Routes><Route element={<AppShell />}><Route path="/" element={<HomePage />} /><Route path="/train/home" element={<HomeWorkoutsPage />} /><Route path="/train" element={<TrainPage />} /><Route path="/train/programs" element={<TrainPage />} /><Route path="/workout/:sessionId" element={<ActiveWorkoutPage />} /><Route path="/workout/:sessionId/summary" element={<WorkoutSummaryPage />} /><Route path="/share" element={<ShareStudio />} /><Route path="/progress" element={<ProgressPage />} /><Route path="/library/home" element={<HomeExerciseLibrary />} /><Route path="/library" element={<LibraryPage />} /><Route path="/profile/settings" element={<SettingsPage />} /><Route path="/settings" element={<SettingsPage />} /><Route path="/profile" element={<ProfilePage />} /><Route path="/profile/tickets" element={<TicketCollectionPage />} /><Route path="/design-preview" element={<FoundationPage />} /><Route path="*" element={<HomePage />} /></Route></Routes>
}
