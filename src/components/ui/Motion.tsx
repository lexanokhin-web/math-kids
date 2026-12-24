import { MotionConfig } from 'framer-motion';
import { Outlet } from 'react-router-dom';

const Motion = () => <MotionConfig reducedMotion="user"><Outlet /></MotionConfig>;
export default Motion;
