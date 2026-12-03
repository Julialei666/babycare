import React from 'react';
import {createRoot} from 'react-dom/client';
import {App} from './App';
import './DesignSystem/Components.css';
import './DesignSystem/Glass.css';
import './DesignSystem/Fridge.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
