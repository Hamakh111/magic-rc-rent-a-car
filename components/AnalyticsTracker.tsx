import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { initGA, initPixel, logPageView } from '../utils/analytics';

const AnalyticsTracker: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    // Initialize scripts once on mount
    initGA();
    initPixel();
  }, []);

  useEffect(() => {
    // Track page view on route change
    logPageView(location.pathname + location.search);
  }, [location]);

  return null;
};

export default AnalyticsTracker;