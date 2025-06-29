import React, { useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { LevelProgressContext } from "./LevelProgressContext";
import cartoonBoy from './assets/image1.png';

interface QuestionData {
    question: string;
    options: string[];
    correctIndex: number;
    reason: string;
    skill_name: string;
    hint: string;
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
    const location = useLocation();
    const { state: levelProgress, dispatch } = useContext(LevelProgressContext);

    // Parse query parameters to get topic, goal, and level
    const searchParams = new URLSearchParams(location.search);
    const topic = searchParams.get('topic') || 'srl';
    const purpose = searchParams.get('goal') || '';
    const level = searchParams.get('level') || '1';

    const correctCount = answers.filter(
        (a, i) => a === quizData[i].correctIndex
    ).length;
    const scorePercent = Math.round((correctCount / quizData.length) * 100);
    
    // Define passing score threshold
    const passingScore = 70;
    const passed = scorePercent >= passingScore;
    
    // Check if we need to unlock the next level
    const shouldUnlockLevel2 = passed && level === '1' && !levelProgress[topic]?.[purpose]?.level2Unlocked;
    
    // Effect to update progress when quiz is completed with a passing score
    React.useEffect(() => {
        if (passed) {
            if (level === '1') {
                // Mark level 1 as completed and unlock level 2
                dispatch({ type: 'COMPLETE_LEVEL_1', topic, purpose });
            } else if (level === '2') {
                // Mark level 2 as completed
                dispatch({ type: 'COMPLETE_LEVEL_2', topic, purpose });
            }
        }
    }, [passed, level, topic, purpose, dispatch]);

    const masteredSkills = new Set<string>();
    const missedSkills = new Set<string>();

    quizData.forEach((q, i) => {
        if (answers[i] === q.correctIndex) {
            masteredSkills.add(q.skill_name);
        } else {
            missedSkills.add(q.skill_name);
        }
    });

    // Helper function to get PDF path based on topic, goal, and level
    const getPdfPath = (topic: string, goal: string, level: string): string => {
        // Map goal names to purpose numbers
        const goalToPurpose: { [key: string]: string } = {
            'explore': '1',
            'literature': '2'
        };
        
        // Map topic names to topic numbers
        const topicToNumber: { [key: string]: string } = {
            'srl': '1'
        };
        
        const purposeNumber = goalToPurpose[goal] || '1';
        const topicNumber = topicToNumber[topic] || '1';
        
        // Default to paper1.pdf, but could be expanded based on the mapping
        if (topicNumber === '1' && purposeNumber === '1') {
            return '/paper1.pdf';
        } else if (topicNumber === '1' && purposeNumber === '2') {
            return '/paper2.pdf';
        }
        
        return '/sample-research-paper.pdf'; // fallback
    };

    // Helper function to get user-friendly topic name
    const getTopicName = (topicCode: string): string => {
        switch (topicCode) {
            case 'srl':
                return 'Self-Regulated Learning';
            case 'mcl':
                return 'Metacognitive Learning';
            default:
                return topicCode.charAt(0).toUpperCase() + topicCode.slice(1);
        }
    };

    // Helper function to get user-friendly goal name
    const getGoalName = (goalCode: string): string => {
        switch (goalCode) {
            case 'explore':
                return 'Explore a New Topic';
            case 'literature':
                return 'Literature Review';
            default:
                return goalCode.charAt(0).toUpperCase() + goalCode.slice(1);
        }
    };

    return (
        <div className="flex h-screen font-sans text-black">
            {/* Left Sidebar */}
            <aside className="w-[30%] bg-[#a51515] text-white p-6 flex flex-col justify-between Quiz_side_bar p-10">
                <div>
                    <div className="text-2xl font-bold mb-4 flex items-center gap-2">
                        <img src="/Group 27.png" alt="ReadSmart Logo" className="h-8 mr-2 inline-block align-middle" />
                        <span className="font-bold text-white text-2xl align-middle"></span>
                    </div>
                    <div>
                        <h2 className="font-bold mb-2">Quiz Instruction</h2>
                        <p className="text-sm leading-snug">
                            This short quiz checks if you’ve understood the purpose, process,
                            and design described in the Methods section.
                            <br />
                            Skim back to Section 4 if you’re unsure, focus on headings and
                            steps!
                        </p>
                    </div>
                    <button
                      className="w-full py-3 mt-4 bg-[#191919] text-white font-bold rounded-lg hover:bg-black transition-colors flex items-center justify-center text-lg"
                      onClick={() => {
                        // Navigate back to the reading page with the same topic, goal, and level
                        navigate(`/reading?topic=${encodeURIComponent(topic)}&goal=${encodeURIComponent(purpose)}&level=${encodeURIComponent(level)}`);
                      }}
                    >
                      Go Back to Reading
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
                    Quiz Results: {getTopicName(topic)} - {getGoalName(purpose)} (Level {level})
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
                            {/* Only show "PROCEED TO LEVEL 2" button if user passed level 1 */}
                            {passed && level === '1' && (
                                <button 
                                    onClick={() => {
                                        const url = `/reading?topic=${encodeURIComponent(topic)}&goal=${encodeURIComponent(purpose)}&level=2`;
                                        navigate(url);
                                    }}
                                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-xl transition"
                                >
                                    PROCEED TO LEVEL 2
                                </button>
                            )}
                            <button 
                                onClick={() => navigate("/")}
                                className="bg-[#a51515] hover:bg-red-800 text-white px-6 py-2 rounded-xl transition"
                            >
                                HOME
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
