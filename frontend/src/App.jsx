import React, { useCallback, useEffect, useState, createContext, useContext } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import ChatPage from './pages/ChatPage'
import DashboardPage from './pages/DashboardPage'
import JournalPage from './pages/JournalPage'
import BreathingPage from './pages/BreathingPage'
import StressPredictorPage from './pages/StressPredictorPage'
import RecoveryPlannerPage from './pages/RecoveryPlannerPage'
import EmergencyPage from './pages/EmergencyPage'
import AboutPage from './pages/AboutPage'
import EmotionCheckPage from './pages/EmotionCheckPage'
import VoiceEmotionPage from './pages/VoiceEmotionPage'
import WellnessNudgesPage from './pages/WellnessNudgesPage'
import PrivacyNotice from './components/PrivacyNotice'
import CrisisModal from './components/CrisisModal'
import { useStore } from './utils/store'
import { isAiAvailable } from './utils/api'
import { detectCrisis, crisisResponse } from '../../shared/index.js'

export const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)

// Each new page starts at the top and eases in.
function Page({ children }) {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  return <main key={pathname} className="flex-1 page-in">{children}</main>
}

const readFlag = (key) => { try { return sessionStorage.getItem(key) === '1' } catch { return false } }

export default function App() {
  const store = useStore()
  const [language, setLanguage] = useState('en')
  const [crisis, setCrisis] = useState(null)
  const [aiAvailable, setAiAvailable] = useState(false)
  const [aiChosen, setAiChosen] = useState(() => readFlag('mindsaathi_ai'))
  useEffect(() => { isAiAvailable().then(setAiAvailable) }, [])
  const setAiOn = (on) => {
    try { sessionStorage.setItem('mindsaathi_ai', on ? '1' : '0') } catch { /* applies until refresh */ }
    setAiChosen(on)
  }
  const [privacyAccepted, setPrivacyAccepted] = useState(() => readFlag('mindsaathi_privacy'))

  // Any page can pass typed or spoken text here. Returns true if help was shown.
  const checkForCrisis = useCallback((text) => {
    const { level } = detectCrisis(text)
    if (level === 'none') return false
    setCrisis(crisisResponse(level, language))
    return true
  }, [language])

  const acceptPrivacy = () => {
    try { sessionStorage.setItem('mindsaathi_privacy', '1') } catch { /* ask again next time */ }
    setPrivacyAccepted(true)
  }

  return (
    <AppContext.Provider value={{ ...store, language, setLanguage, checkForCrisis, showCrisis: setCrisis, aiAvailable, aiOn: aiAvailable && aiChosen, setAiOn }}>
      <BrowserRouter>
        {!privacyAccepted && <PrivacyNotice onAccept={acceptPrivacy} />}
        {crisis && <CrisisModal data={crisis} onClose={() => setCrisis(null)} />}
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <Page>
            <Routes>
              <Route path="/"           element={<Home />} />
              <Route path="/chat"       element={<ChatPage />} />
              <Route path="/dashboard"  element={<DashboardPage />} />
              <Route path="/journal"    element={<JournalPage />} />
              <Route path="/breathing"  element={<BreathingPage />} />
              <Route path="/predictor"  element={<StressPredictorPage />} />
              <Route path="/recovery"   element={<RecoveryPlannerPage />} />
              <Route path="/emergency"  element={<EmergencyPage />} />
              <Route path="/about"      element={<AboutPage />} />
              <Route path="/emotion"    element={<EmotionCheckPage />} />
              <Route path="/voice"      element={<VoiceEmotionPage />} />
              <Route path="/nudges"     element={<WellnessNudgesPage />} />
            </Routes>
          </Page>
        </div>
      </BrowserRouter>
    </AppContext.Provider>
  )
}
