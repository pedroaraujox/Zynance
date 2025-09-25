import React, { Suspense, lazy } from 'react';
import SkeletonLoader from '../ui/SkeletonLoader/SkeletonLoader';

// Lazy loading do LineChart
const LineChart = lazy(() => import('./LineChart/LineChart'));

const LazyLineChart = (props) => {
  return (
    <Suspense fallback={<SkeletonLoader type="chart" height="350px" />}>
      <LineChart {...props} />
    </Suspense>
  );
};

export default LazyLineChart;