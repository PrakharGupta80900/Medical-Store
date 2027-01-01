import { createRoot } from 'react-dom/client';
import Public from './Public.jsx';
import Admin from './Admin.jsx';
import './style.css';

const adminPath = import.meta.env.VITE_ADMIN_PATH || '/desk-7q4x9k';
createRoot(document.getElementById('root')).render(location.pathname === adminPath ? <Admin /> : <Public />);
