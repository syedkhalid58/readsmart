import React from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import Homepage from "./Homepage";
import ReadingPage from "./ReadingPage";
import QuizPage from "./QuizPage";
import SimplePDFTest from "./SimplePDFTest";
import { LevelProgressProvider } from "./LevelProgressContext";

// A dynamic quiz route component that loads quiz data based on URL params
const QuizRoute = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Parse query parameters
  const searchParams = new URLSearchParams(location.search);
  const topic = searchParams.get('topic') || '';
  const purpose = searchParams.get('goal') || '';
  const level = searchParams.get('level') || '';

  // We could implement dynamic imports for quiz data here
  // For now, let's use placeholder data
  const quizData = [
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
    },
    {
      question: "Which is NOT a key component of self-regulated learning?",
      options: [
        "Metacognition",
        "Goal setting",
        "Instructor approval",
        "Self-monitoring"
      ],
      correctIndex: 2,
      reason: "While instructors may provide guidance, SRL is about student autonomy, not instructor approval.",
      skill_name: "SRL Components",
      hint: "Consider which option depends on external validation rather than internal processes.",
      missed_reason: "Confusing external validation with internal SRL processes",
      correct_explanation: "SRL focuses on internal processes like metacognition, goal setting, and self-monitoring rather than external validation from instructors."
    },
    {
      question: "What is the relationship between metacognition and self-regulated learning?",
      options: [
        "They are unrelated concepts",
        "Metacognition is one component of self-regulated learning",
        "Self-regulated learning is a subset of metacognition",
        "They are identical concepts with different names"
      ],
      correctIndex: 1,
      reason: "Metacognition (thinking about one's thinking) is a key component of self-regulated learning, which also includes motivation and behavior management.",
      skill_name: "Metacognition",
      hint: "Think about how these concepts relate - is one part of the other?",
      missed_reason: "Misunderstanding the relationship between metacognition and SRL",
      correct_explanation: "Self-regulated learning incorporates metacognition (awareness of one's thinking) along with motivational and behavioral components."
    }
  ];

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
          <Route path="/test-pdf" element={<SimplePDFTest />} />
          <Route path="/quiz" element={<QuizRoute />} />
        </Routes>
      </LevelProgressProvider>
    </BrowserRouter>
  );
}

export default App;
