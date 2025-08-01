import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './index.css'

import Layout from './Layout.jsx'
import Dashboard from './pages/dashboard.jsx'
import QueryBuilder from './pages/querybuilder.jsx'
import Detective from './pages/detective.jsx'
import SpeedChallenge from './pages/speedchallenge.jsx'
import Playground from './pages/playground.jsx'

console.log('React app starting...');

// Simple error boundary component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('React Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <h1>Something went wrong.</h1>
          <p>Error: {this.state.error?.message}</p>
          <button onClick={() => window.location.reload()}>Reload Page</button>
        </div>
      );
    }

    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/query-builder" element={<QueryBuilder />} />
            <Route path="/detective" element={<Detective />} />
            <Route path="/speed-challenge" element={<SpeedChallenge />} />
            <Route path="/playground" element={<Playground />} />
          </Routes>
        </Layout>
      </Router>
    </ErrorBoundary>
  </React.StrictMode>,
) 