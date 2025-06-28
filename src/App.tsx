import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Homepage from "./Homepage";
import ReadingPage from "./ReadingPage";
import QuizPage from "./QuizPage";
import dummyQuizData from './data/quizes/topic_1_purpose1_level1';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/reading" element={<ReadingPage />} /> {/* Make sure this exact path matches */}
        <Route
          path="/quiz"
          element={
            <QuizPage
              quiz_title="Understanding the Methods Section"
              quiz_instructions="This short quiz checks if you've understood the purpose, process, and design described in the Methods section.
Skim back to Section 4 if you're unsure — focus on headings and steps!"
              quizData={dummyQuizData}
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
