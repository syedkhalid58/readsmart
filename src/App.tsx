import React from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import Homepage from "./Homepage";
import ReadingPage from "./ReadingPage";
import QuizPage from "./QuizPage";
import HelpPage from "./HelpPage";
import SimplePDFTest from "./SimplePDFTest";
import { LevelProgressProvider } from "./LevelProgressContext";

// A dynamic quiz route component that loads quiz data based on URL params
const QuizRoute = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [quizData, setQuizData] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Parse query parameters
  const searchParams = new URLSearchParams(location.search);
  const topic = searchParams.get('topic') || '';
  const purpose = searchParams.get('goal') || '';
  const level = searchParams.get('level') || '';

  // Load quiz data from public/data/quizes
  React.useEffect(() => {
    const loadQuizData = async () => {
      try {
        // Convert topic, purpose, level to the filename format
        // topic_1_purpose1_level1.json
        const topicNumber = topic === 'srl' ? '1' : '1';
        const purposeNumber = purpose === 'explore' ? '1' : purpose === 'literature' ? '2' : '1';
        
        const filename = `topic_${topicNumber}_purpose${purposeNumber}_level${level}.json`;
        const response = await fetch(`/data/quizes/${filename}`);
        
        if (!response.ok) {
          throw new Error(`Failed to load quiz data: ${response.status}`);
        }
        
        const data = await response.json();
        setQuizData(data);
      } catch (error) {
        console.error('Error loading quiz data:', error);
        // Fallback to default quiz data
        setQuizData([
          {
            question: "What is the main focus of Self-Regulated Learning?",
            options: [
              "Teacher-directed instruction",
              "Students monitoring and controlling their own learning process",
              "Standardized testing",
              "External motivation techniques"
            ],
            correctIndex: 1,
            reason: "Self-regulated learning focuses on students taking control of their learning process.",
            skill_name: "SRL Understanding",
            hint: "Think about who is in control of the learning process.",
            missed_reason: "Misunderstanding the core concept of SRL",
            correct_explanation: "SRL emphasizes learners taking an active role in monitoring, evaluating and adjusting their learning strategies."
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    loadQuizData();
  }, [topic, purpose, level]);

  // Determine quiz title and instructions based on purpose and level
  let quiz_title = "Self-Regulated Learning Quiz";
  let quiz_instructions = "This quiz will test your understanding of self-regulated learning.";

  if (purpose === "explore") {
    quiz_title = level === "1" ? 
      "Exploring Self-Regulated Learning - Level 1" : 
      "Advanced Self-Regulated Learning Concepts - Level 2";
    quiz_instructions = "Test your understanding of the key concepts in self-regulated learning.";
  } else if (purpose === "literature") {
    quiz_title = level === "1" ? 
      "Literature Review Basics - Level 1" : 
      "Advanced Literature Review - Level 2";
    quiz_instructions = "Test your understanding of conducting literature reviews on self-regulated learning.";
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg font-medium">Loading quiz...</div>
      </div>
    );
  }

  return (
    <QuizPage
      quiz_title={quiz_title}
      quiz_instructions={quiz_instructions}
      quizData={quizData}
    />
  );
};

function App() {
  return (
    <BrowserRouter>
      <LevelProgressProvider>
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/reading" element={<ReadingPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/test-pdf" element={<SimplePDFTest />} />
          <Route path="/quiz" element={<QuizRoute />} />
        </Routes>
      </LevelProgressProvider>
    </BrowserRouter>
  );
}

export default App;
