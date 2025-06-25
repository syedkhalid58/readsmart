import React from "react";

export default function ReadingPage() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#FFFCF8]">
      <h1 className="text-center text-5xl font-extrabold text-black mb-4 tomorrow-font">
        Reading Page
      </h1>
      <div className="relative w-full max-w-xl flex items-start justify-center">
        <div className="relative bg-[#a51515] rounded-xl shadow-xl w-full p-10 flex flex-col gap-6">
          <p className="text-white text-2xl font-bold italic text-left tomorrow-font">
            Welcome to your reading journey!
          </p>
          <p className="text-white mb-2">
            Here you can explore the content and learn more about your selected topic.
          </p>
          <button
            className="w-[50%] p-3 mt-2 text-xl font-bold rounded-xl transition self-start text-black"
            style={{ backgroundColor: "#F4F2EC" }}
          >
            Back to Homepage
          </button>
        </div>
      </div>
    </div>
  );
}
