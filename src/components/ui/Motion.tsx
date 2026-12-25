import { MotionConfig } from 'framer-motion';
import { Outlet } from 'react-router-dom';
import { useComfort } from '../../utils/comfort';

const Motion = () => <MotionConfig reducedMotion={useComfort().calm ? 'always' : 'user'}><Outlet /></MotionConfig>;
export default Motion;
