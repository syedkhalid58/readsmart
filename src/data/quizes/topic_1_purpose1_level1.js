const dummyQuizData = [
  {
    question: "What is the main goal of the Writer Analytics system described in Section 4.3?",
    options: [
      "To summarize research papers",
      "To automatically grade writing",
      "To support writers with targeted feedback",
      "To compare students’ scores"
    ],
    correctIndex: 3,
    reason: "Tests whether the student can locate and understand the core aim of a method or system described in a research paper.",
    skill_name: "Identifying Purpose",
    hint: "Revisit the section that describes how the analytics tool compares outcomes or metrics between students.",
    missed_reason: "",
    correct_explanation: ""
  },
  {
    question: "Which method was used to analyze the student essays?",
    options: [
      "Manual annotation by researchers",
      "A custom-built grammar engine",
      "Natural language processing techniques",
      "Peer review systems"
    ],
    correctIndex: 2,
    reason: "The paper explains that NLP techniques were employed for efficient analysis of textual data.",
    skill_name: "Identifying Methods",
    hint: "Revisit the section that describes how the analytics tool compares outcomes or metrics between students."
  },
  {
    question: "What was the purpose of including peer feedback in the study?",
    options: [
      "To reduce the workload of the instructors",
      "To validate automated feedback mechanisms",
      "To test students' reviewing skills",
      "To grade essays more quickly"
    ],
    correctIndex: 1,
    reason: "Peer feedback was used to compare and validate the automated suggestions provided by the system.",
    skill_name: "Understanding Study Design",
    hint: "Revisit the section that describes how the analytics tool compares outcomes or metrics between students."
  }
];

export default dummyQuizData;
