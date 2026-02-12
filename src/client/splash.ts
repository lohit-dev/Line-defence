import React from 'react';
import { createRoot } from 'react-dom/client';
import { Splash } from './components/Splash';

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(React.createElement(Splash, { 
    onStart: () => {
      // Redirect to game when clicked
      window.location.href = './game.html';
    }
  }));
}
