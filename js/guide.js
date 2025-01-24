class DevelopmentGuide {
  constructor() {
    this.synthesis = window.speechSynthesis;
    this.currentStep = 0;
    this.isPaused = false;
    this.guideText = document.getElementById('guide-text');
    
    this.steps = [
      {
        text: "Welcome to the MMO Development Guide. I'll help you understand the architecture and guide you through contributing to the project. Click 'Next Step' to begin.",
        focus: null
      },
      {
        text: "Let's start with networking. We need information about your expected player count and geographic distribution to optimize our server architecture.",
        focus: 'networking'
      },
      {
        text: "For the world system, we'll need to define the game's scale. Are we building a seamless open world, or instance-based zones?",
        focus: 'world'
      },
      {
        text: "Data persistence is crucial. We'll need to determine what player data needs to be saved and how frequently.",
        focus: 'persistence'
      }
    ];

    this.initializeEventListeners();
  }

  initializeEventListeners() {
    document.getElementById('guide-pause').addEventListener('click', () => this.togglePause());
    document.getElementById('guide-next').addEventListener('click', () => this.nextStep());
    
    document.querySelectorAll('.focus-item').forEach(item => {
      item.addEventListener('click', () => this.handleAreaClick(item.dataset.area));
    });
  }

  speak(text) {
    if (this.synthesis.speaking) {
      this.synthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    this.synthesis.speak(utterance);
  }

  togglePause() {
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.synthesis.pause();
    } else {
      this.synthesis.resume();
    }
  }

  nextStep() {
    if (this.currentStep < this.steps.length) {
      const step = this.steps[this.currentStep];
      this.guideText.textContent = step.text;
      this.speak(step.text);
      
      if (step.focus) {
        this.highlightArea(step.focus);
      }
      
      this.currentStep++;
    }
  }

  highlightArea(areaId) {
    document.querySelectorAll('.focus-item').forEach(item => {
      item.classList.remove('highlighted');
    });
    
    const area = document.querySelector(`[data-area="${areaId}"]`);
    if (area) {
      area.classList.add('highlighted');
    }
  }

  handleAreaClick(area) {
    // Show relevant input form based on area
    const prompts = {
      networking: "Please describe your expected player count and their geographic distribution:",
      world: "Describe your world design preferences (open world vs instanced):",
      persistence: "What kind of player data do you need to persist?"
    };
    
    const response = prompt(prompts[area]);
    if (response) {
      this.processUserInput(area, response);
    }
  }

  processUserInput(area, input) {
    // Store and process user input to guide further development
    console.log(`Received input for ${area}:`, input);
    // Future: Update architecture based on input
  }
}

// Initialize guide when page loads
document.addEventListener('DOMContentLoaded', () => {
  window.guide = new DevelopmentGuide();
  window.guide.nextStep();
});