class DevelopmentGuide {
  constructor() {
    this.synthesis = window.speechSynthesis;
    this.currentStep = 0;
    this.isPaused = false;
    this.guideText = document.getElementById('guide-text');
    
    this.userResponses = {};
    this.requiredInputs = [
      {
        id: 'building_mechanics',
        question: "What advanced building mechanics would complement block placement?",
        hint: "For example: Copy/paste, undo/redo, templates"
      },
      {
        id: 'complexity_metrics',
        question: "How should build complexity be measured for rewards?",
        hint: "For example: Block count, unique patterns, height"
      },
      {
        id: 'token_utilities',
        question: "What in-game utilities should tokens be used for?",
        hint: "For example: Material purchases, instance upgrades"
      },
      {
        id: 'instance_scaling',
        question: "How should instances scale with player count?",
        hint: "For example: Dynamic sizing, multi-level instances"
      },
      {
        id: 'builder_progression',
        question: "What progression system should builders have?",
        hint: "For example: Skill trees, achievement unlocks"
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
    const template = `Please validate these implementation details:
\`\`\`
Building Mechanics: ${this.userResponses.building_mechanics}
Complexity Metrics: ${this.userResponses.complexity_metrics}
Token Utilities: ${this.userResponses.token_utilities}
Instance Scaling: ${this.userResponses.instance_scaling}
Builder Progression: ${this.userResponses.builder_progression}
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