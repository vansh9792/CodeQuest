
import "dotenv/config";
import mongoose from "mongoose";
import Quiz from "./src/models/Quiz.js";

const extraQuestions = {
  "computer-languages-basics": [
    {
      question: "Which language is primarily used to style web pages?",
      options: ["HTML", "CSS", "SQL", "Python"],
      correctAnswer: 1,
      explanation: "CSS controls the appearance and layout of web pages."
    },
    {
      question: "Which language adds interactivity to web pages?",
      options: ["JavaScript", "SQL", "HTML only", "C"],
      correctAnswer: 0,
      explanation: "JavaScript is commonly used to add interactive behavior to web pages."
    },
    {
      question: "Which language is commonly used to manage relational databases?",
      options: ["CSS", "SQL", "HTML", "XML"],
      correctAnswer: 1,
      explanation: "SQL is used to query and manage relational databases."
    },
    {
      question: "Which of these is a general-purpose programming language?",
      options: ["Python", "HTML", "CSS", "Markdown"],
      correctAnswer: 0,
      explanation: "Python is a general-purpose programming language."
    },
    {
      question: "What does a compiler commonly do?",
      options: [
        "Styles a webpage",
        "Translates source code into another form",
        "Creates database tables automatically in every case",
        "Connects a keyboard"
      ],
      correctAnswer: 1,
      explanation: "A compiler translates source code into another form, often machine code or an intermediate representation."
    },
    {
      question: "Which language is often used to develop Android applications?",
      options: ["Kotlin", "CSS", "SQL only", "HTML only"],
      correctAnswer: 0,
      explanation: "Kotlin is a commonly used language for Android development."
    },
    {
      question: "What is a variable used for in programming?",
      options: [
        "To store or refer to a value",
        "To clean a monitor",
        "To increase internet speed",
        "To replace all functions"
      ],
      correctAnswer: 0,
      explanation: "Variables let programs store or refer to values."
    }
  ],

  "how-websites-work-quiz": [
    {
      question: "What is the main purpose of HTML?",
      options: [
        "Structure webpage content",
        "Manage server hardware",
        "Store passwords securely by itself",
        "Replace the internet"
      ],
      correctAnswer: 0,
      explanation: "HTML defines the structure and content of a webpage."
    },
    {
      question: "Which part of a web application usually handles server-side logic?",
      options: ["Backend", "Font", "Image file", "Browser toolbar"],
      correctAnswer: 0,
      explanation: "The backend handles server-side processing and application logic."
    },
    {
      question: "What does a web browser do?",
      options: [
        "Requests and displays web content",
        "Always stores the entire website database",
        "Writes every website automatically",
        "Replaces a web server"
      ],
      correctAnswer: 0,
      explanation: "A browser requests web resources and renders the resulting content."
    },
    {
      question: "What is an API commonly used for in a website?",
      options: [
        "Communication between software components",
        "Changing monitor brightness only",
        "Replacing all databases",
        "Formatting a keyboard"
      ],
      correctAnswer: 0,
      explanation: "An API defines how different software components communicate."
    },
    {
      question: "Which protocol is commonly used to transfer web pages?",
      options: ["HTTP", "FTP only", "SMTP only", "Bluetooth"],
      correctAnswer: 0,
      explanation: "HTTP is a protocol used for communication between web clients and servers."
    },
    {
      question: "What is a database used for in a web application?",
      options: [
        "Storing and retrieving application data",
        "Displaying CSS colors only",
        "Replacing the browser",
        "Creating internet cables"
      ],
      correctAnswer: 0,
      explanation: "Databases store and retrieve data used by an application."
    },
    {
      question: "What does responsive web design help a website do?",
      options: [
        "Adapt to different screen sizes",
        "Run without any code",
        "Remove the need for HTML",
        "Guarantee faster internet"
      ],
      correctAnswer: 0,
      explanation: "Responsive design helps layouts adapt to mobile, tablet, and desktop screens."
    },
    {
      question: "What is the purpose of HTTPS?",
      options: [
        "Protect data in transit using encryption",
        "Make every website public",
        "Replace JavaScript",
        "Store all user data in the browser"
      ],
      correctAnswer: 0,
      explanation: "HTTPS uses TLS to protect communication between a browser and a server."
    }
  ]
};

async function main() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from backend/.env");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB.");

  for (const [slug, questions] of Object.entries(extraQuestions)) {
    const quiz = await Quiz.findOne({ slug });

    if (!quiz) {
      console.log(`Quiz not found; skipped: ${slug}`);
      continue;
    }

    const existingCount = quiz.questions.length;

    if (existingCount >= 10) {
      console.log(`${quiz.title}: already has ${existingCount} questions; unchanged.`);
      continue;
    }

    const needed = 10 - existingCount;
    quiz.questions.push(...questions.slice(0, needed));
    await quiz.save();

    console.log(`${quiz.title}: ${existingCount} -> ${quiz.questions.length} questions.`);
  }

  await mongoose.disconnect();
  console.log("Finished. Existing questions and other collections were preserved.");
}

main().catch(async (error) => {
  console.error("Quiz expansion failed:", error);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
