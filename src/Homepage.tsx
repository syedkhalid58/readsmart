import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import cartoonBoy from './assets/image1.png';
import logo from './assets/logo-removebg.png';

export default function Homepage() {
  const navigate = useNavigate();
  const [topic, setTopic] = useState("");
  const [goal, setGoal] = useState("");
  const [showNextSection, setShowNextSection] = useState(false);

  function handleProceed() {
    if (topic && goal) {
      setShowNextSection(true);
    }
  }

  function handleBack() {
    setShowNextSection(false);
    setTopic("");
    setGoal("");
  }

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#FFFCF8]">
      <h1 className="text-center text-5xl font-extrabold text-black mb-4 tomorrow-font">
        ReadSmart
      </h1>
      {/* Logo */}
      <div className="absolute right-20 top-6 flex items-center gap-2 w-128">
        <img src={logo} alt="logo" className="w-20 h-20" />
      </div>

      <div className="relative w-full max-w-xl flex items-start justify-center">
        {/* Red card */}
        <div className="relative bg-[#a51515] rounded-xl shadow-xl w-full p-10 flex flex-col gap-6">
          {!showNextSection ? (
            <>
              <p className="text-white text-2xl font-bold italic text-left tomorrow-font">
                Get ready to read like a<br />Researcher!
              </p>
              <p className="text-white mb-2">
                Select your topic and goal to begin.
              </p>
              {/* Select Topic */}
              <select
                className="p-4 rounded-xl w-[50%] text-lg mb-2 text-black bg-[#F4F2EC] border border-white appearance-none self-start"
                value={topic}
                onChange={e => setTopic(e.target.value)}
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='black'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 1rem center',
                  backgroundSize: '1rem',
                  paddingRight: '2.5rem'
                }}
              >
                <option value="">Select a Topic</option>
                <option value="ai">Artificial Intelligence</option>
                <option value="biology">Biology</option>
                <option value="history">History</option>
              </select>
              {/* Select Goal */}
              <select
                className="p-4 rounded-xl w-[50%] text-lg mb-4 text-black bg-[#F4F2EC] border border-white appearance-none self-start"
                value={goal}
                onChange={e => setGoal(e.target.value)}
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='black'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 1rem center',
                  backgroundSize: '1rem',
                  paddingRight: '2.5rem'
                }}
              >
                <option value="">Select a Goal</option>
                <option value="understand">Understand Methods</option>
                <option value="review">Critical Review</option>
                <option value="summarize">Summarize Main Ideas</option>
              </select>
              {/* Proceed Button */}
              <button
                className="w-[50%] p-3 mt-2 text-xl font-bold rounded-xl transition self-start text-black"
                style={{ backgroundColor: "#F4F2EC" }}
                disabled={!(topic && goal)}
                onClick={handleProceed}
              >
                Proceed
              </button>
            </>
          ) : (
            <>
              <p className="text-white text-2xl font-bold italic text-left tomorrow-font">
                Get ready to read like a<br />Researcher!
              </p>
              <p className="text-white mb-2">Your Reading Journey:</p>
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between w-[70%]">
                  <span className="text-white text-lg">Beginner</span>
                  <button 
                    className="bg-[#F4F2EC] text-[#a51515] font-bold py-2 px-6 rounded-xl flex items-center"
                    onClick={() => {
                      // Encode parameters properly and add console.log for debugging
                      const encodedTopic = encodeURIComponent(topic);
                      const encodedGoal = encodeURIComponent(goal);
                      const url = `/reading?topic=${encodedTopic}&goal=${encodedGoal}&level=beginner`;
                      console.log("Navigating to:", url);
                      navigate(url);
                    }}
                  >
                    Start
                  </button>
                </div>
                <div className="flex items-center justify-between w-[70%]">
                  <span className="text-white text-lg">Intermediate</span>
                  <button className="bg-[#ececec] text-[#a51515] font-bold py-2 px-6 rounded-xl flex items-center" disabled>
                    Start <span className="ml-2">🔒</span>
                  </button>
                </div>
                <div className="flex items-center justify-between w-[70%]">
                  <span className="text-white text-lg">Expert</span>
                  <button className="bg-[#ececec] text-[#a51515] font-bold py-2 px-6 rounded-xl flex items-center" disabled>
                    Start <span className="ml-2">🔒</span>
                  </button>
                </div>
              </div>
              <button
                className="w-[50%] p-3 mt-6 text-xl font-bold rounded-xl transition self-start text-black"
                style={{ backgroundColor: "#F4F2EC" }}
                onClick={handleBack}
              >
                Back
              </button>
            </>
          )}
          {/* Cartoon image */}
          <img
            src={cartoonBoy}
            alt="Cartoon boy"
            className="absolute right-[-200px] bottom-[-50px] w-128"
            style={{ filter: "drop-shadow(2px 6px 10px #2222)",zIndex: 0, // <- add this line
    pointerEvents: "none" // <- add this line so it can't capture mouse clicks
}}
          />
        </div>
      </div>
    </div>
  );
}
