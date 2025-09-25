import React, { Suspense, lazy } from 'react';
import SkeletonLoader from '../ui/SkeletonLoader/SkeletonLoader';

// Lazy loading do PieChart
const PieChart = lazy(() => import('./PieChart/PieChart'));

const LazyPieChart = (props) => {
  return (
    <Suspense fallback={<SkeletonLoader type="chart" height="350px" />}>
      <PieChart {...props} />
    </Suspense>
  );
};

export default LazyPieChart;