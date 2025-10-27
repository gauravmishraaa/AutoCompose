console.log("Email Writer Extension - Content Script Loaded");

// === Create the AI Reply Button ===
function createAIButton() {
  const button = document.createElement('div');
  button.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3';
  button.style.marginRight = '8px';
  button.innerHTML = 'AI Reply';
  button.setAttribute('role', 'button');
  button.setAttribute('data-tooltip', 'Generate AI Reply');
  button.classList.add('ai-reply-button');
  return button;
}

// === Extract the Email Content (Body) ===
function getEmailContent() {
  const selectors = [
    '.h7',              // Gmail quoted text
    '.a3s.aiL',         // Main email body
    '.gmail_quote',     // Quoted replies
    '[role="presentation"]'
  ];
  for (const selector of selectors) {
    const content = document.querySelector(selector);
    if (content) {
      return content.innerText.trim();
    }
  }
  return '';
}

// === Find the Compose Toolbar (Where to Inject Button) ===
function findComposeToolbar() {
  const selectors = [
    '.btC',             // Compose bottom toolbar
    '.aDh',             // Reply box toolbar
    '[role="toolbar"]', // Common Gmail toolbar
    '.gU.Up'            // Fallback
  ];
  for (const selector of selectors) {
    const toolbar = document.querySelector(selector);
    if (toolbar) {
      return toolbar; // Return actual DOM element
    }
  }
  return null;
}

// === Inject Button into Gmail Compose Window ===
function injectButton() {
  const existingButton = document.querySelector('.ai-reply-button');
  if (existingButton) existingButton.remove();

  const toolbar = findComposeToolbar();
  if (!toolbar || typeof toolbar.insertBefore !== 'function') {
    console.log("Toolbar not found or invalid element");
    return;
  }

  console.log("Toolbar found, creating AI button");
  const button = createAIButton();

  button.addEventListener('click', async () => {
    try {
      button.innerHTML = 'Generating...';
      button.disabled = true;

      const emailContent = getEmailContent();

      const response = await fetch('http://localhost:8080/api/email/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emailContent: emailContent,
          tone: "professional"
        })
      });

      if (!response.ok) {
        throw new Error('API Request Failed');
      }

      const generatedReply = await response.text();
      const composeBox = document.querySelector('[role="textbox"][g_editable="true"]');

      if (composeBox) {
        composeBox.focus();
        document.execCommand('insertText', false, generatedReply);
      } else {
        console.log('Compose box not found');
      }

    } catch (error) {
      console.error("Error generating reply:", error);
      alert('Failed to generate reply.');
    } finally {
      button.innerHTML = 'AI Reply';
      button.disabled = false;
    }
  });

  toolbar.insertBefore(button, toolbar.firstChild);
}

// === Observe DOM for Compose Window Creation ===
const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    const addedNodes = Array.from(mutation.addedNodes);
    const hasComposeElements = addedNodes.some(node =>
      node.nodeType === Node.ELEMENT_NODE &&
      (node.matches('.aDh, .btC, [role="dialog"]') ||
        node.querySelector('.aDh, .btC, [role="dialog"]'))
    );

    if (hasComposeElements) {
      console.log("Compose Window Detected");
      setTimeout(injectButton, 500); // Delay ensures toolbar is rendered
    }
  }
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});

console.log("Email Writer Observer Initialized");
