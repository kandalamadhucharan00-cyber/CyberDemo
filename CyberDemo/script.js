document.getElementById("submitName").onclick = async function() {
  const nameInput = document.getElementById("name");
  const name = nameInput.value.trim();
  
  if (name === "") {
    alert("Please enter your name");
    return;
  }

  // Disable button during submission
  const submitBtn = document.getElementById("submitName");
  submitBtn.disabled = true;
  submitBtn.innerText = "Submitting...";

  try {
    // Detect device info
    const ua = navigator.userAgent;
    const device = /Mobi|Android/i.test(ua) ? "Mobile" : "Desktop";
    const browser = ua.includes("Chrome") ? "Chrome" : 
                    ua.includes("Safari") ? "Safari" : 
                    ua.includes("Firefox") ? "Firefox" : 
                    ua.includes("Edge") ? "Edge" : "Other";
    const os = ua.includes("Android") ? "Android" : 
               ua.includes("Windows") ? "Windows" : 
               ua.includes("iPhone") ? "iOS" : 
               ua.includes("Mac") ? "macOS" : "Other";

    // Get IP
    let ip = "Unknown";

    try {
      const ipResponse = await fetch("https://api.ipify.org?format=json");
      if (ipResponse.ok) {
        const ipData = await ipResponse.json();
        ip = ipData.ip || "Unknown";
      }
    } catch (ipError) {
      console.warn("Could not fetch IP:", ipError);
    }

    // Get device details (no external API needed)
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const screenRes = window.screen.width + "x" + window.screen.height;
    const language = navigator.language || "Unknown";

    // Get current timestamp
    const now = new Date();
    const timestamp = now.toLocaleString();

    // Prepare data for Google Apps Script
    const payload = {
      timestamp: timestamp,
      name: name,
      device: device,
      browser: browser,
      os: os,
      ip: ip,
      timezone: timezone,
      screenResolution: screenRes,
      language: language,
      quizScore: "Pending" // Will update after quiz
    };

    // Send to Google Apps Script Web App
    const webAppUrl = "https://script.google.com/macros/s/AKfycbxpRvyojV9DVJwJS860afWYVdgZ_ln0_LRqS4PsMyEd-DsodO-dReG3L7jV2ZOaf7Lp4g/exec";
    
    try {
      await fetch(webAppUrl, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      console.log("Data sent to Google Sheet:", payload);
    } catch (sendError) {
      console.warn("Could not send to Web App (this is normal with no-cors):", sendError);
    }

    // Show success message
    alert("Thanks! Click Start Quiz to continue.");

    // Hide input and submit button
    nameInput.style.display = "none";
    submitBtn.style.display = "none";
    document.querySelector("label").style.display = "none";

    // Create and show Start Quiz button with animation
    const startQuizBtn = document.createElement("button");
    startQuizBtn.id = "startQuizBtn";
    startQuizBtn.innerText = "Start Quiz";
    startQuizBtn.onclick = startQuiz;
    
    document.body.insertBefore(startQuizBtn, document.querySelector(".disclaimer"));

  } catch (error) {
    console.error("Error:", error);
    alert("An error occurred. Please try again.");
    submitBtn.disabled = false;
    submitBtn.innerText = "Submit";
  }
};

// Quiz questions
const quizQuestions = [
  {
    question: "What is the primary goal of ethical hacking?",
    options: [
      "To steal sensitive data",
      "To identify and fix security vulnerabilities",
      "To damage computer systems",
      "To bypass security for personal gain"
    ],
    correct: 1
  },
  {
    question: "Which of the following is a best practice for password security?",
    options: [
      "Use simple passwords like '123456'",
      "Share passwords with trusted colleagues",
      "Use strong, unique passwords with mixed characters",
      "Write passwords on sticky notes"
    ],
    correct: 2
  },
  {
    question: "What should you do if you discover a security vulnerability?",
    options: [
      "Exploit it for personal benefit",
      "Ignore it and move on",
      "Report it to the organization immediately",
      "Sell the information to hackers"
    ],
    correct: 2
  },
  {
    question: "Which is NOT a common phishing technique?",
    options: [
      "Fake login pages",
      "Suspicious email attachments",
      "Using official company branding",
      "Sending encrypted messages from verified sources"
    ],
    correct: 3
  },
  {
    question: "What is the importance of regular security audits?",
    options: [
      "They are unnecessary",
      "To identify new vulnerabilities and ensure compliance",
      "To waste company resources",
      "To make systems slower"
    ],
    correct: 1
  }
];

let currentQuestion = 0;
let score = 0;

function startQuiz() {
  // Hide start button
  document.getElementById("startQuizBtn").style.display = "none";
  
  // Create quiz container
  const quizContainer = document.createElement("div");
  quizContainer.id = "quizContainer";
  quizContainer.style.marginTop = "30px";
  quizContainer.style.padding = "20px";
  quizContainer.style.border = "2px solid #00ff00";
  quizContainer.style.borderRadius = "4px";
  quizContainer.style.maxWidth = "600px";
  quizContainer.style.margin = "30px auto";
  
  document.body.insertBefore(quizContainer, document.querySelector(".disclaimer"));
  
  showQuestion();
}

function showQuestion() {
  const quizContainer = document.getElementById("quizContainer");
  quizContainer.innerHTML = "";
  
  if (currentQuestion >= quizQuestions.length) {
    showResults();
    return;
  }
  
  const q = quizQuestions[currentQuestion];
  
  // Question number and text
  const questionDiv = document.createElement("div");
  questionDiv.style.marginBottom = "20px";
  questionDiv.innerHTML = `<h3>Question ${currentQuestion + 1} of ${quizQuestions.length}</h3>
                           <p style="font-size: 16px; margin: 15px 0;">${q.question}</p>`;
  quizContainer.appendChild(questionDiv);
  
  // Options
  const optionsDiv = document.createElement("div");
  optionsDiv.style.textAlign = "left";
  
  q.options.forEach((option, index) => {
    const label = document.createElement("label");
    label.style.display = "block";
    label.style.margin = "10px 0";
    label.style.cursor = "pointer";
    label.style.padding = "10px";
    label.style.border = "1px solid #00ff00";
    label.style.borderRadius = "4px";
    label.style.transition = "all 0.3s ease";
    
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "answer";
    radio.value = index;
    radio.style.marginRight = "10px";
    
    label.appendChild(radio);
    label.appendChild(document.createTextNode(option));
    
    label.onmouseover = () => label.style.background = "rgba(0, 255, 0, 0.1)";
    label.onmouseout = () => label.style.background = "transparent";
    
    optionsDiv.appendChild(label);
  });
  
  quizContainer.appendChild(optionsDiv);
  
  // Next button
  const nextBtn = document.createElement("button");
  nextBtn.innerText = currentQuestion === quizQuestions.length - 1 ? "Submit Quiz" : "Next Question";
  nextBtn.style.marginTop = "20px";
  nextBtn.onclick = () => {
    const selected = document.querySelector('input[name="answer"]:checked');
    if (!selected) {
      alert("Please select an answer");
      return;
    }
    
    if (parseInt(selected.value) === q.correct) {
      score++;
    }
    
    currentQuestion++;
    showQuestion();
  };
  
  quizContainer.appendChild(nextBtn);
}

function showResults() {
  const quizContainer = document.getElementById("quizContainer");
  quizContainer.innerHTML = "";
  
  const percentage = Math.round((score / quizQuestions.length) * 100);
  
  const resultsDiv = document.createElement("div");
  resultsDiv.style.padding = "20px";
  resultsDiv.style.textAlign = "center";
  resultsDiv.innerHTML = `
    <h2>Quiz Complete!</h2>
    <p style="font-size: 24px; margin: 20px 0; color: #00ff00;">
      Your Score: ${score}/${quizQuestions.length} (${percentage}%)
    </p>
    <p style="font-size: 14px; margin: 15px 0;">
      ${percentage >= 80 ? "Excellent! You have a strong understanding of ethical security." :
        percentage >= 60 ? "Good! You understand most ethical security concepts." :
        "Keep learning! Review security best practices."}
    </p>
  `;
  
  quizContainer.appendChild(resultsDiv);
  
  // Show Share QR Code button
  document.getElementById("shareQR").style.display = "inline-block";
  
  // Restart button
  const restartBtn = document.createElement("button");
  restartBtn.innerText = "Retake Quiz";
  restartBtn.style.marginTop = "20px";
  restartBtn.onclick = () => {
    currentQuestion = 0;
    score = 0;
    document.getElementById("startQuizBtn").style.display = "inline-block";
    document.getElementById("shareQR").style.display = "none";
    quizContainer.remove();
  };
  
  quizContainer.appendChild(restartBtn);
}

// QR Code functionality
document.getElementById("shareQR").onclick = function() {
  const currentUrl = window.location.href;
  const qrContainer = document.getElementById("qrContainer");
  
  // Clear previous QR code
  document.getElementById("qrcode").innerHTML = "";
  
  // Generate new QR code
  new QRCode(document.getElementById("qrcode"), {
    text: currentUrl,
    width: 250,
    height: 250,
    colorDark: "#000000",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.H
  });
  
  qrContainer.style.display = "block";
};

document.getElementById("closeQR").onclick = function() {
  document.getElementById("qrContainer").style.display = "none";
};
