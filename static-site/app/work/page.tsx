import { withSiteSocial } from '@/lib/site-social-metadata';
// Preserve older shared links, but the standalone Our Work listing has been retired.
import type { Metadata } from 'next';
import Testimonials from '../testimonials/page';
export const metadata:Metadata=withSiteSocial({title:'Client Stories & Testimonials',description:'Explore ScaleKit’s selected business projects and client experience.',alternates:{canonical:'/testimonials/'}}, '/work/');
export default Testimonials;
