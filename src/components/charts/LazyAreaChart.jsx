import React, { Suspense, lazy } from 'react';
import SkeletonLoader from '../ui/SkeletonLoader/SkeletonLoader';

// Lazy loading do AreaChart
const AreaChart = lazy(() => import('./AreaChart/AreaChart'));

const LazyAreaChart = (props) => {
  return (
    <Suspense fallback={<SkeletonLoader type="chart" height="350px" />}>
      <AreaChart {...props} />
    </Suspense>
  );
};

export default LazyAreaChart;