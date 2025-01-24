class DevelopmentGuide {
  constructor() {
    this.synthesis = window.speechSynthesis;
    this.currentStep = 0;
    this.isPaused = false;
    this.guideText = document.getElementById('guide-text');
    
    this.userResponses = {};
    this.requiredInputs = [
      {
        id: 'player_count',
        question: "What is your expected maximum concurrent player count?",
        hint: "For example: 1000, 10000, or 100000+"
      },
      {
        id: 'geographic_distribution',
        question: "Which regions will your players primarily come from?",
        hint: "For example: NA/EU, Global, Asia-Pacific"
      },
      {
        id: 'world_type',
        question: "Do you prefer a seamless open world or instanced zones?",
        hint: "Options: seamless, instanced, or hybrid"
      },
      {
        id: 'game_genre',
        question: "What genre/setting is your MMO?",
        hint: "For example: Fantasy RPG, Sci-Fi, Survival"
      },
      {
        id: 'monetization',
        question: "What's your planned monetization strategy?",
        hint: "For example: F2P + MTX, Subscription, Buy to Play"
      }
    ];

    this.steps = [
      {
        text: "Welcome! I'll help gather the key information needed to design your MMO. Let's collect some important details about your vision. Click 'Next' to begin the questionnaire.",
        focus: null
      },
      ...this.requiredInputs.map(input => ({
        text: input.question + "\n\nHint: " + input.hint,
        focus: null,
        requiresInput: true,
        inputId: input.id
      })),
      {
        text: "Great! All information collected. Check the console for your response template.",
        focus: null,
        showTemplate: true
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
      
      if (step.requiresInput) {
        this.promptForInput(step.inputId);
      }
      
      if (step.showTemplate) {
        this.showResponseTemplate();
      }
      
      if (step.focus) {
        this.highlightArea(step.focus);
      }
      
      this.currentStep++;
    }
  }

  promptForInput(inputId) {
    const response = prompt(this.steps[this.currentStep].text);
    if (response) {
      this.userResponses[inputId] = response;
    }
  }

  showResponseTemplate() {
    const template = `Please use this information for the MMO design:
\`\`\`
Player Count: ${this.userResponses.player_count}
Geographic Distribution: ${this.userResponses.geographic_distribution}
World Type: ${this.userResponses.world_type}
Game Genre: ${this.userResponses.game_genre}
Monetization: ${this.userResponses.monetization}
\`\`\``;
    
    console.log("Copy and paste this response template:");
    console.log(template);
    
    // Also show in UI
    const responseDiv = document.createElement('div');
    responseDiv.className = 'response-template';
    responseDiv.innerText = template;
    document.getElementById('guide-overlay').appendChild(responseDiv);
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