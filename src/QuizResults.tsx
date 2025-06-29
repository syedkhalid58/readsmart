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
    const getPdfPath = (topic: string, goal: string): string => {
        // For srl topic
        if (topic === 'srl') {
            if (goal === 'explore') {
                return '/paper1.pdf';
            } else if (goal === 'literature') {
                return '/paper2.pdf';
            }
        }
        
        // Fallback
        return '/sample-research-paper.pdf';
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
                return 'Conduct a Literature Review';
            default:
                return goalCode.charAt(0).toUpperCase() + goalCode.slice(1);
        }
    };

    return (
        <div className="fixed inset-0 flex bg-white" style={{ overflow: 'hidden' }}>
            {/* Left Sidebar - Fixed width that won't shrink */}
            <div 
                className="w-56 flex flex-col h-full bg-[#a51515] text-white font-sans overflow-y-auto left-sidebar" 
                style={{ minWidth: "224px", maxWidth: "224px" }}
            >
                {/* Logo - updated with new image */}
                <div className="flex items-center px-3 pt-4 pb-2">
                    <img src="/Group 27.png" alt="ReadSmart Logo" className="h-8 mr-1" />
                </div>
                
                {/* Topic and Goal info */}
                <div className="px-4 py-2 border-t border-white/30">
                    <div className="text-sm opacity-80">
                        <span className="font-bold">Topic:</span> {getTopicName(topic)}
                    </div>
                    <div className="text-sm opacity-80 mt-1">
                        <span className="font-bold">Goal:</span> {getGoalName(purpose)}
                    </div>
                    <div className="text-sm opacity-80 mt-1">
                        <span className="font-bold">Level:</span> {level}
                    </div>
                </div>
                
                {/* Tools */}
                <div className="px-4 py-3 border-t border-white/30">
                    <div className="text-sm font-bold mb-2">Tools</div>
                    <button
                        className="w-full py-2 mb-2 bg-black hover:bg-gray-800 text-white text-sm font-medium rounded transition-colors flex items-center justify-center"
                        onClick={() => navigate('/help')}
                    >
                        ❓ Help
                    </button>
                    <button
                        className="w-full py-2 mb-2 bg-black text-white font-medium rounded hover:bg-gray-800 transition-colors flex items-center justify-center text-sm"
                        onClick={() => {
                            navigate(`/reading?topic=${encodeURIComponent(topic)}&goal=${encodeURIComponent(purpose)}&level=${encodeURIComponent(level)}`);
                        }}
                    >
                        Go Back to Reading
                    </button>
                    <button
                        onClick={onRetake}
                        className="w-full py-2 mb-2 bg-gray-700 hover:bg-gray-600 text-white text-sm font-medium rounded transition-colors"
                    >
                        Retake Quiz
                    </button>
                    {/* Only show "Proceed to Level 2" button if user passed level 1 */}
                    {passed && level === '1' && (
                        <button 
                            onClick={() => {
                                const url = `/reading?topic=${encodeURIComponent(topic)}&goal=${encodeURIComponent(purpose)}&level=2`;
                                navigate(url);
                            }}
                            className="w-full py-2 mb-2 bg-black hover:bg-gray-800 text-white text-sm font-medium rounded transition-colors"
                        >
                            Proceed to Level 2
                        </button>
                    )}
                    <button 
                        onClick={() => navigate("/")}
                        className="w-full py-2 bg-black hover:bg-gray-800 text-white text-sm font-medium rounded transition-colors"
                    >
                        Back to Home
                    </button>
                </div>

                {/* Cartoon character at bottom */}
                <div className="mt-auto p-4 flex justify-center">
                    <img
                        src={cartoonBoy}
                        alt="Cartoon character"
                        className="w-50 h-50 object-contain"
                    />
                </div>
            </div>

            {/* Main Content Area - Fill remaining space */}
            <div className="flex-1 flex h-full overflow-hidden">
                {/* Main Quiz Results Content */}
                <main className="flex-1 bg-[#FFFCF8] p-8 overflow-auto">
                    <h1 className="text-3xl font-extrabold mb-6 text-black">
                        Quiz Results: {getTopicName(topic)} - {getGoalName(purpose)} (Level {level})
                    </h1>
                    
                    <div className="mb-6">
                        <p className="text-2xl font-bold mb-4 text-black">Your Score: {scorePercent}%</p>
                        <div className="w-full h-4 bg-gray-300 rounded-full mb-6 overflow-hidden">
                            <div
                                className="h-full bg-red-800 transition-all duration-300"
                                style={{ width: `${scorePercent}%` }}
                            />
                        </div>
                        
                        {/* Score feedback */}
                        <div className={`p-4 rounded-lg mb-6 ${passed ? 'bg-green-100 border-green-400' : 'bg-red-100 border-red-400'} border`}>
                            <p className="text-lg font-semibold text-black">
                                {passed ? '🎉 Congratulations! You passed!' : '📚 Keep studying! You need 70% to pass.'}
                            </p>
                            {passed && level === '1' && (
                                <p className="text-sm text-green-700 mt-2">
                                    You can now proceed to Level 2!
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Question Details */}
                    <div className="space-y-4 mb-8">
                        <h2 className="text-xl font-bold text-black mb-4">Question Review</h2>
                        {quizData.map((q, i) => {
                            const correct = answers[i] === q.correctIndex;
                            return (
                                <details
                                    key={i}
                                    className={`border p-4 rounded-lg transition-all ${correct
                                        ? "bg-green-50 border-green-400"
                                        : "bg-red-50 border-red-400"
                                        }`}
                                >
                                    <summary className="font-semibold cursor-pointer text-black">
                                        Question {i + 1}: {q.question}
                                        <span className={`ml-2 ${correct ? 'text-green-600' : 'text-red-600'}`}>
                                            {correct ? '✓' : '✗'}
                                        </span>
                                    </summary>
                                    <div className="mt-3 space-y-2 text-sm text-black">
                                        <p><strong>Your Answer:</strong> {answers[i] !== null ? q.options[answers[i]!] : 'No answer selected'}</p>
                                        <p><strong>Correct Answer:</strong> {q.options[q.correctIndex]}</p>
                                        <p>
                                            <strong>{correct ? "Why it's correct:" : "What you missed:"}</strong>{" "}
                                            {correct ? q.correct_explanation : q.missed_reason}
                                        </p>
                                        {/* Show hint for incorrect answers */}
                                        {!correct && q.hint && (
                                            <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-900 p-3 rounded mt-2">
                                                <p className="text-sm italic mb-2">
                                                    <strong>Hint:</strong> {q.hint}
                                                </p>
                                                <button
                                                    onClick={() => window.open(getPdfPath(topic, purpose), '_blank')}
                                                    className="text-xs bg-[#a51515] text-white px-3 py-1 rounded hover:bg-[#8b1010] transition-colors"
                                                >
                                                    📄 Review Paper
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </details>
                            );
                        })}
                    </div>
                </main>

                {/* Right Sidebar - Skills Assessment */}
                <div 
                    className="w-80 flex flex-col h-full bg-[#a51515] text-white"
                    style={{ minWidth: "320px", maxWidth: "320px" }}
                >
                    <div className="p-6 flex-1 overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">Skill Assessment</h2>
                        
                        <div className="mb-6">
                            <h3 className="font-semibold text-lg mb-2 flex items-center">
                                ✅ Skills Mastered
                            </h3>
                            {masteredSkills.size > 0 ? (
                                <ul className="space-y-1 text-sm">
                                    {Array.from(masteredSkills).map((skill, i) => (
                                        <li key={i} className="text-green-200 bg-green-800/20 p-2 rounded">
                                            {skill}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-gray-300">No skills mastered yet.</p>
                            )}
                        </div>
                        
                        <div>
                            <h3 className="font-semibold text-lg mb-2 flex items-center">
                                🛠️ Skills to Work On
                            </h3>
                            {missedSkills.size > 0 ? (
                                <ul className="space-y-1 text-sm">
                                    {Array.from(missedSkills).map((skill, i) => (
                                        <li key={i} className="text-red-200 bg-red-800/20 p-2 rounded">
                                            {skill}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-gray-300">All skills mastered!</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
