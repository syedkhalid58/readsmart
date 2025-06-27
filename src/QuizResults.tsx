import React from "react";
import { useNavigate } from "react-router-dom";

interface QuestionData {
    question: string;
    options: string[];
    correctIndex: number;
    reason: string;
    skill_name: string;
    missed_reason: string;
    correct_explanation: string;
}

interface QuizResultsProps {
    quizTitle: string;
    quizData: QuestionData[];
    answers: (number | null)[];
    onRetake: () => void;
}

export default function QuizResults({
    quizTitle,
    quizData,
    answers,
    onRetake,
}: QuizResultsProps) {
    const navigate = useNavigate();

    const correctCount = answers.filter(
        (a, i) => a === quizData[i].correctIndex
    ).length;
    const scorePercent = Math.round((correctCount / quizData.length) * 100);

    const masteredSkills = new Set<string>();
    const missedSkills = new Set<string>();

    quizData.forEach((q, i) => {
        if (answers[i] === q.correctIndex) {
            masteredSkills.add(q.skill_name);
        } else {
            missedSkills.add(q.skill_name);
        }
    });

    return (
        <div className="flex h-screen font-sans text-black">
            {/* Left Sidebar */}
            <aside className="w-[30%] bg-[#a51515] text-white p-6 flex flex-col justify-between Quiz_side_bar p-10">
                <div>
                    <div className="text-2xl font-bold mb-4 flex items-center gap-2">
                        <img src="/logo.svg" className="w-8 h-8" alt="ReadSmart Logo" />
                        ReadSmart
                    </div>
                    <div>
                        <h2 className="font-bold mb-2">Quiz Instruction</h2>
                        <p className="text-sm leading-snug">
                            This short quiz checks if you’ve understood the purpose, process,
                            and design described in the Methods section.
                            <br />
                            Skim back to Section 4 if you’re unsure — focus on headings and
                            steps!
                        </p>
                    </div>
                    <button
                        onClick={() => navigate("/reading")}
                        className="mt-6 flex items-center gap-2 bg-black text-white py-2 px-4 rounded hover:bg-gray-800 transition"
                    >Go Back to Reading
                    </button>
                </div>
                <img
                    src="/student.png"
                    alt="student"
                    className="w-32 mx-auto mt-8"
                />
            </aside>

            {/* Main Quiz Content */}
            <main className="w-[100%] bg-[#FFFCF8] p-10  flex flex-col overflow-auto">

                <h1 className="text-3xl font-extrabold mb-4">
                    Quiz: {quizTitle}
                </h1>
                <div className="w-full gap-4 flex justify-between h-screen">
                    <div className="w-full flex flex-col ">
                        <p className="text-2xl font-bold mb-4">Your Score: {scorePercent}%</p>
                        <div className="w-full h-2 bg-gray-300 rounded-full mb-6 overflow-hidden">
                            <div
                                className="h-full bg-red-800 transition-all duration-300"
                                style={{ width: `${scorePercent}%` }}
                            />
                        </div>
                        {/* Buttons */}
                        <div className="p-10 flex gap-4 w-full ">
                            <button
                                onClick={onRetake}
                                className="bg-black hover:bg-gray-800 text-white px-6 py-2 rounded-xl transition"
                            >
                                RETAKE
                            </button>
                            <button className="bg-[#a51515] hover:bg-red-800 text-white px-6 py-2 rounded-xl transition">
                                NEXT LESSON
                            </button>
                        </div>
                        <div className="mt-10 space-y-4 w-full ">
                            {quizData.map((q, i) => {
                                const correct = answers[i] === q.correctIndex;
                                return (
                                    <details
                                        key={i}
                                        className={`border p-4 rounded-md transition-all ${correct
                                            ? "bg-green-100 border-green-400"
                                            : "bg-red-100 border-red-400"
                                            }`}
                                    >
                                        <summary className="font-semibold cursor-pointer">
                                             Question {i + 1}:  {q.question}
                                        </summary>
                                        <div className="mt-3 space-y-2 text-sm">
                                            
                                            <p><strong>Correct Answer:</strong> {q.options[q.correctIndex]}</p>
                                            <p>
                                                <strong>{correct ? "Why it’s correct:" : "What you missed:"}</strong>{" "}
                                                {correct ? q.correct_explanation : q.missed_reason}
                                            </p>
                                            
                                        </div>
                                    </details>
                                );
                            })}
                        </div>
                    </div>
                    {/* Right Sidebar */}
                    <aside className="w-[35%] bg-[#a51515] text-white p-10 rounded-md">
                        <h2 className="text-2xl font-bold underline mb-4">Skill Assessment</h2>
                        <div className="mb-6">
                            <h3 className="font-semibold text-lg mb-2">✅ You mastered In</h3>
                            <ul className="list-disc ml-5 space-y-1 text-sm">
                                {Array.from(masteredSkills).map((skill, i) => (
                                    <li key={i} className="text-green-200">{skill}</li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg mb-2">🛠️ Skills Need to Work On</h3>
                            <ul className="list-disc ml-5 space-y-1 text-sm">
                                {Array.from(missedSkills).map((skill, i) => (
                                    <li key={i} className="text-red-200">{skill}</li>
                                ))}
                            </ul>
                        </div>
                    </aside>
                </div>

            </main>


        </div>
    );
}
