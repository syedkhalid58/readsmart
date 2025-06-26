import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./QuizPage.css"

interface QuestionData {
  question: string;
  options: string[];
  correctIndex: number;
  reason: string;
  skill_name: string;
  hint: string; // <- new
  missed_reason: string; // what was misunderstood
  correct_explanation: string; // more detailed "why it's right"
}


interface QuizPageProps {
  quiz_title: string;
  quiz_instructions: string
  quizData: QuestionData[];
}

export default function QuizPage({ quiz_title, quiz_instructions, quizData }: QuizPageProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>(Array(quizData.length).fill(null));
  const [finished, setFinished] = useState(false);
  const navigate = useNavigate();

  const currentQuestion = quizData[currentIndex];
  const [showHint, setShowHint] = useState(false);

  const handleSelect = (index: number) => {
    setSelected(index);
    const updatedAnswers = [...answers];
    updatedAnswers[currentIndex] = index;
    setAnswers(updatedAnswers);
  };

  const handleNext = () => {
    setSelected(answers[currentIndex + 1]);
    setCurrentIndex(currentIndex + 1);
  };

  const handleBack = () => {
    setSelected(answers[currentIndex - 1]);
    setCurrentIndex(currentIndex - 1);
  };

  // Automatically update selected when currentIndex changes
  React.useEffect(() => {
    setSelected(answers[currentIndex]);
  }, [currentIndex]);

  const handleFinish = () => setFinished(true);

  if (finished) {
    return (
      <div className="min-h-screen bg-[#FFFCF8] flex flex-col items-center p-10">
        <h1 className="text-4xl font-bold mb-6">Quiz Complete!</h1>
        <ul className="max-w-3xl w-full space-y-6">
          {quizData.map((q, i) => (
            <li key={i}>
              <p className="font-semibold">{i + 1}. {q.question}</p>
              <p>
                Your answer: <span className={answers[i] === q.correctIndex ? 'text-green-600' : 'text-red-600'}>
                  {q.options[answers[i] ?? -1] || 'No answer'}
                </span>
              </p>
              <p className="text-sm text-gray-600">Correct: {q.options[q.correctIndex]}</p>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="w-full flex h-screen font-sans">
      {/* Sidebar */}
      <aside className="basis-[260px] shrink-0 bg-[#a51515] text-white flex flex-col justify-between p-10 Quiz_side_bar">
        <div>
          <div className="mb-6">
            <div className="text-xl font-bold mb-1 flex items-center gap-2">
              <img src="/logo.svg" alt="ReadSmart Logo" className="w-8 h-8" />
              ReadSmart
            </div>
          </div>
          <div>
            <h2 className="font-bold mb-2 text-lg">Quiz Instruction</h2>
            <p className="text-sm leading-snug mb-4">
              {quiz_instructions}
            </p>
            <button
              onClick={() => setShowHint((prev) => !prev)}
              className="flex items-center gap-2 mb-2 hover:underline"
            >
              <span>💡</span> {showHint ? "Hide Hint" : "Show Hint"}
            </button>

            <button
              onClick={() => navigate("/reading")}
              className="flex items-center gap-2 hover:underline"
            >
              Go Back to Reading
            </button>
          </div>
        </div>
      </aside>

      {/* Main Quiz Content */}
      <main className="flex-1 bg-[#FFFCF8] text-black p-10 overflow-auto flex flex-col justify-between">

        <div>
          <h1 className="text-2xl font-extrabold mb-4">
            Quiz: {quiz_title}
          </h1>

          <div className="w-full h-2 bg-gray-300 rounded-full mb-8 overflow-hidden">
            <div
              className="h-full bg-red-800 transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / quizData.length) * 100}%` }}
            />
          </div>

          <h2 className="text-lg font-extrabold mt-3 mb-2">
            Question : {String(currentIndex + 1).padStart(2, '0')}
          </h2>
          <p className="text-xl font-medium mb-10">{currentQuestion.question}</p>
          {showHint && (
            <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-900 p-4 rounded mb-6">
              <p className="text-sm italic">
                Hint: {currentQuestion.hint}
              </p>
            </div>
          )}
          <ul className="space-y-4 mt-6 mb-10">
            {currentQuestion.options.map((opt, i) => (
              <li
                key={i}
                onClick={() => handleSelect(i)}
                className="flex items-center gap-4 cursor-pointer text-black quiz_option"
              >
                <input
                  type="radio"
                  name={`question-${currentIndex}`}
                  checked={selected === i}
                  onChange={() => handleSelect(i)}
                  className="w-5 h-5 text-red-700 focus:ring-red-600"
                />
                <span className="text-lg">{opt}</span>
              </li>
            ))}
          </ul>


          {/* Button Row */}
          <div className="mt-6 flex justify-end gap-4">
            <button
              onClick={handleBack}
              disabled={currentIndex === 0}
              className="bg-black text-white px-6 py-2 rounded-xl disabled:opacity-50"
            >
              BACK
            </button>
            {currentIndex === quizData.length - 1 ? (
              <button
                onClick={handleFinish}
                className="bg-black text-white px-6 py-2 rounded-xl"
                disabled={selected === null}
              >
                FINISH
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="bg-black text-white px-6 py-2 rounded-xl"
                disabled={selected === null}
              >
                NEXT
              </button>
            )}
          </div>
        </div>

        {/* Always Show Skill Assessment */}
        <div className="bg-[#a51515] text-white p-4 rounded-xl mt-4">
          <p className="font-bold mb-1">Skill Assessment Type :</p>
          <p className="italic mb-1">Skill: {currentQuestion.skill_name}</p>
          <p className="text-sm">{currentQuestion.reason}</p>
        </div>
      </main>

    </div>
  );
}
