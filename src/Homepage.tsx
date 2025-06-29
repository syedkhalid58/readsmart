import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import cartoonBoy from './assets/image1.png';
import { LevelProgressContext } from './LevelProgressContext';
import './Homepage.css';

export default function Homepage() {
  const navigate = useNavigate();
  // Topic selection state
  const [topic, setTopic] = useState("");
  const [goal, setGoal] = useState("");
  const [showNextSection, setShowNextSection] = useState(false);
  const { state: levelProgress } = useContext(LevelProgressContext);

  function handleProceed() {
    if (topic && goal) {
      setShowNextSection(true);
    }
  }

  function handleBack() {
    setShowNextSection(false);
    setGoal("");
  }

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#F4F2EC] overflow-hidden homepage-container">
      {/* Help Button */}
      <button
        onClick={() => navigate('/help')}
        className="absolute top-4 right-4 bg-black text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-800 transition-colors shadow-md z-20"
      >
        ? Help
      </button>
      
      <div style={{ transform: 'scale(0.8)', transformOrigin: 'center', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        {/* Main content area with card */}
        <div className="flex-1 w-full flex items-center justify-center">
          <div className="relative w-full max-w-4xl mx-auto px-4 flex flex-col items-center">
            {/* Logo directly above the card */}
            <img src="/Group 29.png" alt="ReadSmart logo" className="h-25 -mb-5 z-10 -ml-40" />
            
            {/* Red card */}
            <div className="relative bg-[#a51515] rounded-3xl shadow-xl w-[80%] p-8 flex flex-col gap-4 overflow-visible card-container mx-auto">
              {!showNextSection ? (
                <>
                  <p className="text-white text-2xl font-bold italic text-left tomorrow-font">
                    Get ready to read like a<br />Researcher!
                  </p>
                  <p className="text-white text-xl mb-4">
                    Select your topic and goal to begin.
                  </p>
                  {/* Select Topic - Dropdown with only SRL - MADE SHORTER */}
                  <select
                    className="p-3 rounded-xl w-[65%] text-lg mb-5 text-black bg-[#F4F2EC] border-none appearance-none self-start shadow-md"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='black'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E")`,
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'right 1rem center',
                      backgroundSize: '1.5rem',
                      paddingRight: '2.5rem'
                    }}
                  >
                    <option value="">Select a Topic</option>
                    <option value="srl">Self-Regulated Learning</option>
                  </select>
                  {/* Select Goal */}
                  <select
                    className="p-3 rounded-xl w-[65%] text-lg mb-5 text-black bg-[#F4F2EC] border-none appearance-none self-start shadow-md"
                    value={goal}
                    onChange={e => setGoal(e.target.value)}
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='black'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E")`,
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'right 1rem center',
                      backgroundSize: '1.5rem',
                      paddingRight: '2.5rem'
                    }}
                  >
                    <option value="">Select a Goal</option>
                    <option value="explore">Explore a New Topic</option>
                    <option value="literature">Conduct a Literature Review</option>
                  </select>
                  {/* Proceed Button */}
                  <div className="mt-3">
                    <button
                      style={{ backgroundColor: (!topic || !goal) ? '#b0b0b0' : '#000', color: '#fff', width: '45%', fontWeight: 'bold', fontSize: '1.25rem' }}
                      className={`p-3 rounded-xl transition shadow-md hover:bg-gray-800 text-xl`}
                      disabled={!topic || !goal}
                      onClick={handleProceed}
                    >
                      <span style={{ color: '#fff' }}>Proceed</span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-white text-2xl font-bold italic text-left tomorrow-font">
                    Get ready to read like a<br />Researcher!
                  </p>
                  <p className="text-white text-xl mb-5">Your Reading Journey:</p>
                  <div className="flex flex-col gap-4 w-full pl-4">
                    {/* Beginner Level (Level 1) */}
                    <div className="bg-white rounded-2xl p-4 px-5 flex items-center justify-between shadow-md level-container w-[70%]">
                      <span className="text-black text-xl font-medium ml-1">Beginner</span>
                      <button 
                        className="bg-black text-white font-bold py-2 px-6 rounded-lg flex items-center level-button hover:bg-gray-800 transition-colors"
                        onClick={() => {
                          const encodedTopic = encodeURIComponent(topic);
                          const encodedGoal = encodeURIComponent(goal);
                          const url = `/reading?topic=${encodedTopic}&goal=${encodedGoal}&level=1`;
                          console.log("Navigating to:", url);
                          navigate(url);
                        }}
                      >
                        Start
                      </button>
                    </div>
                    
                    {/* Intermediate Level (Level 2) */}
                    <div className="bg-white rounded-2xl p-4 px-5 flex items-center justify-between shadow-md level-container w-[70%]">
                      <span className="text-black text-xl font-medium ml-1">Intermediate</span>
                      {levelProgress[topic]?.[goal]?.level2Unlocked ? (
                        <button 
                          className="bg-black text-white font-bold py-2 px-6 rounded-lg flex items-center level-button hover:bg-gray-800 transition-colors"
                          onClick={() => {
                            const encodedTopic = encodeURIComponent(topic);
                            const encodedGoal = encodeURIComponent(goal);
                            const url = `/reading?topic=${encodedTopic}&goal=${encodedGoal}&level=2`;
                            console.log("Navigating to Level 2:", url);
                            navigate(url);
                          }}
                        >
                          Start
                        </button>
                      ) : (
                        <button className="bg-[#a9a9a9] text-white font-bold py-2 px-6 rounded-lg flex items-center level-button" disabled>
                          Start <span className="ml-2">🔒</span>
                        </button>
                      )}
                    </div>
                    
                    {/* Expert Level (Level 3) - Coming Soon */}
                    <div className="relative rounded-2xl p-4 px-5 flex items-center justify-between shadow-md level-container w-[70%]" style={{ backgroundColor: 'rgba(255,240,240,0.9)' }}>
                      <span className="text-black text-xl font-medium ml-1">Expert</span>
                      <button className="bg-[#a9a9a9] text-white font-bold py-2 px-6 rounded-lg flex items-center level-button opacity-80" disabled>
                        Start <span className="ml-2">🔒</span>
                      </button>
                      {/* Coming Soon Overlay */}
                      <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        background: 'rgba(96,30,30,0.8)',
                        color: 'white',
                        padding: '6px 16px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: 'bold',
                        letterSpacing: '0.5px',
                        pointerEvents: 'none',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                        zIndex: 10
                      }}>
                        Coming Soon
                      </div>
                    </div>
                  </div>
                  
                  {/* Back button - black with white text */}
                  <div className="mt-8 pl-4">
                    <button
                      style={{ backgroundColor: '#000', color: '#fff', fontWeight: 'bold', fontSize: '1.125rem', width: 'auto' }}
                      className="px-10 py-3 text-lg rounded-2xl shadow-md hover:bg-gray-800 transition-colors"
                      onClick={handleBack}
                    >
                      Back
                    </button>
                  </div>
                </>
              )}
              
              {/* Cartoon image - positioned to be partially outside the card */}
              <div className="absolute right-[-180px] bottom-[-74px]" style={{ pointerEvents: "none" }}>
                <img
                  src={cartoonBoy}
                  alt="Cartoon boy"
                  className="w-[500px] float-animation" 
                  style={{ 
                    filter: "drop-shadow(2px 6px 10px rgba(0,0,0,0.2))",
                    zIndex: 10
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
