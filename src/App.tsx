import { Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Header from './components/Header';
import Landing from './pages/Landing';
import Playground from './pages/Playground';
import QueryLibrary from './pages/QueryLibrary';
import SchemaExplorer from './pages/SchemaExplorer';

export default function App() {
    return (
        <ThemeProvider>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
                <Header />
                <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route path="/playground" element={<Playground />} />
                    <Route path="/queries" element={<QueryLibrary />} />
                    <Route path="/schema" element={<SchemaExplorer />} />
                </Routes>
            </div>
        </ThemeProvider>
    );
}
