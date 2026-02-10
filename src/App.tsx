
import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { seedTasksIfNeeded } from './db/seed/taskLibrary';
import { useAppStore } from './shared/store';
import { useOrphanedDataCleaner } from './shared/hooks/useOrphanedDataCleaner';
import {TCCAssistant} from './features/control-center/components/TCCAssistant';

// Explore
import { ExploreScreen } from './features/explore/components/ExploreScreen';

// Onboarding
import { OnboardingTCCProfile } from './features/onboarding/components/OnboardingTCCProfile';
import { EmpathyScreen } from './features/onboarding/components/EmpathyScreen';
import { HomeConfigurationStart } from './features/onboarding/components/HomeConfigurationStart';
import { ConfigureRoomsStep1 } from './features/onboarding/components/ConfigureRoomsStep1';
import { ConfigureRoomsStep2 } from './features/onboarding/components/ConfigureRoomsStep2';
import { ConfigureRoomsStep3 } from './features/onboarding/components/ConfigureRoomsStep3';
import { ConfigurationSummary } from './features/onboarding/components/ConfigurationSummary';
import { FirstGuidedTask } from './features/onboarding/components/FirstGuidedTask';
import { TaskFeedback } from './features/onboarding/components/TaskFeedback';
import { OnboardingComplete } from './features/onboarding/components/OnboardingComplete';

// Home - New Simplified Flow
import { WelcomeIntro } from './features/home/components/WelcomeIntro';
import { StateSelectionScreen } from './features/home/components/StateSelectionScreen'; // Ahora es para mode=full
import { RouteOverwhelmed } from './features/home/components/RouteOverwhelmed';
import { RouteHaveEnergy } from './features/home/components/RouteHaveEnergy';
import { RouteHardToStart } from './features/home/components/RouteHardToStart';
import { RouteGood } from './features/home/components/RouteGood';
import { RoutePlanning } from './features/home/components/RoutePlanning';
import { RouteShopping } from './features/home/components/RouteShopping';
import { ProgressScreen } from './features/home/components/ProgressScreen';
import { HomePage } from './features/home/components/HomePage';
import { RoomOverviewScreen } from './features/home/components/RoomOverviewScreen';
import { RoomDetailScreen } from './features/home/components/RoomDetailScreen';
// Tasks
import { TaskExecutionScreen } from './features/tasks/components/TaskExecutionScreen';
import { TaskExecutionFlow } from './features/tasks/components/TaskExecutionFlow';
import { MyCustomTasks } from './features/tasks/components/MyCustomTasks';
import { CreateTaskScreen } from './features/tasks/components/CreateTaskScreen';

// Activity Scheduling (TCC)
import { ActivitySchedulingFlow } from './features/home/components/ActivitySchedulingFlow';

// Thought Detective & Mental Garden (TCC)
import { ThoughtDetectiveFlow } from './features/home/components/ThoughtDetectiveFlow';
import { MentalGarden } from './features/home/components/MentalGarden';

// Functional Analysis & Exposure Hierarchy (TCC)
import { FunctionalAnalysisFlow } from './features/home/components/FunctionalAnalysisFlow';
import { ExposureHierarchyFlow } from './features/home/components/ExposureHierarchyFlow';

// TCC Intervention Selector
import { TCCInterventionSelector } from './features/home/components/TCCInterventionSelector';

// Learn
import { LearnHome } from './features/learn/components/LearnHome';
import { ArticleReader } from './features/learn/components/ArticleReader';

// Shared
import { ProtectedRoute } from './shared/components/ProtectedRoute';



// Dashboard & Blog
import { BlogScreen } from './features/blog/screens/BlogScreen';
import { LandDashboard } from './features/LandDashboard';
import { DashboardScreen } from './features/dashboard/screens/DashboardScreen';
import { RelaxPath } from './features/dashboard/components/_old/RelaxPath';
import { Welcome } from './features/home/components/Welcome';

// ✅ V18: Centro de Control Personal (Nuevo Dashboard Unificado)
import ControlCenterDashboard from './features/control-center/ControlCenterDashboard';

// ✅ V19: Laboratorio Personal (Hojas de Registro TCC)
import LabDashboard from './features/lab/screens/LabDashboard';

// ✅ V20: El Reino Interior - Sistema Narrativo (Libro Ilustrado)
import { IntroStory, StoryBookDashboard } from './features/kingdom';

// Wellness/Relaxation (TCC)
import { RelaxHub } from './features/wellness/components/RelaxHub';
import { BreathingExercise } from './features/wellness/components/BreathingExercise';
import { GroundingExercise } from './features/wellness/components/GroundingExercise';
import { BodyScanExercise } from './features/wellness/components/BodyScanExercise';

// Problem Solving (TCC)
import { ProblemSolvingFlow } from './features/wellness/components/ProblemSolvingFlow';

// Self-Compassion (TCC)
import { SelfCompassionFlow } from './features/wellness/components/SelfCompassionFlow';

// ✅ Componente que decide la ruta inicial basado en el estado de onboarding
const InitialRoute = () => {
  const hasCompletedOnboarding = useAppStore(state => state.hasCompletedOnboarding);
  const hasSeenKingdomIntro = localStorage.getItem('homeflow_intro_seen') === 'true';

  if (hasCompletedOnboarding) {
    // Si completó onboarding pero no vio la intro del reino, mostrarla
    if (!hasSeenKingdomIntro) {
      return <Navigate to="/kingdom/intro" replace />;
    }
    return <Navigate to="/kingdom" replace />;
  }
  return <Navigate to="/intro" replace />;
};

function App() {
  const loadOnboardingStatus = useAppStore(state => state.loadOnboardingStatus);
  const setUserId = useAppStore(state => state.setUserId);

  // ✅ Hook de limpieza automática de datos huérfanos
  // Ejecuta cada 24 horas y al iniciar la app
  useOrphanedDataCleaner(true, 24);

  // Seed tasks y cargar estado de onboarding al iniciar la app
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Establecer userId por defecto
        const effectiveUserId = 'default-user';
        setUserId(effectiveUserId);

        await seedTasksIfNeeded();
        await loadOnboardingStatus(effectiveUserId);
      } catch (error) {
        console.error('Error during app initialization:', error);
      }
    };

    initializeApp();
  }, []);

  return (
    <BrowserRouter basename="/">
      <Routes>
        {/* Initial Welcome (First time users) */}
        <Route path="/intro" element={<WelcomeIntro />} />

        {/* Onboarding Flow */}
        <Route path="/onboarding" element={<OnboardingTCCProfile />} />
        <Route path="/onboarding/empathy" element={<EmpathyScreen />} />
        <Route path="/onboarding/rooms/step1" element={<ConfigureRoomsStep1 />} />
        <Route path="/onboarding/rooms/step2" element={<ConfigureRoomsStep2 />} />
        <Route path="/onboarding/rooms/step3" element={<ConfigureRoomsStep3 />} />
        <Route path="/onboarding/configure" element={<HomeConfigurationStart />} />
        <Route path="/onboarding/summary" element={<ConfigurationSummary />} />
        <Route path="/onboarding/first-task" element={<FirstGuidedTask />} />
        <Route path="/onboarding/feedback" element={<TaskFeedback />} />
        <Route path="/onboarding/complete" element={<OnboardingComplete />} />

        {/* Welcome Screen (Main Entry Point after onboarding) */}
        <Route path="/HomePage" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        
        {/* Full Options (cuando vienen de estado "good" o quieren explorar) */}
        <Route path="/select" element={<ProtectedRoute><StateSelectionScreen /></ProtectedRoute>} />
        
        {/* Adaptive Routes by User State */}
        <Route path="/route/overwhelmed" element={<ProtectedRoute><RouteOverwhelmed /></ProtectedRoute>} />
        <Route path="/route/haveenergy" element={<ProtectedRoute><RouteHaveEnergy /></ProtectedRoute>} />
        <Route path="/route/hardtostart" element={<ProtectedRoute><RouteHardToStart /></ProtectedRoute>} />
        <Route path="/route/good" element={<ProtectedRoute><RouteGood /></ProtectedRoute>} />
        <Route path="/route/planning" element={<ProtectedRoute><RoutePlanning /></ProtectedRoute>} />
        <Route path="/route/shopping" element={<ProtectedRoute><RouteShopping /></ProtectedRoute>} />

        {/* Legacy flow routes (backwards compatibility) */}
        <Route path="/flow/overwhelmed" element={<ProtectedRoute><RouteOverwhelmed /></ProtectedRoute>} />
        <Route path="/flow/energy" element={<ProtectedRoute><RouteHaveEnergy /></ProtectedRoute>} />
        <Route path="/flow/hard-to-start" element={<ProtectedRoute><RouteHardToStart /></ProtectedRoute>} />
        <Route path="/flow/planning" element={<ProtectedRoute><RoutePlanning /></ProtectedRoute>} />
        <Route path="/flow/shopping" element={<ProtectedRoute><RouteShopping /></ProtectedRoute>} />
        
        {/* Progress View */}
        <Route path="/progress" element={<ProtectedRoute><ProgressScreen /></ProtectedRoute>} />
        
        {/* Room Views */}
        <Route path="/rooms" element={<ProtectedRoute><RoomOverviewScreen /></ProtectedRoute>} />
        <Route path="/rooms/:roomId" element={<ProtectedRoute><RoomDetailScreen /></ProtectedRoute>} />
        
        {/* Tasks */}
        <Route path="/task/execute" element={<ProtectedRoute><TaskExecutionFlow /></ProtectedRoute>} />
        <Route path="/tasks/:taskId" element={<ProtectedRoute><TaskExecutionScreen /></ProtectedRoute>} />
        <Route path="/my-tasks" element={<ProtectedRoute><MyCustomTasks /></ProtectedRoute>} />
        
        {/* Learn - Accessible during onboarding */}
        <Route path="/learn" element={<LearnHome />} />
        <Route path="/learn/:articleId" element={<ArticleReader />} />

        {/* Explore - Accessible during onboarding */}
        <Route path="/explore" element={<ExploreScreen />} />

        {/* ✅ V20: El Reino Interior - Dashboard Libro Ilustrado */}
        <Route path="/kingdom" element={<ProtectedRoute><StoryBookDashboard /></ProtectedRoute>} />
        <Route path="/kingdom/intro" element={<IntroStory />} />
        <Route path="/reino" element={<ProtectedRoute><StoryBookDashboard /></ProtectedRoute>} />

        {/* ✅ V18: Dashboard principal - Tarjetas Flip 3D con TCC */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardScreen /></ProtectedRoute>} />
        <Route path="/control-center" element={<ProtectedRoute><ControlCenterDashboard /></ProtectedRoute>} />

        {/* ✅ V19: Laboratorio Personal - Hojas de Registro TCC */}
        <Route path="/lab" element={<ProtectedRoute><LabDashboard /></ProtectedRoute>} />
        <Route path="/laboratorio" element={<ProtectedRoute><LabDashboard /></ProtectedRoute>} />

        {/* Legacy Dashboards (mantener por compatibilidad) */}
        <Route path="/dashboard-old" element={<ProtectedRoute><LandDashboard /></ProtectedRoute>} />
        <Route path="/mi-casa" element={<ProtectedRoute><StoryBookDashboard /></ProtectedRoute>} />

        {/* Welcome Screen alias */}
        <Route path="/welcome" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />

        {/* ✅ Main Entry Point - Decide basado en estado de onboarding */}
        <Route path="/" element={<InitialRoute />} />

        {/* Nueva ruta para el Blog */}
        <Route path="/blog" element={<BlogScreen />} />

        {/* Redirección por defecto si la ruta no existe */}
        <Route path="*" element={<ControlCenterDashboard />} />

        {/* Relax - El Refugio de Calma (Wellness/TCC) */}
        <Route path="/relax" element={<ProtectedRoute><RelaxHub /></ProtectedRoute>} />
        <Route path="/relax/breathing" element={<ProtectedRoute><BreathingExercise /></ProtectedRoute>} />
        <Route path="/relax/grounding" element={<ProtectedRoute><GroundingExercise /></ProtectedRoute>} />
        <Route path="/relax/body-scan" element={<ProtectedRoute><BodyScanExercise /></ProtectedRoute>} />
        {/* Ruta legacy por compatibilidad */}
        <Route path="/relax-old" element={<ProtectedRoute><RelaxPath /></ProtectedRoute>} />

        {/* Activador - Flujo Welcome con EmotionalValidation */}
        <Route path="/activator" element={<ProtectedRoute><Welcome /></ProtectedRoute>} />

        {/* Additional Routes */}
        <Route path="/RoutePlanning" element={<RoutePlanning />} />
        <Route path="/ProgressScreen" element={<ProgressScreen />} />

        <Route path="/createtask" element={<ProtectedRoute><CreateTaskScreen /></ProtectedRoute>} />

        {/* Activity Scheduling (TCC) */}
        <Route path="/workshop/schedule" element={<ProtectedRoute><ActivitySchedulingFlow /></ProtectedRoute>} />

        {/* Thought Detective & Mental Garden (TCC) */}
        <Route path="/library/detective" element={<ProtectedRoute><ThoughtDetectiveFlow /></ProtectedRoute>} />
        <Route path="/library/garden" element={<ProtectedRoute><MentalGarden /></ProtectedRoute>} />

        {/* Functional Analysis (ABC) - TCC */}
        <Route path="/library/analysis" element={<ProtectedRoute><FunctionalAnalysisFlow userId="default-user" /></ProtectedRoute>} />

        {/* Exposure Hierarchy (Gradual Exposure) - TCC */}
        <Route path="/workshop/exposure" element={<ProtectedRoute><ExposureHierarchyFlow userId="default-user" /></ProtectedRoute>} />
        <Route path="/workshop/exposure/:id" element={<ProtectedRoute><ExposureHierarchyFlow userId="default-user" /></ProtectedRoute>} />

        {/* Self-Compassion - Espacio de Autocompasión (TCC) */}
        <Route path="/library/compassion" element={<ProtectedRoute><SelfCompassionFlow /></ProtectedRoute>} />

        {/* Problem Solving - Taller de Soluciones (TCC) */}
        <Route path="/workshop/problem-solving" element={<ProtectedRoute><ProblemSolvingFlow /></ProtectedRoute>} />
       <Route path="/TCCAssistant" element={<ProtectedRoute><TCCAssistant isOpen={true} onClose={() => {}} /></ProtectedRoute>} />

        {/* ✅ Fallback - También usa la lógica inteligente */}
        <Route path="*" element={<InitialRoute />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
